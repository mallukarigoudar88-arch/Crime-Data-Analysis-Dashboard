const express = require("express");
const app = express();

app.use(express.static("public"));

let crimes = [
  { city: "Bangalore", type: "Theft", month: "Jan", cases: 10 },
  { city: "Mumbai", type: "Fraud", month: "Feb", cases: 15 },
  { city: "Delhi", type: "Assault", month: "Mar", cases: 18 }
];

// 🔥 simulate live updates every 5 seconds
setInterval(() => {
  const cities = ["Bangalore", "Mumbai", "Delhi"];

  // ✅ UPDATED: 6+ CRIME TYPES
  const types = [
    "Theft",
    "Fraud",
    "Assault",
    "Robbery",
    "Cyber Crime",
    "Kidnapping",
    "Drug Offense",
    "Murder"
  ];

  const months = ["Jan","Feb","Mar","Apr","May","Jun"];

  crimes.push({
    city: cities[Math.floor(Math.random() * cities.length)],
    type: types[Math.floor(Math.random() * types.length)],
    month: months[Math.floor(Math.random() * months.length)],
    cases: Math.floor(Math.random() * 20) + 5 // little realistic variation
  });

  // keep data limited
  if (crimes.length > 50) {
    crimes.shift();
  }

}, 5000);

// API
app.get("/api/crimes", (req, res) => {
  res.json(crimes);
});

// START SERVER
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});