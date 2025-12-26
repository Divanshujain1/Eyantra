import os
import json
import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, models, transforms
from torch.utils.data import DataLoader

print("Starting improved training...")

def train():
    # ================= CONFIG =================
    DATA_DIR = "data/train"
    BATCH_SIZE = 8        # Safe for CPU
    NUM_EPOCHS = 15       # More epochs = better separation
    LR = 1e-3
    DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {DEVICE}")

    # ============== STRONG AUGMENTATION ==============
    train_transforms = transforms.Compose([
        transforms.Resize((256,256)),
        transforms.RandomResizedCrop(224),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(30),
        transforms.ColorJitter(
            brightness=0.3,
            contrast=0.3,
            saturation=0.3,
            hue=0.05
        ),
        transforms.RandomPerspective(distortion_scale=0.2, p=0.3),
        transforms.ToTensor(),
        transforms.Normalize(
            [0.485,0.456,0.406],
            [0.229,0.224,0.225]
        )
    ])

    if not os.path.exists(DATA_DIR):
        print(f"ERROR: '{DATA_DIR}' not found")
        return

    dataset = datasets.ImageFolder(DATA_DIR, transform=train_transforms)
    loader = DataLoader(
        dataset,
        batch_size=BATCH_SIZE,
        shuffle=True,
        num_workers=0   # Windows safe
    )

    # ============== SAVE CLASS MAP ==============
    class_map = {i: c for i, c in enumerate(dataset.classes)}
    with open("class_map.json", "w") as f:
        json.dump(class_map, f)

    print("Classes detected:", dataset.classes)

    # ============== MODEL =================
    model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)

    # 🔒 FREEZE BACKBONE (CRITICAL FOR SIMILAR FRUITS)
    for param in model.parameters():
        param.requires_grad = False

    # Replace classifier
    model.fc = nn.Sequential(
        nn.Linear(model.fc.in_features, 256),
        nn.ReLU(),
        nn.Dropout(0.4),
        nn.Linear(256, len(dataset.classes))
    )

    model.to(DEVICE)

    # ============== LOSS + OPTIMIZER ==============
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.fc.parameters(), lr=LR)

    # ============== TRAINING LOOP ==============
    print(f"Training on {len(dataset)} images...")
    for epoch in range(NUM_EPOCHS):
        model.train()
        running_loss = 0
        correct = 0
        total = 0

        for i, (inputs, labels) in enumerate(loader):
            inputs, labels = inputs.to(DEVICE), labels.to(DEVICE)

            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item()
            _, preds = outputs.max(1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)

            if i % 10 == 0:
                print(f"Epoch {epoch+1} | Batch {i} | Loss {loss.item():.4f}")

        acc = correct / total
        print(f"==> Epoch {epoch+1} DONE | Loss {running_loss/len(loader):.4f} | Acc {acc:.4f}")

    # ============== SAVE MODEL ==============
    torch.save(model.state_dict(), "image_model.pth")
    print("\n✅ Training complete. Model saved as image_model.pth")

if __name__ == "__main__":
    train()
