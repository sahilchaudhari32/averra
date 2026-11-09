import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config(); // fallback

import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./src/models/user.model.js";
import Session from "./src/models/session.model.js";
import { conversationService } from "./src/services/conversation.service.js";
import { notificationService } from "./src/services/notification.service.js";

const PORT = process.env.PORT || 5000;

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      return callback(null, true);
    },
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

// Socket.IO authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || "replace_with_a_long_random_secret_in_production");
    const user = await User.findById(decoded.userId).select("-passwordHash");
    if (!user) {
      return next(new Error("User not found"));
    }

    socket.userId = user._id.toString();
    socket.user = user;
    next();
  } catch (error) {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  console.log(`[Socket] User connected: ${socket.userId}`);

  // Join user's personal room for notifications
  socket.join(`user:${socket.userId}`);

  // Join conversation rooms
  socket.on("join_conversation", (conversationId) => {
    socket.join(`conversation:${conversationId}`);
    console.log(`[Socket] User ${socket.userId} joined conversation ${conversationId}`);
  });

  socket.on("leave_conversation", (conversationId) => {
    socket.leave(`conversation:${conversationId}`);
  });

  // New message event
  socket.on("send_message", async (data) => {
    try {
      const { conversationId, content, messageType = "text", imageUrl, imagePublicId } = data;
      const message = await conversationService.sendMessage({
        conversationId,
        senderId: socket.userId,
        content,
        messageType,
        imageUrl,
        imagePublicId,
      });

      // Broadcast to conversation room
      io.to(`conversation:${conversationId}`).emit("new_message", message);

      // Notify participants
      const conversation = await conversationService.getConversationById(conversationId, socket.userId);
      conversation.participants.forEach((participant) => {
        const participantId = participant._id || participant;
        if (participantId.toString() !== socket.userId) {
          io.to(`user:${participantId}`).emit("new_message_notification", {
            conversationId,
            senderId: socket.userId,
            senderName: socket.user.name,
            message: content,
          });
        }
      });
    } catch (error) {
      socket.emit("message_error", { message: error.message });
    }
  });

  // Mark messages as read
  socket.on("mark_read", async ({ conversationId, userId }) => {
    try {
      await conversationService.markMessagesAsRead({ conversationId, userId });
      io.to(`conversation:${conversationId}`).emit("messages_read", { conversationId, userId });
    } catch (error) {
      socket.emit("read_error", { message: error.message });
    }
  });

  // Typing indicator
  socket.on("typing", ({ conversationId, isTyping }) => {
    socket.to(`conversation:${conversationId}`).emit("typing", {
      userId: socket.userId,
      userName: socket.user.name,
      isTyping,
    });
  });

  socket.on("disconnect", () => {
    console.log(`[Socket] User disconnected: ${socket.userId}`);
  });
});

import os from "os";

const getLocalIpAddresses = () => {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        addresses.push({ name, address: iface.address });
      }
    }
  }
  return addresses;
};

const startServer = async () => {
  try {
    await connectDB();
    httpServer.listen(PORT, "0.0.0.0", () => {
      console.log(`=======================================================`);
      console.log(` AVERRA BACKEND SERVER RUNNING`);
      console.log(` Local:            http://localhost:${PORT}`);
      const ips = getLocalIpAddresses();
      ips.forEach(({ name, address }) => {
        console.log(` Mobile (${name}): http://${address}:${PORT}/api/v1`);
      });
      console.log(` Socket.IO:        Enabled on port ${PORT}`);
      console.log(`=======================================================`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

export { io };
