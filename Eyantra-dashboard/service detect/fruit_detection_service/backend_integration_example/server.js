/**
 * BACKEND INTEGRATION EXAMPLE (Node.js)
 * 
 * Add this to your existing Node.js backend server.
 * This script handles incoming detection events from the Raspberry Pi
 * and broadcasts them to all connected React clients.
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Adjust this to your React app's URL
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('A client connected:', socket.id);

    // Listen for detection events from the Raspberry Pi
    socket.on('fruit_detected', (data) => {
        console.log('Detection Received:', data.label, data.confidence);

        // Broadcast to all other clients (React Frontend)
        socket.broadcast.emit('fruit_update', data);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Socket.io Server running on port ${PORT}`);
});
