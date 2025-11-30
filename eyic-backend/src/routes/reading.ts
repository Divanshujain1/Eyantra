
import express from "express";
import multer from "multer";
import { createReading, getReadings, getReadingById } from "../controllers/readingController";

const router = express.Router();

// multer for multipart form (images). We'll use memoryStorage here.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post("/", upload.single("image"), createReading);
router.get("/", getReadings);
router.get("/:id", getReadingById);

export default router;
