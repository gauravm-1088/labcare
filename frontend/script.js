
const STORAGE_KEY = "labcare_complaints";

const form = document.getElementById("complaintForm");
const roleSelect = document.getElementById("userRole");
const studentFields = document.getElementById("studentFields");
const staffFields = document.getElementById("staffFields");
const photoInput = document.getElementById("photo");
const preview = document.getElementById("photoPreview");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

let selectedPhoto = null;

function setRequired(container, required) {
  container.querySelectorAll("input, select").forEach(input => {
    input.required = required;
  });
}

roleSelect.addEventListener("change", () => {
  const role = roleSelect.value;

  studentFields.hidden = role !== "Student";
  staffFields.hidden = role !== "Lab Staff";

  setRequired(studentFields, role === "Student");
  setRequired(staffFields, role === "Lab Staff");

  studentFields.querySelectorAll("input, select").forEach(el => {
    el.disabled = role !== "Student";
  });

  staffFields.querySelectorAll("input, select").forEach(el => {
    el.disabled = role !== "Lab Staff";
  });
});

roleSelect.dispatchEvent(new Event("change"));

// Auto-fill details and hide irrelevant role options based on logged-in account
function prefillLoggedInProfile() {
  if (typeof getCurrentUser !== "function") return;
  const user = getCurrentUser();
  if (!user) return;

  const roleSection = document.getElementById("roleSection");

  if (user.role === "Student" || user.role === "Lab Staff") {
    if (roleSection) roleSection.hidden = true;
    const radio = document.querySelector(`input[name="roleChoice"][value="${user.role}"]`);
    if (radio) radio.checked = true;
    roleSelect.value = user.role;
    roleSelect.dispatchEvent(new Event("change"));

    // Renumber visible sections sequentially (01, 02, 03)
    let step = 1;
    document.querySelectorAll(".main-form > .form-section").forEach(sec => {
      if (!sec.hidden) {
        const num = sec.querySelector(".step-number");
        if (num) num.textContent = String(step++).padStart(2, "0");
      }
    });
  } else if (roleSection) {
    roleSection.hidden = false;
  }

  if (user.role === "Student") {
    if (user.name) document.getElementById("studentName").value = user.name;
    if (user.roll) document.getElementById("rollNumber").value = user.roll;
    if (user.course) document.getElementById("course").value = user.course;
    if (user.year) document.getElementById("year").value = user.year;
  } else if (user.role === "Lab Staff") {
    if (user.name) document.getElementById("staffName").value = user.name;
    if (user.employeeID) document.getElementById("employeeID").value = user.employeeID;
    if (user.designation) document.getElementById("designation").value = user.designation;
    if (user.department) document.getElementById("department").value = user.department;
  }
}

prefillLoggedInProfile();

photoInput.addEventListener("change", () => {
  selectedPhoto = null;
  preview.style.display = "none";
  preview.removeAttribute("src");
  message.textContent = "";

  const file = photoInput.files[0];
  if (!file) return;

  const allowed = ["image/jpeg", "image/png", "image/webp"];

  if (!allowed.includes(file.type)) {
    photoInput.value = "";
    message.textContent = "Only JPG, PNG or WEBP images allowed.";
    message.className = "error";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    photoInput.value = "";
    message.textContent = "Photo must be smaller than 2 MB.";
    message.className = "error";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    selectedPhoto = reader.result;
    preview.src = selectedPhoto;
    preview.style.display = "block";
  };

  reader.onerror = () => {
    message.textContent = "Unable to read photo.";
    message.className = "error";
    photoInput.value = "";
  };

  reader.readAsDataURL(file);
});

function generateID() {
  return "LC" + Date.now().toString().slice(-10);
}

form.addEventListener("submit", event => {
  event.preventDefault();

  message.textContent = "";

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  if (!selectedPhoto || !photoInput.files.length) {
    message.textContent = "Photo upload is compulsory!";
    message.className = "error";
    return;
  }

  const role = roleSelect.value;
  let userDetails;

  if (role === "Student") {
    userDetails = {
      name: document.getElementById("studentName").value.trim(),
      roll: document.getElementById("rollNumber").value.trim(),
      course: document.getElementById("course").value.trim(),
      year: document.getElementById("year").value
    };
  } else if (role === "Lab Staff") {
    userDetails = {
      name: document.getElementById("staffName").value.trim(),
      employeeID: document.getElementById("employeeID").value.trim(),
      designation: document.getElementById("designation").value.trim(),
      department: document.getElementById("department").value.trim()
    };
  } else {
    return;
  }

  if (Object.values(userDetails).some(v => !v)) {
    message.textContent = "Please fill all your personal details.";
    message.className = "error";
    return;
  }

  const complaint = {
    id: generateID(),
    role: role,
    ...userDetails,

    lab: document.getElementById("lab").value,
    equipment: document.getElementById("equipment").value.trim(),
    category: document.getElementById("category").value,
    priority: document.getElementById("priority").value,
    description: document.getElementById("description").value.trim(),

    imageData: selectedPhoto,
    status: "Pending",
    date: new Date().toLocaleString("en-IN")
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    const oldData = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(oldData)) {
      throw new Error("Invalid data");
    }

    oldData.unshift(complaint);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(oldData));

    message.className = "success";
    message.textContent =
      "Complaint submitted! ID: " + complaint.id;

    alert(
      "Complaint submitted successfully!\n" +
      "Role: " + role + "\n" +
      "Complaint ID: " + complaint.id
    );

    form.reset();
    selectedPhoto = null;
    preview.style.display = "none";
    preview.removeAttribute("src");
    roleSelect.dispatchEvent(new Event("change"));
    prefillLoggedInProfile();

  } catch (error) {
    console.error(error);
    message.textContent =
      "Storage full or unable to save complaint.";
    message.className = "error";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Complaint";
  }
});
