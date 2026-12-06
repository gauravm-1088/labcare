/*
 * LabCare - Centralized Multi-Lab Problem Reporting & Maintenance System
 * Core C Programming & File Handling Module
 *
 * Files managed:
 *   - complaints.txt  (Complaint records)
 *   - inventory.txt   (Equipment condition & stock monitoring)
 *   - repairs.txt     (Repair & maintenance history)
 *
 * Compile with GCC / MinGW / Dev-C++ / Code::Blocks:
 *   gcc labcare.c -o labcare
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_RECORDS 200
#define COMPLAINTS_FILE "complaints.txt"
#define INVENTORY_FILE  "inventory.txt"
#define REPAIRS_FILE    "repairs.txt"

typedef struct {
    char id[20];
    char reporter[50];
    char role[20];
    char lab[30];
    char equipment[50];
    char priority[15];
    char status[20];
    char description[150];
} Complaint;

typedef struct {
    char id[20];
    char lab[30];
    char name[50];
    char condition[20];
    int stock;
    int minStock;
} Equipment;

typedef struct {
    char id[20];
    char complaintId[20];
    char lab[30];
    char equipment[50];
    char technician[50];
    char action[150];
    int cost;
    char date[20];
} RepairRecord;

const char *LAB_NAMES[5] = {
    "Computer Lab",
    "Physics Lab",
    "Chemistry Lab",
    "Electronics Lab",
    "Mechanical Lab"
};

/* Safely read a line from stdin without leaving trailing newline */
void readLine(const char *prompt, char *buffer, int size) {
    printf("%s", prompt);
    if (fgets(buffer, size, stdin) != NULL) {
        buffer[strcspn(buffer, "\r\n")] = '\0';
    } else {
        buffer[0] = '\0';
    }
}

int readInt(const char *prompt) {
    char buf[32];
    readLine(prompt, buf, sizeof(buf));
    return atoi(buf);
}

/* Remove '|' from user text so pipe-delimited file format stays valid */
void sanitizeText(char *str) {
    for (int i = 0; str[i] != '\0'; i++) {
        if (str[i] == '|') {
            str[i] = '-';
        }
    }
}

void chooseLab(char *outLab, int size) {
    int choice = 0;
    printf("\nSelect Laboratory:\n");
    for (int i = 0; i < 5; i++) {
        printf("  %d. %s\n", i + 1, LAB_NAMES[i]);
    }
    choice = readInt("Enter choice (1-5): ");
    if (choice < 1 || choice > 5) {
        choice = 1;
    }
    strncpy(outLab, LAB_NAMES[choice - 1], size - 1);
    outLab[size - 1] = '\0';
}

/* ---------------- File Handling: Complaints ---------------- */

int loadComplaints(Complaint list[], int maxCount) {
    FILE *fp = fopen(COMPLAINTS_FILE, "r");
    char line[512];
    int count = 0;

    if (fp == NULL) {
        return 0;
    }

    while (count < maxCount && fgets(line, sizeof(line), fp) != NULL) {
        line[strcspn(line, "\r\n")] = '\0';
        if (strlen(line) == 0) continue;

        Complaint c;
        memset(&c, 0, sizeof(c));
        if (sscanf(line, "%19[^|]|%49[^|]|%19[^|]|%29[^|]|%49[^|]|%14[^|]|%19[^|]|%149[^\n]",
                   c.id, c.reporter, c.role, c.lab, c.equipment,
                   c.priority, c.status, c.description) == 8) {
            list[count++] = c;
        }
    }

    fclose(fp);
    return count;
}

void saveComplaints(Complaint list[], int count) {
    FILE *fp = fopen(COMPLAINTS_FILE, "w");
    if (fp == NULL) {
        printf("Error: Could not write to %s\n", COMPLAINTS_FILE);
        return;
    }

    for (int i = 0; i < count; i++) {
        fprintf(fp, "%s|%s|%s|%s|%s|%s|%s|%s\n",
                list[i].id, list[i].reporter, list[i].role, list[i].lab,
                list[i].equipment, list[i].priority, list[i].status,
                list[i].description);
    }

    fclose(fp);
}

/* ---------------- File Handling: Inventory ---------------- */

int loadInventory(Equipment list[], int maxCount) {
    FILE *fp = fopen(INVENTORY_FILE, "r");
    char line[256];
    int count = 0;

    if (fp == NULL) {
        return 0;
    }

    while (count < maxCount && fgets(line, sizeof(line), fp) != NULL) {
        line[strcspn(line, "\r\n")] = '\0';
        if (strlen(line) == 0) continue;

        Equipment eq;
        memset(&eq, 0, sizeof(eq));
        if (sscanf(line, "%19[^|]|%29[^|]|%49[^|]|%19[^|]|%d|%d",
                   eq.id, eq.lab, eq.name, eq.condition,
                   &eq.stock, &eq.minStock) == 6) {
            list[count++] = eq;
        }
    }

    fclose(fp);
    return count;
}

void saveInventory(Equipment list[], int count) {
    FILE *fp = fopen(INVENTORY_FILE, "w");
    if (fp == NULL) {
        printf("Error: Could not write to %s\n", INVENTORY_FILE);
        return;
    }

    for (int i = 0; i < count; i++) {
        fprintf(fp, "%s|%s|%s|%s|%d|%d\n",
                list[i].id, list[i].lab, list[i].name,
                list[i].condition, list[i].stock, list[i].minStock);
    }

    fclose(fp);
}

/* ---------------- File Handling: Repairs ---------------- */

int loadRepairs(RepairRecord list[], int maxCount) {
    FILE *fp = fopen(REPAIRS_FILE, "r");
    char line[512];
    int count = 0;

    if (fp == NULL) {
        return 0;
    }

    while (count < maxCount && fgets(line, sizeof(line), fp) != NULL) {
        line[strcspn(line, "\r\n")] = '\0';
        if (strlen(line) == 0) continue;

        RepairRecord r;
        memset(&r, 0, sizeof(r));
        if (sscanf(line, "%19[^|]|%19[^|]|%29[^|]|%49[^|]|%49[^|]|%149[^|]|%d|%19[^\n]",
                   r.id, r.complaintId, r.lab, r.equipment,
                   r.technician, r.action, &r.cost, r.date) == 8) {
            list[count++] = r;
        }
    }

    fclose(fp);
    return count;
}

void saveRepairs(RepairRecord list[], int count) {
    FILE *fp = fopen(REPAIRS_FILE, "w");
    if (fp == NULL) {
        printf("Error: Could not write to %s\n", REPAIRS_FILE);
        return;
    }

    for (int i = 0; i < count; i++) {
        fprintf(fp, "%s|%s|%s|%s|%s|%s|%d|%s\n",
                list[i].id, list[i].complaintId, list[i].lab,
                list[i].equipment, list[i].technician, list[i].action,
                list[i].cost, list[i].date);
    }

    fclose(fp);
}

/* Create initial demo files automatically if missing */
void seedFilesIfMissing(void) {
    FILE *fc = fopen(COMPLAINTS_FILE, "r");
    if (fc == NULL) {
        Complaint demoC[3] = {
            {"LC1001001", "Vaibhav Mishra", "Student", "Computer Lab", "Desktop PC #14", "High", "Pending", "System is not powering on."},
            {"LC1001002", "Deepak Jain", "Lab Staff", "Electronics Lab", "Digital Oscilloscope", "High", "In Progress", "Channel 2 probe connector is loose."},
            {"LC1001003", "Trilok Yogi", "Student", "Physics Lab", "Optical Bench", "Medium", "Resolved", "Lens holder screw jammed."}
        };
        saveComplaints(demoC, 3);
    } else {
        fclose(fc);
    }

    FILE *fi = fopen(INVENTORY_FILE, "r");
    if (fi == NULL) {
        Equipment demoE[5] = {
            {"EQ-101", "Computer Lab", "Desktop Computers", "Working", 58, 55},
            {"EQ-102", "Computer Lab", "USB Keyboards", "Working", 4, 10},
            {"EQ-202", "Physics Lab", "Vernier Calipers", "Faulty", 6, 12},
            {"EQ-401", "Electronics Lab", "Digital Oscilloscope", "Under Repair", 8, 8},
            {"EQ-502", "Mechanical Lab", "Safety Goggles", "Working", 8, 20}
        };
        saveInventory(demoE, 5);
    } else {
        fclose(fi);
    }

    FILE *fr = fopen(REPAIRS_FILE, "r");
    if (fr == NULL) {
        RepairRecord demoR[1] = {
            {"REP-501", "LC1001003", "Physics Lab", "Optical Bench", "Ramesh Kumar", "Cleaned slider rail and replaced screw.", 250, "11-11-2026"}
        };
        saveRepairs(demoR, 1);
    } else {
        fclose(fr);
    }
}

/* ---------------- Core Operations ---------------- */

void addComplaint(void) {
    Complaint list[MAX_RECORDS];
    int count = loadComplaints(list, MAX_RECORDS);
    if (count >= MAX_RECORDS) {
        printf("Storage limit reached.\n");
        return;
    }

    Complaint c;
    sprintf(c.id, "LC%07d", 1001001 + count);

    printf("\n--- Report Equipment Problem ---\n");
    readLine("Reporter Name: ", c.reporter, sizeof(c.reporter));
    int roleOpt = readInt("Role (1. Student, 2. Lab Staff): ");
    strcpy(c.role, (roleOpt == 2) ? "Lab Staff" : "Student");

    chooseLab(c.lab, sizeof(c.lab));
    readLine("Equipment Name: ", c.equipment, sizeof(c.equipment));

    int pOpt = readInt("Priority (1. Low, 2. Medium, 3. High): ");
    if (pOpt == 3) strcpy(c.priority, "High");
    else if (pOpt == 2) strcpy(c.priority, "Medium");
    else strcpy(c.priority, "Low");

    strcpy(c.status, "Pending");
    readLine("Problem Description: ", c.description, sizeof(c.description));

    sanitizeText(c.reporter);
    sanitizeText(c.equipment);
    sanitizeText(c.description);

    list[count++] = c;
    saveComplaints(list, count);

    printf("\nComplaint saved to %s! Complaint ID: %s\n", COMPLAINTS_FILE, c.id);
}

void viewAllComplaints(void) {
    Complaint list[MAX_RECORDS];
    int count = loadComplaints(list, MAX_RECORDS);

    printf("\n--- All Registered Complaints (%d) ---\n", count);
    if (count == 0) {
        printf("No complaints found.\n");
        return;
    }

    for (int i = 0; i < count; i++) {
        printf("\n[%s] %s (%s)\n", list[i].id, list[i].equipment, list[i].lab);
        printf("  Reporter : %s (%s)\n", list[i].reporter, list[i].role);
        printf("  Priority : %s | Status: %s\n", list[i].priority, list[i].status);
        printf("  Issue    : %s\n", list[i].description);
    }
}

void trackComplaintById(void) {
    Complaint list[MAX_RECORDS];
    int count = loadComplaints(list, MAX_RECORDS);
    char searchId[20];

    readLine("\nEnter Complaint ID (e.g. LC1001001): ", searchId, sizeof(searchId));
    for (int i = 0; i < count; i++) {
        if (strcmp(list[i].id, searchId) == 0) {
            printf("\nComplaint Found!\n");
            printf("  ID          : %s\n", list[i].id);
            printf("  Laboratory  : %s\n", list[i].lab);
            printf("  Equipment   : %s\n", list[i].equipment);
            printf("  Priority    : %s\n", list[i].priority);
            printf("  Status      : %s\n", list[i].status);
            printf("  Description : %s\n", list[i].description);
            return;
        }
    }
    printf("Complaint ID '%s' not found.\n", searchId);
}

void updateComplaintStatus(void) {
    Complaint list[MAX_RECORDS];
    int count = loadComplaints(list, MAX_RECORDS);
    char targetId[20];

    readLine("\nEnter Complaint ID to update: ", targetId, sizeof(targetId));
    for (int i = 0; i < count; i++) {
        if (strcmp(list[i].id, targetId) == 0) {
            int st = readInt("New Status (1. Pending, 2. In Progress, 3. Resolved): ");
            if (st == 2) strcpy(list[i].status, "In Progress");
            else if (st == 3) strcpy(list[i].status, "Resolved");
            else strcpy(list[i].status, "Pending");

            saveComplaints(list, count);
            printf("Status updated to '%s'.\n", list[i].status);
            return;
        }
    }
    printf("Complaint ID '%s' not found.\n", targetId);
}

void equipmentAndStockMenu(void) {
    Equipment list[MAX_RECORDS];
    int count = loadInventory(list, MAX_RECORDS);

    printf("\n--- Equipment & Stock Monitoring ---\n");
    printf("1. View All Equipment & Low Stock Alerts\n");
    printf("2. Add New Equipment Item\n");
    printf("3. Update Equipment Condition / Stock\n");
    int ch = readInt("Choose option: ");

    if (ch == 1) {
        for (int i = 0; i < count; i++) {
            const char *alert = (list[i].stock < list[i].minStock) ? " [LOW STOCK!]" : "";
            printf("%-7s | %-15s | %-22s | %-12s | Stock: %d/%d%s\n",
                   list[i].id, list[i].lab, list[i].name,
                   list[i].condition, list[i].stock, list[i].minStock, alert);
        }
    } else if (ch == 2) {
        if (count >= MAX_RECORDS) return;
        Equipment eq;
        sprintf(eq.id, "EQ-%d", 101 + count);
        chooseLab(eq.lab, sizeof(eq.lab));
        readLine("Equipment Name: ", eq.name, sizeof(eq.name));
        sanitizeText(eq.name);
        int cond = readInt("Condition (1. Working, 2. Faulty, 3. Under Repair): ");
        if (cond == 2) strcpy(eq.condition, "Faulty");
        else if (cond == 3) strcpy(eq.condition, "Under Repair");
        else strcpy(eq.condition, "Working");
        eq.stock = readInt("Available Stock: ");
        eq.minStock = readInt("Minimum Required Stock: ");

        list[count++] = eq;
        saveInventory(list, count);
        printf("Equipment '%s' added with ID %s.\n", eq.name, eq.id);
    } else if (ch == 3) {
        char id[20];
        readLine("Enter Equipment ID (e.g. EQ-101): ", id, sizeof(id));
        for (int i = 0; i < count; i++) {
            if (strcmp(list[i].id, id) == 0) {
                int cond = readInt("New Condition (1. Working, 2. Faulty, 3. Under Repair): ");
                if (cond == 2) strcpy(list[i].condition, "Faulty");
                else if (cond == 3) strcpy(list[i].condition, "Under Repair");
                else strcpy(list[i].condition, "Working");
                list[i].stock = readInt("Updated Stock Quantity: ");
                saveInventory(list, count);
                printf("Equipment %s updated.\n", id);
                return;
            }
        }
        printf("Equipment ID not found.\n");
    }
}

void repairRecordsMenu(void) {
    RepairRecord list[MAX_RECORDS];
    int count = loadRepairs(list, MAX_RECORDS);

    printf("\n--- Repair & Maintenance Records ---\n");
    printf("1. View Repair History\n");
    printf("2. Log New Repair Record\n");
    int ch = readInt("Choose option: ");

    if (ch == 1) {
        if (count == 0) {
            printf("No repair records found.\n");
            return;
        }
        for (int i = 0; i < count; i++) {
            printf("\n[%s] %s (%s) | Date: %s | Cost: Rs.%d\n",
                   list[i].id, list[i].equipment, list[i].lab,
                   list[i].date, list[i].cost);
            printf("  Technician : %s | Complaint: %s\n",
                   list[i].technician,
                   strlen(list[i].complaintId) ? list[i].complaintId : "General");
            printf("  Work Done  : %s\n", list[i].action);
        }
    } else if (ch == 2) {
        if (count >= MAX_RECORDS) return;
        RepairRecord r;
        sprintf(r.id, "REP-%d", 501 + count);
        readLine("Linked Complaint ID (or press Enter for None): ", r.complaintId, sizeof(r.complaintId));
        if (strlen(r.complaintId) == 0) strcpy(r.complaintId, "None");
        chooseLab(r.lab, sizeof(r.lab));
        readLine("Equipment Name: ", r.equipment, sizeof(r.equipment));
        readLine("Technician Name: ", r.technician, sizeof(r.technician));
        readLine("Repair Action Taken: ", r.action, sizeof(r.action));
        r.cost = readInt("Repair Cost (Rs): ");
        readLine("Date (DD-MM-YYYY): ", r.date, sizeof(r.date));

        sanitizeText(r.equipment);
        sanitizeText(r.technician);
        sanitizeText(r.action);

        list[count++] = r;
        saveRepairs(list, count);
        printf("Repair record %s saved to %s.\n", r.id, REPAIRS_FILE);
    }
}

void showPriorityAlerts(void) {
    Complaint complaints[MAX_RECORDS];
    Equipment inventory[MAX_RECORDS];
    int cCount = loadComplaints(complaints, MAX_RECORDS);
    int eCount = loadInventory(inventory, MAX_RECORDS);
    int found = 0;

    printf("\n=== PRIORITY ALERTS ===\n");
    printf("\n[High Priority Open Complaints]\n");
    for (int i = 0; i < cCount; i++) {
        if (strcmp(complaints[i].priority, "High") == 0 &&
            strcmp(complaints[i].status, "Resolved") != 0) {
            printf("  ! [%s] %s - %s (%s)\n",
                   complaints[i].id, complaints[i].lab,
                   complaints[i].equipment, complaints[i].status);
            found++;
        }
    }
    if (!found) printf("  None.\n");

    int lowCount = 0;
    printf("\n[Low Stock Shortages]\n");
    for (int i = 0; i < eCount; i++) {
        if (inventory[i].stock < inventory[i].minStock) {
            printf("  ! [%s] %s - %s (Available: %d, Min: %d)\n",
                   inventory[i].id, inventory[i].lab, inventory[i].name,
                   inventory[i].stock, inventory[i].minStock);
            lowCount++;
        }
    }
    if (!lowCount) printf("  None.\n");
}

void showSummaryReport(void) {
    Complaint complaints[MAX_RECORDS];
    Equipment inventory[MAX_RECORDS];
    RepairRecord repairs[MAX_RECORDS];

    int cCount = loadComplaints(complaints, MAX_RECORDS);
    int eCount = loadInventory(inventory, MAX_RECORDS);
    int rCount = loadRepairs(repairs, MAX_RECORDS);

    int resolved = 0;
    for (int i = 0; i < cCount; i++) {
        if (strcmp(complaints[i].status, "Resolved") == 0) resolved++;
    }

    printf("\n=== MULTI-LAB SUMMARY REPORT ===\n");
    printf("Total Complaints : %d (Resolved: %d, Open: %d)\n",
           cCount, resolved, cCount - resolved);
    printf("Total Equipment  : %d\n", eCount);
    printf("Total Repairs    : %d\n\n", rCount);

    for (int l = 0; l < 5; l++) {
        int labCmp = 0, labFaulty = 0, labLow = 0;
        for (int i = 0; i < cCount; i++) {
            if (strcmp(complaints[i].lab, LAB_NAMES[l]) == 0) labCmp++;
        }
        for (int i = 0; i < eCount; i++) {
            if (strcmp(inventory[i].lab, LAB_NAMES[l]) == 0) {
                if (strcmp(inventory[i].condition, "Working") != 0) labFaulty++;
                if (inventory[i].stock < inventory[i].minStock) labLow++;
            }
        }
        printf("%-16s | Complaints: %d | Faulty Eq: %d | Low Stock: %d\n",
               LAB_NAMES[l], labCmp, labFaulty, labLow);
    }
}

int loginRole(char *roleName, int size) {
    char user[30], pass[30];

    while (1) {
        printf("\n============================================\n");
        printf("  LabCare Login (C Core)\n");
        printf("============================================\n");
        printf("Demo Accounts:\n");
        printf("  Student   -> user: student  | pass: student123\n");
        printf("  Lab Staff -> user: staff    | pass: staff123\n");
        printf("  Admin     -> user: admin    | pass: admin123\n");
        printf("  (Enter 'exit' as username to quit)\n\n");

        readLine("Username: ", user, sizeof(user));
        if (strcmp(user, "exit") == 0) return 0;

        readLine("Password: ", pass, sizeof(pass));

        if (strcmp(user, "student") == 0 && strcmp(pass, "student123") == 0) {
            strncpy(roleName, "Student", size - 1);
            roleName[size - 1] = '\0';
            return 1;
        }
        if (strcmp(user, "staff") == 0 && strcmp(pass, "staff123") == 0) {
            strncpy(roleName, "Lab Staff", size - 1);
            roleName[size - 1] = '\0';
            return 2;
        }
        if (strcmp(user, "admin") == 0 && strcmp(pass, "admin123") == 0) {
            strncpy(roleName, "Admin", size - 1);
            roleName[size - 1] = '\0';
            return 3;
        }

        printf("\nInvalid username or password. Please try again.\n");
    }
}

int main(void) {
    seedFilesIfMissing();

    while (1) {
        char roleName[20];
        int roleLevel = loginRole(roleName, sizeof(roleName));
        if (roleLevel == 0) {
            printf("Exiting LabCare. Data saved in text files.\n");
            return 0;
        }

        int loggedIn = 1;
        while (loggedIn) {
            printf("\n============================================\n");
            printf("  LabCare (%s Portal)\n", roleName);
            printf("============================================\n");

            if (roleLevel == 1) {
                /* Student Menu */
                printf("1. Report Equipment Problem\n");
                printf("2. Track Complaint by ID\n");
                printf("9. Logout\n");
                printf("0. Exit\n");

                int ch = readInt("Enter your choice: ");
                if (ch == 1) addComplaint();
                else if (ch == 2) trackComplaintById();
                else if (ch == 9) loggedIn = 0;
                else if (ch == 0) return 0;
                else printf("Invalid option.\n");
            } else if (roleLevel == 2) {
                /* Lab Staff Menu */
                printf("1. Report Equipment Problem\n");
                printf("2. View All Complaints\n");
                printf("3. Track Complaint by ID\n");
                printf("4. Equipment Tracking & Stock Monitoring\n");
                printf("5. Repair & Maintenance Records\n");
                printf("9. Logout\n");
                printf("0. Exit\n");

                int ch = readInt("Enter your choice: ");
                if (ch == 1) addComplaint();
                else if (ch == 2) viewAllComplaints();
                else if (ch == 3) trackComplaintById();
                else if (ch == 4) equipmentAndStockMenu();
                else if (ch == 5) repairRecordsMenu();
                else if (ch == 9) loggedIn = 0;
                else if (ch == 0) return 0;
                else printf("Invalid option.\n");
            } else {
                /* Admin Menu */
                printf("1. Report Equipment Problem\n");
                printf("2. View All Complaints\n");
                printf("3. Track Complaint by ID\n");
                printf("4. Update Complaint Status\n");
                printf("5. Equipment Tracking & Stock Monitoring\n");
                printf("6. Repair & Maintenance Records\n");
                printf("7. Priority Alerts\n");
                printf("8. Multi-Lab Summary Report\n");
                printf("9. Logout\n");
                printf("0. Exit\n");

                int ch = readInt("Enter your choice: ");
                switch (ch) {
                    case 1: addComplaint(); break;
                    case 2: viewAllComplaints(); break;
                    case 3: trackComplaintById(); break;
                    case 4: updateComplaintStatus(); break;
                    case 5: equipmentAndStockMenu(); break;
                    case 6: repairRecordsMenu(); break;
                    case 7: showPriorityAlerts(); break;
                    case 8: showSummaryReport(); break;
                    case 9: loggedIn = 0; break;
                    case 0:
                        printf("Exiting LabCare. Data saved in text files.\n");
                        return 0;
                    default:
                        printf("Invalid option.\n");
                }
            }
        }
    }
}

