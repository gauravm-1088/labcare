const labsGrid = document.getElementById("labsGrid");
const labDetailPanel = document.getElementById("labDetailPanel");

const params = new URLSearchParams(window.location.search);
let selectedLab = params.get("lab") || "Computer Lab";

function highlightSidebarLab() {
  document.querySelectorAll("#sidebarLabMenu a").forEach(a => {
    const url = new URL(a.href, window.location.href);
    a.classList.toggle("active-lab", url.searchParams.get("lab") === selectedLab);
  });
}

function renderLabProfiles() {
  const labs = getStoredList(LABCARE_KEYS.labs, DEFAULT_LABS);
  const complaints = getStoredList(LABCARE_KEYS.complaints, []);
  const inventory = getStoredList(LABCARE_KEYS.inventory, []);

  if (!labs.some(l => l.name === selectedLab) && labs.length) {
    selectedLab = labs[0].name;
  }

  highlightSidebarLab();
  labsGrid.innerHTML = "";

  labs.forEach(lab => {
    const labComplaints = complaints.filter(c => c.lab === lab.name);
    const openComplaints = labComplaints.filter(c => c.status !== "Resolved").length;
    const labItems = inventory.filter(i => i.lab === lab.name);
    const faultyItems = labItems.filter(i => i.condition !== "Working").length;
    const shortages = labItems.filter(isLowStock).length;

    const card = document.createElement("article");
    card.className = "module-card" + (lab.name === selectedLab ? " selected-card" : "");
    card.style.cursor = "pointer";

    const title = document.createElement("h3");
    title.textContent = lab.name;

    const desc = document.createElement("p");
    desc.textContent = lab.description;

    const info = document.createElement("p");
    info.textContent = `Room: ${lab.room} • In-charge: ${lab.incharge}`;

    const badges = document.createElement("div");
    badges.style.display = "flex";
    badges.style.gap = "8px";
    badges.style.flexWrap = "wrap";

    const openBadge = document.createElement("span");
    openBadge.className = openComplaints ? "badge badge-medium" : "badge badge-working";
    openBadge.textContent = `${openComplaints} Open Issue${openComplaints === 1 ? "" : "s"}`;
    badges.appendChild(openBadge);

    if (faultyItems) {
      const fBadge = document.createElement("span");
      fBadge.className = "badge badge-faulty";
      fBadge.textContent = `${faultyItems} Faulty/Repair`;
      badges.appendChild(fBadge);
    }

    if (shortages) {
      const sBadge = document.createElement("span");
      sBadge.className = "badge badge-shortage";
      sBadge.textContent = `${shortages} Low Stock`;
      badges.appendChild(sBadge);
    }

    const meta = document.createElement("div");
    meta.className = "meta-row";
    meta.innerHTML = `<span>Capacity: ${lab.systems} stations</span><span>Items tracked: ${labItems.length}</span>`;

    card.append(title, desc, info, badges, meta);
    card.addEventListener("click", () => {
      selectedLab = lab.name;
      renderLabProfiles();
    });

    labsGrid.appendChild(card);
  });

  renderSelectedLabDetails(labs, complaints, inventory);
}

function renderSelectedLabDetails(labs, complaints, inventory) {
  const lab = labs.find(l => l.name === selectedLab);
  if (!lab) return;

  const labItems = inventory.filter(i => i.lab === lab.name);
  const labComplaints = complaints.filter(c => c.lab === lab.name);

  labDetailPanel.innerHTML = "";

  const header = document.createElement("div");
  header.className = "panel-header";

  const left = document.createElement("div");
  const h2 = document.createElement("h2");
  h2.textContent = `${lab.name} — Detailed Status`;
  const sub = document.createElement("p");
  sub.textContent = `${lab.room} | Lab In-charge: ${lab.incharge}`;
  left.append(h2, sub);

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.gap = "10px";
  actions.innerHTML = `
    <a href="inventory.html" class="outline-btn">Manage Inventory</a>
    <a href="report.html" class="primary-btn">＋ Report Lab Issue</a>
  `;

  header.append(left, actions);
  labDetailPanel.appendChild(header);

  const eqTitle = document.createElement("h3");
  eqTitle.textContent = "Equipment & Stock in This Laboratory";
  eqTitle.style.fontSize = "13px";
  eqTitle.style.marginBottom = "10px";
  labDetailPanel.appendChild(eqTitle);

  if (!labItems.length) {
    const emptyEq = document.createElement("p");
    emptyEq.textContent = "No equipment recorded for this lab yet.";
    emptyEq.style.fontSize = "12px";
    emptyEq.style.color = "#748198";
    labDetailPanel.appendChild(emptyEq);
  } else {
    const tableWrap = document.createElement("div");
    tableWrap.className = "table-wrap";
    const table = document.createElement("table");
    table.className = "data-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Equipment</th>
          <th>Condition</th>
          <th>Stock</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector("tbody");
    labItems.forEach(item => {
      const tr = document.createElement("tr");
      const condClass = item.condition === "Working"
        ? "badge-working"
        : item.condition === "Faulty" ? "badge-faulty" : "badge-repair";
      const low = isLowStock(item);

      tr.innerHTML = `
        <td>${item.id}</td>
        <td><strong>${item.name}</strong></td>
        <td><span class="badge ${condClass}">${item.condition}</span></td>
        <td>${item.stock} / ${item.minStock} min</td>
        <td>${low ? '<span class="badge badge-shortage">Low Stock</span>' : '<span class="badge badge-working">Sufficient</span>'}</td>
      `;
      tbody.appendChild(tr);
    });
    tableWrap.appendChild(table);
    labDetailPanel.appendChild(tableWrap);
  }

  const cmpTitle = document.createElement("h3");
  cmpTitle.textContent = `Recent Complaints (${labComplaints.length})`;
  cmpTitle.style.fontSize = "13px";
  cmpTitle.style.margin = "22px 0 10px";
  labDetailPanel.appendChild(cmpTitle);

  if (!labComplaints.length) {
    const emptyCmp = document.createElement("p");
    emptyCmp.textContent = "No complaints reported for this laboratory.";
    emptyCmp.style.fontSize = "12px";
    emptyCmp.style.color = "#748198";
    labDetailPanel.appendChild(emptyCmp);
  } else {
    const listDiv = document.createElement("div");
    listDiv.className = "complaint-list";
    labComplaints.forEach(c => {
      const row = document.createElement("div");
      row.className = "alert-item";
      row.style.borderColor = "#e9edf4";

      const info = document.createElement("div");
      const eq = document.createElement("strong");
      eq.textContent = `${c.equipment} (${c.id})`;
      info.append(eq, document.createTextNode(` — ${c.description}`));

      const st = document.createElement("span");
      st.className = "status " + c.status.replace(" ", "-");
      st.style.marginTop = "0";
      st.textContent = `${c.priority} • ${c.status}`;

      row.append(info, st);
      listDiv.appendChild(row);
    });
    labDetailPanel.appendChild(listDiv);
  }
}

renderLabProfiles();

