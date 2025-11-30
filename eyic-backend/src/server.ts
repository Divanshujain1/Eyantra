import http from "http";
import { Server as SocketIOServer } from "socket.io";
import app from "./app";
import { connectToMongo } from "./services/mongo";
import dotenv from "dotenv";
dotenv.config();

const PORT = Number(process.env.PORT || 4000);
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: { origin: "http://localhost:8080",
    methods: ["GET", "POST"]
   }
});
io.on("connection", socket => {
  console.log("Socket connected:", socket.id);
});

export const socketServer = io;

async function start() {
  await connectToMongo();
  server.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
  });
}

start().catch(err => {
  console.error("Failed to start", err);
  process.exit(1);
});
