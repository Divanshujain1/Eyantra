# Fruit Freshness Detection System - Implementation & Deployment Guide

This guide provides a comprehensive overview of the Fruit Detection Service, detailing the `detect.py` implementation, the Docker configuration for Raspberry Pi, and the deployment steps.

---

## 1. System Overview

The Fruit Detection Service is a Python-based application that uses computer vision and (simulated) gas sensor data to determine the freshness of fruits. It runs on a Raspberry Pi, captures images from a USB camera, processes them using a deep learning model (EfficientNet-B0), fuses the result with gas sensor data, and sends the final grade/freshness score to a backend server via WebSocket.

### **Key Features:**
- **Model:** EfficientNet-B0 (Pre-trained on 15 fruit classes).
- **Inputs:** USB Camera (Visual) + Simulated Gas Sensor (MQ135).
- **Processing:** 
  - **Batch Processing:** Analyzes frames in batches of 10 for stability.
  - **Sensor Fusion:** Combines visual confidence with gas readings.
  - **Grading Logic:** Assigns Grade A/B/C or SPOILED based on a fused "Freshness Index".
- **Output:** WebSocket emission to backend + Console Logs.
- **Platform:** Raspberry Pi 4/5 (Dockerized).

---

## 2. Implementation Details (`app/detect.py`)

The core logic resides in `app/detect.py`. Here is a breakdown of its components:

### A. Configuration & Classes
- **Model Path:** Uses `efficientnet b0 fruit freshness checkpoint1.pth`.
- **Classes:** 15 classes including Apple, Banana, Grape, Mango, Orange (Fresh/Rotten/Formalin-mixed).
- **Backend URL:** Configurable via `BACKEND_URL` env var (default: `http://192.168.137.128:4000`).

### B. Helper Functions (Derived from Industry Standards)
1.  **`confidence_calibration(conf)`**: Adjusts raw neural network confidence to be more realistic (calibrated).
2.  **`smooth_gas(value)`**: A moving average filter to reduce noise from the gas sensor readings.
3.  **`gas_freshness(ppm)`**: Converts raw gas PPM values into a 0-100 freshness score.
4.  **`adaptive_weights(cam_conf)`**: Dynamically weights the camera vs. gas sensor input based on the camera's confidence level (Trusts camera more if confidence is high).

### C. Main Detection Loop
1.  **Camera Initialization:** Automatically scans for an available camera (Index 0-3 on Pi).
2.  **Batch Processing:**
    - Collects detection results for **10 frames**.
    - Calculates the **most frequent label** in the batch.
    - Selects the result with the **highest confidence** from that label group.
3.  **Fusion & Grading:**
    - Calculates `Freshness Index` = (Cam_Score * Cam_Weight) + (Gas_Score * Gas_Weight).
    - Assigns **Grade**:
        - **Grade A:** Index >= 85
        - **Grade B:** Index >= 65
        - **Grade C:** Index >= 40
        - **SPOILED:** Index < 40
4.  **Output:** Prints the detailed result to the console and emits to the backend via `socket_client.py`.

---

## 3. Docker Configuration for Raspberry Pi

To ensure the application runs reliably on the Raspberry Pi (ARM64 architecture), we use Docker.

### Dockerfile (`Dockerfile`)
- **Base Image:** `python:3.11-slim-bullseye` (Lightweight, ARM compatible).
- **System Dependencies:** Installs `libgl1`, `libglib2.0-0`, `libsm6`, `libxext6`, `libxrender-dev` (Essential for OpenCV).
- **Python Dependencies:** 
  - `opencv-python-headless`: **CRITICAL** for headless environments (no monitor).
  - `torch`, `torchvision`, `numpy`, `python-socketio`.
- **Execution:** Runs `python detect.py`.

### Docker Compose (`docker-compose.yml`)
- **Build Context:** Builds from the current directory (`build: .`).
- **Privileged Mode:** `privileged: true` (Allows access to USB devices).
- **Devices:** Maps `/dev/video0` and `/dev/video1` to the container for camera access.
- **Network Mode:** `host` (Allows the container to seamlessly communicate with the backend on the host network).
- **Restart Policy:** `always` (Ensures the service restarts if it crashes or the Pi reboots).

---

## 4. Deployment Guide

Follow these steps to deploy the updated code to your Raspberry Pi.

### Prerequisites
- Raspberry Pi with Docker and Docker Compose installed.
- SSH Access to the Pi.
- Source code on your local machine.

### Step 1: Prepare the Code
1.  Ensure `app/detect.py` has the **RP auto-detection** loop uncommented (lines ~144) and the Local System logic commented out.
2.  Ensure `requirements.txt` contains `opencv-python-headless` and **DOES NOT** contain `opencv-python`. (The GUI version causes crashes on headless systems).

### Step 2: Transfer Files
Copy the entire project folder to the Raspberry Pi using `scp`:
```powershell
# Run from your local machine
scp -r "c:\Users\shiva\Downloads\Eyantra-dashboard\service detect\fruit_detection_service" nitw@192.168.137.211:/home/nitw/
```

### Step 3: Build and Run on Pi
1.  **SSH into the Pi:**
    ```powershell
    ssh nitw@192.168.137.211
    ```
2.  **Navigate to the directory:**
    ```bash
    cd ~/fruit_detection_service
    ```
3.  **Verify Requirements (Crucial Step):**
    Check `requirements.txt` to ensure no conflicting libraries exist:
    ```bash
    nano requirements.txt
    ```
    *Delete the line `opencv-python` if it exists. Keep `opencv-python-headless`. Save with Ctrl+O, Enter, Ctrl+X.*

4.  **Build and Start the Container:**
    ```bash
    docker compose up --build -d
    ```
    *(The `--build` flag ensures the image is recreated with the latest code changes)*.

### Step 4: Verification & Troubleshooting
1.  **View Logs:**
    ```bash
    docker compose logs -f
    ```
2.  **Success Indicators:**
    - You should see `Successfully opened camera at index 0`.
    - You should see logs like:
      ```
      --------------------------------------------------
      Batch Result (Buffer: 10)
      Object: Apple Fresh
      Camera Freshness : 91.1
      Gas Freshness    : 50.0
      FINAL INDEX      : 74.7 (GRADE B)
      ```
3.  **Common Issues:**
    - **Camera turning on/off:** This indicates a crash loop. Often caused by `qt.qpa.xcb` error. **Fix:** Remove `opencv-python` from `requirements.txt` and rebuild.
    - **Connection Refused:** Check if `BACKEND_URL` in `docker-compose.yml` matches your backend's IP address.

---
**Maintenance:**
To update the code in the future, simply edit the files locally, `scp` them to the Pi, and run `docker compose up --build -d` again.
