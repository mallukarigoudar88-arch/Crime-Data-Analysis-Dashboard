let currentChart = null;
let currentPie = null;
let lineChartInstance = null;
let liveInterval = null;

let selectedCity = null; // ⭐ NEW (for city dashboard)

// ================= LOAD PAGE =================
function loadPage(page, element) {
  const content = document.getElementById("content");
  const title = document.getElementById("pageTitle");

  // remove active
  document.querySelectorAll(".menu-item").forEach(el => el.classList.remove("active"));
  if (element) element.classList.add("active");

  if (liveInterval) clearInterval(liveInterval);

  // ================= DASHBOARD =================
  if (page === "dashboard") {

    fetch("/api/crimes")
      .then(res => res.json())
      .then(data => {

        // ⭐ FILTER BY CITY IF SELECTED
        let filteredData = selectedCity
          ? data.filter(item => item.city === selectedCity)
          : data;

        // ⭐ TITLE CHANGE
        title.innerText = selectedCity
          ? `${selectedCity} Crime Dashboard`
          : "All Cities Dashboard";

        // GROUP BY TYPE
        const grouped = {};
        filteredData.forEach(item => {
          grouped[item.type] = (grouped[item.type] || 0) + item.cases;
        });

        const labels = Object.keys(grouped);
        const values = Object.values(grouped);

        const total = values.reduce((a, b) => a + b, 0);
        const totalCities = [...new Set(filteredData.map(d => d.city))].length;

        // MONTHLY TREND
        const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
        const monthlyData = months.map(() => Math.floor(total / 12 + Math.random() * 20));

        content.innerHTML = `
          <div class="cards">
            <div class="card"><h3>Total Crimes</h3><p>${total}</p></div>
            <div class="card"><h3>Cities</h3><p>${totalCities}</p></div>
            <div class="card"><h3>Types</h3><p>${labels.length}</p></div>
            <div class="card"><h3>Status</h3><p>Active</p></div>
          </div>

          <div class="charts">
            <div class="chart-box"><canvas id="barChart"></canvas></div>
            <div class="chart-box"><canvas id="pieChart"></canvas></div>
            <div class="chart-box full-width"><canvas id="lineChart"></canvas></div>
          </div>
        `;

        destroyCharts();

        // BAR
        currentChart = new Chart(document.getElementById("barChart"), {
          type: "bar",
          data: {
            labels,
            datasets: [{
              data: values,
              backgroundColor: "#3b82f6"
            }]
          },
          options: { animation: true }
        });

        // PIE
        currentPie = new Chart(document.getElementById("pieChart"), {
          type: "pie",
          data: {
            labels,
            datasets: [{ data: values }]
          }
        });

        // LINE (FIXED ISSUE)
        setTimeout(() => {
          const ctx = document.getElementById("lineChart");
          if (!ctx) return;

          lineChartInstance = new Chart(ctx, {
            type: "line",
            data: {
              labels: months,
              datasets: [{
                label: "Monthly Trend",
                data: monthlyData,
                borderColor: "#22c55e",
                fill: true,
                tension: 0.4
              }]
            }
          });
        }, 200);
      });
  }

  // ================= LIVE =================
  if (page === "live") {
    title.innerText = "Live Overview";

    fetch("/api/crimes")
      .then(res => res.json())
      .then(data => {

        const cityGrouped = {};
        data.forEach(item => {
          cityGrouped[item.city] = (cityGrouped[item.city] || 0) + item.cases;
        });

        const cities = Object.keys(cityGrouped);
        const values = Object.values(cityGrouped);

        const total = values.reduce((a,b)=>a+b,0);

        content.innerHTML = `
          <div class="cards">
            <div class="card"><h3>Total Crimes</h3><p>${total}</p></div>
            <div class="card"><h3>Cities</h3><p>${cities.length}</p></div>
            <div class="card"><h3>Status</h3><p style="color:red;">LIVE 🔴</p></div>
          </div>

          <div class="charts">
            <div class="chart-box"><canvas id="cityChart"></canvas></div>
            <div class="chart-box full-width"><canvas id="liveLine"></canvas></div>
          </div>
        `;

        destroyCharts();

        currentChart = new Chart(document.getElementById("cityChart"), {
          type: "bar",
          data: {
            labels: cities,
            datasets: [{ data: values }]
          }
        });

        let liveData = Array(6).fill(total / 6);

        lineChartInstance = new Chart(document.getElementById("liveLine"), {
          type: "line",
          data: {
            labels: ["1","2","3","4","5","6"],
            datasets: [{
              label: "Live Trend",
              data: liveData,
              borderColor: "#22c55e",
              fill: true
            }]
          }
        });

        liveInterval = setInterval(() => {
          liveData.shift();
          liveData.push(Math.floor(Math.random() * 200));
          lineChartInstance.data.datasets[0].data = liveData;
          lineChartInstance.update();
        }, 3000);
      });
  }
  // ================= ANALYTICS =================
if (page === "analytics") {
  title.innerText = "All Cities Analytics";

  fetch("/api/crimes")
    .then(res => res.json())
    .then(data => {

      // ================= GROUP DATA =================
      const cityGrouped = {};
      const typeGrouped = {};

      data.forEach(item => {
        cityGrouped[item.city] = (cityGrouped[item.city] || 0) + item.cases;
        typeGrouped[item.type] = (typeGrouped[item.type] || 0) + item.cases;
      });

      const cities = Object.keys(cityGrouped);
      const cityValues = Object.values(cityGrouped);

      const types = Object.keys(typeGrouped);
      const typeValues = Object.values(typeGrouped);

      // ================= FAKE TREND DATA =================
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

      const monthlyTrend = months.map(() =>
        Math.floor(cityValues.reduce((a,b)=>a+b,0)/12 + Math.random()*50)
      );

      // ================= UI =================
      content.innerHTML = `
        <div class="cards">
          <div class="card"><h3>Total Cities</h3><p>${cities.length}</p></div>
          <div class="card"><h3>Total Crime Types</h3><p>${types.length}</p></div>
          <div class="card"><h3>Highest Crime City</h3><p>${cities[cityValues.indexOf(Math.max(...cityValues))]}</p></div>
          <div class="card"><h3>Status</h3><p>Analysis Mode</p></div>
        </div>

        <div class="charts">
          <div class="chart-box"><canvas id="cityBar"></canvas></div>
          <div class="chart-box"><canvas id="typePie"></canvas></div>
          <div class="chart-box full-width"><canvas id="trendLine"></canvas></div>
        </div>
      `;

      destroyCharts();

      // ================= BAR (CITY COMPARISON) =================
      currentChart = new Chart(document.getElementById("cityBar"), {
        type: "bar",
        data: {
          labels: cities,
          datasets: [{
            label: "Crimes by City",
            data: cityValues,
            backgroundColor: "#3b82f6"
          }]
        },
        options: {
          plugins: {
            legend: { display: false }
          }
        }
      });

      // ================= PIE (TYPE DISTRIBUTION) =================
      currentPie = new Chart(document.getElementById("typePie"), {
        type: "pie",
        data: {
          labels: types,
          datasets: [{
            data: typeValues
          }]
        }
      });

      // ================= LINE (TREND) =================
      setTimeout(() => {
        lineChartInstance = new Chart(document.getElementById("trendLine"), {
          type: "line",
          data: {
            labels: months,
            datasets: [{
              label: "Monthly Crime Trend",
              data: monthlyTrend,
              borderColor: "#22c55e",
              fill: true,
              tension: 0.4
            }]
          }
        });
      }, 200);
    });
}
// ================= PREDICTION =================
if (page === "prediction") {
  title.innerText = "Crime Prediction";

  fetch("/api/crimes")
    .then(res => res.json())
    .then(data => {

      // ================= GROUP CITY DATA =================
      const cityGrouped = {};

      data.forEach(item => {
        cityGrouped[item.city] = (cityGrouped[item.city] || 0) + item.cases;
      });

      const cities = Object.keys(cityGrouped);
      const values = Object.values(cityGrouped);

      // ================= PREDICTED VALUES =================
     // ===== AI BASED PREDICTION =====

// simulate past 6 months data
const historyData = values.map(val => {
  let history = [];
  let base = val / 6;

  for (let i = 0; i < 6; i++) {
    history.push(base + (i * 5)); // increasing trend
  }

  return history;
});

// predict next value using trend
const predictedValues = historyData.map(history => {
  const n = history.length;

  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += history[i];
    sumXY += i * history[i];
    sumXX += i * i;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const nextValue = slope * n + intercept;

  return Math.floor(nextValue);
});

      // ================= RISK LEVEL =================
      const total = predictedValues.reduce((a,b)=>a+b,0);
      let risk = "Low";

      const avg = total / cities.length;

if (avg > 80) risk = "High 🔴";
else if (avg > 40) risk = "Medium 🟡";
else risk = "Low 🟢";
      // ================= FUTURE TREND =================
      const futureMonths = ["Next 1","Next 2","Next 3","Next 4","Next 5","Next 6"];

      // ===== AI FUTURE TREND =====
let base = total / 6;

const futureData = futureMonths.map((_, i) => {
  return Math.floor(base + i * 10); // upward trend
});

      // ================= UI =================
      content.innerHTML = `
        <div class="cards">
          <div class="card"><h3>Predicted Crimes</h3><p>${total}</p></div>
          <div class="card"><h3>Risk Level</h3><p>${risk}</p></div>
          <div class="card"><h3>Cities Analyzed</h3><p>${cities.length}</p></div>
          <div class="card"><h3>AI Status</h3><p>Active 🤖</p></div>
        </div>

        <div class="charts">
          <div class="chart-box"><canvas id="predictBar"></canvas></div>
          <div class="chart-box full-width"><canvas id="predictLine"></canvas></div>
        </div>
      `;

      destroyCharts();

      // ================= BAR CHART =================
      currentChart = new Chart(document.getElementById("predictBar"), {
        type: "bar",
        data: {
          labels: cities,
          datasets: [{
            label: "Predicted Crimes by City",
            data: predictedValues,
            backgroundColor: "#ef4444"
          }]
        }
      });

      // ================= LINE CHART =================
      setTimeout(() => {
        lineChartInstance = new Chart(document.getElementById("predictLine"), {
          type: "line",
          data: {
            labels: futureMonths,
            datasets: [{
              label: "Future Crime Trend",
              data: futureData,
              borderColor: "#f59e0b",
              fill: true,
              tension: 0.4
            }]
          }
        });
      }, 200);
    });
}

  // ================= RECORDS =================
  if (page === "records") {
    title.innerText = "Crime Records";

    fetch("/api/crimes")
      .then(res => res.json())
      .then(data => {
        let table = `<table><tr><th>City</th><th>Type</th><th>Cases</th></tr>`;
        data.forEach(item => {
          table += `<tr><td>${item.city}</td><td>${item.type}</td><td>${item.cases}</td></tr>`;
        });
        table += "</table>";
        content.innerHTML = table;
      });
  }

  // ================= MAP =================
if (page === "map") {
  title.innerText = "Crime Heatmap";
  content.innerHTML = `<div id="map" style="height:500px;"></div>`;

  const map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 20.5937, lng: 78.9629 },
    zoom: 5,
  });

  const coords = {
    Bangalore: { lat: 12.9716, lng: 77.5946 },
    Mumbai: { lat: 19.0760, lng: 72.8777 },
    Delhi: { lat: 28.7041, lng: 77.1025 }
  };

  fetch("/api/crimes")
    .then(res => res.json())
    .then(data => {

      const heatData = [];

      data.forEach(item => {
        if (coords[item.city]) {
          heatData.push({
            location: new google.maps.LatLng(
              coords[item.city].lat,
              coords[item.city].lng
            ),
            weight: item.cases
          });
        }
      });

      // ✅ HEATMAP LAYER
      new google.maps.visualization.HeatmapLayer({
        data: heatData,
        radius: 30
      }).setMap(map);
    });

}
    // ================= REPORTS =================
  if (page === "reports") {
    title.innerText = "Crime Reports";

    fetch("/api/crimes")
      .then(res => res.json())
      .then(data => {

        const cityGrouped = {};

        data.forEach(item => {
          if (!cityGrouped[item.city]) {
            cityGrouped[item.city] = [];
          }
          cityGrouped[item.city].push(item);
        });

        let html = `
          <button onclick="downloadOverallReport()" class="download-all">
            ⬇️ Download Overall Report
          </button>

          <div class="reports-container">
        `;

        Object.keys(cityGrouped).forEach(city => {

          let total = 0;

          let rows = cityGrouped[city].map(item => {
            total += item.cases;
            return `
              <tr>
                <td>${item.type}</td>
                <td>${item.cases}</td>
              </tr>
            `;
          }).join("");

          html += `
            <div class="report-card">
              <h2>${city}</h2>

              <table>
                <tr>
                  <th>Crime Type</th>
                  <th>Cases</th>
                </tr>
                ${rows}
              </table>

              <h3>Total: ${total}</h3>

              <button onclick="downloadCityReport('${city}')">
                ⬇️ Download PDF
              </button>
            </div>
          `;
        });

        html += `</div>`;
        content.innerHTML = html;
      });
  }

  // ================= ALERTS =================
  if (page === "alerts") {
    title.innerText = "Crime Alerts";

    fetch("/api/crimes")
      .then(res => res.json())
      .then(data => {

        const cityGrouped = {};

        data.forEach(item => {
          cityGrouped[item.city] = (cityGrouped[item.city] || 0) + item.cases;
        });

        let html = `<div class="alerts-container">`;

        Object.keys(cityGrouped).forEach(city => {

          let total = cityGrouped[city];
         let level = "Low 🟢";

if (total > 400) {
  level = "High 🔴";
  showNotification(`🚨 High Crime Alert in ${city}`);
}
else if (total > 200) {
  level = "Medium 🟡";
  showNotification(`⚠️ Medium Crime Alert in ${city}`);
}

          html += `
            <div class="alert-card">
              <h2>${city}</h2>
              <p>Total Crimes: ${total}</p>
              <h3>Status: ${level}</h3>
            </div>
          `;
        });

        html += `</div>`;
        content.innerHTML = html;
      });
  }
}



// ================= SEARCH =================
function searchCrime(query) {
  const resultBox = document.getElementById("searchResults");

  if (query.trim() === "") {
    resultBox.style.display = "none";
    return;
  }

  fetch("/api/crimes")
    .then(res => res.json())
    .then(data => {
      const cities = [...new Set(data.map(item => item.city))];

      const filtered = cities.filter(city =>
        city.toLowerCase().includes(query.toLowerCase())
      );

      resultBox.innerHTML = filtered.length
        ? filtered.map(city =>
            `<div class="search-item" onclick="showDashboard('${city}')">${city}</div>`
          ).join("")
        : "<div class='search-item'>No results</div>";

      resultBox.style.display = "block";
    });
}

// ================= CITY DASHBOARD =================
function showDashboard(city) {
  selectedCity = city;   // ⭐ SET CITY
  loadPage("dashboard");
  document.getElementById("searchResults").style.display = "none";
}

// ================= HELPERS =================
function destroyCharts() {
  if (currentChart) currentChart.destroy();
  if (currentPie) currentPie.destroy();
  if (lineChartInstance) lineChartInstance.destroy();
}
function downloadCityReport(city) {
  fetch("/api/crimes")
    .then(res => res.json())
    .then(data => {

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      const filtered = data.filter(item => item.city === city);

      let y = 20;

      doc.setFontSize(18);
      doc.text(`Crime Report - ${city}`, 20, y);

      y += 10;
      doc.setFontSize(12);

      filtered.forEach(item => {
        doc.text(`${item.type}: ${item.cases}`, 20, y);
        y += 8;
      });

      doc.save(`${city}_report.pdf`);
    });
}
function showNotification(message) {
  const notif = document.createElement("div");
  notif.className = "toast";
  notif.innerText = message;

  document.body.appendChild(notif);

  setTimeout(() => {
    notif.remove();
  }, 3000);
}


function downloadOverallReport() {
  fetch("/api/crimes")
    .then(res => res.json())
    .then(data => {

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      let y = 20;

      doc.setFontSize(18);
      doc.text("Overall Crime Report", 20, y);

      y += 10;
      doc.setFontSize(12);

      data.forEach(item => {
        doc.text(`${item.city} - ${item.type}: ${item.cases}`, 20, y);
        y += 8;

        if (y > 280) {   // new page
          doc.addPage();
          y = 20;
        }
      });
      
      doc.save("overall_report.pdf");
    });
   // ================= TOP BUTTONS =================
document.addEventListener("DOMContentLoaded", () => {

  function togglePopup(id) {
    document.querySelectorAll(".popup").forEach(p => p.classList.add("hidden"));
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden");
  }

  // 🔔 ALERT
  const alertBtn = document.getElementById("alertBtn");
  if (alertBtn) {
    alertBtn.onclick = () => {
      togglePopup("alertPopup");

      fetch("/api/crimes")
        .then(res => res.json())
        .then(data => {

          const cityTotals = {};

          data.forEach(item => {
            cityTotals[item.city] = (cityTotals[item.city] || 0) + item.cases;
          });

          let html = "<h3>🚨 Alerts</h3>";

          Object.keys(cityTotals).forEach(city => {
            let total = cityTotals[city];

            if (total > 300) {
              html += `<p style="color:red;">🔴 ${city} High (${total})</p>`;
            } else if (total > 150) {
              html += `<p style="color:orange;">🟡 ${city} Medium (${total})</p>`;
            } else {
              html += `<p style="color:green;">🟢 ${city} Low (${total})</p>`;
            }
          });

          document.getElementById("alertPopup").innerHTML = html;
        });
    };
  }

  // ⚙️ SETTINGS
  const settingsBtn = document.getElementById("settingsBtn");
  if (settingsBtn) {
    settingsBtn.onclick = () => togglePopup("settingsPopup");
  }

  // 👤 ADMIN
  const adminBtn = document.getElementById("adminBtn");
  if (adminBtn) {
    adminBtn.onclick = () => togglePopup("adminPopup");
  }

});
}
// ================= DEFAULT LOAD =================
loadPage("dashboard");