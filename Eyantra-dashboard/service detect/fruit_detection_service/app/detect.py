import cv2
import numpy as np
import time
import os
import torch
import torch.nn as nn
from torchvision import models
from socket_client import DetectionSocketClient

# Configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CHECKPOINT_PATH = os.path.join(BASE_DIR, "efficientnet b0 fruit freshness checkpoint.pth")
BACKEND_URL = os.getenv("BACKEND_URL", "http://192.168.137.128:4000")
NUM_CLASSES = 16
# CLASSES = [
#     "Apple Fresh", "Apple Rotten",
#     "Banana Fresh", "Banana Rotten",
#     "Bellpepper Fresh", "Bellpepper Rotten",
#     "Grape Fresh", "Grape Rotten",
#     "Okra Fresh", "Onion Fresh",
#     "Orange Fresh", "Orange Rotten",
#     "Potato Fresh", "Tomato Fresh", "Tomato Rotten"
# ]

CLASSES = [
    "apple bad", "apple good",
    "banana bad", "banana good",
    "cucumber good", "Grape Rotten",
    "GRAPES good", "Okra Fresh",
    "Onion Fresh", "pomogranate bad",
    "Pomogranate good", "Potato Fresh",
    "Strawberry bad", "strawberry good",
    "Tomato BAD", "Tomato good"
]

# Gas calibration (adjust experimentally)
GAS_FRESH_BASE = 50.0
GAS_ROTTEN_MAX = 300.0

# Ref: 1. Confidence Calibration (Fix NN Overconfidence)
def confidence_calibration(conf):
    TEMPERATURE = 1.5
    return 100 * ((conf/100) ** (1/TEMPERATURE))

# Ref: 2. Gas Smoothing (MQ135 Noise Reduction)
gas_history = []

def smooth_gas(value):
    gas_history.append(value)
    if len(gas_history) > 5:
        gas_history.pop(0)
    return sum(gas_history)/len(gas_history)

# Ref: 3. Gas → Freshness Conversion
def gas_freshness(ppm):
    ppm = max(GAS_FRESH_BASE, min(GAS_ROTTEN_MAX, ppm))
    spoil_ratio = (
        (ppm - GAS_FRESH_BASE) /
        (GAS_ROTTEN_MAX - GAS_FRESH_BASE)
    )
    return (1 - spoil_ratio) * 100

# Ref: 4. Adaptive Sensor Fusion
def adaptive_weights(cam_conf):
    cam_weight = 0.6 + 0.4 * (cam_conf / 100)
    gas_weight = 1 - cam_weight
    return cam_weight, gas_weight

def load_model(checkpoint_path, num_classes):
    print(f"Loading model from {checkpoint_path}")
    try:
        model = models.efficientnet_b0()
        
        # Determine the input features for the classifier layer
        # EfficientNet usually has a 'classifier' Sequential block where the last layer is Linear
        if hasattr(model.classifier, '__getitem__'):
             # Typically model.classifier[1] is the Linear layer for EfficientNet
            in_features = model.classifier[1].in_features
            model.classifier[1] = nn.Linear(in_features, num_classes)
        else:
            # Fallback/Safety if structure is different (though for standard torchvision it is [1])
            in_features = model.classifier.in_features
            model.classifier = nn.Linear(in_features, num_classes)

        checkpoint = torch.load(checkpoint_path, map_location='cpu')
        if 'model_state_dict' in checkpoint:
            model.load_state_dict(checkpoint['model_state_dict'])
        else:
            model.load_state_dict(checkpoint)
        
        model.float() # Force float32
        model.eval()
        return model
    except Exception as e:
        print(f"Error loading model: {e}")
        # Fallback to verify structure if needed, or re-raise
        raise e

def preprocess_image(frame):
    """Resizes and normalizes the image for EfficientNetB0."""
    image = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    image = cv2.resize(image, (224, 224))
    image = image.astype(np.float32) / 255.0
    
    # Normalization
    mean = np.array([0.485, 0.456, 0.406])
    std = np.array([0.229, 0.224, 0.225])
    image = (image - mean) / std
    
    # HWC to CHW
    image = np.transpose(image, (2, 0, 1))
    return torch.from_numpy(image).unsqueeze(0)

def main():
    # Initialize Socket Client
    socket_client = DetectionSocketClient(BACKEND_URL)
    # socket_client.connect() # Bypassed to prevent camera block

    # Load Model
    device = torch.device("cpu") # Use CPU for Pi
    model = load_model(CHECKPOINT_PATH, NUM_CLASSES)
    model.float() # Ensure model is in float32
    model.to(device)

    # Initialize Camera with fallback
    cap = None
    env_cam_index = os.getenv("CAMERA_INDEX")
    if env_cam_index is not None:
        try:
             idx = int(env_cam_index)
             print(f"Attempting to open configured camera index {idx}...")
             cap = cv2.VideoCapture(idx)
             if cap.isOpened():
                 cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
                 cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
                 print(f"Successfully opened configured camera at index {idx}")
                 current_cam_index = idx
             else:
                 print(f"Failed to open configured camera index {idx}. Falling back to auto-detect.")
                 cap = None
        except ValueError:
             print(f"Invalid CAMERA_INDEX '{env_cam_index}'. Falling back to auto-detect.")


    if cap is None:
        # Default laptop camera (Index 0)
        print("Opening default laptop camera (Index 0)...")
        cap = cv2.VideoCapture(0, cv2.CAP_DSHOW) if os.name == 'nt' else cv2.VideoCapture(0)
        if cap.isOpened():
             cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
             cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
             print("Successfully opened default laptop camera")
             current_cam_index = 0
        else:
             print("Failed to open default laptop camera, trying index 1...")
             cap = cv2.VideoCapture(1, cv2.CAP_DSHOW) if os.name == 'nt' else cv2.VideoCapture(1)
             if cap.isOpened():
                  cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
                  cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
                  print("Successfully opened alternative laptop camera")
                  current_cam_index = 1
             else:
                  print("No cameras found.")
                  cap = None
    
    if cap is None or not cap.isOpened():
        print("Error: Could not open any camera device. Please check your connection.")
        return

    print(f"Starting real-time detection (PyTorch) - HEADLESS MODE v{time.time()}")
    last_emit_time = 0
    emit_interval = 0.5 
    
    # Batch processing variables
    batch_buffer = [] 
    display_result = None
    from collections import Counter

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Failed to grab frame")
                time.sleep(1)
                continue

            # Preprocess
            input_tensor = preprocess_image(frame).float().to(device)

            # Inference
            start_time = time.time()
            with torch.no_grad():
                outputs = model(input_tensor)
                probs = torch.softmax(outputs, dim=1)[0]
            
            # Post-process
            confidence, class_idx = torch.max(probs, 0)
            label = CLASSES[class_idx.item()]
            
            # Logic from main.py
            # 1. Gas Input (Simulated for now, set to FRESH_BASE as default)
            raw_gas_ppm = GAS_FRESH_BASE 
            gas_ppm = smooth_gas(raw_gas_ppm)

            # 2. Camera Confidence Calibration
            raw_conf = confidence.item() * 100
            cam_conf = confidence_calibration(raw_conf)
            
            label_lower = label.lower()
            is_rotten_visual = (
                "rotten" in label_lower or
                "spoiled" in label_lower or
                "formalin" in label_lower or
                "bad" in label_lower
            )

            # 3. Convert to freshness scale
            if is_rotten_visual:
                cam_freshness = 100 - cam_conf
            else:
                cam_freshness = cam_conf

            # 4. Gas Freshness
            gas_fresh = gas_freshness(gas_ppm)

            # 5. Adaptive Fusion
            cam_w, gas_w = adaptive_weights(cam_conf)
            freshness_index = (
                cam_freshness * cam_w +
                gas_fresh * gas_w
            )

            # 6. Conflict Detection
            sensor_diff = abs(cam_freshness - gas_fresh)
            conflict = sensor_diff > 40

            # 7. Grading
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
            
            latency = (time.time() - start_time) * 1000

            # Store result in buffer
            result_data = {
                "label": label,
                "confidence": confidence.item(),
                "freshness_index": freshness_index,
                "grade": grade,
                "cam_freshness": cam_freshness,
                "gas_fresh": gas_fresh,
                "latency": latency
            }
            batch_buffer.append(result_data)

            # Process batch if full
            if len(batch_buffer) >= 10:
                # Find most frequent label
                labels = [r["label"] for r in batch_buffer]
                most_common_label = Counter(labels).most_common(1)[0][0]
                
                # Filter results for this label
                candidates = [r for r in batch_buffer if r["label"] == most_common_label]
                
                # Select the one with highest confidence
                final_result = max(candidates, key=lambda x: x["confidence"])
                
                # Update display result
                display_result = final_result
                
                # Console Output & Emission
                print("-" * 50)
                print(f"Batch Result (Buffer: {len(batch_buffer)})")
                print(f"Object: {display_result['label']}")
                print(f"Camera Freshness : {display_result['cam_freshness']:.1f}")
                print(f"Gas Freshness    : {display_result['gas_fresh']:.1f}")
                print(f"FINAL INDEX      : {display_result['freshness_index']:.1f} ({display_result['grade']})")
                
                socket_client.send_detection(display_result['label'], display_result['confidence'])
                
                # Clear buffer
                batch_buffer = []

            # Optional: UI Overlay & Display (if supported)
            try:
                if display_result:
                     cv2.putText(frame, f"{display_result['label']}: {display_result['freshness_index']:.1f} {display_result['grade']}", 
                                 (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
                     cv2.putText(frame, f"Cam Conf: {display_result['cam_freshness']:.1f} Gas: {display_result['gas_fresh']:.1f}", 
                                 (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 0), 1)
                else:
                     cv2.putText(frame, f"Analyzing... ({len(batch_buffer)}/10)", 
                                 (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)

                cv2.imshow("Fruit Detection (Press 'q' to quit)", frame)
                
                key = cv2.waitKey(1) & 0xFF
                if key == ord('q'):
                    break
                elif key == ord('n'):
                    print("Switching camera...")
                    cap.release()
                    current_cam_index += 1
                    cap = cv2.VideoCapture(current_cam_index)
                    if not cap.isOpened():
                         print(f"Camera {current_cam_index} not found, resetting to 0")
                         current_cam_index = 0
                         cap = cv2.VideoCapture(current_cam_index)
            except Exception as e:
                # Headless execution (Raspberry Pi / Docker without X11)
                # Just sleep briefly to avoid hogging CPU
                # print(f"Display error (running headless): {e}") # Uncomment if needed
                time.sleep(0.01)

    finally:
        cap.release()
        socket_client.disconnect()

if __name__ == "__main__":
    main()
