const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Scene = require("../models/Scene");
const { requireAuth } = require("../middleware/auth");

const devScenes = new Map();

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

function getDevScene(userId) {
  return devScenes.get(userId) || null;
}

function setDevScene(userId, objects) {
  const scene = {
    userId,
    objects,
    updatedAt: new Date(),
  };
  devScenes.set(userId, scene);
  return scene;
}

// GET /api/scene - Load the current user's scene
router.get("/", requireAuth, async (req, res) => {
  try {
    const scene = isMongoConnected()
      ? await Scene.findOne({ userId: req.session.userId })
      : getDevScene(req.session.userId);

    if (!scene) {
      return res.json({ objects: [] });
    }
    res.json({ objects: scene.objects });
  } catch (err) {
    console.error("Load scene error:", err);
    res.status(500).json({ error: "Failed to load scene" });
  }
});

// POST /api/scene - Save (upsert) the current user's scene
router.post("/", requireAuth, async (req, res) => {
  try {
    const { objects } = req.body;

    if (!Array.isArray(objects)) {
      return res.status(400).json({ error: "Objects must be an array" });
    }

    // Upsert: update if exists, create if not
    const scene = isMongoConnected()
      ? await Scene.findOneAndUpdate(
          { userId: req.session.userId },
          { userId: req.session.userId, objects },
          { new: true, upsert: true, runValidators: true },
        )
      : setDevScene(req.session.userId, objects);

    res.json({
      message: "Scene saved successfully",
      objectCount: scene.objects.length,
      savedAt: scene.updatedAt,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    console.error("Save scene error:", err);
    res.status(500).json({ error: "Failed to save scene" });
  }
});

module.exports = router;
