const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    console.log("📝 Register attempt:", { name, email, role });

    // Validation
    if (!name || !email || !password || !role) {
      console.log("❌ Missing fields");
      return res.status(400).json({ message: "All fields are required: name, email, password, role" });
    }

    const validRoles = ["admin", "teacher", "student"];
    const normalizedRole = String(role).toLowerCase().trim();
    
    if (!validRoles.includes(normalizedRole)) {
      console.log("❌ Invalid role:", role, "normalizedRole:", normalizedRole);
      return res.status(400).json({ message: `Invalid role '${role}'. Must be: admin, teacher, or student` });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      console.log("❌ Email already exists:", email);
      return res.status(400).json({ message: "Email already exists" });
    }

    if (password.length < 6) {
      console.log("❌ Password too short");
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ 
      name: String(name).trim(), 
      email: String(email).toLowerCase().trim(), 
      password: hashed, 
      role: normalizedRole 
    });
    
    console.log("💾 Saving user:", { name: user.name, email: user.email, role: user.role });
    await user.save();
    console.log("✅ User registered successfully");

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);
    res.json({ user, token });
  } catch (err) {
    console.error("❌ Register error:", err.message);
    res.status(500).json({ message: `Registration error: ${err.message}` });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);
    res.json({ user, token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: err.message || "Server error during login" });
  }
});

// GET ALL STUDENTS (for teacher/admin)
router.get("/students", async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("_id name email");
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL USERS (for admin)
router.get("/all", async (req, res) => {
  try {
    const users = await User.find().select("_id name email role");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
