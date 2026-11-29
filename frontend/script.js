// ==========================================================================
//  Lost & Found Campus Hub — Executive Dashboard Engine
//  Salim Habib University Edition
// ==========================================================================

// Global state
let currentView = "kanban";
let searchQuery = "";
let selectedCategory = "all";
let selectedLocation = "all";
let selectedItemForModal = null;

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  displayCurrentDate();
  renderAllViews();
});

// Display formatted date
function displayCurrentDate() {
  const el = document.getElementById("currentDate");
  if (el) {
    const now = new Date();
    const options = {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    };
    el.textContent = now.toLocaleDateString("en-US", options);
  }
}

// Switch Active View (Kanban, Match Radar, All Records, Analytics)
function switchView(viewName) {
  currentView = viewName;

  // Toggle navigation tab states
  document
    .querySelectorAll(".nav-tab")
    .forEach((tab) => tab.classList.remove("active"));
  const activeTab = document.getElementById(`tab-${viewName}`);
  if (activeTab) activeTab.classList.add("active");

  // Toggle view panels
  document
    .querySelectorAll(".view-panel")
    .forEach((panel) => panel.classList.remove("active"));
  const activePanel = document.getElementById(`view-${viewName}`);
  if (activePanel) activePanel.classList.add("active");
}

// Global Filter & Search handlers
function handleSearch() {
  const input = document.getElementById("searchInput");
  searchQuery = input.value.trim().toLowerCase();

  const clearBtn = document.getElementById("clearSearch");
  clearBtn.style.display = searchQuery ? "block" : "none";

  renderAllViews();
}

function clearSearchInput() {
  const input = document.getElementById("searchInput");
  input.value = "";
  searchQuery = "";
  document.getElementById("clearSearch").style.display = "none";
  renderAllViews();
}

function handleFilter() {
  selectedCategory = document
    .getElementById("filterCategory")
    .value.toLowerCase();
  selectedLocation = document
    .getElementById("filterLocation")
    .value.toLowerCase();
  renderAllViews();
}

function resetAllFilters() {
  document.getElementById("searchInput").value = "";
  document.getElementById("filterCategory").value = "all";
  document.getElementById("filterLocation").value = "all";
  searchQuery = "";
  selectedCategory = "all";
  selectedLocation = "all";
  document.getElementById("clearSearch").style.display = "none";
  renderAllViews();
}

// Filter item predicate
function matchesFilter(item) {
  if (
    selectedCategory !== "all" &&
    !item.category.toLowerCase().includes(selectedCategory)
  ) {
    return false;
  }
  if (
    selectedLocation !== "all" &&
    !item.location.toLowerCase().includes(selectedLocation)
  ) {
    return false;
  }
  if (searchQuery) {
    const hay =
      `${item.id} ${item.category} ${item.location} ${item.description} ${item.reporter} ${item.contact}`.toLowerCase();
    if (!hay.includes(searchQuery)) return false;
  }
  return true;
}

// Main Render Function
function renderAllViews() {
  renderKPIs();
  renderKanban();
  renderMatchRadar();
  renderAllRecords();
  renderAnalytics();
}

// ==========================================================================
// 1. KPI Metric Cards
// ==========================================================================
function renderKPIs() {
  const safeLost = Array.isArray(lostItems) ? lostItems : [];
  const safeFound = Array.isArray(foundItems) ? foundItems : [];
  const safeMatches = Array.isArray(matches) ? matches : [];

  const missingCount = safeLost.filter((i) => !i.isRecovered).length;
  const vaultCount = safeFound.filter((i) => !i.isReturned).length;
  const matchCount = safeMatches.length;
  const returnedCount =
    safeFound.filter((i) => i.isReturned).length +
    safeLost.filter((i) => i.isRecovered).length;

  document.getElementById("kpi-lost").textContent = missingCount;
  document.getElementById("kpi-found").textContent = vaultCount;
  document.getElementById("kpi-matches").textContent = matchCount;
  document.getElementById("kpi-returned").textContent = returnedCount;

  const totalReports = safeLost.length + safeFound.length;
  const recoveryRate =
    totalReports > 0 ? Math.round((returnedCount / totalReports) * 100) : 0;
  const recoveryRateEl = document.getElementById("kpi-recovery-rate");
  if (recoveryRateEl) {
    recoveryRateEl.textContent = `${recoveryRate}% resolved`;
  }

  document.getElementById("badge-kanban-total").textContent = totalReports;
  document.getElementById("badge-matches").textContent = matchCount;
  document.getElementById("badge-all").textContent = totalReports;
}

function getCategoryClass(cat) {
  const c = (cat || "").toLowerCase();
  if (c.includes("wallet")) return "cat-wallet";
  if (c.includes("phone") || c.includes("tech") || c.includes("laptop"))
    return "cat-phone";
  if (c.includes("key")) return "cat-keys";
  if (c.includes("bag") || c.includes("backpack")) return "cat-bag";
  if (c.includes("book") || c.includes("notes")) return "cat-book";
  return "cat-other";
}

// ==========================================================================
// 2. Kanban Board View
// ==========================================================================
function renderKanban() {
  const safeLost = Array.isArray(lostItems) ? lostItems : [];
  const safeFound = Array.isArray(foundItems) ? foundItems : [];
  const safeMatches = Array.isArray(matches) ? matches : [];

  const filteredLost = safeLost.filter(matchesFilter);
  const filteredFound = safeFound.filter(matchesFilter);

  // Column 1: Missing Lost Items
  const colMissing = filteredLost.filter((i) => !i.isRecovered);
  const containerLost = document.getElementById("cards-lost");
  document.getElementById("cnt-col-lost").textContent = colMissing.length;

  if (colMissing.length === 0) {
    containerLost.innerHTML = renderEmptyColumn("No active lost reports");
  } else {
    containerLost.innerHTML = colMissing
      .map((item) => renderKanbanCard(item, "LOST"))
      .join("");
  }

  // Column 2: Algorithmic Matches
  const containerMatches = document.getElementById("cards-matches");
  document.getElementById("cnt-col-matches").textContent = safeMatches.length;

  if (safeMatches.length === 0) {
    containerMatches.innerHTML = renderEmptyColumn("No pairs detected yet");
  } else {
    containerMatches.innerHTML = safeMatches
      .map((m) => renderKanbanMatchCard(m))
      .join("");
  }

  // Column 3: Found / In Custody
  const colFoundVault = filteredFound.filter((i) => !i.isReturned);
  const containerFound = document.getElementById("cards-found");
  document.getElementById("cnt-col-found").textContent = colFoundVault.length;

  if (colFoundVault.length === 0) {
    containerFound.innerHTML = renderEmptyColumn("No items in vault custody");
  } else {
    containerFound.innerHTML = colFoundVault
      .map((item) => renderKanbanCard(item, "FOUND"))
      .join("");
  }

  // Column 4: Returned / Handed Over
  const colReturned = [
    ...filteredFound
      .filter((i) => i.isReturned)
      .map((i) => ({ ...i, __type: "FOUND" })),
    ...filteredLost
      .filter((i) => i.isRecovered)
      .map((i) => ({ ...i, __type: "LOST" })),
  ];
  const containerReturned = document.getElementById("cards-returned");
  document.getElementById("cnt-col-returned").textContent = colReturned.length;

  if (colReturned.length === 0) {
    containerReturned.innerHTML = renderEmptyColumn("No items returned yet");
  } else {
    containerReturned.innerHTML = colReturned
      .map((item) => renderKanbanCard(item, item.__type || "FOUND", true))
      .join("");
  }
}

function renderKanbanCard(item, type, isReturned = false) {
  const catClass = getCategoryClass(item.category);
  const serialized = encodeURIComponent(
    JSON.stringify({ ...item, itemType: type }),
  );

  return `
    <div class="k-card" onclick="openModal('${serialized}')">
      <div class="k-card-header">
        <span class="k-item-id">#${item.id}</span>
        <span class="k-category-pill ${catClass}">${item.category}</span>
      </div>
      <div class="k-title">${item.category}</div>
      <div class="k-meta-row">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
        <span>${item.location}</span>
      </div>
      <div class="k-meta-row">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        <span>${item.date}</span>
      </div>
      <div class="k-desc-snippet">${item.description}</div>
      <div class="k-footer">
        <span>👤 ${item.reporter}</span>
        <span style="color: ${isReturned ? "var(--accent-cyan)" : type === "LOST" ? "var(--accent-rose)" : "var(--accent-emerald)"}">
          ${isReturned ? "✓ Claimed" : type === "LOST" ? "● Missing" : "● In Vault"}
        </span>
      </div>
    </div>
  `;
}

function renderKanbanMatchCard(m) {
  const isStrong = m.strength === "Strong";
  const strengthClass = isStrong ? "strength-strong" : "strength-possible";
  const icon = isStrong ? "⚡" : "🔍";

  return `
    <div class="k-match-card" onclick="switchView('matches')">
      <div class="match-strength-banner ${strengthClass}">
        <span>${icon} ${m.strength} Match</span>
        <span>${m.category}</span>
      </div>
      <div class="match-pair-split">
        <div class="split-side">
          <div class="split-tag lost">LOST #${m.lostId}</div>
          <div><strong>${m.lostReporter}</strong> (${m.lostLocation})</div>
        </div>
        <div class="split-side">
          <div class="split-tag found">FOUND #${m.foundId}</div>
          <div><strong>${m.foundReporter}</strong> (${m.foundLocation})</div>
        </div>
      </div>
    </div>
  `;
}

function renderEmptyColumn(msg) {
  return `
    <div class="empty-col">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg>
      <div>${msg}</div>
    </div>
  `;
}

// ==========================================================================
// 3. Match Radar
// ==========================================================================
function renderMatchRadar() {
  const container = document.getElementById("matchRadarContainer");
  const safeMatches = Array.isArray(matches) ? matches : [];

  if (safeMatches.length === 0) {
    container.innerHTML = `
      <div class="empty-col" style="background:var(--bg-card); border-radius:var(--radius-lg); padding:60px 20px;">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <h3 style="margin-bottom:6px; color:var(--text-primary);">No Algorithmic Matches Found</h3>
        <p>The C++ matching engine automatically compares category and location when new items are reported in the terminal.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = safeMatches
    .map((m) => {
      const isStrong = m.strength === "Strong";
      const borderClass = isStrong ? "strong-border" : "";
      const badgeColor = isStrong ? "#4ade80" : "#fbbf24";

      return `
      <div class="radar-row ${borderClass}">
        <div class="radar-top-bar">
          <div class="radar-badge" style="color: ${badgeColor}">
            <span>${isStrong ? "⚡" : "🔍"}</span>
            <span>${m.strength} Match Identified</span>
            <span style="color:var(--text-muted); font-weight:400;">&bull; Category: <strong>${m.category}</strong></span>
          </div>
          <div class="radar-confidence">
            ${isStrong ? "✅ Category AND Campus Location Identical" : "⚠️ Category Match (Relocated on Campus)"}
          </div>
        </div>

        <div class="radar-columns">
          <div class="radar-side">
            <div class="side-header">
              <span class="side-tag lost-tag">LOST ITEM #${m.lostId}</span>
              <span style="font-size:0.75rem; color:var(--text-muted);">${m.lostDate}</span>
            </div>
            <div class="radar-detail-row"><span>Category</span><span>${m.category}</span></div>
            <div class="radar-detail-row"><span>Location</span><span>${m.lostLocation}</span></div>
            <div class="radar-detail-row"><span>Reporter</span><span>${m.lostReporter}</span></div>
            <div class="radar-detail-row"><span>Contact</span><span>${m.lostContact}</span></div>
            <div class="radar-detail-row"><span>Notes</span><span>${m.lostDesc}</span></div>
          </div>

          <div class="radar-connector">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </div>

          <div class="radar-side">
            <div class="side-header">
              <span class="side-tag found-tag">FOUND ITEM #${m.foundId}</span>
              <span style="font-size:0.75rem; color:var(--text-muted);">${m.foundDate}</span>
            </div>
            <div class="radar-detail-row"><span>Category</span><span>${m.category}</span></div>
            <div class="radar-detail-row"><span>Location</span><span>${m.foundLocation}</span></div>
            <div class="radar-detail-row"><span>Finder</span><span>${m.foundReporter}</span></div>
            <div class="radar-detail-row"><span>Contact</span><span>${m.foundContact}</span></div>
            <div class="radar-detail-row"><span>Notes</span><span>${m.foundDesc}</span></div>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

// ==========================================================================
// 4. All Central Records
// ==========================================================================
function renderAllRecords() {
  const container = document.getElementById("allRecordsGrid");
  const safeLost = Array.isArray(lostItems) ? lostItems : [];
  const safeFound = Array.isArray(foundItems) ? foundItems : [];

  const combined = [
    ...safeLost.map((i) => ({ ...i, itemType: "LOST" })),
    ...safeFound.map((i) => ({ ...i, itemType: "FOUND" })),
  ].filter(matchesFilter);

  if (combined.length === 0) {
    container.innerHTML = `
      <div class="empty-col" style="grid-column: 1/-1; background:var(--bg-card); border-radius:var(--radius-lg); padding:40px;">
        <p>No records match the active search or filter criteria.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = combined
    .map((item) => {
      const isLost = item.itemType === "LOST";
      const badgeClass = isLost ? "badge-lost-item" : "badge-found-item";
      const statusText = isLost
        ? item.isRecovered
          ? "✓ Recovered"
          : "● Still Missing"
        : item.isReturned
          ? "✓ Returned"
          : item.isHandedToAdmin
            ? "📋 In Admin Vault"
            : "● Available";

      const serialized = encodeURIComponent(JSON.stringify(item));

      return `
      <div class="full-card" onclick="openModal('${serialized}')">
        <div class="card-top">
          <span class="item-badge ${badgeClass}">${item.itemType} #${item.id}</span>
          <span style="font-size:0.78rem; font-weight:700; color:${item.isRecovered || item.isReturned ? "var(--accent-cyan)" : "var(--text-secondary)"}">${statusText}</span>
        </div>
        <div class="card-title-text">${item.category}</div>
        <div class="detail-list">
          <div class="detail-line">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <span><strong>Location:</strong> ${item.location}</span>
          </div>
          <div class="detail-line">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span><strong>Date:</strong> ${item.date}</span>
          </div>
          <div class="detail-line">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            <span><strong>Reporter:</strong> ${item.reporter}</span>
          </div>
        </div>
        <div class="card-desc-block">${item.description}</div>
      </div>
    `;
    })
    .join("");
}

// ==========================================================================
// 5. Analytics & Leaderboards
// ==========================================================================
function renderAnalytics() {
  const safeLost = Array.isArray(lostItems) ? lostItems : [];
  const safeFound = Array.isArray(foundItems) ? foundItems : [];
  const all = [...safeLost, ...safeFound];

  // Hotspots
  const locCounts = {};
  all.forEach((i) => {
    const loc = (i.location || "Other").trim().toLowerCase();
    locCounts[loc] = (locCounts[loc] || 0) + 1;
  });

  const sortedLocations = Object.entries(locCounts).sort((a, b) => b[1] - a[1]);
  const maxLoc = sortedLocations.length > 0 ? sortedLocations[0][1] : 1;

  const locContainer = document.getElementById("hotspotsList");
  if (sortedLocations.length === 0) {
    locContainer.innerHTML =
      '<div style="color:var(--text-muted); font-size:0.85rem;">No location records available.</div>';
  } else {
    locContainer.innerHTML = sortedLocations
      .slice(0, 5)
      .map(([loc, cnt], idx) => {
        const pct = Math.round((cnt / maxLoc) * 100);
        return `
        <div class="lb-row">
          <div class="lb-meta">
            <div class="lb-name"><span class="lb-rank">#${idx + 1}</span> ${loc}</div>
            <div style="font-weight:700; color:var(--text-primary);">${cnt} ${cnt === 1 ? "incident" : "incidents"}</div>
          </div>
          <div class="lb-bar-bg">
            <div class="lb-bar-fill fill-purple" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
      })
      .join("");
  }

  // Categories
  const catCounts = {};
  all.forEach((i) => {
    const cat = (i.category || "Other").trim().toLowerCase();
    catCounts[cat] = (catCounts[cat] || 0) + 1;
  });

  const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
  const maxCat = sortedCats.length > 0 ? sortedCats[0][1] : 1;

  const catContainer = document.getElementById("categoriesList");
  if (sortedCats.length === 0) {
    catContainer.innerHTML =
      '<div style="color:var(--text-muted); font-size:0.85rem;">No category data available.</div>';
  } else {
    catContainer.innerHTML = sortedCats
      .slice(0, 5)
      .map(([cat, cnt], idx) => {
        const pct = Math.round((cnt / maxCat) * 100);
        return `
        <div class="lb-row">
          <div class="lb-meta">
            <div class="lb-name"><span class="lb-rank">#${idx + 1}</span> ${cat}</div>
            <div style="font-weight:700; color:var(--text-primary);">${cnt} ${cnt === 1 ? "item" : "items"}</div>
          </div>
          <div class="lb-bar-bg">
            <div class="lb-bar-fill fill-emerald" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
      })
      .join("");
  }

  // Activity Feed
  const feedContainer = document.getElementById("activityLog");
  const feedItems = [
    {
      text: `Central C++ database active with ${all.length} registered item(s).`,
      time: "System Active",
      dot: "#3b82f6",
    },
    {
      text: `${stats.matchCount || 0} algorithmic match pairs computed by C++ controller.`,
      time: "Engine Sync",
      dot: "#8b5cf6",
    },
    {
      text: `Storage persisted locally in D:\\LostFoundHub\\data.txt.`,
      time: "Local File Sync",
      dot: "#10b981",
    },
  ];

  feedContainer.innerHTML = feedItems
    .map(
      (item) => `
    <div class="act-item">
      <span class="act-dot" style="background:${item.dot}"></span>
      <div>
        <div class="act-text">${item.text}</div>
        <div class="act-time">${item.time}</div>
      </div>
    </div>
  `,
    )
    .join("");
}

// ==========================================================================
// 6. Modal Popup & Contact Copy
// ==========================================================================
function openModal(serializedItem) {
  try {
    const item = JSON.parse(decodeURIComponent(serializedItem));
    selectedItemForModal = item;

    const isLost = item.itemType === "LOST";
    const badgeEl = document.getElementById("modalTypeBadge");
    badgeEl.textContent = `${item.itemType} #${item.id}`;
    badgeEl.className = `type-pill ${isLost ? "badge-lost-item" : "badge-found-item"}`;

    document.getElementById("modalTitle").textContent = item.category;
    document.getElementById("modalLocation").textContent = item.location;
    document.getElementById("modalDate").textContent = item.date;
    document.getElementById("modalReporter").textContent = item.reporter;
    document.getElementById("modalContact").textContent = item.contact;
    document.getElementById("modalDesc").textContent = item.description;

    const stateBanner = document.getElementById("modalStateBanner");
    if (isLost) {
      if (item.isRecovered) {
        stateBanner.style.background = "rgba(6, 182, 212, 0.15)";
        stateBanner.style.color = "#67e8f9";
        stateBanner.textContent =
          "Status: Successfully Recovered & Handed Over";
      } else {
        stateBanner.style.background = "rgba(239, 68, 68, 0.15)";
        stateBanner.style.color = "#fca5a5";
        stateBanner.textContent =
          "Status: Still Missing (Awaiting Found Match)";
      }
    } else {
      if (item.isReturned) {
        stateBanner.style.background = "rgba(6, 182, 212, 0.15)";
        stateBanner.style.color = "#67e8f9";
        stateBanner.textContent = "Status: Returned to Rightful Owner";
      } else {
        stateBanner.style.background = "rgba(16, 185, 129, 0.15)";
        stateBanner.style.color = "#6ee7b7";
        stateBanner.textContent = "Status: Stored in Campus Vault (Unclaimed)";
      }
    }

    document.getElementById("itemModal").classList.add("open");
  } catch (err) {
    console.error("Failed to open modal:", err);
  }
}

function closeModal() {
  document.getElementById("itemModal").classList.remove("open");
  selectedItemForModal = null;
}

function closeModalOnBackdrop(e) {
  if (e.target.id === "itemModal") {
    closeModal();
  }
}

function copyContact() {
  if (!selectedItemForModal || !selectedItemForModal.contact) return;
  navigator.clipboard
    .writeText(selectedItemForModal.contact)
    .then(() => {
      showToast(`Copied ${selectedItemForModal.contact} to clipboard!`);
    })
    .catch(() => {
      showToast(`Contact: ${selectedItemForModal.contact}`);
    });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}
