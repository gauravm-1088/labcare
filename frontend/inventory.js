const inventoryBody = document.getElementById("inventoryBody");
const addEquipmentBox = document.getElementById("addEquipmentBox");
const toggleAddBtn = document.getElementById("toggleAddBtn");
const closeAddBtn = document.getElementById("closeAddBtn");
const addEquipmentForm = document.getElementById("addEquipmentForm");
const eqSearch = document.getElementById("eqSearch");
const eqLabFilter = document.getElementById("eqLabFilter");
const eqCondFilter = document.getElementById("eqCondFilter");

if (toggleAddBtn && addEquipmentBox) {
  toggleAddBtn.addEventListener("click", () => {
    addEquipmentBox.hidden = !addEquipmentBox.hidden;
  });
}

if (closeAddBtn && addEquipmentBox) {
  closeAddBtn.addEventListener("click", () => {
    addEquipmentBox.hidden = true;
  });
}

function getInventory() {
  return getStoredList(LABCARE_KEYS.inventory, []);
}

function saveInventory(items) {
  saveStoredList(LABCARE_KEYS.inventory, items);
}

function updateInventoryStats(items) {
  document.getElementById("eqTotal").textContent = items.length;
  document.getElementById("eqWorking").textContent =
    items.filter(i => i.condition === "Working").length;
  document.getElementById("eqFaulty").textContent =
    items.filter(i => i.condition !== "Working").length;
  document.getElementById("eqLowStock").textContent =
    items.filter(isLowStock).length;
}

function renderInventory() {
  const items = getInventory();
  updateInventoryStats(items);

  const q = eqSearch.value.trim().toLowerCase();
  const lab = eqLabFilter.value;
  const cond = eqCondFilter.value;

  const filtered = items.filter(item => {
    const matchText =
      item.id.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.lab.toLowerCase().includes(q);
    const matchLab = lab === "All" || item.lab === lab;
    const matchCond = cond === "All" || item.condition === cond;
    return matchText && matchLab && matchCond;
  });

  inventoryBody.innerHTML = "";

  if (!filtered.length) {
    inventoryBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding:30px; color:#7e8ba0;">
          No matching equipment found.
        </td>
      </tr>`;
    return;
  }

  filtered.forEach(item => {
    const tr = document.createElement("tr");

    const condClass = item.condition === "Working"
      ? "badge-working"
      : item.condition === "Faulty" ? "badge-faulty" : "badge-repair";
    const low = isLowStock(item);

    const tdId = document.createElement("td");
    tdId.textContent = item.id;

    const tdLab = document.createElement("td");
    tdLab.textContent = item.lab;

    const tdName = document.createElement("td");
    const strong = document.createElement("strong");
    strong.textContent = item.name;
    tdName.appendChild(strong);

    const tdCond = document.createElement("td");
    tdCond.innerHTML = `<span class="badge ${condClass}">${item.condition}</span>`;

    const tdStock = document.createElement("td");
    const controls = document.createElement("div");
    controls.className = "stock-controls";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "small-btn";
    minusBtn.textContent = "−";
    minusBtn.addEventListener("click", () => adjustStock(item.id, -1));

    const stockTxt = document.createElement("span");
    stockTxt.textContent = `${item.stock} (min ${item.minStock})`;

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "small-btn";
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => adjustStock(item.id, 1));

    controls.append(minusBtn, stockTxt, plusBtn);
    tdStock.appendChild(controls);

    const tdAlert = document.createElement("td");
    tdAlert.innerHTML = low
      ? `<span class="badge badge-shortage">Low Stock Shortage</span>`
      : `<span class="badge badge-working">In Stock</span>`;

    const tdAction = document.createElement("td");
    const select = document.createElement("select");
    select.className = "small-btn";
    ["Working", "Faulty", "Under Repair"].forEach(status => {
      const opt = document.createElement("option");
      opt.value = status;
      opt.textContent = status;
      opt.selected = item.condition === status;
      select.appendChild(opt);
    });
    select.addEventListener("change", () => {
      const all = getInventory();
      const target = all.find(x => x.id === item.id);
      if (target) {
        target.condition = select.value;
        saveInventory(all);
        renderInventory();
      }
    });
    tdAction.appendChild(select);

    tr.append(tdId, tdLab, tdName, tdCond, tdStock, tdAlert, tdAction);
    inventoryBody.appendChild(tr);
  });
}

function adjustStock(id, delta) {
  const all = getInventory();
  const target = all.find(x => x.id === id);
  if (!target) return;
  target.stock = Math.max(0, Number(target.stock) + delta);
  saveInventory(all);
  renderInventory();
}

addEquipmentForm.addEventListener("submit", e => {
  e.preventDefault();
  const all = getInventory();
  const nextNum = 100 + all.length + 1;
  const newItem = {
    id: `EQ-${nextNum}`,
    lab: document.getElementById("eqLab").value,
    name: document.getElementById("eqName").value.trim(),
    condition: document.getElementById("eqCondition").value,
    stock: Number(document.getElementById("eqStock").value),
    minStock: Number(document.getElementById("eqMinStock").value)
  };
  all.unshift(newItem);
  saveInventory(all);
  addEquipmentForm.reset();
  document.getElementById("eqStock").value = 10;
  document.getElementById("eqMinStock").value = 5;
  if (addEquipmentBox) addEquipmentBox.hidden = true;
  renderInventory();
});

eqSearch.addEventListener("input", renderInventory);
eqLabFilter.addEventListener("change", renderInventory);
eqCondFilter.addEventListener("change", renderInventory);

renderInventory();

