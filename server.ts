import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // Game state management
  const rooms = new Map();

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join-room", ({ roomId, characterConfig, profile }) => {
      socket.join(roomId);
      
      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          players: [],
          gameState: "WAITING"
        });
      }

      const room = rooms.get(roomId);
      const playerIndex = room.players.length;

      if (playerIndex < 2) {
        const player = {
          id: socket.id,
          index: playerIndex + 1,
          characterConfig,
          profile
        };
        room.players.push(player);
        
        socket.emit("player-assigned", { playerIndex: playerIndex + 1 });

        if (room.players.length === 2) {
          room.gameState = "PLAYING";
          io.to(roomId).emit("game-start", {
            p1: room.players[0].characterConfig,
            p2: room.players[1].characterConfig,
            p1Profile: room.players[0].profile,
            p2Profile: room.players[1].profile
          });
        } else {
          io.to(roomId).emit("waiting-for-opponent");
        }
      } else {
        socket.emit("room-full");
      }
    });

    socket.on("game-input", ({ roomId, input, playerIndex }) => {
      socket.to(roomId).emit("opponent-input", { input, playerIndex });
    });

    socket.on("game-state-sync", ({ roomId, state, playerIndex }) => {
      // Only P1 sends authoritative state sync for now to keep it simple
      if (playerIndex === 1) {
        socket.to(roomId).emit("state-sync", state);
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      // Clean up rooms
      for (const [roomId, room] of rooms.entries()) {
        const playerIdx = room.players.findIndex(p => p.id === socket.id);
        if (playerIdx !== -1) {
          room.players.splice(playerIdx, 1);
          io.to(roomId).emit("opponent-disconnected");
          if (room.players.length === 0) {
            rooms.delete(roomId);
          }
          break;
        }
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
