const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const { authenticate } = require("../middleware/auth");
const upload = require("../middleware/upload");
const pool = require("../config/database");
const path = require("path");
const fs = require("fs");

// Get current user profile
router.get("/me", authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT user_id, name, email, branch, year, profile_pic, role, created_at FROM users WHERE user_id = $1",
      [req.user.user_id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update profile
router.put(
  "/me",
  authenticate,
  [
    body("name").optional().trim().isLength({ min: 2, max: 100 }),
    body("branch").optional().notEmpty(),
    body("year").optional().isInt({ min: 2020, max: 2030 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, branch, year } = req.body;
      const updates = [];
      const values = [];
      let paramCount = 1;

      if (name) {
        updates.push(`name = $${paramCount++}`);
        values.push(name);
      }
      if (branch) {
        updates.push(`branch = $${paramCount++}`);
        values.push(branch);
      }
      if (year) {
        updates.push(`year = $${paramCount++}`);
        values.push(year);
      }

      if (updates.length === 0) {
        return res.status(400).json({ message: "No fields to update" });
      }

      values.push(req.user.user_id);
      const query = `UPDATE users SET ${updates.join(
        ", "
      )} WHERE user_id = $${paramCount} RETURNING user_id, name, email, branch, year, profile_pic, role`;

      const result = await pool.query(query, values);
      res.json(result.rows[0]);
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Upload/update profile picture
router.post(
  "/me/profile-pic",
  authenticate,
  upload.single("profilePic"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Get old profile pic if exists
      const userResult = await pool.query(
        "SELECT profile_pic FROM users WHERE user_id = $1",
        [req.user.user_id]
      );
      const oldPic = userResult.rows[0]?.profile_pic;

      // Delete old profile picture
      if (oldPic) {
        const oldPicPath = path.join(
          __dirname,
          "../uploads",
          path.basename(oldPic)
        );
        if (fs.existsSync(oldPicPath)) {
          fs.unlinkSync(oldPicPath);
        }
      }

      // Update database with new profile pic path
      const profilePicPath = `/uploads/${req.file.filename}`;
      const result = await pool.query(
        "UPDATE users SET profile_pic = $1 WHERE user_id = $2 RETURNING user_id, name, email, branch, year, profile_pic, role",
        [profilePicPath, req.user.user_id]
      );

      res.json(result.rows[0]);
    } catch (error) {
      console.error("Profile picture upload error:", error);
      res.status(500).json({ message: "Server error during upload" });
    }
  }
);

// Get all users (for admin)
router.get("/", authenticate, async (req, res) => {
  try {
    // Only admins can see all users
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const result = await pool.query(
      "SELECT user_id, name, email, branch, year, profile_pic, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
