# Fruit Detection Service Integration Guide

This document outlines the changes required to connect the Fruit Detection Service (running on Raspberry Pi) to the `eyic-backend` and display data on the `eyic-frontend`.

## 1. Backend Changes (`eyic-backend`)

The backend is already set up with Socket.IO but needs to listen for the specific `fruit_detected` event.

### File: `src/server.ts`

Locate the `io.on("connection", ...)` block and add the event listener.

```typescript
// src/server.ts

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // --- ADD THIS BLOCK ---
  socket.on("fruit_detected", async (data) => {
    console.log("Fruit Detection Received:", data);

    // 1. Broadcast specific event to frontend
    socket.broadcast.emit("fruit_update", data);

    // 2. (Optional) Save to MongoDB using your Reading model
    try {
      // You might need to import Reading at the top:
      // import { Reading } from "./models/Reading";
      
      /*
      await Reading.create({
        deviceId: "fruit-cam-01",
        timestamp: new Date(data.timestamp * 1000), // Convert Python seconds to JS ms
        sensors: {
          label: data.label,
          confidence: data.confidence
        }
      });
      */
    } catch (err) {
      console.error("Failed to save fruit detection:", err);
    }
  });
  // ----------------------
});
```

## 2. Frontend Changes (`eyic-frontend`)

### Step A: Update Socket API (`src/api/socket.ts`)

Add a helper to listen for `fruit_update` events.

```typescript
// src/api/socket.ts

// ... existing imports ...

export function onFruitUpdate(fn: (data: any) => void): void {
  socket.on("fruit_update", fn);
}

export function offFruitUpdate(fn?: (data: any) => void): void {
  if (fn) {
    socket.off("fruit_update", fn);
  } else {
    socket.off("fruit_update");
  }
}
```

### Step B: Create Display Component

Create `src/components/dashboard/FruitDetection.tsx`:

```tsx
import React, { useEffect, useState } from 'react';
import { onFruitUpdate, offFruitUpdate } from '../../api/socket';

interface FruitData {
  label: string;
  confidence: number;
  timestamp: number;
}

const FruitDetection: React.FC = () => {
  const [data, setData] = useState<FruitData | null>(null);

  useEffect(() => {
    const handleUpdate = (newData: FruitData) => {
      setData(newData);
    };

    onFruitUpdate(handleUpdate);
    return () => offFruitUpdate(handleUpdate);
  }, []);

  if (!data) return <div className="p-4 text-gray-500">No fruit detected yet...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4 text-gray-800">Freshness Detector</h3>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-semibold text-blue-600">{data.label}</p>
          <p className="text-sm text-gray-500">
            Confidence: {(data.confidence * 100).toFixed(1)}%
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">
            {new Date(data.timestamp * 1000).toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FruitDetection;
```

## 3. Raspberry Pi Configuration (`service detect`)

The Python script defaults to port `5000` but your backend runs on port `4000` (from `eyic-backend/.env` or default).

### File: `fruit_detection_service/app/detect.py`

You must ensure `BACKEND_URL` is correct.

**Option A: Set Environment Variable (Recommended)**
Run the script with the environment variable set:
```bash
# Linux/Mac
export BACKEND_URL="http://<YOUR_PC_IP>:4000"
python3 detect.py

# Windows Powershell
$env:BACKEND_URL="http://<YOUR_PC_IP>:4000"
python detect.py
```

**Option B: Modify Code Directly**
Change line 12 in `detect.py`:
```python
# Change 5000 to 4000 (or your actual backend port)
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:4000") 
```

**Note:** Replace `<YOUR_PC_IP>` with the actual local IP address of the machine running `eyic-backend` if the Raspberry Pi is a separate device. If testing locally, `localhost` is fine.
