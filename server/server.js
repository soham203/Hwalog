// ============================================================
// server.js — Entry Point
// ============================================================
// This is where everything starts. It does 4 things:
// 1. Loads environment variables from .env
// 2. Connects to MongoDB Atlas
// 3. Sets up Express middleware (CORS, JSON parsing, cookies)
// 4. Mounts all API routes and starts listening
// ============================================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

// Optional: use specific DNS servers (comma-separated) for MongoDB's SRV lookup.
// Some routers only answer basic lookups, which breaks mongodb+srv:// URLs
// with "querySrv ETIMEOUT".
if (process.env.DNS_SERVERS) {
  require("dns").setServers(process.env.DNS_SERVERS.split(",").map((s) => s.trim()));
}

const app = express();

// ── Middleware ───────────────────────────────────────────────
// cors()        → Allows the React frontend (localhost:5173) to talk to this server
// express.json()→ Parses incoming JSON request bodies (e.g., login form data)
// cookieParser()→ Parses cookies so we can read/write httpOnly refresh tokens

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // Required for cookies to be sent/received cross-origin
  })
);
// Before express.json(): restoring a backup needs a higher size limit
app.use("/api/backup", require("./routes/backup"));
app.use(express.json());
app.use(cookieParser());

// ── API Routes ──────────────────────────────────────────────
// Each route file handles a group of endpoints:
// /api/auth   → register, login, refresh token, logout
// /api/profile → the user's own name and picture
// /api/list   → CRUD operations for user's manga tracking list
// /api/covers → cover images the user uploaded
// /api/moments → saved chapters with a note
// /api/history → what was read, and when
// /api/backup → download or restore everything (mounted above)
// /api/manga  → proxy to MangaDex API (avoids CORS issues in browser)

const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");
const listRoutes = require("./routes/list");
const coverRoutes = require("./routes/covers");
const momentRoutes = require("./routes/moments");
const historyRoutes = require("./routes/history");
const mangaRoutes = require("./routes/manga");

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/list", listRoutes);
app.use("/api/covers", coverRoutes);
app.use("/api/moments", momentRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/manga", mangaRoutes);

// ── Health Check ────────────────────────────────────────────
// Simple endpoint to verify the server is running
app.get("/", (req, res) => {
  res.json({
    message: "HwaLog API is running",
    version: "1.0.0",
  });
});

// ── MongoDB Connection + Server Start ───────────────────────
// mongoose.connect() tries to connect to MongoDB Atlas using the
// connection string from .env. If it succeeds, the server starts
// listening. If it fails, we log the error and exit.

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
