import os, sys, json, cv2, time, torch, numpy as np, datetime, csv
from collections import deque
from torchvision import models, transforms
from PIL import Image

# ================= PATH SETUP =================
PROJECT_ROOT = os.path.abspath(os.path.dirname(__file__))
sys.path.append(PROJECT_ROOT)

from utils.patch_analysis import compute_patch_spoilage
from utils.texture_lbp import compute_lbp_rot_score   # 🔥 TEXTURE ADDON

# ================= FILES =================
CLASS_MAP = "class_map.json"
MODEL_FILE = "image_model.pth"
CSV_LOG = "fruit_log.csv"

# ================= DEVICE =================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using device:", device)

# ================= LOAD CLASSES =================
with open(CLASS_MAP, "r") as f:
    classes = json.load(f)
num_classes = len(classes)

# ================= LOAD MODEL =================
model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)

model.fc = torch.nn.Sequential(
    torch.nn.Linear(model.fc.in_features, 256),
    torch.nn.ReLU(),
    torch.nn.Dropout(0.4),
    torch.nn.Linear(256, num_classes)
)

model.load_state_dict(torch.load(MODEL_FILE, map_location=device, Weights_only=False))
model.to(device)
model.eval()
print("Model loaded successfully")

# ================= TRANSFORMS =================
transform = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize(
        [0.485,0.456,0.406],
        [0.229,0.224,0.225]
    )
])

# ================= CSV SETUP =================
if not os.path.exists(CSV_LOG):
    with open(CSV_LOG, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            "Timestamp",
            "Fruit",
            "CNN_Confidence",
            "Patch_Spoilage(%)",
            "Texture_Rot(%)",
            "Grade",
            "Remaining_Days",
            "Final_Score"
        ])

csv_file = open(CSV_LOG, "a", newline="")
csv_writer = csv.writer(csv_file)
last_log_time = time.time()

# ================= SMOOTHING =================
score_history = deque(maxlen=5)

# ================= CAMERA =================
cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)  # 🔹 Use 0 or 1 depending on camera
if not cap.isOpened():
    raise RuntimeError("❌ Camera not accessible")

print("Press 'q' to quit")

prev_time = time.time()

# ================= MAIN LOOP =================
while True:
    ret, frame = cap.read()
    if not ret or frame is None:
        continue

    # FPS
    now = time.time()
    fps = 1 / (now - prev_time)
    prev_time = now

    # ---- CENTER CROP ----
    h, w, _ = frame.shape
    size = min(h, w)
    cx, cy = w // 2, h // 2
    crop = frame[
        cy-size//2:cy+size//2,
        cx-size//2:cx+size//2
    ]
    crop = cv2.resize(crop, (320,240))

    # ---- CNN INFERENCE ----
    rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
    pil_img = Image.fromarray(rgb)
    img_tensor = transform(pil_img).unsqueeze(0).to(device)

    with torch.no_grad():
        output = model(img_tensor)
        probs = torch.softmax(output, dim=1)[0].cpu().numpy()

    idx = int(np.argmax(probs))
    cnn_conf = float(probs[idx])
    pred_label = classes[str(idx)]

    if cnn_conf < 0.55:
        fruit = "Unknown"
        status = "Uncertain"
        color = (0,0,255)
    else:
        fruit = pred_label.replace("fresh","").replace("rotten","")
        status = "Fresh" if "fresh" in pred_label else "Spoiled"
        color = (0,255,0) if status=="Fresh" else (0,0,255)

    # ---- PATCH SPOILAGE ----
    patch_spoilage, _ = compute_patch_spoilage(crop, grid_size=3)

    # ---- TEXTURE SPOILAGE (LBP) ----
    texture_rot = compute_lbp_rot_score(crop)

    # ---- SMART FUSION (CNN + PATCH + TEXTURE) ----
    final_spoilage = (
        0.20 * patch_spoilage +
        0.20 * texture_rot +
        0.60 * (1 - cnn_conf) * 100
    )
    final_spoilage = min(final_spoilage, 100)

    if final_spoilage < 25:
        grade = "A"
        remaining_days = 7
    elif final_spoilage < 45:
        grade = "B"
        remaining_days = 4
    elif final_spoilage < 65:
        grade = "C"
        remaining_days = 2
    else:
        grade = "Reject"
        remaining_days = 0

    final_score = 100 - final_spoilage
    score_history.append(final_score)
    smooth_score = sum(score_history) / len(score_history)

    # ---- DISPLAY ----
    cv2.putText(frame, f"{fruit.upper()} | {status}",
                (10,35), cv2.FONT_HERSHEY_SIMPLEX, 0.9, color, 2)

    cv2.putText(frame, f"Grade: {grade} | Days: {remaining_days}",
                (10,70), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255,255,0), 2)

    cv2.putText(frame, f"Patch Spoilage: {patch_spoilage:.1f}%",
                (10,105), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0,200,255), 2)

    cv2.putText(frame, f"Texture Rot: {texture_rot:.1f}%",
                (10,140), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200,100,255), 2)

    cv2.putText(frame, f"FPS: {fps:.1f}",
                (10,175), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255,255,255), 2)

    cv2.imshow("Fruit Freshness Detection (CNN + Patch + Texture)", frame)

    # ---- CSV LOG ----
    if time.time() - last_log_time > 3:
        csv_writer.writerow([
            datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            fruit,
            round(cnn_conf,2),
            round(patch_spoilage,1),
            round(texture_rot,1),
            grade,
            remaining_days,
            round(smooth_score,2)
        ])
        last_log_time = time.time()

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# ================= CLEANUP =================
csv_file.close()
cap.release()
cv2.destroyAllWindows()
