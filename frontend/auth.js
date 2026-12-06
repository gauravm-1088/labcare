// Role-based demo authentication and access control for LabCare

const AUTH_STORAGE_KEY = "labcare_current_user";

const DEMO_USERS = [
  {
    username: "student",
    password: "student123",
    role: "Student",
    name: "Vaibhav Mishra",
    roll: "PIET26CA111",
    course: "B.Tech",
    year: "1st Year",
    homePage: "report.html"
  },
  {
    username: "staff",
    password: "staff123",
    role: "Lab Staff",
    name: "Deepak Jain",
    employeeID: "EMP-204",
    designation: "Lab Assistant",
    department: "Electronics",
    homePage: "labs.html"
  },
  {
    username: "admin",
    password: "admin123",
    role: "Admin",
    name: "Lab Admin",
    homePage: "index.html"
  }
];

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loginUser(username, password) {
  const cleanUser = String(username || "").trim().toLowerCase();
  const cleanPass = String(password || "");
  const found = DEMO_USERS.find(
    u => u.username === cleanUser && u.password === cleanPass
  );
  if (!found) return null;

  const sessionUser = { ...found };
  delete sessionUser.password;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser));
  return sessionUser;
}

function logoutUser() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.location.href = "login.html";
}

function requireRole(allowedRoles) {
  const user = getCurrentUser();
  if (!user) {
    window.location.replace("login.html");
    return null;
  }
  if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.role)) {
    window.location.replace(user.homePage || "login.html");
    return null;
  }
  return user;
}

// Update sidebar or portal navbar based on logged-in user role
function applyRoleUI(user) {
  if (!user) return;

  // Hide sidebar links not permitted for this role
  document.querySelectorAll("[data-roles]").forEach(el => {
    const allowed = el.getAttribute("data-roles").split(",").map(r => r.trim());
    if (!allowed.includes(user.role)) {
      el.style.display = "none";
    }
  });

  // Update sidebar user profile
  const profileName = document.getElementById("sidebarUserName");
  const profileRole = document.getElementById("sidebarUserRole");
  const profileAvatar = document.getElementById("sidebarUserAvatar");
  if (profileName) profileName.textContent = user.name;
  if (profileRole) profileRole.textContent = user.role;
  if (profileAvatar) profileAvatar.textContent = user.name.charAt(0).toUpperCase();

  // Wire logout buttons
  document.querySelectorAll(".logout-trigger").forEach(btn => {
    btn.addEventListener("click", logoutUser);
  });

  // Update portal top navbar (report.html & track.html)
  const portalNav = document.getElementById("portalNav");
  if (portalNav) {
    const currentFile = window.location.pathname.split("/").pop() || "report.html";
    const links = [];

    if (user.role === "Admin") {
      links.push({ href: "index.html", label: "Dashboard" });
    } else if (user.role === "Lab Staff") {
      links.push({ href: "labs.html", label: "Lab Workspace" });
    }

    links.push({ href: "report.html", label: "Report Problem" });
    links.push({ href: "track.html", label: "Track Complaint" });

    portalNav.innerHTML = "";
    links.forEach(item => {
      const a = document.createElement("a");
      a.href = item.href;
      a.textContent = item.label;
      if (currentFile === item.href) a.className = "active";
      portalNav.appendChild(a);
    });

    const userTag = document.createElement("span");
    userTag.className = "nav-user-pill";
    userTag.textContent = `${user.name} (${user.role})`;
    portalNav.appendChild(userTag);

    const logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.className = "nav-logout-btn";
    logoutBtn.textContent = "Logout";
    logoutBtn.addEventListener("click", logoutUser);
    portalNav.appendChild(logoutBtn);
  }
}

