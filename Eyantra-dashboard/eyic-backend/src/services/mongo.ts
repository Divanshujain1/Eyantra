import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/eyicdb";

export async function connectToMongo() {
  mongoose.set("strictQuery", false);
  await mongoose.connect(MONGO_URI, { });
  console.log("MongoDB connected:", MONGO_URI);
}

export function closeMongo() {
  return mongoose.disconnect();
}
