import express from "express";
import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";

const router = express.Router();

function getBucket() {
  const db = mongoose.connection.db;
  return new GridFSBucket(db, { bucketName: "images" });
}

router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.status(400).send("id required");
    const _id = new mongoose.Types.ObjectId(id);
    const bucket = getBucket();

    const download = bucket.openDownloadStream(_id);
    res.setHeader("Content-Disposition", `inline; filename="${id}.jpg"`);
    download.pipe(res).on("error", (err: any) => {
      console.error("gridfs download err:", err);
      res.status(404).end();
    });
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

export default router;
