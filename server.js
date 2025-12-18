const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

const rooms = new Map();
const canvasState = new Map();

io.on("connection", socket => {
  socket.on("join-project", projectId => {
    const roomId = projectId || "default";
    socket.join(roomId);

    if (!rooms.has(roomId)) rooms.set(roomId, new Set());
    const roomSet = rooms.get(roomId);

    if (roomSet.size >= 2) {
      socket.emit("room-full");
      socket.leave(roomId);
      return;
    }

    roomSet.add(socket.id);
    socket.data.roomId = roomId;

    if (roomSet.size === 2) {
      io.to(roomId).emit("start");
    } else {
      socket.emit("waiting");
    }

    const saved = canvasState.get(roomId);
    if (saved) socket.emit("canvas-data", saved);
  });

  socket.on("draw", payload => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    socket.to(roomId).emit("draw", payload);
  });

  socket.on("save-canvas", data => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    canvasState.set(roomId, data);
  });

  socket.on("clear-canvas", () => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    canvasState.delete(roomId);
    io.to(roomId).emit("clear-canvas");
  });

  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    const roomSet = rooms.get(roomId);
    if (!roomSet) return;
    roomSet.delete(socket.id);
    io.to(roomId).emit("partner-left");
    if (roomSet.size === 0) {
      rooms.delete(roomId);
      canvasState.delete(roomId);
    }
  });
});

server.listen(PORT);