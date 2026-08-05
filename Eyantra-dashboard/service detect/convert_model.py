import torch
import torch.nn as nn
import os

# Workaround for torchvision version mismatch
try:
    from torchvision import models
except RuntimeError as e:
    if "operator torchvision::nms does not exist" in str(e):
        print("Bypassing torchvision nms error for classification-only export...")
        # Mocking the problematic operator if needed
        torch.ops.load_library = lambda x: None 
    from torchvision import models

import ai_edge_torch

def convert_to_tflite(checkpoint_path, output_tflite_path, num_classes):
    print(f"Loading checkpoint from: {checkpoint_path}")
    
    # Recreate the model architecture
    model = models.mobilenet_v3_small()
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)
    
    # Load state dict
    checkpoint = torch.load(checkpoint_path, map_location='cpu')
    if 'model_state_dict' in checkpoint:
        model.load_state_dict(checkpoint['model_state_dict'])
    else:
        model.load_state_dict(checkpoint)
    
    model.eval()
    
    # 1. Convert to TFLite using ai-edge-torch
    print("Converting model to TFLite...")
    dummy_input = torch.randn(1, 3, 224, 224)
    edge_model = ai_edge_torch.convert(model, (dummy_input,))
    
    # Export to file
    edge_model.export(output_tflite_path)
    print(f"Successfully created TFLite model at: {output_tflite_path}")

if __name__ == "__main__":
    checkpoint_path = r"e:\divanshu\mobilenetv3s fruit freshness checkpoint.pth"
    output_tflite_path = r"e:\divanshu\fruit_detection_model.tflite"
    num_classes = 22
    
    convert_to_tflite(checkpoint_path, output_tflite_path, num_classes)

if __name__ == "__main__":
    checkpoint_path = r"e:\divanshu\mobilenetv3s fruit freshness checkpoint.pth"
    output_tflite_path = r"e:\divanshu\fruit_detection_model.tflite"
    num_classes = 22 # Derived from the train directory list
    
    convert_to_tflite(checkpoint_path, output_tflite_path, num_classes)
