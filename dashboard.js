const expenses = JSON.parse(localStorage.getItem("expenses")) || [];

const ctx1 = document.getElementById("pieChart");
const ctx2 = document.getElementById("barChart");
const topText = document.getElementById("topCategory");

if (expenses.length === 0) {
  topText.textContent = "⚠️ No data yet!";
} else {

  let totals = {};

  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });

  new Chart(ctx1, {
    type: "pie",
    data: {
      labels: Object.keys(totals),
      datasets: [{ data: Object.values(totals) }]
    }
  });

  new Chart(ctx2, {
    type: "bar",
    data: {
      labels: Object.keys(totals),
      datasets: [{ data: Object.values(totals) }]
    }
  });

  let top = Object.keys(totals).reduce((a,b)=>
    totals[a] > totals[b] ? a : b
  );

  topText.textContent = "🔥 Top: " + top;
}