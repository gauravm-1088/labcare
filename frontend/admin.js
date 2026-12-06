const STORAGE_KEY = LABCARE_KEYS.complaints;

function getComplaints() {
  return getStoredList(STORAGE_KEY, []);
}

function saveComplaints(data) {
  saveStoredList(STORAGE_KEY, data);
}

const list = document.getElementById("complaintList");
const alertsStrip = document.getElementById("priorityAlerts");
const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const statusFilter = document.getElementById("statusFilter");
const labFilter = document.getElementById("labFilter");
const resetDemoBtn = document.getElementById("resetDemoBtn");

function updateStats(data) {
  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("pendingCount").textContent =
    data.filter(c => c.status === "Pending").length;
  document.getElementById("progressCount").textContent =
    data.filter(c => c.status === "In Progress").length;
  document.getElementById("resolvedCount").textContent =
    data.filter(c => c.status === "Resolved").length;
}

function renderPriorityAlerts(complaints) {
  const urgentCount = complaints.filter(isUrgentComplaint).length;
  const inventory = getStoredList(LABCARE_KEYS.inventory, []);
  const lowStockCount = inventory.filter(isLowStock).length;

  alertsStrip.innerHTML = "";

  if (!urgentCount && !lowStockCount) {
    alertsStrip.className = "alert-strip all-clear";
    alertsStrip.innerHTML = `
      <span class="alert-strip-text">✓ Everything looks good — no high-priority issues or stock shortages.</span>
    `;
    return;
  }

  alertsStrip.className = "alert-strip";

  const msg = document.createElement("span");
  msg.className = "alert-strip-text";
  const parts = [];
  if (urgentCount) parts.push(`${urgentCount} High Priority Issue${urgentCount === 1 ? "" : "s"}`);
  if (lowStockCount) parts.push(`${lowStockCount} Low Stock Item${lowStockCount === 1 ? "" : "s"}`);
  msg.textContent = `⚠ Attention Needed: ${parts.join(" · ")}`;

  const actions = document.createElement("div");
  actions.className = "alert-strip-actions";

  if (urgentCount) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "small-btn";
    btn.textContent = "Filter High Priority";
    btn.addEventListener("click", () => {
      priorityFilter.value = "High";
      statusFilter.value = "All";
      renderComplaints();
    });
    actions.appendChild(btn);
  }

  if (lowStockCount) {
    const link = document.createElement("a");
    link.href = "inventory.html";
    link.className = "small-btn";
    link.textContent = "View Low Stock →";
    actions.appendChild(link);
  }

  alertsStrip.append(msg, actions);
}

function renderComplaints() {
  const complaints = getComplaints();
  updateStats(complaints);
  renderPriorityAlerts(complaints);

  const search = searchInput.value.toLowerCase();
  const selectedPriority = priorityFilter.value;
  const selectedStatus = statusFilter.value;
  const selectedLab = labFilter.value;

  const filtered = complaints.filter(c => {
    const identity = c.role === "Student"
      ? [c.name, c.roll, c.course, c.year]
      : [c.name, c.employeeID, c.designation, c.department];

    const searchable = [
      c.id, c.name, c.role, c.lab, c.equipment,
      c.description, ...identity
    ];

    return searchable.some(v =>
      String(v || "").toLowerCase().includes(search)
    ) &&
    (selectedPriority === "All" || c.priority === selectedPriority) &&
    (selectedStatus === "All" || c.status === selectedStatus) &&
    (selectedLab === "All" || c.lab === selectedLab);
  });

  list.innerHTML = "";

  if (!filtered.length) {
    list.innerHTML = `
      <div class="empty">
        <h3>No matching complaints</h3>
        <p>Try clearing filters or submit a new complaint.</p>
      </div>`;
    return;
  }

  filtered.forEach(c => {
    const card = document.createElement("article");
    card.className = "complaint-card";

    const content = document.createElement("div");

    // Top row: Equipment + ID + Priority + Status
    const top = document.createElement("div");
    top.className = "complaint-top";

    const title = document.createElement("h3");
    title.textContent = c.equipment;

    const idBadge = document.createElement("span");
    idBadge.className = "complaint-id";
    idBadge.textContent = c.id;

    const priBadge = document.createElement("span");
    const priClass = c.priority === "High"
      ? "badge-high"
      : c.priority === "Medium" ? "badge-medium" : "badge-low";
    priBadge.className = `badge ${priClass}`;
    priBadge.textContent = `${c.priority} Priority`;

    const statusBadge = document.createElement("span");
    statusBadge.className = "status " + c.status.replace(" ", "-");
    statusBadge.textContent = c.status;

    top.append(title, idBadge, priBadge, statusBadge);

    // Description
    const desc = document.createElement("p");
    desc.className = "complaint-desc";
    desc.textContent = c.description;

    // Compact metadata row
    const meta = document.createElement("div");
    meta.className = "complaint-meta";

    const reporterId = c.role === "Lab Staff"
      ? (c.employeeID || "Staff")
      : (c.roll || "Student");

    const fields = [
      ["Lab", c.lab],
      ["Category", c.category],
      ["Reported by", `${c.name} (${c.role || "Student"} · ${reporterId})`],
      ["Date", c.date]
    ];

    fields.forEach(([label, val]) => {
      const span = document.createElement("span");
      const strong = document.createElement("strong");
      strong.textContent = `${label}: `;
      span.append(strong, document.createTextNode(val));
      meta.appendChild(span);
    });

    content.append(top, desc, meta);

    if (c.imageData) {
      const img = document.createElement("img");
      img.src = c.imageData;
      img.alt = "Complaint proof";
      img.loading = "lazy";
      content.appendChild(img);
    }

    // Right actions
    const side = document.createElement("div");
    side.className = "complaint-side";

    const label = document.createElement("label");
    label.textContent = "Status";

    const select = document.createElement("select");
    ["Pending", "In Progress", "Resolved"].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected = c.status === status;
      select.appendChild(option);
    });

    select.addEventListener("change", () => {
      const all = getComplaints();
      const item = all.find(x => x.id === c.id);
      if (item) {
        item.status = select.value;
        saveComplaints(all);
        renderComplaints();
      }
    });

    const repairBtn = document.createElement("a");
    repairBtn.href = `repairs.html?complaintId=${encodeURIComponent(c.id)}`;
    repairBtn.className = "small-btn";
    repairBtn.textContent = "🛠 Log Repair";

    side.append(label, select, repairBtn);
    card.append(content, side);
    list.appendChild(card);
  });
}

searchInput.addEventListener("input", renderComplaints);
priorityFilter.addEventListener("change", renderComplaints);
statusFilter.addEventListener("change", renderComplaints);
labFilter.addEventListener("change", renderComplaints);
window.addEventListener("storage", renderComplaints);

if (resetDemoBtn) {
  resetDemoBtn.addEventListener("click", () => {
    if (confirm("Restore default sample complaints, inventory, labs, and repairs?")) {
      resetDemoData();
      renderComplaints();
    }
  });
}

renderComplaints();
