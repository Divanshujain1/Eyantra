# ============================================================
#  FRUIT SPOILAGE DETECTOR  —  PRODUCTION VERSION
#  Fixes:
#    - MG996R fast servo sweep with configurable speed
#    - Servo ONLY triggers on ROTTEN, NEVER on fresh
#    - Consecutive-frame confirmation before servo fires
#    - Rolling-vote smoothing (no flicker)
#    - Confidence threshold → "No Fruit Detected"
#    - Servo holds gate OPEN until fruit passes, then closes
#    - Headless (no cv2.imshow) — colored terminal output
# ============================================================

import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import cv2
import json
import os
import time
import base64
import threading
from collections import deque

# ============================================================
#  USER TUNABLE CONSTANTS  ← adjust these for your setup
# ============================================================

BACKEND_URL        = os.getenv("BACKEND_URL", "http://10.11.139.243:4000")
MODEL_PATH         = "best_spoilage_model.pth"
CLASS_FILE         = "class_names.json"

# Detection confidence — below this = "No Fruit Detected"
CONFIDENCE_THRESHOLD = 0.55       # 55%

# How many consecutive ROTTEN frames before servo fires
CONFIRM_FRAMES     = 3            # raise to 4-5 if you get false triggers

# Rolling vote window for label smoothing
VOTE_WINDOW        = 5            # last N frames voted on

# How long to hold the gate OPEN after a rotten fruit (seconds)
GATE_HOLD_SECONDS  = 2.5          # tune to your belt speed

# Servo angles  (MG996R: 0-180°)
GATE_CLOSED_ANGLE  = 0
GATE_OPEN_ANGLE    = 90           # change to 120 if you need more swing

# Inference rate  (Pi is slow — 1 fps is safe; drop to 0.5 for faster belt)
LOOP_SLEEP         = 1.0

# Backend emit throttle
EMIT_INTERVAL      = 2.0

# ============================================================
#  SOCKET.IO
# ============================================================
import socketio
sio = socketio.Client(reconnection=True, reconnection_attempts=0,
                      request_timeout=10)
socket_connected = False

@sio.event
def connect():
    global socket_connected
    socket_connected = True
    print("[NET] Socket.IO connected")

@sio.event
def disconnect():
    global socket_connected
    socket_connected = False
    print("[NET] Socket.IO disconnected")

@sio.event
def connect_error(data):
    print(f"[NET] Connection error: {data}")

def connect_socket():
    global socket_connected
    try:
        sio.connect(BACKEND_URL, transports=['websocket', 'polling'])
    except Exception as e:
        print(f"[NET] Could not connect: {e}")
        socket_connected = False

def send_to_backend(label, confidence, grade, freshness_index,
                    sensor_data, frame):
    global socket_connected
    if not socket_connected:
        try:
            if not sio.connected:
                connect_socket()
        except:
            pass
    if not socket_connected:
        return
    try:
        _, buf = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 60])
        img_b64 = base64.b64encode(buf).decode('utf-8')
        sio.emit('fruit_detected', {
            "label":           label,
            "confidence":      float(confidence),
            "grade":           grade,
            "freshness_index": float(freshness_index),
            "sensors":         sensor_data,
            "image":           img_b64,
            "timestamp":       time.time(),
            "deviceId":        "raspi-fruit-cam-01"
        })
    except Exception as e:
        print(f"[NET] Emit error: {e}")

# ============================================================
#  SERVO   (MG996R on GPIO18)
#  MG996R pulse range: 0.5ms – 2.5ms  →  duty 2.5% – 12.5%
#  at 50Hz.  We step duty quickly to simulate "high speed".
# ============================================================
servo_pwm  = None
GPIO       = None
_servo_lock = threading.Lock()     # prevents overlapping commands

try:
    import RPi.GPIO as GPIO
    SERVO_PIN = 18
    GPIO.setmode(GPIO.BCM)
    GPIO.setup(SERVO_PIN, GPIO.OUT)
    servo_pwm = GPIO.PWM(SERVO_PIN, 50)
    servo_pwm.start(0)
    print("[HW] Servo (MG996R) initialized on GPIO18")
except Exception as e:
    print(f"[HW] Servo not available: {e}")

def _angle_to_duty(angle: float) -> float:
    """0° → 2.5%  |  180° → 12.5%"""
    return 2.5 + (angle / 180.0) * 10.0

def _move_servo_fast(target_angle: float):
    """
    Move MG996R as fast as possible to target_angle.
    We send the target duty WITHOUT intermediate steps —
    MG996R is a high-torque servo and drives itself at
    full speed when given a large step command.
    Hold for 300 ms (enough for 180° travel), then idle.
    """
    if servo_pwm is None:
        return
    duty = _angle_to_duty(target_angle)
    servo_pwm.ChangeDutyCycle(duty)
    time.sleep(0.35)          # wait for physical travel
    servo_pwm.ChangeDutyCycle(0)   # idle → no jitter, no heat

def open_gate():
    """Non-blocking: open gate in background thread."""
    def _run():
        with _servo_lock:
            print(f"[SERVO] OPEN  → {GATE_OPEN_ANGLE}°")
            _move_servo_fast(GATE_OPEN_ANGLE)
    threading.Thread(target=_run, daemon=True).start()

def close_gate():
    """Non-blocking: close gate in background thread."""
    def _run():
        with _servo_lock:
            print(f"[SERVO] CLOSE → {GATE_CLOSED_ANGLE}°")
            _move_servo_fast(GATE_CLOSED_ANGLE)
    threading.Thread(target=_run, daemon=True).start()

def gate_open_then_close(hold_seconds: float):
    """
    Open gate → wait hold_seconds → close.
    Runs in a background daemon thread so the main loop
    keeps running (camera keeps reading, LCD keeps updating).
    """
    def _run():
        with _servo_lock:
            print(f"[SERVO] OPEN  → {GATE_OPEN_ANGLE}°  (hold {hold_seconds}s)")
            _move_servo_fast(GATE_OPEN_ANGLE)
            time.sleep(hold_seconds)
            print(f"[SERVO] CLOSE → {GATE_CLOSED_ANGLE}°")
            _move_servo_fast(GATE_CLOSED_ANGLE)
    threading.Thread(target=_run, daemon=True).start()

# ============================================================
#  LCD
# ============================================================
lcd = None
try:
    from RPLCD.i2c import CharLCD
    lcd = CharLCD(i2c_expander='PCF8574', address=0x27,
                  port=1, cols=16, rows=2, dotsize=8)
    lcd.clear()
    lcd.write_string('Starting...')
    print("[HW] LCD initialized")
except Exception as e:
    print(f"[HW] LCD not available: {e}")

# ============================================================
#  BME688
# ============================================================
bme_sensor = None
try:
    import bme680
    try:
        bme_sensor = bme680.BME680(bme680.I2C_ADDR_PRIMARY)
    except IOError:
        bme_sensor = bme680.BME680(bme680.I2C_ADDR_SECONDARY)
    bme_sensor.set_humidity_oversample(bme680.OS_2X)
    bme_sensor.set_pressure_oversample(bme680.OS_4X)
    bme_sensor.set_temperature_oversample(bme680.OS_8X)
    bme_sensor.set_filter(bme680.FILTER_SIZE_3)
    bme_sensor.set_gas_status(bme680.ENABLE_GAS_MEAS)
    bme_sensor.set_gas_heater_temperature(320)
    bme_sensor.set_gas_heater_duration(150)
    bme_sensor.select_gas_heater_profile(0)
    print("[HW] BME688 initialized")
except Exception as e:
    print(f"[HW] BME688 not available: {e}")

# ============================================================
#  CLASS NAMES + MODEL
# ============================================================
if not os.path.exists(CLASS_FILE):
    print(f"[ERR] {CLASS_FILE} not found!")
    exit(1)

with open(CLASS_FILE, "r") as f:
    class_names = json.load(f)

ROTTEN_CLASSES = {c for c in class_names if c.lower().startswith("rotten")}
FRESH_CLASSES  = {c for c in class_names if c.lower().startswith("fresh")}
print(f"[OK] {len(class_names)} classes  "
      f"({len(FRESH_CLASSES)} fresh / {len(ROTTEN_CLASSES)} rotten)")

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def build_model(n):
    m = models.efficientnet_b2(weights=None)
    m.classifier = nn.Sequential(
        nn.Dropout(0.3),
        nn.Linear(m.classifier[1].in_features, n)
    )
    return m

if not os.path.exists(MODEL_PATH):
    print(f"[ERR] {MODEL_PATH} not found!")
    exit(1)

model = build_model(len(class_names)).to(DEVICE)
model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
model.eval()
print(f"[OK] Model loaded on {DEVICE}")

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406],
                         [0.229, 0.224, 0.225])
])

# ============================================================
#  CAMERA
# ============================================================
cap = None
for idx in [0, 1, 2]:
    tmp = cv2.VideoCapture(idx)
    if tmp.isOpened():
        cap = tmp
        print(f"[OK] Camera opened at index {idx}")
        break
    tmp.release()

if cap is None:
    print("[ERR] No camera found. Exiting.")
    exit(1)

cap.set(cv2.CAP_PROP_FRAME_WIDTH,  640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

# ============================================================
#  TERMINAL COLOR HELPERS
# ============================================================
C_GREEN  = "\033[92m"
C_RED    = "\033[91m"
C_YELLOW = "\033[93m"
C_CYAN   = "\033[96m"
C_RESET  = "\033[0m"
C_BOLD   = "\033[1m"

def print_status(label, conf_pct, grade, sensor_data, state):
    if state == "NO_FRUIT":
        print(f"{C_YELLOW}{C_BOLD}  [--] No Fruit Detected{C_RESET}")
        return
    color = C_GREEN if grade == "FRESH" else C_RED
    bar   = "#" * int(conf_pct / 5) + "-" * (20 - int(conf_pct / 5))
    tag   = "FRESH  " if grade == "FRESH" else "SPOILED"
    print(f"\n{color}{C_BOLD}{'='*56}{C_RESET}")
    print(f"{color}{C_BOLD}  [{tag}]  {label}{C_RESET}")
    print(f"  Confidence : [{bar}]  {conf_pct:.1f}%")
    if sensor_data.get("temperature") is not None:
        print(f"  Sensor     : "
              f"T={sensor_data['temperature']:.1f}C  "
              f"H={sensor_data['humidity']:.0f}%  "
              f"Gas={sensor_data['gas_resistance']:.1f}kOhm")
    print(f"{color}{C_BOLD}{'='*56}{C_RESET}\n")

# ============================================================
#  SENSOR READ HELPER
# ============================================================
def read_sensor():
    sd = {"temperature": None, "humidity": None,
          "pressure": None, "gas_resistance": None}
    if bme_sensor and bme_sensor.get_sensor_data():
        gas = 0.0
        if bme_sensor.data.heat_stable:
            gas = bme_sensor.data.gas_resistance / 1000.0
        sd = {
            "temperature":    round(bme_sensor.data.temperature, 2),
            "humidity":       round(bme_sensor.data.humidity, 2),
            "pressure":       round(bme_sensor.data.pressure, 2),
            "gas_resistance": round(gas, 2),
        }
    return sd

# ============================================================
#  LCD WRITE HELPER
# ============================================================
def write_lcd(line1: str, line2: str):
    if lcd is None:
        return
    try:
        # --- Get latest sensor values ---
        sensor_data = read_sensor()

        t = sensor_data.get("temperature")
        h = sensor_data.get("humidity")
        p = sensor_data.get("pressure")

        # Format safely if sensor not ready
        if t is None: t = 0
        if h is None: h = 0
        if p is None: p = 0

        # Line 1 = original message (unchanged)
        lcd.cursor_pos = (0, 0)
        lcd.write_string(f"{line1[:16]:<16}")

        # Line 2 = Always show T H P
        lcd.cursor_pos = (1, 0)
        lcd.write_string(f"T:{t:.1f} H:{h:.0f}"[:16])

    except Exception as e:
        print(f"[LCD] {e}")

# ============================================================
#  STATE MACHINE
#
#  IDLE        → nothing on belt / low confidence
#  FRESH       → fresh fruit confirmed
#  ROTTEN_WAIT → rotten seen, counting confirmation frames
#  ROTTEN_ACT  → confirmed rotten → servo open, holding
#  COOLDOWN    → servo closed, brief pause before next detect
# ============================================================
class DetectorState:
    IDLE         = "IDLE"
    FRESH        = "FRESH"
    ROTTEN_WAIT  = "ROTTEN_WAIT"
    ROTTEN_ACT   = "ROTTEN_ACT"
    COOLDOWN     = "COOLDOWN"

state              = DetectorState.IDLE
rotten_frame_count = 0          # consecutive rotten frames
cooldown_until     = 0.0        # timestamp when cooldown ends
vote_buffer        = deque(maxlen=VOTE_WINDOW)   # rolling label votes

# ============================================================
#  STARTUP
# ============================================================
print(f"\n[NET] Connecting to backend at {BACKEND_URL}...")
connect_socket()
write_lcd("FruitGuard v2", "Ready!")
print(f"\n[CAM] Running... Press Ctrl+C to quit\n")

last_emit_time  = 0.0

# ============================================================
#  MAIN LOOP
# ============================================================
try:
    while True:
        loop_start = time.time()

        # ---- READ FRAME ----
        ret, frame = cap.read()
        if not ret:
            print("[!!] Dropped frame")
            time.sleep(0.1)
            continue

        # ---- INFERENCE ----
        rgb    = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        tensor = transform(Image.fromarray(rgb)).unsqueeze(0).to(DEVICE)

        with torch.no_grad():
            probs        = torch.softmax(model(tensor), dim=1)
            conf_t, idx  = torch.max(probs, 1)

        raw_label = class_names[idx.item()]
        conf_frac = conf_t.item()          # 0.0 – 1.0
        conf_pct  = conf_frac * 100        # 0 – 100

        # ---- LOW CONFIDENCE → treat as no fruit ----
        no_fruit = conf_frac < CONFIDENCE_THRESHOLD

        # ---- ROLLING VOTE (smoothing) ----
        # Only vote when fruit is detected
        if not no_fruit:
            vote_buffer.append(raw_label)

        # Majority vote from buffer
        if len(vote_buffer) > 0:
            from collections import Counter
            voted_label = Counter(vote_buffer).most_common(1)[0][0]
        else:
            voted_label = raw_label

        is_rotten = voted_label in ROTTEN_CLASSES

        if is_rotten:
            grade           = "SPOILED"
            freshness_index = max(0.0, 100.0 - conf_pct)
        else:
            grade           = "FRESH"
            freshness_index = conf_pct

        # ---- SENSOR ----
        sensor_data = read_sensor()

        # ---- STATE MACHINE ----
        now = time.time()

        if state == DetectorState.COOLDOWN:
            if now >= cooldown_until:
                state = DetectorState.IDLE
                vote_buffer.clear()
                rotten_frame_count = 0
                write_lcd("FruitGuard v2", "Ready!")
            else:
                # Still cooling down — skip detection display
                time.sleep(0.1)
                continue

        if no_fruit:
            # Reset counters but stay in IDLE / FRESH state
            rotten_frame_count = 0
            if state not in (DetectorState.ROTTEN_ACT,):
                state = DetectorState.IDLE
            print_status(None, 0, None, {}, "NO_FRUIT")
            write_lcd("No Fruit", "Detected")

        elif state == DetectorState.ROTTEN_ACT:
            # Servo is currently open — just keep reporting, don't re-trigger
            print_status(voted_label, conf_pct, grade, sensor_data, grade)
            write_lcd(f"{voted_label[:10]}", f"REJECT {conf_pct:.0f}%")

        elif is_rotten:
            rotten_frame_count += 1
            state = DetectorState.ROTTEN_WAIT
            print_status(voted_label, conf_pct, grade, sensor_data, grade)
            write_lcd(f"{voted_label[:10]}", f"CHECK {rotten_frame_count}/{CONFIRM_FRAMES}")

            if rotten_frame_count >= CONFIRM_FRAMES:
                # ---- CONFIRMED ROTTEN → fire servo ----
                state = DetectorState.ROTTEN_ACT
                print(f"\n{C_RED}{C_BOLD}"
                      f">>> CONFIRMED ROTTEN: {voted_label} "
                      f"— GATE OPENING <<<"
                      f"{C_RESET}\n")
                write_lcd("!! ROTTEN !!", voted_label[:16])
                gate_open_then_close(GATE_HOLD_SECONDS)
                # After gate hold + close, enter cooldown
                cooldown_until = now + GATE_HOLD_SECONDS + 0.5
                state          = DetectorState.COOLDOWN

        else:
            # FRESH fruit
            rotten_frame_count = 0
            state = DetectorState.FRESH
            print_status(voted_label, conf_pct, grade, sensor_data, grade)
            write_lcd(f"{voted_label[:10]}", f"FRESH {conf_pct:.0f}%")

        # ---- BACKEND EMIT (throttled) ----
        if now - last_emit_time >= EMIT_INTERVAL and not no_fruit:
            send_to_backend(voted_label, conf_frac, grade,
                            freshness_index, sensor_data, frame)
            last_emit_time = now

        # ---- RATE LIMIT ----
        elapsed = time.time() - loop_start
        sleep_t = max(0.0, LOOP_SLEEP - elapsed)
        time.sleep(sleep_t)

except KeyboardInterrupt:
    print("\n[--] Stopped by user.")

finally:
    cap.release()
    if lcd:
        try:
            write_lcd("Goodbye!", "")
            time.sleep(0.5)
            lcd.clear()
        except:
            pass
    if servo_pwm:
        try:
            # Make sure gate is closed on exit
            _move_servo_fast(GATE_CLOSED_ANGLE)
            servo_pwm.stop()
        except:
            pass
    if GPIO:
        try:
            GPIO.cleanup()
        except:
            pass
    try:
        sio.disconnect()
    except:
        pass
    print("[OK] Cleanup complete. Goodbye.")