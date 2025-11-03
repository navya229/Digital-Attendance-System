const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth");
const pool = require("../config/database");

// Mark attendance
router.post("/mark", authenticate, async (req, res) => {
  try {
    const { event_id } = req.body;

    if (!event_id) {
      return res.status(400).json({ message: "Event ID is required" });
    }

    // Check if event exists
    const eventCheck = await pool.query(
      "SELECT * FROM events WHERE event_id = $1",
      [event_id]
    );
    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if attendance already marked
    const existingAttendance = await pool.query(
      "SELECT * FROM attendance WHERE user_id = $1 AND event_id = $2",
      [req.user.user_id, event_id]
    );

    if (existingAttendance.rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Attendance already marked for this event" });
    }

    // Insert attendance
    const result = await pool.query(
      "INSERT INTO attendance (user_id, event_id, status) VALUES ($1, $2, $3) RETURNING *",
      [req.user.user_id, event_id, "present"]
    );

    res.status(201).json({
      message: "Attendance marked successfully",
      attendance: result.rows[0],
    });
  } catch (error) {
    console.error("Mark attendance error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user's attendance history
router.get("/history", authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.*, e.title, e.date, e.description 
       FROM attendance a 
       JOIN events e ON a.event_id = e.event_id 
       WHERE a.user_id = $1 
       ORDER BY a.marked_at DESC`,
      [req.user.user_id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get attendance history error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get attendance stats for current user
router.get("/stats", authenticate, async (req, res) => {
  try {
    const stats = await pool.query(
      `SELECT 
        COUNT(*) as total_attendance,
        COUNT(DISTINCT DATE_TRUNC('month', marked_at)) as months_active
       FROM attendance 
       WHERE user_id = $1`,
      [req.user.user_id]
    );

    const recentAttendance = await pool.query(
      `SELECT COUNT(*) as recent_count 
       FROM attendance 
       WHERE user_id = $1 AND marked_at >= CURRENT_DATE - INTERVAL '30 days'`,
      [req.user.user_id]
    );

    res.json({
      total: parseInt(stats.rows[0].total_attendance),
      monthsActive: parseInt(stats.rows[0].months_active),
      recent: parseInt(recentAttendance.rows[0].recent_count),
    });
  } catch (error) {
    console.error("Get attendance stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all attendance records (admin only)
router.get("/all", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admin only." });
    }

    const result = await pool.query(
      `SELECT a.*, u.name as user_name, u.email, u.branch, e.title as event_title, e.date as event_date
       FROM attendance a
       JOIN users u ON a.user_id = u.user_id
       JOIN events e ON a.event_id = e.event_id
       ORDER BY a.marked_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get all attendance error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
