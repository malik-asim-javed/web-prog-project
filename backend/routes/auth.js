const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";
const COOKIE_NAME = "token";
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 1000 * 60 * 60 * 2,
};

router.post("/signup", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (await User.exists({ username })) {
      return res.status(409).json({ error: "Username already taken" });
    }
    const hash = await bcrypt.hash(password, 10);
    await User.create({ username, password: hash });
    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Server error during signup" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const payload = { sub: user._id, username: user.username };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "2h" });
  res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);
  res.json({ message: "Logged in" });
});

router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
  res.json({ message: "Logged out" });
});

function requireAuth(req, res, next) {
  console.log("=== requireAuth invoked ===");
  console.log("Cookies received:", req.cookies);
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    console.error("JWT verify failed:", err.message);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = {
  router,
  requireAuth,
};
