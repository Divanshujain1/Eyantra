# How to Run Fruit Detection ML on Raspberry Pi 4

This guide provides step-by-step instructions on deploying and running the fruit freshness detection machine learning model on a Raspberry Pi 4 using Docker. Ensure that your Raspberry Pi has Docker installed.

## Step 1: Prepare the Code Locally

Before transferring the code to the Raspberry Pi, you need to configure the camera settings inside the `app/detect.py` file to ensure the Pi uses the correct underlying webcam (typically index 0).

1. Open `app/detect.py` in your editor.
2. Locate the camera initialization logic (around line ~144) and make sure the Raspberry Pi auto-detection block is **uncommented**, while the Local System mode is **commented out**. 

It should look like this:
```python
if cap is None:
    # RP auto-detection (Uncommented for Pi)
    for index in [0, 1, 2, 3]:
        print(f"Checking camera index {index}...")
        cap = cv2.VideoCapture(index)
        if cap.isOpened():
            print(f"Successfully opened camera at index {index}")
            current_cam_index = index 
            break
        cap.release()

    # Local System Camera Auto-detection (Commented out for Pi)
    # print("Scanning for cameras (Local System Mode)...")
    # ...
```

## Step 2: Verify the Library Requirements

For headless (no GUI) environments like a Raspberry Pi running Docker, it's critical to avoid using the standard `opencv-python` library, as it requires GUI backends.

1. Open `requirements.txt` in the root folder.
2. Ensure you have `opencv-python-headless` instead of `opencv-python`. Delete the `opencv-python` line if it exists.

## Step 3: Verify the Backend Configuration

1. Open `docker-compose.yml`.
2. Find the `BACKEND_URL` under the environment variables section.
3. Ensure it points to the correct IP Address where your backend Node.js WebSocket is running (e.g., `http://192.168.137.128:4000` or whatever your local backend IP is).

## Step 4: Transfer Files to the Raspberry Pi

Ensure your Pi is powered on and connected to the same network. Open a terminal (like PowerShell) on your computer and execute the following `scp` command to transfer the entire directory to the Pi.

*Note: Replace the IP address `192.168.137.211` and the username `nitw` if yours differ.*

```powershell
# Copy from Windows to Raspberry Pi
scp -r "d:\Eyantra-dashboard\Eyantra-dashboard\service detect\fruit_detection_service" nitw@192.168.137.211:/home/nitw/
```

## Step 5: SSH into the Raspberry Pi

Log into your Raspberry Pi terminal via SSH. Provide the password when prompted.

```powershell
ssh nitw@192.168.137.211
```

## Step 6: Build and Run the Docker Container

Once inside the Pi, navigate to the directory where you copied the code and start the Docker container. This will automatically install dependencies and run the ML script.

```bash
# Navigate to the copied folder
cd /home/nitw/fruit_detection_service

# Build the container (this might take a few minutes the first time) and run in the background
docker compose up --build -d
```

## Step 7: Monitor Logs and Verify

Wait a minute or two for the model to load, and then check the logs to verify it is detecting frames correctly and not looping or crashing.

```bash
# Watch the live logs
docker compose logs -f
```

**What to look for in the logs:**
*   Success messages opening the camera: `Successfully opened camera at index 0`
*   Inference results printing batches: `FINAL INDEX : 74.7 (GRADE B)`
*   Successful WebSocket connections to your backend!

If you need to stop the service at any point, run:
```bash
docker compose down
```
