require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("../config/database");

(async () => {
  const email = process.argv[2] || "admin@cyberclub.com";
  const newPass = process.argv[3];
  if (!newPass) {
    console.error(
      "Usage: node scripts/change_password.js <email> <new_password>"
    );
    process.exit(1);
  }
  const hash = await bcrypt.hash(newPass, 10);
  await pool.query("UPDATE users SET password=$1 WHERE email=$2", [
    hash,
    email,
  ]);
  console.log("Password updated for", email);
  process.exit(0);
})();
