const axios = require("axios");
const db = require("./db");

// Replace this with your MockAPI.io endpoint
const API_URL = "https://68d105d1e6c0cbeb39a34385.mockapi.io/orders";

async function ingestFromAPI() {
  try {
    // 1. Fetch JSON from API
    const response = await axios.get(API_URL);
    const rows = response.data;

    console.log(`📥 Fetched ${rows.length} rows from API`);

    // 2. Clear old records
    db.run("DELETE  FROM sales", (err) => {
      console.log(`Deleted sales`);
      if (err) throw err;

      // 3. Prepare insert statement
      const stmt = db.prepare(`
        INSERT INTO sales (student, item, price, timestamp)
        VALUES (?, ?, ?, ?)
      `);

      // 4. Insert rows one by one
      rows.forEach((r) => {
        //console.log(`${r.student} - ${r.food} - ${r.price}`);
        //console.log(`${stmt.student}`);
        stmt.run(r.student, r.food, r.price, r.time);
      });

      stmt.finalize(() => {
        console.log("✅ Data inserted into SQLite!");
        process.exit(0);
      });
    });
  } catch (err) {
    console.error("❌ Error fetching from API:", err);
  }
}

ingestFromAPI();
