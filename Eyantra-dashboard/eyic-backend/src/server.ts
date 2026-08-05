import http from "http";
import { Server as SocketIOServer } from "socket.io";
import app from "./app";
import { connectToMongo } from "./services/mongo";
import { Reading } from "./models/Reading";
import dotenv from "dotenv";
dotenv.config();

const PORT = Number(process.env.PORT || 4000);
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  maxHttpBufferSize: 5e6, // 5 MB for base64 images
});

io.on("connection", socket => {
  console.log("Socket connected:", socket.id);

  socket.on("fruit_detected", async (data) => {
    console.log(`Fruit Detection from ${socket.id}: ${data.label} (${(data.confidence * 100).toFixed(1)}%) ${data.grade}`);

    // Build the payload to broadcast to frontends
    const broadcastData = {
      label: data.label,
      confidence: data.confidence,
      grade: data.grade || "UNKNOWN",
      freshness_index: data.freshness_index || 0,
      sensors: data.sensors || {},
      image: data.image || null, // base64 JPEG
      timestamp: data.timestamp || Date.now() / 1000,
      deviceId: data.deviceId || "raspi-fruit-cam-01",
    };

    // Broadcast to all connected frontend clients
    socket.broadcast.emit("fruit_update", broadcastData);

    // Save to MongoDB
    try {
      const sensorFields: Record<string, number | string | boolean> = {
        label: data.label,
        confidence: data.confidence,
        grade: data.grade || "UNKNOWN",
        freshness_index: data.freshness_index || 0,
      };

      // Add BME688 sensor fields if present
      if (data.sensors) {
        if (data.sensors.temperature != null) sensorFields.temperature = data.sensors.temperature;
        if (data.sensors.humidity != null) sensorFields.humidity = data.sensors.humidity;
        if (data.sensors.pressure != null) sensorFields.pressure = data.sensors.pressure;
        if (data.sensors.gas_resistance != null) sensorFields.gas_resistance = data.sensors.gas_resistance;
      }

      const readingDoc = new Reading({
        deviceId: data.deviceId || "raspi-fruit-cam-01",
        timestamp: new Date((data.timestamp || Date.now() / 1000) * 1000),
        sensors: sensorFields,
        meta: {
          hasImage: !!data.image,
          source: "raspberry_pi",
        },
      });

      await readingDoc.save();

      // Also emit reading:new for any existing reading listeners
      io.emit("reading:new", {
        id: readingDoc._id,
        deviceId: readingDoc.deviceId,
        timestamp: readingDoc.timestamp,
        sensors: readingDoc.sensors,
        hasImage: !!data.image,
      });
    } catch (err) {
      console.error("Failed to save fruit detection to DB:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

export const socketServer = io;

async function start() {
  await connectToMongo();
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on 0.0.0.0:${PORT}`);
  });
}

start().catch(err => {
  console.error("Failed to start", err);
  process.exit(1);
});
