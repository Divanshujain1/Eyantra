import os, sys, json, torch, numpy as np, datetime, csv, cv2
from torchvision import models, transforms
from PIL import Image
from tkinter import Tk, filedialog

# ------------------ Project Path ------------------
PROJECT_ROOT = os.path.abspath(os.path.dirname(__file__))
sys.path.append(PROJECT_ROOT)

from utils.grade_utils import fused_grade_and_shelf_life, weighted_fusion
from utils.patch_analysis import compute_patch_spoilage
from utils.sensor_utils import DummySensorSimulator, calculate_voc_score

# ------------------ Paths ------------------
CLASS_MAP = "class_map.json"
MODEL_FILE = "image_model.pth"
CSV_LOG = "fruit_log.csv"

# ------------------ Device ------------------
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using device:", device)

# ------------------ Load Classes ------------------
with open(CLASS_MAP, "r") as f:
    classes = json.load(f)

num_classes = len(classes)

# ------------------ Load Model ------------------
model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)
model.fc = torch.nn.Linear(model.fc.in_features, num_classes)
model.load_state_dict(
    torch.load(MODEL_FILE, map_location=device, weights_only=True)
)
model.to(device)
model.eval()
print("Model loaded successfully")

# ------------------ Transform ------------------
transform = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize(
        [0.485, 0.456, 0.406],
        [0.229, 0.224, 0.225]
    )
])

# ------------------ CSV Logging ------------------
if not os.path.exists(CSV_LOG):
    with open(CSV_LOG, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            "Timestamp",
            "Fruit",
            "CNN_Confidence",
            "Patch_Spoilage",
            "VOC_Score",
            "Grade",
            "Remaining_Days",
            "Final_Score"
        ])

# ================= FILE PICKER ===================
Tk().withdraw()
image_path = filedialog.askopenfilename(
    title="Select Fruit Image",
    filetypes=[("Image Files", "*.jpg *.png *.jpeg")]
)

if not image_path:
    print("No image selected. Exiting.")
    sys.exit(0)

# ------------------ Load Image ------------------
orig_bgr = cv2.imread(image_path)
if orig_bgr is None:
    raise RuntimeError("Failed to read image")

small_frame = cv2.resize(orig_bgr, (320, 240))
rgb = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)

pil_img = Image.fromarray(rgb)
img_tensor = transform(pil_img).unsqueeze(0).to(device)

# ------------------ CNN Prediction ------------------
with torch.no_grad():
    output = model(img_tensor)
    probs = torch.softmax(output, dim=1)[0].cpu().numpy()

idx = int(np.argmax(probs))
pred_label = classes[str(idx)]
cnn_conf = float(probs[idx])

fruit_name = pred_label.replace("fresh", "").replace("rotten", "")
status = "Fresh" if "fresh" in pred_label else "Spoiled"

# ------------------ Patch Spoilage ------------------
patch_spoilage_pct, _ = compute_patch_spoilage(
    small_frame, grid_size=3
)

# ------------------ CNN + Patch Fusion ------------------
_, _, cnn_score = fused_grade_and_shelf_life(
    pred_label,
    cnn_conf,
    patch_spoilage_pct
)

# ------------------ VOC + TEMP (Dummy) ------------------
dummy_sensor = DummySensorSimulator()
voc_ppb, temp_c, humidity = dummy_sensor.read()
voc_score = calculate_voc_score(
    voc_ppb,
    temp_c,
    humidity
)

# ------------------ FINAL FUSION (FIXED) ------------------
# NOTE: positional arguments ONLY
grade, remaining_days, final_score = weighted_fusion(
    cnn_score,
    voc_score,
    0.7,   # CNN weight
    0.3    # VOC weight
)

# ------------------ Print Result ------------------
print("\n========== RESULT ==========")
print("Fruit           :", fruit_name.capitalize())
print("Status          :", status)
print("CNN Confidence  :", round(cnn_conf, 2))
print("Patch Spoilage% :", round(patch_spoilage_pct, 1))
print("VOC Score       :", round(voc_score, 2))
print("Grade           :", grade)
print("Remaining Days  :", remaining_days)
print("Final Score     :", round(final_score, 2))
print("============================\n")

# ------------------ Save CSV ------------------
with open(CSV_LOG, "a", newline="") as f:
    writer = csv.writer(f)
    writer.writerow([
        datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        fruit_name,
        round(cnn_conf, 2),
        round(patch_spoilage_pct, 1),
        round(voc_score, 2),
        grade,
        remaining_days,
        round(final_score, 2)
    ])

# ------------------ Display Image ------------------
cv2.putText(
    orig_bgr,
    f"{fruit_name.capitalize()} | {status}",
    (10, 40),
    cv2.FONT_HERSHEY_SIMPLEX,
    1,
    (0, 255, 0) if status == "Fresh" else (0, 0, 255),
    2
)

cv2.imshow("Fruit Freshness Result", orig_bgr)
cv2.waitKey(0)
cv2.destroyAllWindows()
