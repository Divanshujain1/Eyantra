# Dockerfile for Raspberry Pi Fruit Detection
# Targeted for ARM64 (Raspberry Pi 4/5) with Python 3.11

FROM python:3.11-slim-bullseye

# Install system dependencies
# libgl1 and libglib2.0-0 are critical for opencv even if headless
RUN apt-get update --allow-releaseinfo-change && apt-get install -y \
    libgl1 \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libv4l-dev \
    gcc \
    python3-dev \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean \
    && apt-get autoremove -y

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
# This copies everything from the local 'app' directory to the container's '/app' directory
COPY app/ .

# Explicitly copy model if it's not in app folder (it seems it is, but just in case)
# COPY model.pth . 

# Set environment variable for backend URL (can be overridden in docker-compose)
ENV BACKEND_URL=http://192.168.137.128:4000

CMD ["python", "detect.py"]
