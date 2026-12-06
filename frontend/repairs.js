const repairForm = document.getElementById("repairForm");
const repairFormBox = document.getElementById("repairFormBox");
const toggleRepairBtn = document.getElementById("toggleRepairBtn");
const closeRepairBtn = document.getElementById("closeRepairBtn");
const repComplaintSelect = document.getElementById("repComplaintId");
const repLab = document.getElementById("repLab");
const repEquipment = document.getElementById("repEquipment");
const repDate = document.getElementById("repDate");
const repairList = document.getElementById("repairList");
const repSearch = document.getElementById("repSearch");
const repLabFilter = document.getElementById("repLabFilter");

repDate.valueAsDate = new Date();

if (toggleRepairBtn && repairFormBox) {
  toggleRepairBtn.addEventListener("click", () => {
    repairFormBox.hidden = !repairFormBox.hidden;
  });
}

if (closeRepairBtn && repairFormBox) {
  closeRepairBtn.addEventListener("click", () => {
    repairFormBox.hidden = true;
  });
}

function populateComplaintDropdown() {
  const complaints = getStoredList(LABCARE_KEYS.complaints, []);
  repComplaintSelect.innerHTML = `<option value="">General Maintenance</option>`;

  complaints.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.id} — ${c.equipment} (${c.lab}) [${c.status}]`;
    repComplaintSelect.appendChild(opt);
  });

  const urlId = new URLSearchParams(window.location.search).get("complaintId");
  if (urlId) {
    repComplaintSelect.value = urlId;
    fillFromComplaint(urlId);
    if (repairFormBox) repairFormBox.hidden = false;
  }
}

function fillFromComplaint(complaintId) {
  if (!complaintId) return;
  const complaints = getStoredList(LABCARE_KEYS.complaints, []);
  const found = complaints.find(c => c.id === complaintId);
  if (found) {
    repLab.value = found.lab;
    repEquipment.value = found.equipment;
  }
}

repComplaintSelect.addEventListener("change", () => {
  fillFromComplaint(repComplaintSelect.value);
});

function renderRepairs() {
  const repairs = getStoredList(LABCARE_KEYS.repairs, []);
  const q = repSearch.value.trim().toLowerCase();
  const lab = repLabFilter.value;

  const filtered = repairs.filter(r => {
    const matchesText = [r.id, r.complaintId, r.lab, r.equipment, r.technician, r.action]
      .some(v => String(v || "").toLowerCase().includes(q));
    const matchesLab = lab === "All" || r.lab === lab;
    return matchesText && matchesLab;
  });

  repairList.innerHTML = "";

  if (!filtered.length) {
    repairList.innerHTML = `
      <div class="empty">
        <h3>No repair records found</h3>
        <p>Click "+ Log Repair" above to record maintenance work.</p>
      </div>`;
    return;
  }

  filtered.forEach(r => {
    const card = document.createElement("article");
    card.className = "complaint-card";

    const content = document.createElement("div");

    const top = document.createElement("div");
    top.className = "complaint-top";
    const h3 = document.createElement("h3");
    h3.textContent = r.equipment;
    const idBadge = document.createElement("span");
    idBadge.className = "complaint-id";
    idBadge.textContent = r.id;
    const doneBadge = document.createElement("span");
    doneBadge.className = "status Resolved";
    doneBadge.textContent = "Completed";
    top.append(h3, idBadge, doneBadge);

    const desc = document.createElement("p");
    desc.className = "complaint-desc";
    desc.textContent = r.action;

    const meta = document.createElement("div");
    meta.className = "complaint-meta";
    const fields = [
      ["Lab", r.lab],
      ["Technician", r.technician],
      ["Date", r.date]
    ];
    if (r.complaintId) fields.push(["Complaint", r.complaintId]);

    fields.forEach(([label, val]) => {
      const span = document.createElement("span");
      const strong = document.createElement("strong");
      strong.textContent = `${label}: `;
      span.append(strong, document.createTextNode(val));
      meta.appendChild(span);
    });

    content.append(top, desc, meta);

    const side = document.createElement("div");
    side.className = "complaint-side";
    const costLabel = document.createElement("label");
    costLabel.textContent = "Repair Cost";
    const costVal = document.createElement("strong");
    costVal.style.fontSize = "16px";
    costVal.textContent = `₹${Number(r.cost || 0)}`;
    side.append(costLabel, costVal);

    card.append(content, side);
    repairList.appendChild(card);
  });
}

repairForm.addEventListener("submit", e => {
  e.preventDefault();

  const repairs = getStoredList(LABCARE_KEYS.repairs, []);
  const linkedId = repComplaintSelect.value;

  const newRepair = {
    id: "REP-" + Date.now().toString().slice(-4),
    complaintId: linkedId,
    lab: repLab.value,
    equipment: repEquipment.value.trim(),
    technician: document.getElementById("repTech").value.trim(),
    action: document.getElementById("repAction").value.trim(),
    cost: Number(document.getElementById("repCost").value || 0),
    date: repDate.value
  };

  repairs.unshift(newRepair);
  saveStoredList(LABCARE_KEYS.repairs, repairs);

  if (linkedId && document.getElementById("markResolved").checked) {
    const complaints = getStoredList(LABCARE_KEYS.complaints, []);
    const target = complaints.find(c => c.id === linkedId);
    if (target) {
      target.status = "Resolved";
      saveStoredList(LABCARE_KEYS.complaints, complaints);
    }
  }

  repairForm.reset();
  repDate.valueAsDate = new Date();
  if (repairFormBox) repairFormBox.hidden = true;
  populateComplaintDropdown();
  renderRepairs();
});

repSearch.addEventListener("input", renderRepairs);
repLabFilter.addEventListener("change", renderRepairs);

populateComplaintDropdown();
renderRepairs();
