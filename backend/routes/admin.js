const express = require("express");
const router = express.Router();
const { authenticate, isAdmin } = require("../middleware/auth");
const pool = require("../config/database");

// All routes require admin authentication
router.use(authenticate);
router.use(isAdmin);

// Dashboard stats
router.get("/dashboard/stats", async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
        (SELECT COUNT(*) FROM events) as total_events,
        (SELECT COUNT(*) FROM attendance) as total_attendance,
        (SELECT COUNT(*) FROM events WHERE date >= CURRENT_DATE) as upcoming_events
    `);

    const attendanceByMonth = await pool.query(`
      SELECT 
        DATE_TRUNC('month', marked_at) as month,
        COUNT(*) as count
      FROM attendance
      GROUP BY month
      ORDER BY month DESC
      LIMIT 6
    `);

    const topAttendees = await pool.query(`
      SELECT 
        u.name,
        u.email,
        u.branch,
        COUNT(a.attendance_id) as attendance_count
      FROM users u
      LEFT JOIN attendance a ON u.user_id = a.user_id
      WHERE u.role = 'student'
      GROUP BY u.user_id, u.name, u.email, u.branch
      ORDER BY attendance_count DESC
      LIMIT 10
    `);

    res.json({
      overview: stats.rows[0],
      attendanceByMonth: attendanceByMonth.rows,
      topAttendees: topAttendees.rows,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Export attendance data (CSV format)
router.get("/export/attendance", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.name,
        u.email,
        u.branch,
        u.year,
        e.title as event_title,
        e.date as event_date,
        a.status,
        a.marked_at
      FROM attendance a
      JOIN users u ON a.user_id = u.user_id
      JOIN events e ON a.event_id = e.event_id
      ORDER BY a.marked_at DESC
    `);

    // Convert to CSV
    const csvHeader =
      "Name,Email,Branch,Year,Event Title,Event Date,Status,Marked At\n";
    const csvRows = result.rows
      .map(
        (row) =>
          `"${row.name}","${row.email}","${row.branch}",${row.year},"${row.event_title}","${row.event_date}","${row.status}","${row.marked_at}"`
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=attendance_export.csv"
    );
    res.send(csvHeader + csvRows);
  } catch (error) {
    console.error("Export error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Search students
router.get("/search/students", async (req, res) => {
  try {
    const { query, branch, year } = req.query;
    let sql =
      "SELECT user_id, name, email, branch, year, profile_pic, created_at FROM users WHERE role = $1";
    const params = ["student"];
    let paramCount = 2;

    if (query) {
      sql += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
      params.push(`%${query}%`);
      paramCount++;
    }
    if (branch) {
      sql += ` AND branch = $${paramCount}`;
      params.push(branch);
      paramCount++;
    }
    if (year) {
      sql += ` AND year = $${paramCount}`;
      params.push(year);
      paramCount++;
    }

    sql += " ORDER BY name ASC";

    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
