# Deploy cuu.py to Raspberry Pi via Docker

$PI_IP = "10.11.139.11"
$PI_USER = "aditi1234"
$PI_PASS = "aditi1234"

Write-Host "1. Building Docker image for ARM64 (Raspberry Pi)..." -ForegroundColor Cyan
docker build --no-cache --platform linux/arm64 -t fruit-detector:latest .

if ($LASTEXITCODE -ne 0) {
    Write-Error "Build failed!"
    exit 1
}

Write-Host "2. Saving Docker image to 'fruit-detector.tar'..." -ForegroundColor Cyan
docker save -o fruit-detector.tar fruit-detector:latest

if ($LASTEXITCODE -ne 0) {
    Write-Error "Save failed!"
    exit 1
}

# Ensure sshpass is available or rely on SSH keys. Since password is provided,
# we will use scp and ssh which might prompt for password if keys aren't set up.
Write-Host "3. Transferring files to Raspberry Pi ($PI_IP)..." -ForegroundColor Cyan
Write-Host "NOTE: You will be prompted for the password ('$PI_PASS') multiple times if SSH keys are not set up." -ForegroundColor Yellow

# Copy tarball
scp fruit-detector.tar ${PI_USER}@${PI_IP}:~/fruit-detector.tar

# Copy docker-compose
scp docker-compose.yml ${PI_USER}@${PI_IP}:~/docker-compose.yml

Write-Host "4. Loading image and starting container on Raspberry Pi..." -ForegroundColor Cyan
ssh ${PI_USER}@${PI_IP} "docker rmi fruit-detector:latest 2>/dev/null; docker load -i ~/fruit-detector.tar; docker compose down; docker compose up -d --force-recreate"

Write-Host "5. Deployment Complete! Fetching logs..." -ForegroundColor Green
ssh ${PI_USER}@${PI_IP} "docker compose logs -f"
