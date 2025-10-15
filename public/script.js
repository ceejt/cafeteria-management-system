function formatCurrency(value) {
  try {
    return Number(value).toLocaleString("en-PH", {
      style: "currency",
      currency: "PHP",
    });
  } catch {
    return `₱${Number(value).toFixed(2)}`;
  }
}

async function loadDashboard() {
  try {
    const summaryRes = await fetch("/api/total-sales");
    const summary = await summaryRes.json();
    const totalRevenue = summary.total_revenue ?? 0;
    //Updat summary card
    document.getElementById("totalSales").textContent =
      formatCurrency(totalRevenue);
    document.getElementById("topItem").textContent = "Loading...";

    // Fetch top items by revenue
    const topRevenue = await fetch("/api/top-sales");
    const topDataRev = await topRevenue.json();

    const labelsRevenue = topDataRev.map((d) => d.item);
    const revenue = topDataRev.map((d) => d.revenue);

    document.getElementById("topItem").textContent = labelsRevenue[0];
    // Fetch top items by unit
    const topItems = await fetch("/api/top-items");
    const topData = await topItems.json();

    const labels = topData.map((d) => d.item);
    const counts = topData.map((d) => d.count);

    // Top Items Chart
    const ctx1 = document.getElementById("chartTop").getContext("2d");
    new Chart(ctx1, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Number of Orders",
            data: counts,
            backgroundColor: ["#007bff", "#28a745", "#ffc107"],
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
        plugins: { legend: { display: false } },
      },
    });

    // Fetch daily sales
    const dailyRes = await fetch("/api/daily-sales");
    const dailyData = await dailyRes.json();

    const dates = dailyData.map((d) => d.date);
    const dailyCounts = dailyData.map((d) => d.total);

    // Daily Sales Chart
    const ctx2 = document.getElementById("chartDaily").getContext("2d");
    new Chart(ctx2, {
      type: "line",
      data: {
        labels: dates,
        datasets: [
          {
            label: "Sales per Day",
            data: dailyCounts,
            borderColor: "#1e90ff",
            backgroundColor: "rgba(30, 144, 255, 0.2)",
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true } },
        plugins: {
          title: {
            display: true,
            text: "Daily Sales Trend",
            font: { size: 18 },
          },
        },
      },
    });
  } catch (err) {
    console.error("Error loading dashboard:", err);
  }
}

loadDashboard();
