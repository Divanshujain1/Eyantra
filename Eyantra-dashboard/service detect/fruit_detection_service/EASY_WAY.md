# The Easy Way: Native Raspberry Pi Deployment (No Docker)

This guide provides the fastest native method to run `cuu.py` on your Raspberry Pi without using Docker, directly addressing the common "Illegal Instruction" crash caused by incompatible PyTorch versions.

## Step 1: Copy Project Files to the Pi
If you haven't already, ensure the required files (`cuu.py`, `class_names.json`, and `best_spoilage_model.pth`) are on your Raspberry Pi.
You can open PowerShell on your Windows laptop and run the following (assuming your Pi's IP is `10.11.139.11` and user is `aditi1234`):

```powershell
# Create the directory on the Pi
ssh aditi1234@10.11.139.11 "mkdir -p ~/fruit_app"

# Secure copy the files to the Pi
scp app/cuu.py app/best_spoilage_model.pth app/class_names.json aditi1234@10.11.139.11:~/fruit_app/
```

## Step 2: Remove the Broken PyTorch Version
If you previously installed a version of PyTorch that causes an `Illegal instruction` error when running the code, you must uninstall it first.

Log into your Raspberry Pi terminal and run:
```bash
pip3 uninstall -y torch torchvision --break-system-packages
```

## Step 3: Install a Raspberry Pi-Compatible PyTorch Version
The `Illegal instruction` error occurs because standard `pip` downloads PyTorch binaries built for newer CPU architectures. We must install a version explicitly built for the Pi's ARM structure.

### Option A: Install via the System Package Manager (Most Reliable)
Raspberry Pi OS provides perfectly compiled, stable versions of PyTorch in its official repositories. Run these commands:
```bash
sudo apt-get update
sudo apt-get install -y python3-torch python3-torchvision
```

### Option B: Install the Official CPU-only Wheel (Fallback)
If Option A does not work, force `pip` to pull the CPU-only library, which avoids the architecture mismatch:
```bash
pip3 install torch torchvision --index-url https://download.pytorch.org/whl/cpu --break-system-packages --no-cache-dir
```

## Step 4: Install Remaining Dependencies
Install the rest of the required Python libraries needed to run the script:
```bash
pip3 install numpy smbus2 RPLCD bme680 RPi.GPIO Pillow --break-system-packages --no-cache-dir
```

## Step 5: Run the Detection Script!
Make sure your Logitech webcam is plugged into a USB port on the Raspberry Pi.
Navigate to the directory where you copied the files and run the script:

```bash
cd ~/fruit_app
python3 cuu.py
```

You should see `✅ Model Loaded!` in the console, followed by the live detection output from your camera.
cd /home/aditi1234/fruit_app
cd 
/home/aditi1234/fruit_app




1. Copy files to Pi (replace PI_IP with the new Pi IP)
cd "d:\Eyantra-dashboard\Eyantra-dashboard\service detect\fruit_detection_service"
scp app/cuu.py app/best_spoilage_model.pth app/class_names.json aditi1234@PI_IP:~/fruit_app/
# 2. SSH into Pi and install deps + run
ssh aditi1234@PI_IP
pip3 install python-socketio[client] websocket-client Pillow --break-system-packages --no-cache-dir
cd ~/fruit_app
BACKEND_URL=http://10.111.74.243:4000 python3 cuu.py




BACKEND_URL=http://10.11.139.243:4000 python3 cuu.py  //divanshu











final 

sudo apt-get update && sudo apt-get install -y python3-torch python3-torchvision

pip3 install numpy smbus2 RPLCD bme680 RPi.GPIO Pillow python-socketio
[client] websocket-client opencv-python-headless --break-system-packages --no-cache-dir


cd ~/fruit_app
BACKEND_URL=http://YOUR_LAPTOP_IP:4000 python3 cuu.py
