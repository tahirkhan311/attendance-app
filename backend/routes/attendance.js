const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");
const User = require("../models/User");

// MARK ATTENDANCE
router.post("/mark", async (req, res) => {
  try {
    const { student, status, markedBy } = req.body;
    const studentId = student;

    console.log("📌 Mark attendance request:", { student, status, markedBy });

    if (!studentId || !status || !markedBy) {
      console.log("❌ Missing fields:", { studentId, status, markedBy });
      return res.status(400).json({ message: "Missing required fields: student, status, markedBy" });
    }

    // Validate status
    if (!["Present", "Absent"].includes(status)) {
      console.log("❌ Invalid status:", status);
      return res.status(400).json({ message: "Status must be 'Present' or 'Absent'" });
    }

    console.log("🔍 Checking for existing attendance...");
    // Check if already marked for today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const existing = await Attendance.findOne({
      studentId,
      date: {
        $gte: startOfDay,
        $lt: endOfDay,
      },
    });

    if (existing) {
      console.log("✏️ Updating existing attendance");
      existing.status = status;
      existing.markedBy = markedBy;
      await existing.save();
      return res.json({ message: "Attendance updated", data: existing });
    }

    console.log("💾 Creating new attendance record");
    const attendance = new Attendance({ studentId, status, markedBy });
    await attendance.save();
    console.log("✅ Attendance marked successfully");
    res.json({ message: "Attendance marked successfully", data: attendance });
  } catch (err) {
    console.error("❌ Mark attendance error:", err.message);
    res.status(500).json({ message: err.message });
  }
});

// GET ATTENDANCE FOR STUDENT
router.get("/student/:studentId", async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.studentId })
      .populate("studentId", "name email")
      .populate("markedBy", "name")
      .sort({ date: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ATTENDANCE STATISTICS FOR STUDENT
router.get("/student/:studentId/stats", async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.studentId });
    const total = records.length;
    const present = records.filter(r => r.status === "Present").length;
    const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : 0;
    
    let recommendation = "✅ Excellent attendance!";
    if (percentage < 75) {
      recommendation = "⚠️ Your attendance is below 75%. Please improve!";
    } else if (percentage < 85) {
      recommendation = "📌 Good attendance, but try to improve further!";
    }
    
    res.json({ total, present, absent: total - present, percentage, recommendation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
