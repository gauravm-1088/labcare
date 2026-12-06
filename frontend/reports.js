function renderBarList(container, items, total) {
  container.innerHTML = "";
  const safeTotal = Math.max(1, total);

  items.forEach(item => {
    const pct = Math.round((item.count / safeTotal) * 100);
    const wrap = document.createElement("div");

    const top = document.createElement("div");
    top.className = "bar-item-top";
    top.innerHTML = `<span>${item.label}</span><span>${item.count} (${pct}%)</span>`;

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill " + (item.colorClass || "");
    fill.style.width = `${pct}%`;

    track.appendChild(fill);
    wrap.append(top, track);
    container.appendChild(wrap);
  });
}

function renderReports() {
  const labs = getStoredList(LABCARE_KEYS.labs, DEFAULT_LABS);
  const complaints = getStoredList(LABCARE_KEYS.complaints, []);
  const inventory = getStoredList(LABCARE_KEYS.inventory, []);
  const repairs = getStoredList(LABCARE_KEYS.repairs, []);

  const totalCmp = complaints.length;
  const resolvedCmp = complaints.filter(c => c.status === "Resolved").length;
  const resRate = totalCmp ? Math.round((resolvedCmp / totalCmp) * 100) : 0;
  const shortages = inventory.filter(isLowStock).length;
  const totalCost = repairs.reduce((sum, r) => sum + Number(r.cost || 0), 0);

  document.getElementById("repTotalCmp").textContent = totalCmp;
  document.getElementById("repResRate").textContent = `${resRate}%`;
  document.getElementById("repShortages").textContent = shortages;
  document.getElementById("repTotalRepairs").textContent = repairs.length;
  document.getElementById("repTotalCost").textContent = `Total cost: ₹${totalCost}`;

  const labBarItems = labs.map(l => ({
    label: l.name,
    count: complaints.filter(c => c.lab === l.name).length,
    colorClass: ""
  }));
  renderBarList(document.getElementById("labBars"), labBarItems, totalCmp);

  const priorityBarItems = [
    { label: "High Priority", count: complaints.filter(c => c.priority === "High").length, colorClass: "red-fill" },
    { label: "Medium Priority", count: complaints.filter(c => c.priority === "Medium").length, colorClass: "orange-fill" },
    { label: "Low Priority", count: complaints.filter(c => c.priority === "Low").length, colorClass: "green-fill" },
    { label: "Resolved Complaints", count: resolvedCmp, colorClass: "green-fill" }
  ];
  renderBarList(document.getElementById("priorityBars"), priorityBarItems, totalCmp);

  const tbody = document.getElementById("summaryTableBody");
  tbody.innerHTML = "";

  labs.forEach(l => {
    const labCmp = complaints.filter(c => c.lab === l.name);
    const open = labCmp.filter(c => c.status !== "Resolved").length;
    const high = labCmp.filter(c => c.priority === "High" && c.status !== "Resolved").length;
    const faulty = inventory.filter(i => i.lab === l.name && i.condition !== "Working").length;
    const low = inventory.filter(i => i.lab === l.name && isLowStock(i)).length;
    const repCount = repairs.filter(r => r.lab === l.name).length;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${l.name}</strong></td>
      <td>${labCmp.length}</td>
      <td>${open}</td>
      <td>${high}</td>
      <td>${faulty}</td>
      <td>${low}</td>
      <td>${repCount}</td>
    `;
    tbody.appendChild(tr);
  });
}

renderReports();

