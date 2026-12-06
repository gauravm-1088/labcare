
const STORAGE_KEY = "labcare_complaints";

const trackForm = document.getElementById("trackForm");
const result = document.getElementById("result");
const myComplaintsBar = document.getElementById("myComplaintsBar");

function renderMyComplaintChips() {
  if (!myComplaintsBar || typeof getCurrentUser !== "function") return;
  const user = getCurrentUser();
  if (!user) return;

  const complaints = typeof getStoredList === "function"
    ? getStoredList(STORAGE_KEY, [])
    : [];

  const mine = user.role === "Admin"
    ? complaints.slice(0, 4)
    : complaints.filter(c =>
        (user.roll && c.roll === user.roll) ||
        (user.employeeID && c.employeeID === user.employeeID) ||
        c.name === user.name
      ).slice(0, 5);

  myComplaintsBar.innerHTML = "";
  if (!mine.length) return;

  const label = document.createElement("span");
  label.textContent = user.role === "Admin" ? "Recent IDs:" : "Your Complaint IDs:";
  myComplaintsBar.appendChild(label);

  mine.forEach(c => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "my-id-chip";
    chip.textContent = `${c.id} (${c.equipment})`;
    chip.addEventListener("click", () => {
      document.getElementById("complaintID").value = c.id;
      trackForm.dispatchEvent(new Event("submit"));
    });
    myComplaintsBar.appendChild(chip);
  });
}

renderMyComplaintChips();

trackForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const enteredID = document
    .getElementById("complaintID")
    .value.trim().toUpperCase();

  let complaints = [];

  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    complaints = Array.isArray(stored) ? stored : [];
  } catch {
    complaints = [];
  }

  const complaint = complaints.find(c =>
    String(c.id).toUpperCase() === enteredID
  );

  result.innerHTML = "";

  if (!complaint) {
    const error = document.createElement("div");
    error.className = "not-found";
    error.textContent =
      "Complaint not found. Please check your Complaint ID.";
    result.appendChild(error);
    return;
  }

  const card = document.createElement("div");
  card.className = "result-card";

  function addText(tag, value) {
    const el = document.createElement(tag);
    el.textContent = value;
    card.appendChild(el);
    return el;
  }

  addText("h2", "Complaint Details");

  const badge = document.createElement("span");
  badge.className =
    "status " + complaint.status.replace(" ", "-");
  badge.textContent = complaint.status;
  card.appendChild(badge);

  // Progress Timeline
  const steps = ["Pending", "In Progress", "Resolved"];
  const currentIndex = steps.indexOf(complaint.status);

  const timeline = document.createElement("div");
  timeline.className = "track-timeline";

  steps.forEach((step, index) => {
    const item = document.createElement("div");

    item.className = "timeline-step";

    if (index < currentIndex) {
      item.classList.add("completed");
    }

    if (index === currentIndex) {
      item.classList.add("current");
    }

    if (index === 2 && currentIndex === 2) {
      item.classList.add("completed");
    }

    const dot = document.createElement("div");
    dot.className = "timeline-dot";

    dot.textContent =
      index < currentIndex || (index === 2 && currentIndex === 2)
        ? "✓"
        : index + 1;

    const title = document.createElement("strong");
    title.textContent = step;

    const description = document.createElement("small");

    if (index < currentIndex) {
      description.textContent = "Completed";
    } else if (index === currentIndex) {
      description.textContent = "Current Status";
    } else {
      description.textContent = "Awaiting";
    }

    item.append(dot, title, description);
    timeline.appendChild(item);
  });

  card.appendChild(timeline);

  // User Details
  addText("h3", "Reporter Information");

  addText("p", "Role: " + (complaint.role || "Student"));
  addText("p", "Name: " + (complaint.name || "N/A"));

  if (complaint.role === "Lab Staff") {
    addText("p", "Employee ID: " + (complaint.employeeID || "N/A"));
    addText("p", "Designation: " + (complaint.designation || "N/A"));
    addText("p", "Department: " + (complaint.department || "N/A"));
  } else {
    addText("p", "Roll Number: " + (complaint.roll || "N/A"));
    addText("p", "Course: " + (complaint.course || "N/A"));
    addText("p", "Academic Year: " + (complaint.year || "N/A"));
  }

  // Complaint Details
  addText("h3", "Problem Information");

  addText("p", "Complaint ID: " + complaint.id);
  addText("p", "Laboratory: " + complaint.lab);
  addText("p", "Equipment: " + complaint.equipment);
  addText("p", "Category: " + complaint.category);
  addText("p", "Priority: " + complaint.priority);
  addText("p", "Description: " + complaint.description);
  addText("p", "Submitted On: " + complaint.date);

  if (complaint.imageData) {
    const heading = document.createElement("h3");
    heading.textContent = "Uploaded Photo";
    card.appendChild(heading);

    const img = document.createElement("img");
    img.src = complaint.imageData;
    img.alt = "Complaint photo";
    card.appendChild(img);
  }

  // Show repair log if a repair has been recorded for this complaint
  const repairs = typeof getStoredList === "function"
    ? getStoredList(LABCARE_KEYS.repairs, [])
    : [];
  const linkedRepairs = repairs.filter(
    r => String(r.complaintId || "").toUpperCase() === enteredID
  );

  if (linkedRepairs.length) {
    addText("h3", "Repair & Maintenance Update");
    linkedRepairs.forEach(r => {
      addText("p", `Technician: ${r.technician}`);
      addText("p", `Action Taken: ${r.action}`);
      addText("p", `Repair Date: ${r.date}`);
    });
  }

  result.appendChild(card);
});

