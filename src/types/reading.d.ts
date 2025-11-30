// src/types/reading.ts
import type { ObjectId } from "bson";


export type SensorReading = {
  _id: string;
  deviceId: string;
  timestamp: string; // ISO string
  sensors: Record<string, number | string | boolean | null>;
  imageFileId?: string | null;
  meta?: Record<string, unknown>;
  // createdAt/updatedAt may exist if you used timestamps in mongoose
  createdAt?: string;
  updatedAt?: string;
};
