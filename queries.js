const db = require("./db");

db.serialize(() => {
  console.log("=== Top 3 Items ===");

  db.all(
    `
    SELECT item, COUNT(*) AS count
    FROM sales
    GROUP BY item
    ORDER BY count DESC
    LIMIT 3
  `,
    (err, topItems) => {
      if (err) {
        console.error("Error fetching top items:", err.message);
        return;
      }

      topItems.forEach((row) => {
        console.log(`${row.item}: ${row.count} orders`);
      });

      // NEXT: Daily sales
      console.log("\n=== Daily Sales ===");

      db.all(
        `
      SELECT DATE(timestamp) as date, SUM(price) as total_sales
      FROM sales
      GROUP BY DATE(timestamp)
    `,
        (err2, salesRows) => {
          if (err2) {
            console.error("Error fetching daily sales:", err2.message);
            return;
          }

          salesRows.forEach((row) => {
            console.log(`${row.date}: $${row.total_sales.toFixed(2)}`);
          });

          console.log("\n=== Top Selling item per day===");

          db.all(
            `
            SELECT DATE(timestamp) AS date, item, COUNT(*) AS total
            FROM sales
            GROUP BY date, item
            HAVING total = (
              SELECT MAX(sub.total) 
              FROM (
                SELECT item, COUNT(*) AS total
                FROM sales s2
                WHERE DATE(s2.timestamp) = DATE(sales.timestamp)
                GROUP BY item
              ) sub
            )
         
        `,
            (err2, topDaySale) => {
              if (err2) {
                console.error("Error fetching daily sales:", err2.message);
                return;
              }

              topDaySale.forEach((row) => {
                console.log(`${row.date}: ${row.item} - ${row.total}`);
              });

              console.log("\n=== Most Expensive Single Order===");
              db.all(
                `
           SELECT student, timestamp, SUM(price) AS order_total
          FROM sales
          GROUP BY student, timestamp
          ORDER BY order_total DESC
          LIMIT 1
         
        `,
                (err2, topSingleOrder) => {
                  if (err2) {
                    console.error("Error fetching daily sales:", err2.message);
                    return;
                  }

                  topSingleOrder.forEach((row) => {
                    console.log(
                      `${row.student}: ${
                        row.timestamp
                      } - $${row.order_total.toFixed(2)}`
                    );
                  });
                }
              );
            }
          );
        }
      );
    }
  );
});
