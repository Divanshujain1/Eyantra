# ====================================================
# Deploy cuu.py to Raspberry Pi with Socket.IO support
# Run this from PowerShell on your Windows laptop
# ====================================================

# Configuration - EDIT THESE
$PI_USER = "aditi1234"
$PI_IP   = "10.111.74.11"
$PI_DIR  = "~/fruit_app"

# Get your laptop's current IP address (to set as BACKEND_URL on the Pi)
$LAPTOP_IP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notmatch "Loopback" -and $_.IPAddress -notmatch "^169" } | Select-Object -First 1).IPAddress
Write-Host "Your laptop IP: $LAPTOP_IP" -ForegroundColor Cyan
Write-Host "Raspberry Pi:   $PI_USER@$PI_IP" -ForegroundColor Cyan
Write-Host ""

# Step 1: Copy updated files to Pi
Write-Host "=== Step 1: Copying files to Pi ===" -ForegroundColor Green
ssh ${PI_USER}@${PI_IP} "mkdir -p $PI_DIR"
scp "app/cuu.py" "app/best_spoilage_model.pth" "app/class_names.json" "req_cuu.txt" "${PI_USER}@${PI_IP}:${PI_DIR}/"

# Step 2: Install Socket.IO dependencies on Pi
Write-Host "`n=== Step 2: Installing dependencies on Pi ===" -ForegroundColor Green
ssh ${PI_USER}@${PI_IP} "pip3 install python-socketio[client] websocket-client Pillow --break-system-packages --no-cache-dir"

# Step 3: Run cuu.py on Pi with BACKEND_URL pointing to your laptop
Write-Host "`n=== Step 3: Starting cuu.py on Pi ===" -ForegroundColor Green
Write-Host "BACKEND_URL will be set to: http://${LAPTOP_IP}:4000" -ForegroundColor Yellow
ssh ${PI_USER}@${PI_IP} "cd $PI_DIR && BACKEND_URL=http://${LAPTOP_IP}:4000 python3 cuu.py"
