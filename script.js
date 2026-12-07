
// ===================================
// HOSPITAL MANAGEMENT SYSTEM
// ===================================

// Demo doctors
let doctors = JSON.parse(localStorage.getItem("hmsDoctors")) || [
    { name: "Dr. Amit Sharma", department: "General Medicine" },
    { name: "Dr. Priya Das", department: "Cardiology" },
    { name: "Dr. Rahul Sen", department: "Neurology" },
    { name: "Dr. Neha Roy", department: "Orthopaedics" }
];

// Demo patients
let patients = JSON.parse(localStorage.getItem("hmsPatients")) || [
    {
        id: "P1001", name: "Rahul Das", age: 35,
        gender: "Male", phone: "9000000001",
        doctor: "Dr. Amit Sharma",
        department: "General Medicine",
        admissionDate: "2026-12-05",
        ward: "Ward 1", bed: "B-01",
        status: "Admitted",
        diagnosis: "Fever",
        dischargeDate: "", dischargeType: ""
    },
    {
        id: "P1002", name: "Priya Sen", age: 28,
        gender: "Female", phone: "9000000002",
        doctor: "Dr. Priya Das",
        department: "Cardiology",
        admissionDate: "2026-12-03",
        ward: "Ward 2", bed: "B-04",
        status: "Discharged",
        diagnosis: "Chest pain",
        dischargeDate: "2026-12-06",
        dischargeType: "Normal"
    },
    {
        id: "P1003", name: "Amit Roy", age: 42,
        gender: "Male", phone: "9000000003",
        doctor: "Dr. Rahul Sen",
        department: "Neurology",
        admissionDate: "2026-12-06",
        ward: "Ward 3", bed: "B-08",
        status: "Under Treatment",
        diagnosis: "Headache",
        dischargeDate: "", dischargeType: ""
    }
];

let currentRole = "";

// Save data
function saveData() {
    localStorage.setItem("hmsPatients", JSON.stringify(patients));
    localStorage.setItem("hmsDoctors", JSON.stringify(doctors));
}

// Safe HTML output
function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ===================================
// LOGIN SYSTEM (DEMO ONLY)
// ===================================

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    currentRole = document.getElementById("userRole").value;

    if (!username || !password) {
        alert("Please enter username and password.");
        return;
    }

    document.getElementById("loginScreen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");

    document.getElementById("profileName").textContent = username;
    document.getElementById("profileRole").textContent = currentRole;
    document.querySelectorAll(".avatar").forEach(el => {
        el.textContent = username.charAt(0).toUpperCase();
    });

    applyPermissions();
    renderAll();
    showPage("dashboard");
});

// Role-based navigation (visual demo permissions)
function applyPermissions() {
    const permissions = {
        Admin: ["dashboard", "patients", "admission", "discharge", "doctors", "departments", "reports"],
        Receptionist: ["dashboard", "patients", "admission", "discharge"],
        Doctor: ["dashboard", "patients", "admission", "doctors"]
    };

    document.querySelectorAll(".nav-link").forEach(link => {
        link.style.display = permissions[currentRole].includes(link.dataset.page)
            ? "flex" : "none";
    });
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", function() {
    currentRole = "";
    document.getElementById("app").classList.add("hidden");
    document.getElementById("loginScreen").classList.remove("hidden");
    document.getElementById("loginForm").reset();
});

// ===================================
// NAVIGATION
// ===================================

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function(e) {
        e.preventDefault();

        document.querySelectorAll(".nav-link").forEach(item =>
            item.classList.remove("active")
        );

        this.classList.add("active");
        showPage(this.dataset.page);
    });
});

function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active-page");
    });

    const target = document.getElementById(page);
    if (!target) return;

    target.classList.add("active-page");

    const titles = {
        dashboard: "Dashboard",
        patients: "All Patients",
        admission: "Admission Management",
        discharge: "Discharge Management",
        doctors: "Doctors",
        departments: "Departments",
        reports: "Hospital Reports"
    };

    document.getElementById("pageTitle").textContent = titles[page];
    renderAll();
}

// ===================================
// DASHBOARD
// ===================================

function renderDashboard() {
    const admitted = patients.filter(p => p.status === "Admitted").length;
    const discharged = patients.filter(p => p.status === "Discharged").length;

    document.getElementById("totalPatients").textContent = patients.length;
    document.getElementById("admittedPatients").textContent = admitted;
    document.getElementById("dischargedPatients").textContent = discharged;
    document.getElementById("totalDoctors").textContent = doctors.length;

    document.getElementById("recentPatients").innerHTML =
        patients.slice(-5).reverse().map(p => `
        <tr>
            <td>${safe(p.id)}</td>
            <td>${safe(p.name)}</td>
            <td>${safe(p.age)} / ${safe(p.gender)}</td>
            <td>${safe(p.doctor)}</td>
            <td>${safe(p.department)}</td>
            <td>${statusBadge(p.status)}</td>
        </tr>
    `).join("") || emptyRow(6);
}

// Status badge
function statusBadge(status) {
    const className = status.replace(/\s+/g, "-");
    return `<span class="status ${safe(className)}">${safe(status)}</span>`;
}

// ===================================
// PATIENT MANAGEMENT
// ===================================

function renderPatients() {
    const search = document.getElementById("patientSearch").value.toLowerCase();
    const filter = document.getElementById("statusFilter").value;

    const filtered = patients.filter(p => {
        const matchesSearch =
            p.name.toLowerCase().includes(search) ||
            p.id.toLowerCase().includes(search);

        const matchesStatus = filter === "All" || p.status === filter;

        return matchesSearch && matchesStatus;
    });

    document.getElementById("allPatients").innerHTML =
        filtered.map(p => `
        <tr>
            <td>${safe(p.id)}</td>
            <td>${safe(p.name)}</td>
            <td>${safe(p.phone)}</td>
            <td>${safe(p.doctor)}</td>
            <td>${safe(p.admissionDate)}</td>
            <td>${statusBadge(p.status)}</td>
            <td>
                ${p.status !== "Discharged" && currentRole !== "Doctor" ?
                    `<button class="action-btn discharge-action" onclick="dischargePatient('${safe(p.id)}')">Discharge</button>` : ""}
                ${currentRole === "Admin" ?
                    `<button class="action-btn delete-action" onclick="deletePatient('${safe(p.id)}')">Delete</button>` : ""}
            </td>
        </tr>
    `).join("") || emptyRow(7);
}

document.getElementById("patientSearch").addEventListener("input", renderPatients);
document.getElementById("statusFilter").addEventListener("change", renderPatients);

// Open registration form
function openPatientModal() {
    if (!["Admin", "Receptionist"].includes(currentRole)) {
        alert("You do not have permission to register patients.");
        return;
    }

    document.getElementById("patientForm").reset();
    document.getElementById("pDate").value = new Date().toISOString().split("T")[0];
    updateDoctorOptions();

    document.getElementById("patientModal").classList.add("show");
}

function closePatientModal() {
    document.getElementById("patientModal").classList.remove("show");
}

// Doctor options in patient form
function updateDoctorOptions() {
    const select = document.getElementById("pDoctor");

    select.innerHTML = doctors.map(d =>
        `<option value="${safe(d.name)}">${safe(d.name)} (${safe(d.department)})</option>`
    ).join("");
}

// Register patient
document.getElementById("patientForm").addEventListener("submit", function(e) {
    e.preventDefault();

    if (!["Admin", "Receptionist"].includes(currentRole)) return;

    const patient = {
        id: "P" + Date.now().toString().slice(-7),
        name: document.getElementById("pName").value.trim(),
        age: document.getElementById("pAge").value,
        gender: document.getElementById("pGender").value,
        phone: document.getElementById("pPhone").value,
        department: document.getElementById("pDepartment").value,
        doctor: document.getElementById("pDoctor").value,
        admissionDate: document.getElementById("pDate").value,
        ward: document.getElementById("pWard").value,
        bed: document.getElementById("pBed").value,
        status: document.getElementById("pStatus").value,
        diagnosis: document.getElementById("pDiagnosis").value,
        dischargeDate: "",
        dischargeType: ""
    };

    if (!patient.name || !patient.age) {
        alert("Please enter patient name and age.");
        return;
    }

    patients.push(patient);
    saveData();
    closePatientModal();
    renderAll();

    alert("Patient registered successfully! ID: " + patient.id);
});

// ===================================
// ADMISSION MANAGEMENT
// ===================================

function renderAdmissions() {
    const admitted = patients.filter(p => p.status !== "Discharged");

    document.getElementById("admissionList").innerHTML =
        admitted.map(p => `
        <tr>
            <td>${safe(p.id)}</td>
            <td>${safe(p.name)}</td>
            <td>${safe(p.ward || "-")}</td>
            <td>${safe(p.bed || "-")}</td>
            <td>${safe(p.doctor)}</td>
            <td>${safe(p.admissionDate)}</td>
        </tr>
    `).join("") || emptyRow(6);
}

// ===================================
// DISCHARGE MANAGEMENT
// ===================================

function dischargePatient(id) {
    if (!["Admin", "Receptionist"].includes(currentRole)) {
        alert("You do not have permission.");
        return;
    }

    const patient = patients.find(p => p.id === id);

    if (!patient || patient.status === "Discharged") return;

    const type = prompt(
        "Enter discharge type:\n1. Normal\n2. LAMA\n3. Death\n4. Transfer",
        "Normal"
    );

    if (type === null) return;

    const types = {
        "1": "Normal",
        "2": "LAMA",
        "3": "Death",
        "4": "Transfer"
    };

    const dischargeType = types[type] ||
        (["Normal", "LAMA", "Death", "Transfer"].includes(type) ? type : "");

    if (!dischargeType) {
        alert("Invalid discharge type.");
        return;
    }

    if (!confirm("Confirm discharge for " + patient.name + "?")) return;

    patient.status = "Discharged";
    patient.dischargeDate = new Date().toISOString().split("T")[0];
    patient.dischargeType = dischargeType;

    saveData();
    renderAll();

    alert("Patient discharge record updated.");
}

function renderDischarges() {
    const discharged = patients.filter(p => p.status === "Discharged");

    document.getElementById("dischargeList").innerHTML =
        discharged.map(p => `
        <tr>
            <td>${safe(p.id)}</td>
            <td>${safe(p.name)}</td>
            <td>${safe(p.doctor)}</td>
            <td>${safe(p.admissionDate)}</td>
            <td>${safe(p.dischargeDate)}</td>
            <td>${safe(p.dischargeType)}</td>
        </tr>
    `).join("") || emptyRow(6);
}

// ===================================
// DELETE PATIENT
// ===================================

function deletePatient(id) {
    if (currentRole !== "Admin") return;

    if (!confirm("Are you sure you want to delete this demo record?")) return;

    patients = patients.filter(p => p.id !== id);
    saveData();
    renderAll();
}

// ===================================
// DOCTOR MANAGEMENT
// ===================================

function renderDoctors() {
    document.getElementById("doctorGrid").innerHTML =
        doctors.map(d => `
        <div class="doctor-card">
            <i class="fa-solid fa-user-doctor"></i>
            <h4>${safe(d.name)}</h4>
            <p>${safe(d.department)}</p>
            <p>Assigned Patients: ${patients.filter(p => p.doctor === d.name && p.status !== "Discharged").length}</p>
            ${currentRole === "Admin" ?
                `<button class="action-btn delete-action" onclick="deleteDoctor('${safe(d.name)}')">Remove</button>` : ""}
        </div>
    `).join("");
}

function addDoctor() {
    if (currentRole !== "Admin") {
        alert("Only Admin can add doctors.");
        return;
    }

    const name = prompt("Enter doctor name:");
    if (!name || !name.trim()) return;

    const department = prompt("Enter department:");
    if (!department || !department.trim()) return;

    doctors.push({
        name: name.trim(),
        department: department.trim()
    });

    saveData();
    renderAll();

    alert("Doctor added successfully!");
}

function deleteDoctor(name) {
    if (currentRole !== "Admin") return;

    if (patients.some(p => p.doctor === name && p.status !== "Discharged")) {
        alert("This doctor has active patients. Reassign them first.");
        return;
    }

    if (!confirm("Remove " + name + "?")) return;

    doctors = doctors.filter(d => d.name !== name);
    saveData();
    renderAll();
}

// ===================================
// DEPARTMENTS
// ===================================

function renderDepartments() {
    const departments = [
        "General Medicine",
        "Cardiology",
        "Neurology",
        "Orthopaedics",
        "Paediatrics",
        "Emergency"
    ];

    document.getElementById("departmentGrid").innerHTML =
        departments.map(d => `
        <div class="department-card">
            <i class="fa-solid fa-hospital"></i>
            <h4>${safe(d)}</h4>
            <p>Active Patients: ${patients.filter(p => p.department === d && p.status !== "Discharged").length}</p>
            <p>Doctors: ${doctors.filter(doc => doc.department === d).length}</p>
        </div>
    `).join("");
}

// ===================================
// REPORTS
// ===================================

function renderReports() {
    document.getElementById("reportTotal").textContent = patients.length;

    document.getElementById("reportAdmitted").textContent =
        patients.filter(p => p.status !== "Discharged").length;

    document.getElementById("reportDischarged").textContent =
        patients.filter(p => p.status === "Discharged").length;
}

function exportPatients() {
    if (currentRole !== "Admin") {
        alert("Only Admin can export reports.");
        return;
    }

    const headers = [
        "Patient ID", "Name", "Age", "Gender", "Phone",
        "Doctor", "Department", "Admission Date",
        "Ward", "Bed", "Status", "Diagnosis",
        "Discharge Date", "Discharge Type"
    ];

    const rows = patients.map(p => [
        p.id, p.name, p.age, p.gender, p.phone,
        p.doctor, p.department, p.admissionDate,
        p.ward, p.bed, p.status, p.diagnosis,
        p.dischargeDate, p.dischargeType
    ]);

    const csv = [headers, ...rows].map(row =>
        row.map(value =>
            '"' + String(value ?? "").replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "Hospital_Patient_Report.csv";
    a.click();

    URL.revokeObjectURL(url);
}

// ===================================
// HELPER FUNCTIONS
// ===================================

function emptyRow(columns) {
    return `<tr><td colspan="${columns}" style="text-align:center;color:#8794a5;padding:25px;">No records found</td></tr>`;
}

function renderAll() {
    saveData();
    renderDashboard();
    renderPatients();
    renderAdmissions();
    renderDischarges();
    renderDoctors();
    renderDepartments();
    renderReports();
}

// ===================================
// INITIAL SETTINGS
// ===================================

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

renderAll();
