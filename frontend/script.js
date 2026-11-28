//  script.js — Lost & Found Campus Hub
//
//  Reads variables from data.js (written by C++):
//    lostItems[]   — array of lost item objects
//    foundItems[]  — array of found item objects
//    matches[]     — pre-computed by C++ matching logic
//    stats{}       — summary counts
//
//  Then renders cards, tabs, and dashboard in the browser.

//  TAB SWITCHING
function showTab(tabName) {
  // Hide all tab contents
  document
    .querySelectorAll(".tab-content")
    .forEach((el) => el.classList.remove("active"));
  document
    .querySelectorAll(".tab")
    .forEach((el) => el.classList.remove("active"));

  // Show selected
  document.getElementById(tabName).classList.add("active");

  // Highlight the right button
  const tabs = document.querySelectorAll(".tab");
  const order = ["matches", "lost", "found", "dashboard"];
  tabs[order.indexOf(tabName)].classList.add("active");
}

//  RENDER STATS BAR  (reads stats from data.js)
function renderStats() {
  const bar = document.getElementById("statsBar");
  bar.innerHTML = `
    <div class="stat-card"><div class="stat-num c-red">${stats.totalLost}</div><div class="stat-lbl">Lost Items</div></div>
    <div class="stat-card"><div class="stat-num c-green">${stats.totalFound}</div><div class="stat-lbl">Found Items</div></div>
    <div class="stat-card"><div class="stat-num c-purple">${stats.matchCount}</div><div class="stat-lbl">Matches</div></div>
    <div class="stat-card"><div class="stat-num c-yellow">${stats.totalLost - stats.recovered}</div><div class="stat-lbl">Still Missing</div></div>
    <div class="stat-card"><div class="stat-num c-blue">${stats.returned}</div><div class="stat-lbl">Returned</div></div>
  `;
}

//  BUILD ONE ITEM CARD  (helper)
function buildCard(item, type) {
  const badgeClass = type === "LOST" ? "badge-lost" : "badge-found";

  let statusTag = "";
  if (type === "LOST") {
    statusTag = item.isRecovered
      ? `<span class="tag tag-green">✅ Recovered</span>`
      : `<span class="tag tag-red">🔴 Still Missing</span>`;
  } else {
    if (item.isReturned)
      statusTag = `<span class="tag tag-green">✅ Returned</span>`;
    else if (item.isHandedToAdmin)
      statusTag = `<span class="tag tag-yellow">📋 With Admin</span>`;
    else statusTag = `<span class="tag tag-blue">📌 Available</span>`;
  }

  return `
    <div class="card">
      <span class="badge ${badgeClass}">${type}</span>
      <h3>#${item.id} — ${item.category}</h3>
      <p><b>📍 Location:</b> ${item.location}</p>
      <p><b>📅 Date:</b>     ${item.date}</p>
      <p><b>📝 Desc:</b>     ${item.description}</p>
      <p><b>👤 Reporter:</b> ${item.reporter}</p>
      <p><b>📞 Contact:</b>  ${item.contact}</p>
      ${statusTag}
    </div>
  `;
}

//  RENDER MATCHES TAB  (reads matches[] from data.js)
function renderMatches() {
  const el = document.getElementById("matches");

  if (!matches || matches.length === 0) {
    el.innerHTML = `
      <div class="section-title">🔍 Match Results — <span>0 matches</span></div>
      <div class="empty">
        <span class="emoji">🔍</span>
        No matches yet. Report more lost and found items!
      </div>`;
    return;
  }

  let html = `<div class="section-title">🔍 Match Results — <span>${matches.length} match(es)</span></div>`;

  matches.forEach((m) => {
    const icon = m.strength === "Strong" ? "✅" : "⚠️";
    const blockClass =
      m.strength === "Strong" ? "match-strong" : "match-possible";

    html += `
      <div class="match-block ${blockClass}">
        <div class="match-label">${icon} ${m.strength} Match — ${m.category}</div>
        <div class="match-row">
          <div class="match-side lost-side">
            <h4>📵 LOST Item #${m.lostId}</h4>
            <p><b>Location:</b> ${m.lostLocation}</p>
            <p><b>Date:</b>     ${m.lostDate}</p>
            <p><b>Desc:</b>     ${m.lostDesc}</p>
            <p><b>Reporter:</b> ${m.lostReporter}</p>
            <p><b>Contact:</b>  ${m.lostContact}</p>
          </div>
          <div class="match-arrow">→</div>
          <div class="match-side found-side">
            <h4>📌 FOUND Item #${m.foundId}</h4>
            <p><b>Location:</b> ${m.foundLocation}</p>
            <p><b>Date:</b>     ${m.foundDate}</p>
            <p><b>Desc:</b>     ${m.foundDesc}</p>
            <p><b>Reporter:</b> ${m.foundReporter}</p>
            <p><b>Contact:</b>  ${m.foundContact}</p>
          </div>
        </div>
      </div>`;
  });

  el.innerHTML = html;
}

//  RENDER LOST TAB  (reads lostItems[] from data.js)
function renderLost() {
  const el = document.getElementById("lost");

  if (!lostItems || lostItems.length === 0) {
    el.innerHTML = `
      <div class="section-title">📵 Lost Items — <span>0 items</span></div>
      <div class="empty"><span class="emoji">📵</span>No lost items reported yet.</div>`;
    return;
  }

  let html = `<div class="section-title">📵 Lost Items — <span>${lostItems.length} item(s)</span></div><div class="grid">`;
  lostItems.forEach((item) => {
    html += buildCard(item, "LOST");
  });
  html += "</div>";
  el.innerHTML = html;
}

//  RENDER FOUND TAB  (reads foundItems[] from data.js)
function renderFound() {
  const el = document.getElementById("found");

  if (!foundItems || foundItems.length === 0) {
    el.innerHTML = `
      <div class="section-title">📌 Found Items — <span>0 items</span></div>
      <div class="empty"><span class="emoji">📌</span>No found items reported yet.</div>`;
    return;
  }

  let html = `<div class="section-title">📌 Found Items — <span>${foundItems.length} item(s)</span></div><div class="grid">`;
  foundItems.forEach((item) => {
    html += buildCard(item, "FOUND");
  });
  html += "</div>";
  el.innerHTML = html;
}

//  RENDER DASHBOARD TAB
function renderDashboard() {
  const el = document.getElementById("dashboard");

  const stillMissing = stats.totalLost - stats.recovered;
  const available = stats.totalFound - stats.returned;

  el.innerHTML = `
    <div class="section-title">📊 Admin Dashboard</div>
    <div class="dashboard-grid">
      <div class="dash-card"><div class="big-num c-red">${stats.totalLost}</div><div class="big-lbl">Total Lost</div></div>
      <div class="dash-card"><div class="big-num c-green">${stats.totalFound}</div><div class="big-lbl">Total Found</div></div>
      <div class="dash-card"><div class="big-num c-purple">${stats.matchCount}</div><div class="big-lbl">Matches Found</div></div>
      <div class="dash-card"><div class="big-num c-yellow">${stillMissing}</div><div class="big-lbl">Still Missing</div></div>
      <div class="dash-card"><div class="big-num c-blue">${stats.returned}</div><div class="big-lbl">Returned</div></div>
      <div class="dash-card"><div class="big-num c-green">${available}</div><div class="big-lbl">Available Found</div></div>
    </div>

    <div class="section-title" style="margin-top:8px">📋 All Records</div>
    <div class="grid">
      ${lostItems.map((i) => buildCard(i, "LOST")).join("")}
      ${foundItems.map((i) => buildCard(i, "FOUND")).join("")}
    </div>
  `;
}

//  INIT — runs when page loads
function init() {
  renderStats();
  renderMatches();
  renderLost();
  renderFound();
  renderDashboard();
}

// Run on page load
init();
