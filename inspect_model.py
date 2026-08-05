"""
Script to inspect the best_spoilage_model.pth checkpoint
and extract model info, number of parameters, and metadata.
"""
import torch
import torch.nn as nn
from torchvision import models
import json
import os
import sys

MODEL_PATH = r"d:\Eyantra-dashboard\Eyantra-dashboard\service detect\fruit_detection_service\app\best_spoilage_model.pth"
CLASS_FILE = r"d:\Eyantra-dashboard\Eyantra-dashboard\service detect\fruit_detection_service\app\class_names.json"

# Load class names
with open(CLASS_FILE, "r") as f:
    class_names = json.load(f)

print("=" * 60)
print("MODEL INSPECTION REPORT")
print("=" * 60)

print(f"\nModel file: best_spoilage_model.pth")
file_size_mb = os.path.getsize(MODEL_PATH) / (1024 * 1024)
print(f"File size: {file_size_mb:.2f} MB")

print(f"\nClasses ({len(class_names)} total):")
for i, name in enumerate(class_names):
    print(f"   [{i:2d}] {name}")

# Load checkpoint raw to see if it has metadata
print("\n--- Checkpoint contents ---")
checkpoint = torch.load(MODEL_PATH, map_location='cpu', weights_only=False)

if isinstance(checkpoint, dict):
    # Check if it's a state_dict or a full checkpoint with metadata
    sample_key = list(checkpoint.keys())[0] if checkpoint else ""
    
    # Check for training metadata keys
    metadata_keys = ['epoch', 'best_acc', 'accuracy', 'test_accuracy', 'val_accuracy', 
                     'train_accuracy', 'loss', 'best_loss', 'optimizer_state_dict',
                     'scheduler_state_dict', 'history', 'config', 'model_state_dict']
    
    found_metadata = {k: checkpoint[k] for k in metadata_keys if k in checkpoint}
    
    if found_metadata:
        print("Found training metadata!")
        for k, v in found_metadata.items():
            if k != 'model_state_dict' and k != 'optimizer_state_dict' and k != 'scheduler_state_dict':
                print(f"  {k}: {v}")
        if 'model_state_dict' in checkpoint:
            state_dict = checkpoint['model_state_dict']
        else:
            state_dict = checkpoint
    else:
        # Likely a raw state_dict
        print(f"Checkpoint is a raw state_dict with {len(checkpoint)} weight tensors")
        print(f"First few keys: {list(checkpoint.keys())[:5]}")
        state_dict = checkpoint
else:
    print(f"Checkpoint type: {type(checkpoint)}")
    state_dict = checkpoint if isinstance(checkpoint, dict) else {}

# Build the model
print("\n--- Building EfficientNet-B2 model ---")
model = models.efficientnet_b2(weights=None)
in_features = model.classifier[1].in_features
model.classifier = nn.Sequential(
    nn.Dropout(0.3),
    nn.Linear(in_features, len(class_names))
)

# Load weights
try:
    model.load_state_dict(state_dict)
    print("Weights loaded successfully!")
except Exception as e:
    print(f"Weight loading error: {e}")
    sys.exit(1)

model.eval()

# Count parameters
total_params = sum(p.numel() for p in model.parameters())
trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
print(f"\nTotal parameters: {total_params:,}")
print(f"Trainable parameters: {trainable_params:,}")
print(f"Architecture: EfficientNet-B2")
print(f"Input size: 224x224")
print(f"Output classes: {len(class_names)}")
print(f"Classifier: Dropout(0.3) -> Linear({in_features}, {len(class_names)})")

# Print Fresh vs Rotten split
fresh = [c for c in class_names if c.startswith("Fresh")]
rotten = [c for c in class_names if c.startswith("Rotten")]
print(f"\nFresh categories ({len(fresh)}): {fresh}")
print(f"Rotten categories ({len(rotten)}): {rotten}")

print("\n" + "=" * 60)
