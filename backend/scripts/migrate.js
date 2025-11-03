const pool = require("../config/database");
const fs = require("fs");
const path = require("path");

async function runMigrations() {
  try {
    console.log("🔄 Running database migrations...");

    // Read and execute schema
    const schemaPath = path.join(__dirname, "../database/schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");

    await pool.query(schema);
    console.log("✅ Database schema created successfully");

    // Create default admin user
    const bcrypt = require("bcrypt");
    const adminPassword = await bcrypt.hash("admin123", 10);
    await pool.query(
      `INSERT INTO users (name, email, password, branch, year, role) 
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING`,
      [
        "Admin User",
        "admin@cyberclub.com",
        adminPassword,
        "Cyber Security",
        2024,
        "admin",
      ]
    );
    console.log(
      "✅ Default admin user created (email: admin@cyberclub.com, password: admin123)"
    );

    console.log("🎉 Migration completed!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

runMigrations();
