const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const dbPath = path.join(__dirname, "cafeteria.db");

// Delete existing database file if it exists
/*if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log("Old database deleted, starting fresh...");
}*/

const db = new sqlite3.Database(dbPath);

// Create table
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT,
      student TEXT,
      item TEXT,
      price REAL
    )
  `);
  console.log("Connected to database!");
});

module.exports = db;
