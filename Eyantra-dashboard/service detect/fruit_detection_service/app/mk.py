# ==================================================================
# HYBRID FRUIT FRESHNESS SERVER
# Vision + Gas Sensor Fusion (Industry Style)
# ==================================================================

import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
from flask import Flask, request, jsonify
import io
import json
import os
import sys

app = Flask(__name__)

# ---------------- CONFIG ----------------
MODEL_PATH = "best_spoilage_model.pth"
CLASS_FILE = "class_names.json"
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Gas calibration (adjust experimentally)
GAS_FRESH_BASE = 50.0
GAS_ROTTEN_MAX = 300.0

# ----------------------------------------

# ---------- LOAD CLASSES ----------
if not os.path.exists(CLASS_FILE):
    print("class_names.json not found!")
    sys.exit(1)

with open(CLASS_FILE, "r") as f:
    class_names = json.load(f)

print(f"Loaded {len(class_names)} classes.")

# ---------- MODEL ----------
def get_model(num_classes):
    model = models.efficientnet_b2(weights=None)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(0.3),
        nn.Linear(in_features, num_classes)
    )
    return model

print("Loading AI model...")
model = get_model(len(class_names)).to(DEVICE)

try:
    model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
    model.eval()
    print("Model Loaded Successfully!")
except Exception as e:
    print("Model load failed:", e)
    sys.exit(1)

# ---------- IMAGE PREPROCESS ----------
transform = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize(
        [0.485,0.456,0.406],
        [0.229,0.224,0.225]
    )
])

# ============================================================
#                INDUSTRY FUNCTIONS
# ============================================================

# ---- 1. Confidence Calibration (Fix NN Overconfidence)
def confidence_calibration(conf):
    TEMPERATURE = 1.5
    return 100 * ((conf/100) ** (1/TEMPERATURE))


# ---- 2. Gas Smoothing (MQ135 Noise Reduction)
gas_history = []

def smooth_gas(value):
    gas_history.append(value)
    if len(gas_history) > 5:
        gas_history.pop(0)
    return sum(gas_history)/len(gas_history)


# ---- 3. Gas → Freshness Conversion
def gas_freshness(ppm):

    ppm = max(GAS_FRESH_BASE, min(GAS_ROTTEN_MAX, ppm))

    spoil_ratio = (
        (ppm - GAS_FRESH_BASE) /
        (GAS_ROTTEN_MAX - GAS_FRESH_BASE)
    )

    return (1 - spoil_ratio) * 100


# ---- 4. Adaptive Sensor Fusion
def adaptive_weights(cam_conf):

    cam_weight = 0.6 + 0.4 * (cam_conf / 100)
    gas_weight = 1 - cam_weight

    return cam_weight, gas_weight


# ============================================================
#                       API ROUTE
# ============================================================

@app.route("/predict", methods=["POST"])
def predict():

    if "file" not in request.files:
        return jsonify({"error":"No file"}),400

    # -------- GAS INPUT ----------
    try:
        gas_ppm = float(request.form.get("gas_reading", GAS_FRESH_BASE))
    except:
        gas_ppm = GAS_FRESH_BASE

    gas_ppm = smooth_gas(gas_ppm)

    try:
        # -------- IMAGE ----------
        img_bytes = request.files["file"].read()
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        tensor = transform(img).unsqueeze(0).to(DEVICE)

        with torch.no_grad():
            out = model(tensor)
            probs = torch.softmax(out, dim=1)
            conf_tensor, idx = torch.max(probs,1)

        label = class_names[idx.item()]
        label_lower = label.lower()

        # -------- CAMERA CONFIDENCE ----------
        raw_conf = conf_tensor.item() * 100
        cam_conf = confidence_calibration(raw_conf)

        is_rotten_visual = (
            "rotten" in label_lower or
            "spoiled" in label_lower
        )

        # Convert to freshness scale
        if is_rotten_visual:
            cam_freshness = 100 - cam_conf
        else:
            cam_freshness = cam_conf

        # -------- GAS FRESHNESS ----------
        gas_fresh = gas_freshness(gas_ppm)

        # -------- ADAPTIVE FUSION ----------
        cam_w, gas_w = adaptive_weights(cam_conf)

        freshness_index = (
            cam_freshness * cam_w +
            gas_fresh * gas_w
        )

        # -------- CONFLICT DETECTION ----------
        sensor_diff = abs(cam_freshness - gas_fresh)
        conflict = sensor_diff > 40

        # -------- GRADING ----------
        if freshness_index >= 85:
            grade = "GRADE A"
            should_sort = False

        elif freshness_index >= 65:
            grade = "GRADE B"
            should_sort = False

        elif freshness_index >= 40:
            grade = "GRADE C"
            should_sort = True

        else:
            grade = "SPOILED"
            should_sort = True

        if conflict:
            grade += " (Sensor Conflict)"

        # -------- CALIBRATION LOG ----------
        with open("calibration_log.csv","a") as f:
            f.write(
                f"{label},{cam_freshness:.2f},{gas_ppm:.2f},{freshness_index:.2f}\n"
            )

        # -------- CONSOLE OUTPUT ----------
        print("-"*50)
        print(f"Object: {label}")
        print(f"Camera Freshness : {cam_freshness:.1f}")
        print(f"Gas Freshness    : {gas_fresh:.1f}")
        print(f"FINAL INDEX      : {freshness_index:.1f} ({grade})")

        return jsonify({
            "label": label,
            "grade": grade,
            "freshness_index": round(freshness_index,1),
            "camera_score": round(cam_freshness,1),
            "gas_score": round(gas_fresh,1),
            "should_sort": should_sort
        })

    except Exception as e:
        print("Processing Error:", e)
        return jsonify({"error":str(e)}),500


# ============================================================

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
