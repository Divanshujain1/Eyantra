# Deploy JUST the cuu.py model to Raspberry Pi

$PI_IP = "10.11.139.11"
$PI_USER = "aditi1234"
$PI_PASS = "aditi1234"

Write-Host "1. Building specific 'cuu' Docker image for Raspberry Pi..." -ForegroundColor Cyan
docker build -f Dockerfile.cuu --platform linux/arm64 -t cuu-detector:latest .

if ($LASTEXITCODE -ne 0) {
    Write-Error "Build failed!"
    exit 1
}

Write-Host "2. Saving Docker image to 'cuu-detector.tar'..." -ForegroundColor Cyan
docker save -o cuu-detector.tar cuu-detector:latest

if ($LASTEXITCODE -ne 0) {
    Write-Error "Save failed!"
    exit 1
}

Write-Host "3. Transferring files to Raspberry Pi ($PI_IP)..." -ForegroundColor Cyan
Write-Host "NOTE: You will be prompted for the password ('$PI_PASS') multiple times." -ForegroundColor Yellow

# Copy tarball
scp cuu-detector.tar ${PI_USER}@${PI_IP}:~/cuu-detector.tar

# Copy compose
scp docker-compose.cuu.yml ${PI_USER}@${PI_IP}:~/docker-compose.cuu.yml

Write-Host "4. Loading image and starting container on Raspberry Pi..." -ForegroundColor Cyan
ssh ${PI_USER}@${PI_IP} "docker rmi cuu-detector:latest 2>/dev/null; docker load -i ~/cuu-detector.tar; docker compose -f docker-compose.cuu.yml down; docker compose -f docker-compose.cuu.yml up -d --force-recreate"

Write-Host "5. Deployment Complete! Fetching logs..." -ForegroundColor Green
ssh ${PI_USER}@${PI_IP} "docker compose -f docker-compose.cuu.yml logs -f"
