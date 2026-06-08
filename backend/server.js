require("dotenv").config();
const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const cors = require("cors");
const mongoose = require("mongoose");

const authRoutes = require("./routes/auth");
const sceneRoutes = require("./routes/scene");

const app = express();
const PORT = process.env.PORT || 5000;

// Start server with resilient MongoDB/session fallback
async function startServer() {
  let usingMongo = false;
  const mongoUri =
    process.env.MONGODB_URI || "mongodb://localhost:27017/vr-app";

  try {
    await mongoose.connect(mongoUri);
    console.log("✅ MongoDB connected");
    usingMongo = true;
  } catch (err) {
    console.error("MongoDB connection error:", err.message || err);
    if (process.env.MONGODB_URI) {
      throw err;
    }
    console.warn(
      "Proceeding without MongoDB. Sessions will use in-memory store (not for production).",
    );
  }

  // Middleware
  app.use(express.json());
  app.set("trust proxy", 1);
  app.use(
    cors({
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      credentials: true,
    }),
  );

  // Session configuration with fallback
  const sessionOptions = {
    secret:
      process.env.SESSION_SECRET || "vr-app-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 14 * 24 * 60 * 60 * 1000,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    },
  };

  if (usingMongo) {
    sessionOptions.store = MongoStore.create({
      mongoUrl: mongoUri,
      ttl: 14 * 24 * 60 * 60, // 14 days
    });
  } else {
    // fallback to MemoryStore
    sessionOptions.store = new session.MemoryStore();
  }

  app.use(session(sessionOptions));

  // Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/scene", sceneRoutes);

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      db: usingMongo ? "connected" : "disconnected",
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on port ${PORT} (bound to 0.0.0.0)`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err.message || err);
  process.exit(1);
});
