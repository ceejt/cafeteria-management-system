// server.js
const express = require("express");
//const cors = require("cors");
const db = require("./db");

const app = express();
//app.use(cors());
//app.use(express.json());

app.use(express.static("public"));

// ✅ Default API overview
app.get("/", (req, res) => {
  res.send(`
    <h1>🍔 Cafeteria API</h1>
    <p>Available Endpoints:</p>
    <ul>
      <li>GET /api/total-sales — total sales</li>
      <li>GET /api/top-items — get top-selling item</li>
      <li>GET /api/total-sales — get total sales revenue</li>
      <li>GET /api/daily-sales — get total sales per day</li>
    </ul>
  `);
});

// Summary: total orders + total revenue
app.get("/api/total-sales", (req, res) => {
  db.get(
    `SELECT COUNT(*) AS total_orders, IFNULL(ROUND(SUM(price), 2), 0) AS total_revenue
       FROM sales`,
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row);
    }
  );
});

// Top 3 items with highest sale
app.get("/api/top-sales", (req, res) => {
  db.all(
    `SELECT item,   count(*) count,
      IFNULL(ROUND(SUM(price), 2), 0) AS revenue
      FROM sales
      GROUP BY item
      ORDER BY revenue DESC
      `,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Top 3 items with highest count sold
app.get("/api/top-items", (req, res) => {
  db.all(
    `SELECT item, 
      COUNT(*) AS count
      FROM sales
      GROUP BY item
      ORDER BY count DESC
      LIMIT 3`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Daily sales
app.get("/api/daily-sales", (req, res) => {
  db.all(
    `SELECT DATE(timestamp) as date, SUM(price) as total
       FROM sales
       GROUP BY DATE(timestamp)
       ORDER BY date`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
