import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import readingsRouter from "../src/routes/reading";
import imagesRouter from "../src/routes/images";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "5mb" })); // payload limit
app.use(morgan("dev"));

app.get("/", (req, res) => res.json({ ok: true, service: "eyic-backend" }));

app.use("/api/readings", readingsRouter);
app.use("/api/images", imagesRouter);

export default app;
