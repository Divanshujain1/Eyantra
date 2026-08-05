

Write-Host "1. Building Docker image for ARM64 (Raspberry Pi)..."
# Using --load is not supported with multi-platform builds on some drivers, but since we are saving it, we just need it in the local library.
# However, standard 'docker build' with --platform works if we don't push.
# We'll use 'docker build' which should store it in the local daemon if possible, or we might need to export it directly.
# Let's try standard build first, assuming desktop-linux driver.
# Force no-cache to ensure code changes are picked up
Write-Host "1. Building Docker image for ARM64 (Raspberry Pi) - NO CACHE..."
docker build --no-cache --platform linux/arm64 -t fruit-detector:latest .

if ($LASTEXITCODE -ne 0) {
    Write-Error "Build failed!"
    exit 1
}

Write-Host "2. Saving Docker image to 'fruit-detector.tar'..."
docker save -o fruit-detector.tar fruit-detector:latest

if ($LASTEXITCODE -ne 0) {
    Write-Error "Save failed!"
    exit 1
}

Write-Host "3. Transferring image to Raspberry Pi (192.168.137.211)..."
scp fruit-detector.tar nitw@192.168.137.211:~/fruit-detector.tar

if ($LASTEXITCODE -ne 0) {
    Write-Error "SCP failed!"
    exit 1
}

Write-Host "4. Cleaning up and Loading image on Raspberry Pi..."
# Remove old image tag to ensure load updates it, load new image
ssh nitw@192.168.137.211 "docker rmi fruit-detector:latest 2>/dev/null; docker load -i ~/fruit-detector.tar"

Write-Host "5. Reinitalizing container..."
# We also need to make sure docker-compose.yml is there
scp docker-compose.yml nitw@192.168.137.211:~/fruit_detection_service/docker-compose.yml
# Force recreate
ssh nitw@192.168.137.211 "cd ~/fruit_detection_service && docker compose down && docker compose up -d --force-recreate"

Write-Host "Deployment Complete! Check the dashboard."
