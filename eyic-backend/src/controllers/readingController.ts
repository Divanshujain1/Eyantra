import { Request, Response } from "express";
import mongoose from "mongoose";
import { Reading } from "../models/Reading";
import { socketServer } from "../server";
import { GridFSBucket } from "mongodb";

function getGridFSBucket() {
  const db = mongoose.connection.db;
  return new GridFSBucket(db, { bucketName: "images" });
}

export async function createReading(req: Request, res: Response) {
  try {
    // Accept either JSON body OR multipart/form-data (for file)
    // If JSON, expect: { deviceId, timestamp, sensors, meta }
    const isMultipart = !!req.file;
    const payload = isMultipart ? req.body : req.body;

    const deviceId = payload.deviceId || payload.deviceId?.toString();
    const timestamp = payload.timestamp ? new Date(payload.timestamp) : new Date();
    const sensors = payload.sensors ? (typeof payload.sensors === "string" ? JSON.parse(payload.sensors) : payload.sensors) : {};
    const meta = payload.meta ? (typeof payload.meta === "string" ? JSON.parse(payload.meta) : payload.meta) : {};

    if (!deviceId) return res.status(400).json({ error: "deviceId required" });

    let imageFileId: mongoose.Types.ObjectId | undefined;

    if (req.file) {
      const bucket = getGridFSBucket();
      const readable = new (require("stream").Readable)();
      readable._read = () => {};
      readable.push(req.file.buffer);
      readable.push(null);

      const uploadStream = bucket.openUploadStream(req.file.originalname || "image.jpg", {
        contentType: req.file.mimetype
      });

      await new Promise((resolve, reject) => {
        readable.pipe(uploadStream)
          .on("error", reject)
          .on("finish", () => {
            imageFileId = uploadStream.id;
            resolve(null);
          });
      });
    }

    const readingDoc = new Reading({
      deviceId,
      timestamp,
      sensors,
      imageFileId: imageFileId || undefined,
      meta
    });

    
    const ttlDays = process.env.TTL_DAYS ? parseInt(process.env.TTL_DAYS) : undefined;
    if (ttlDays && ttlDays > 0) {
      (readingDoc as any).expireAt = new Date(Date.now() + ttlDays * 24 * 3600 * 1000);
    }

    await readingDoc.save();

    // Emit realtime update
    socketServer.emit("reading:new", {
      id: readingDoc._id,
      deviceId: readingDoc.deviceId,
      timestamp: readingDoc.timestamp,
      sensors: readingDoc.sensors,
      hasImage: !!readingDoc.imageFileId
    });

    res.status(201).json({ id: readingDoc._id });
  } catch (err) {
    console.error("createReading err:", err);
    res.status(500).json({ error: "internal" });
  }
}

export async function getReadings(req: Request, res: Response) {
  try {
    const { deviceId, limit = "50", page = "0", withImage } = req.query;
    const q: any = {};
    if (deviceId) q.deviceId = deviceId;
    const l = Math.min(1000, parseInt(limit as string || "50"));
    const p = Math.max(0, parseInt(page as string || "0"));
    const docs = await Reading.find(q)
      .sort({ timestamp: -1 })
      .skip(p * l)
      .limit(l)
      .lean()
      .exec();

    // optionally remove sensors heavy fields or image binary
    res.json({ ok: true, count: docs.length, readings: docs });
  } catch (err) {
    console.error("getReadings err:", err);
    res.status(500).json({ error: "internal" });
  }
}

export async function getReadingById(req: Request, res: Response) {
  try {
    const id = req.params.id;
    const doc = await Reading.findById(id).lean().exec();
    if (!doc) return res.status(404).json({ error: "not found" });
    res.json(doc);
  } catch (err) {
    console.error("getReadingById err:", err);
    res.status(500).json({ error: "internal" });
  }
}
