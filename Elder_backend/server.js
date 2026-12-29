import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { createServer } from "http";
import { Server as SocketIO } from "socket.io";
import connectDB from "./src/config/db.js";
import volunteerRoutes from "./src/routes/volunteerRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import elderRoutes from "./src/routes/elderRoutes.js";
import ngoRoutes from "./src/routes/ngoRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import deliveryRoutes from "./src/routes/deliveryRoutes.js";
import eventRoutes from "./src/routes/eventRoutes.js";
import communityRoutes from "./src/routes/communityRoutes.js";
import uploadRoutes from "./src/routes/uploadRoutes.js";


connectDB();

const app = express();
app.set("etag", false); // Prevent stale 304 responses on live dashboard/stats APIs
const httpServer = createServer(app);

// Socket.IO setup
const io = new SocketIO(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST", "PUT"] },
});

io.on("connection", (socket) => {
  console.log("🔌 Socket connected:", socket.id);

  // Join a delivery tracking room
  socket.on("join-delivery", (orderId) => {
    socket.join(`delivery-${orderId}`);
    console.log(`📍 Socket ${socket.id} joined delivery-${orderId}`);
  });

  // Leave a delivery tracking room
  socket.on("leave-delivery", (orderId) => {
    socket.leave(`delivery-${orderId}`);
  });

  socket.on("disconnect", () => {
    console.log("🔌 Socket disconnected:", socket.id);
  });
});

// Attach io to every request so routes can emit events
app.use((req, res, next) => {
  req.io = io;
  next();
});

const allowedOrigins = [
  "https://elder-connect.netlify.app",
  "http://localhost:8081",
  "http://localhost:19006",
  "http://localhost:8082",
  "http://localhost:3000"
];

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin) {
    if (allowedOrigins.includes(origin) || origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:") || origin.startsWith("http://192.168.") || origin.startsWith("http://172.")) {
      res.header("Access-Control-Allow-Origin", origin);
    }
  }

  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Credentials", "true");

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }

  next();
});
app.use(express.json());
app.use((req, res, next) => {
  console.log(`📡 [${req.method}] ${req.url}`);
  next();
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ElderConnect Backend is Running 🚀",
    version: "1.0.0"
  });
});

app.use("/auth", authRoutes);
app.use("/elder", elderRoutes);
app.use("/volunteer", volunteerRoutes);
app.use("/ngo", ngoRoutes);
app.use("/admin", adminRoutes);
app.use("/profile", profileRoutes);
app.use("/delivery", deliveryRoutes);
app.use("/events", eventRoutes);
app.use("/community", communityRoutes);
app.use("/upload", uploadRoutes);

// Serve Expo web build static files
const frontendDistPath = path.join(__dirname, "../Elder_frontend/dist");
app.use(express.static(frontendDistPath));

// SPA fallback for frontend client-side routing
app.use((req, res) => {
  const accept = req.headers.accept || "";
  const isApiPrefix =
    req.path.startsWith("/auth") ||
    req.path.startsWith("/elder") ||
    req.path.startsWith("/volunteer") ||
    req.path.startsWith("/ngo") ||
    req.path.startsWith("/admin") ||
    req.path.startsWith("/profile") ||
    req.path.startsWith("/delivery") ||
    req.path.startsWith("/events") ||
    req.path.startsWith("/community") ||
    req.path.startsWith("/upload") ||
    req.path.startsWith("/api");

  const expectsApiJson =
    req.method !== "GET" ||
    req.path.startsWith("/api/") ||
    req.xhr ||
    (accept.includes("application/json") && !accept.includes("text/html"));

  if (isApiPrefix && expectsApiJson) {
    return res.status(404).json({ success: false, message: "API Route not found" });
  }

  res.sendFile(path.join(frontendDistPath, "index.html"), (err) => {
    if (err) {
      res.status(200).send("ElderConnect API active. Build frontend using `npm run build` to see the Web UI.");
    }
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
