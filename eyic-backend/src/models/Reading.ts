
import mongoose, { Schema, Document } from "mongoose";

export interface ISensorReading extends Document {
  deviceId: string;
  timestamp: Date;
  sensors: Record<string, number | string | boolean>;
  imageFileId?: mongoose.Types.ObjectId | null;
  meta?: Record<string, any>;
  // optional expireAt for TTL support
  expireAt?: Date | null;
}

const ReadingSchema = new Schema<ISensorReading>(
  {
    deviceId: { type: String, required: true, index: true },
    timestamp: { type: Date, required: true, index: true },
    sensors: { type: Schema.Types.Mixed, required: true },
    imageFileId: { type: Schema.Types.ObjectId, required: false },
    meta: { type: Schema.Types.Mixed },
    // define expireAt in the base schema so TypeScript knows it exists
    expireAt: { type: Date, required: false, default: undefined },
  },
  { timestamps: true }
);

// TTL index: create only if TTL_DAYS env is set to a positive integer
const ttlDays = process.env.TTL_DAYS ? parseInt(process.env.TTL_DAYS, 10) : undefined;
if (ttlDays && ttlDays > 0) {
  // index expireAt so MongoDB's TTL monitor will remove documents when expireAt is reached
  ReadingSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });
}

export const Reading = mongoose.model<ISensorReading>("Reading", ReadingSchema);
