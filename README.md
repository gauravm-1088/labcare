# LabCare – Centralized Multi-Lab Problem Reporting & Maintenance System

A simple, college-ready First Year B.Tech. project supporting **Computer, Physics, Chemistry, Electronics, and Mechanical Laboratories**.

## Project Structure

```text
labcare/
├── backend/
│   ├── labcare.c          # Core C program (structs + file handling)
│   ├── complaints.txt     # Stored complaint records
│   ├── inventory.txt      # Equipment condition & stock monitoring records
│   └── repairs.txt        # Repair & maintenance history records
├── frontend/
│   ├── login.html         # Role-based Sign In (Student / Lab Staff / Admin)
│   ├── index.html         # Admin Dashboard + Priority Alerts
│   ├── labs.html          # Laboratory Profiles (5 labs)
│   ├── inventory.html     # Equipment Tracking & Stock Monitoring
│   ├── repairs.html       # Repair & Maintenance Records
│   ├── reports.html       # Reports & Analytics (with Print to PDF)
│   ├── report.html        # Fault Reporting + Photo Upload
│   ├── track.html         # Track Complaint by ID + Progress Timeline
│   ├── auth.js            # Demo accounts & role access control
│   ├── data.js            # Shared sample data & localStorage helpers
│   └── *.js / *.css       # Page logic & styling
└── README.md
```

---

## Demo Login Credentials (Web & C Core)

| Role | Username | Password | What They Can Access |
| :--- | :--- | :--- | :--- |
| **Student** | `student` | `student123` | Report Problem, Track Complaint (no admin panels) |
| **Lab Staff** | `staff` | `staff123` | Laboratories, Inventory & Stock, Repairs, Report & Track |
| **Admin** | `admin` | `admin123` | Full Access (Overview, Priority Alerts, Labs, Inventory, Repairs, Reports) |

---

## 1. How to Run the Web Interface (No Installation Needed)

1. Open `http://localhost:8080/login.html` (or double-click `frontend/login.html`).
2. Sign in with any of the demo accounts above (or click a **Quick Demo Account** card).
3. Use the left sidebar to explore every module from your project write-up:
   - **Dashboard**: Total stats, **Priority Alerts**, search/filters, status updates.
   - **Laboratory Profiles**: Details & live status of all 5 labs.
   - **Equipment & Stock**: Track `Working` / `Faulty` / `Under Repair` and **Low Stock Shortages**.
   - **Repair Records**: Log technician repairs and auto-resolve linked complaints.
   - **Reports & Analytics**: Multi-lab summary charts and **Print / Save PDF**.
   - **Report Problem**: Submit new Student/Staff complaints with photo proof.
   - **Track Complaint**: Check live complaint progress timeline by Complaint ID (try `LC1001001` or `LC1001003`).

---

## 2. How to Run the C Program (`backend/labcare.c`)

### Option A: Using Dev-C++ or Code::Blocks (Easiest for College)
1. Open **Dev-C++** or **Code::Blocks**.
2. Open `backend/labcare.c`.
3. Click **Compile & Run** (F11 / F9).

### Option B: Using Terminal (GCC / MinGW)
```bash
cd backend
gcc labcare.c -o labcare
./labcare
```

---

## 3. College Viva / Presentation Quick Guide

* **Problem Solved**: Replaces manual paper registers across 5 college labs with one centralized system.
* **Technologies Used**:
  * **C Programming**: `struct` (`Complaint`, `Equipment`, `RepairRecord`) and file handling (`fopen`, `fgets`, `fprintf`, `fclose`) in `backend/labcare.c`.
  * **HTML, CSS, JavaScript**: Interactive web portal with `FileReader` image upload and `localStorage` persistence.
* **Key Features Covered**: Multi-Lab Support, Fault Reporting, Image Upload, Equipment Tracking, Stock Monitoring, Repair Records, Priority Alerts, Dashboard, and Analytics.

