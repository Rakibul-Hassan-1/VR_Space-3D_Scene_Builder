const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");

const devUsers = new Map();

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

function createDevUser({ username, email, password }) {
  const id = new mongoose.Types.ObjectId().toString();
  const passwordHash = bcrypt.hashSync(password, 10);
  const user = { id, username, email: email.toLowerCase(), passwordHash };
  devUsers.set(id, user);
  return user;
}

function findDevUserByEmail(email) {
  const normalizedEmail = email.toLowerCase();
  for (const user of devUsers.values()) {
    if (user.email === normalizedEmail) return user;
  }
  return null;
}

function findDevUserByUsername(username) {
  for (const user of devUsers.values()) {
    if (user.username === username) return user;
  }
  return null;
}

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    let user;

    if (isMongoConnected()) {
      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email: email.toLowerCase() }, { username }],
      });
      if (existingUser) {
        const field =
          existingUser.email === email.toLowerCase() ? "Email" : "Username";
        return res.status(409).json({ error: `${field} already in use` });
      }

      user = new User({ username, email, password });
      await user.save();
    } else {
      const existingEmailUser = findDevUserByEmail(email);
      if (existingEmailUser) {
        return res.status(409).json({ error: "Email already in use" });
      }
      const existingUsernameUser = findDevUserByUsername(username);
      if (existingUsernameUser) {
        return res.status(409).json({ error: "Username already in use" });
      }

      user = createDevUser({ username, email, password });
    }

    // Auto-login after signup
    req.session.userId = user._id?.toString?.() || user.id;
    req.session.username = user.username;

    res.status(201).json({
      message: "Account created successfully",
      user: {
        id: user._id?.toString?.() || user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    console.error("Signup error:", err);
    res.status(500).json({ error: "Server error during signup" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    let user;
    let isMatch = false;

    if (isMongoConnected()) {
      user = await User.findOne({ email: email.toLowerCase() });
      if (user) {
        isMatch = await user.comparePassword(password);
      }
    } else {
      user = findDevUserByEmail(email);
      if (user) {
        isMatch = bcrypt.compareSync(password, user.passwordHash);
      }
    }

    if (!user || !isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    req.session.userId = user._id?.toString?.() || user.id;
    req.session.username = user.username;

    res.json({
      message: "Logged in successfully",
      user: {
        id: user._id?.toString?.() || user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error during login" });
  }
});

// POST /api/auth/logout
router.post("/logout", requireAuth, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "Could not log out" });
    }
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully" });
  });
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res) => {
  try {
    let user;

    if (isMongoConnected()) {
      user = await User.findById(req.session.userId).select("-password");
    } else {
      user = devUsers.get(req.session.userId) || null;
    }

    if (!user) {
      req.session.destroy();
      return res.status(404).json({ error: "User not found" });
    }
    res.json({
      user: {
        id: user._id?.toString?.() || user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Me error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
