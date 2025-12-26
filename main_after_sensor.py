import os
import sys
import json
import cv2
import time
import torch
import numpy as np
import datetime
import csv
from collections import deque
from torchvision import models, transforms
from PIL import Image

# ================= PATH SETUP =================
PROJECT_ROOT = os.path.abspath(os.path.dirname(__file__))
sys.path.append(PROJECT_ROOT)

from utils.grade_utils import fused_grade_and_shelf_life, weighted_fusion
from utils.patch_analysis import compute_patch_spoilage

# ---------------- SENSOR IMPORT (REAL PI VERSION) ----------------
from utils.sensor_utils_real import RealSensor, calculate_voc_score

# ================= FILE PATHS =================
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
model.load_state_dict(torch.load(MODEL_FILE, map_location=device, weights_only=True))
model.to(device)
model.eval()
print("Model loaded successfully")

# ================= TRANSFORMS =================
transform = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485,0.456,0.406],
                         [0.229,0.224,0.225])
])

# ================= CSV LOGGING =================
if not os.path.exists(CSV_LOG):
    with open(CSV_LOG, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            "Timestamp","Fruit","CNN_Conf",
            "Patch_Spoilage","VOC_Score",
            "Grade","Remaining_Days","Final_Score"
        ])
csv_file = open(CSV_LOG, "a", newline="")
csv_writer = csv.writer(csv_file)
last_log_time = time.time()

# ================= SENSOR =================
sensor = RealSensor()
score_history = deque(maxlen=5)

# ================= WEBCAM =================
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    raise RuntimeError("Webcam not accessible")

print("Press 'q' to quit")
prev_time = time.time()
fps = 0

# ================= MAIN LOOP =================
while True:
    ret, frame = cap.read()
    if not ret:
        break

    # ---------------- FPS ----------------
    now = time.time()
    fps = 1 / (now - prev_time)
    prev_time = now

    # ---------------- CENTER CROP ----------------
    h, w, _ = frame.shape
    size = min(h, w)
    cx, cy = w // 2, h // 2
    crop = frame[cy-size//2:cy+size//2, cx-size//2:cx+size//2]
    crop = cv2.resize(crop, (320,240))

    # ---------------- CNN PREPROCESS ----------------
    rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
    pil_img = Image.fromarray(rgb)
    img_tensor = transform(pil_img).unsqueeze(0).to(device)

    # ---------------- CNN PREDICTION ----------------
    with torch.no_grad():
        output = model(img_tensor)
        probs = torch.softmax(output, dim=1)[0].cpu().numpy()

    idx = int(np.argmax(probs))
    cnn_conf = float(probs[idx])
    pred_label = classes[str(idx)]

    # ---------------- CONFIDENCE FILTER ----------------
    if cnn_conf < 0.55:
        fruit_name = "Unknown"
        status = "Uncertain"
        color = (0,0,255)
    else:
        fruit_name = pred_label.replace("fresh","").replace("rotten","")
        status = "Fresh" if "fresh" in pred_label else "Spoiled"
        color = (0,255,0) if status=="Fresh" else (0,0,255)

    # ---------------- PATCH SPOILAGE ----------------
    patch_spoilage_pct, _ = compute_patch_spoilage(crop, grid_size=3)

    # ---------------- CNN SCORE SMOOTHING ----------------
    _, _, cnn_score = fused_grade_and_shelf_life(
        pred_label, cnn_conf, patch_spoilage_pct
    )
    score_history.append(cnn_score)
    smoothed_cnn = sum(score_history)/len(score_history)

    # ---------------- SENSOR FUSION ----------------
    voc_ppm, temp_c, humidity = sensor.read()
    voc_score = calculate_voc_score(voc_ppm, temp_c, humidity)

    grade, remaining_days, final_score = weighted_fusion(
        smoothed_cnn, voc_score, 0.7, 0.3
    )

    # ---------------- DISPLAY ----------------
    cv2.putText(frame, f"{fruit_name.capitalize()} | {status}",
                (10,35), cv2.FONT_HERSHEY_SIMPLEX, 0.9, color, 2)
    cv2.putText(frame, f"Grade: {grade} | Days: {remaining_days}",
                (10,70), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255,255,0), 2)
    cv2.putText(frame, f"Patch Spoilage: {patch_spoilage_pct:.1f}%",
                (10,105), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0,200,255), 2)
    cv2.putText(frame, f"VOC Score: {voc_score:.2f}",
                (10,140), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255,200,0), 2)
    cv2.putText(frame, f"FPS: {fps:.1f}",
                (10,175), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255,255,255), 2)

    cv2.imshow("Fruit Freshness Detection", frame)

    # ---------------- CSV LOG (every 3 seconds) ----------------
    if time.time() - last_log_time > 3:
        csv_writer.writerow([
            datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            fruit_name,
            round(cnn_conf,2),
            round(patch_spoilage_pct,1),
            round(voc_score,2),
            grade,
            remaining_days,
            round(final_score,2)
        ])
        last_log_time = time.time()

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# ================= CLEANUP =================
csv_file.close()
cap.release()
cv2.destroyAllWindows()
