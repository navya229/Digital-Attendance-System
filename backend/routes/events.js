const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const { authenticate } = require("../middleware/auth");
const pool = require("../config/database");

// Get all events
router.get("/", async (req, res) => {
  try {
    const { past } = req.query;
    let query;

    if (past === "true") {
      query =
        "SELECT * FROM events WHERE date < CURRENT_DATE ORDER BY date DESC";
    } else {
      query =
        "SELECT * FROM events WHERE date >= CURRENT_DATE ORDER BY date ASC";
    }

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error("Get events error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get single event
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM events WHERE event_id = $1",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get event error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create event (admin only)
router.post(
  "/",
  authenticate,
  [
    body("title")
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage("Title must be 3-200 characters"),
    body("date").isISO8601().withMessage("Invalid date format"),
    body("description").optional().trim(),
  ],
  async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied. Admin only." });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, date, description } = req.body;
      const result = await pool.query(
        "INSERT INTO events (title, date, description, created_by) VALUES ($1, $2, $3, $4) RETURNING *",
        [title, date, description, req.user.user_id]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error("Create event error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Update event (admin only)
router.put(
  "/:id",
  authenticate,
  [
    body("title").optional().trim().isLength({ min: 3, max: 200 }),
    body("date").optional().isISO8601(),
    body("description").optional().trim(),
  ],
  async (req, res) => {
    try {
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied. Admin only." });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, date, description } = req.body;
      const updates = [];
      const values = [];
      let paramCount = 1;

      if (title) {
        updates.push(`title = $${paramCount++}`);
        values.push(title);
      }
      if (date) {
        updates.push(`date = $${paramCount++}`);
        values.push(date);
      }
      if (description !== undefined) {
        updates.push(`description = $${paramCount++}`);
        values.push(description);
      }

      if (updates.length === 0) {
        return res.status(400).json({ message: "No fields to update" });
      }

      values.push(req.params.id);
      const query = `UPDATE events SET ${updates.join(
        ", "
      )} WHERE event_id = $${paramCount} RETURNING *`;

      const result = await pool.query(query, values);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Event not found" });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error("Update event error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Delete event (admin only)
router.delete("/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admin only." });
    }

    const result = await pool.query(
      "DELETE FROM events WHERE event_id = $1 RETURNING *",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Delete event error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
