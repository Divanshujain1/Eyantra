# Ultimate 1-Click Deployment Script for Raspberry Pi (ARM64)
$PI_IP = "10.11.139.11"
$PI_USER = "aditi1234"

Write-Host "1. Building Multi-Arch (ARM64) Image locally..." -ForegroundColor Cyan
# Buildx handles the correct architecture explicitly
docker buildx build --platform linux/arm64 -t cuu-detector:latest -f Dockerfile.cuu .

if ($LASTEXITCODE -ne 0) { Write-Error "Build failed!"; exit 1 }

Write-Host "2. Streaming Image directly to Raspberry Pi over SSH..." -ForegroundColor Cyan
# This streams the image directly into Pi's Docker (No huge tarball files saved to disk!)
docker save cuu-detector:latest | ssh ${PI_USER}@${PI_IP} "docker load"

Write-Host "3. Transferring Configuration..." -ForegroundColor Cyan
scp docker-compose.cuu.yml ${PI_USER}@${PI_IP}:~/docker-compose.cuu.yml

Write-Host "4. Restarting the Container on Pi..." -ForegroundColor Cyan
ssh ${PI_USER}@${PI_IP} "docker compose -f ~/docker-compose.cuu.yml down; docker compose -f ~/docker-compose.cuu.yml up -d --force-recreate"

Write-Host "5. Attachment Successful - Live Logs:" -ForegroundColor Green
ssh ${PI_USER}@${PI_IP} "docker compose -f ~/docker-compose.cuu.yml logs -f"
