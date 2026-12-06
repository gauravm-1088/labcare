// Shared storage keys, initial demo data, and helper functions for LabCare

const LABCARE_KEYS = {
  complaints: "labcare_complaints",
  labs: "labcare_labs",
  inventory: "labcare_inventory",
  repairs: "labcare_repairs"
};

const DEFAULT_LABS = [
  {
    name: "Computer Lab",
    room: "Block A - Room 101",
    incharge: "Mr. Rajesh Sharma",
    systems: 60,
    description: "Programming, web development, networking, and C language practicals."
  },
  {
    name: "Physics Lab",
    room: "Block B - Room 204",
    incharge: "Dr. Anita Verma",
    systems: 35,
    description: "Optics, mechanics, laser, and electrical measurement experiments."
  },
  {
    name: "Chemistry Lab",
    room: "Block B - Room 208",
    incharge: "Mrs. Sunita Yadav",
    systems: 40,
    description: "Titration, chemical analysis, and glassware apparatus experiments."
  },
  {
    name: "Electronics Lab",
    room: "Block C - Room 302",
    incharge: "Mr. Deepak Jain",
    systems: 45,
    description: "CRO, breadboard circuits, soldering, and microprocessor kits."
  },
  {
    name: "Mechanical Lab",
    room: "Workshop Block - Bay 1",
    incharge: "Mr. Suresh Meena",
    systems: 30,
    description: "Lathe machines, welding tools, vernier calipers, and fitting tools."
  }
];

const DEFAULT_COMPLAINTS = [
  {
    id: "LC1001001",
    role: "Student",
    name: "Vaibhav Mishra",
    roll: "PIET26CA111",
    course: "B.Tech",
    year: "1st Year",
    lab: "Computer Lab",
    equipment: "Desktop PC #14",
    category: "Not Working",
    priority: "High",
    description: "System is not powering on and monitor shows no signal.",
    status: "Pending",
    date: "14/11/2026, 10:30:00 am"
  },
  {
    id: "LC1001002",
    role: "Lab Staff",
    name: "Deepak Jain",
    employeeID: "EMP-204",
    designation: "Lab Assistant",
    department: "Electronics",
    lab: "Electronics Lab",
    equipment: "Digital Oscilloscope (CRO)",
    category: "Equipment Damage",
    priority: "High",
    description: "Channel 2 probe connector is loose and waveform flickers.",
    status: "In Progress",
    date: "13/11/2026, 2:15:00 pm"
  },
  {
    id: "LC1001003",
    role: "Student",
    name: "Trilok Yogi",
    roll: "PIET26CA114",
    course: "B.Tech",
    year: "1st Year",
    lab: "Physics Lab",
    equipment: "Optical Bench",
    category: "Maintenance Required",
    priority: "Medium",
    description: "Lens holder screw is jammed and needs alignment.",
    status: "Resolved",
    date: "10/11/2026, 11:45:00 am"
  }
];

const DEFAULT_INVENTORY = [
  { id: "EQ-101", lab: "Computer Lab", name: "Desktop Computers", condition: "Working", stock: 58, minStock: 55 },
  { id: "EQ-102", lab: "Computer Lab", name: "USB Keyboards", condition: "Working", stock: 4, minStock: 10 },
  { id: "EQ-201", lab: "Physics Lab", name: "Optical Bench", condition: "Working", stock: 12, minStock: 10 },
  { id: "EQ-202", lab: "Physics Lab", name: "Vernier Calipers", condition: "Faulty", stock: 6, minStock: 12 },
  { id: "EQ-301", lab: "Chemistry Lab", name: "Glass Beakers (250ml)", condition: "Working", stock: 15, minStock: 25 },
  { id: "EQ-302", lab: "Chemistry Lab", name: "Digital Weighing Scale", condition: "Working", stock: 5, minStock: 4 },
  { id: "EQ-401", lab: "Electronics Lab", name: "Digital Oscilloscope", condition: "Under Repair", stock: 8, minStock: 8 },
  { id: "EQ-402", lab: "Electronics Lab", name: "Digital Multimeter", condition: "Working", stock: 5, minStock: 10 },
  { id: "EQ-501", lab: "Mechanical Lab", name: "Lathe Machine Unit", condition: "Working", stock: 6, minStock: 5 },
  { id: "EQ-502", lab: "Mechanical Lab", name: "Safety Goggles", condition: "Working", stock: 8, minStock: 20 }
];

const DEFAULT_REPAIRS = [
  {
    id: "REP-501",
    complaintId: "LC1001003",
    lab: "Physics Lab",
    equipment: "Optical Bench",
    technician: "Ramesh Kumar",
    action: "Cleaned slider rail, replaced jammed thumb screw, and calibrated scale.",
    cost: 250,
    date: "11/11/2026"
  },
  {
    id: "REP-502",
    complaintId: "",
    lab: "Computer Lab",
    equipment: "Network Switch #2",
    technician: "IT Support Team",
    action: "Replaced faulty power adapter and tested all 24 LAN ports.",
    cost: 650,
    date: "08/11/2026"
  }
];

function getStoredList(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveStoredList(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Initialize sample data only when keys do not exist yet
function seedLabCareData() {
  if (localStorage.getItem(LABCARE_KEYS.labs) === null) {
    saveStoredList(LABCARE_KEYS.labs, DEFAULT_LABS);
  }
  if (localStorage.getItem(LABCARE_KEYS.complaints) === null) {
    saveStoredList(LABCARE_KEYS.complaints, DEFAULT_COMPLAINTS);
  }
  if (localStorage.getItem(LABCARE_KEYS.inventory) === null) {
    saveStoredList(LABCARE_KEYS.inventory, DEFAULT_INVENTORY);
  }
  if (localStorage.getItem(LABCARE_KEYS.repairs) === null) {
    saveStoredList(LABCARE_KEYS.repairs, DEFAULT_REPAIRS);
  }
}

function resetDemoData() {
  saveStoredList(LABCARE_KEYS.labs, DEFAULT_LABS);
  saveStoredList(LABCARE_KEYS.complaints, DEFAULT_COMPLAINTS);
  saveStoredList(LABCARE_KEYS.inventory, DEFAULT_INVENTORY);
  saveStoredList(LABCARE_KEYS.repairs, DEFAULT_REPAIRS);
}

function isLowStock(item) {
  return Number(item.stock) < Number(item.minStock);
}

function isUrgentComplaint(c) {
  return c.status !== "Resolved" && c.priority === "High";
}

seedLabCareData();

