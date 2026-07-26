const form = document.getElementById("studentForm");
const cardsGrid = document.getElementById("cardsGrid");
const emptyState = document.getElementById("emptyState");
const searchBox = document.getElementById("searchBox");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const toast = document.getElementById("toast");

let editingId = null;

const colors = ['#7c6cf6','#ff6b6b','#00c9a7','#ffa947','#ff5fa2','#3ea6ff'];
function colorFor(str){
  let h = 0;
  for(let i=0;i<str.length;i++) h = (h*31 + str.charCodeAt(i)) % colors.length;
  return colors[h];
}
function initials(name){ return name.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase(); }
function escapeHtml(str){ const d=document.createElement("div"); d.textContent=str; return d.innerHTML; }

function showToast(msg, isError=false){
  toast.textContent = msg;
  toast.className = "toast show" + (isError ? " error" : "");
  setTimeout(()=>{ toast.className = "toast"; }, 2200);
}

function resetForm(){
  form.reset();
  editingId = null;
  submitBtn.textContent = "Add Student";
  formTitle.textContent = "➕ Add New Student";
  cancelBtn.style.display = "none";
}

const navItems = document.querySelectorAll(".nav-item[data-page]");
const pages = document.querySelectorAll(".page");

navItems.forEach(item => {
  item.addEventListener("click", () => {
    const target = item.dataset.page;
    navItems.forEach(n => n.classList.remove("active"));
    item.classList.add("active");
    pages.forEach(p => p.style.display = "none");
    document.getElementById(`page-${target}`).style.display = "block";

    if (target === "students") loadStudents(searchBox.value);
    if (target === "reports") loadReports();
    if (target === "departments") loadDepartments();
  });
});

async function loadStudents(search = "") {
  const res = await fetch(`/api/students?search=${encodeURIComponent(search)}`);
  const students = await res.json();
  renderCards(students);
  loadStats();
}

async function loadStats() {
  const res = await fetch("/api/stats");
  const stats = await res.json();
  document.getElementById("statTotal").textContent = stats.total_students;
  document.getElementById("statAvg").textContent = stats.average_marks;
  document.getElementById("statDept").textContent = stats.total_departments;
}

function renderCards(students){
  cardsGrid.innerHTML = "";
  emptyState.style.display = students.length ? "none" : "block";
  students.forEach(s => {
    const color = colorFor(s.department);
    const card = document.createElement("div");
    card.className = "student-card";
    card.innerHTML = `
      <div class="card-top">
        <div class="avatar" style="background:${color}">${initials(s.name)}</div>
        <div style="min-width:0;">
          <div class="card-name">${escapeHtml(s.name)}</div>
          <div class="card-roll">${escapeHtml(s.roll_no)}</div>
        </div>
        <div class="card-actions">
          <button class="icon-btn icon-edit" onclick="editStudent(${s.id})">✎</button>
          <button class="icon-btn icon-del" onclick="deleteStudent(${s.id})">🗑</button>
        </div>
      </div>
      <div class="card-body">
        <span class="dept-tag" style="background:${color}">${escapeHtml(s.department)}</span>
        <span class="year-tag">${escapeHtml(s.year)}</span>
      </div>
      <div class="marks-row">Marks: <span class="marks-val">${s.marks ?? 0}</span></div>
      <div class="contact-row">${escapeHtml(s.email||"-")} ${s.phone ? "· "+escapeHtml(s.phone) : ""}</div>
    `;
    cardsGrid.appendChild(card);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    name: document.getElementById("name").value.trim(),
    roll_no: document.getElementById("roll_no").value.trim(),
    department: document.getElementById("department").value.trim(),
    year: document.getElementById("year").value,
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    marks: parseFloat(document.getElementById("marks").value) || 0,
  };

  try {
    let res;
    if (editingId) {
      res = await fetch(`/api/students/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Something went wrong", true);
      return;
    }

    showToast(data.message);
    resetForm();
    loadStudents(searchBox.value);
  } catch (err) {
    showToast("Server error. Please try again.", true);
  }
});

async function editStudent(id) {
  const res = await fetch(`/api/students?search=`);
  const students = await res.json();
  const student = students.find((s) => s.id === id);
  if (!student) return;

  editingId = id;
  document.getElementById("name").value = student.name;
  document.getElementById("roll_no").value = student.roll_no;
  document.getElementById("department").value = student.department;
  document.getElementById("year").value = student.year;
  document.getElementById("email").value = student.email || "";
  document.getElementById("phone").value = student.phone || "";
  document.getElementById("marks").value = student.marks || 0;

  formTitle.textContent = "✏️ Edit Student";
  submitBtn.textContent = "Update Student";
  cancelBtn.style.display = "inline-block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

cancelBtn.addEventListener("click", resetForm);

async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.error || "Delete failed", true);
    return;
  }
  showToast(data.message);
  loadStudents(searchBox.value);
}

let searchTimeout;
searchBox.addEventListener("input", () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => loadStudents(searchBox.value), 300);
});

async function loadReports() {
  const res = await fetch("/api/reports");
  const data = await res.json();

  const deptList = document.getElementById("deptReportList");
  deptList.innerHTML = data.by_department.length ? "" : `<p class="empty-state">No data yet</p>`;
  data.by_department.forEach(d => {
    const color = colorFor(d.department);
    const row = document.createElement("div");
    row.className = "report-row";
    row.innerHTML = `
      <span class="dept-tag" style="background:${color}">${escapeHtml(d.department)}</span>
      <span class="report-mid">${d.count} student${d.count !== 1 ? "s" : ""}</span>
      <span class="report-right">Avg: <b>${d.avg_marks ?? 0}</b></span>
    `;
    deptList.appendChild(row);
  });

  const yearList = document.getElementById("yearReportList");
  yearList.innerHTML = data.by_year.length ? "" : `<p class="empty-state">No data yet</p>`;
  data.by_year.forEach(y => {
    const row = document.createElement("div");
    row.className = "report-row";
    row.innerHTML = `
      <span class="year-tag">${escapeHtml(y.year)}</span>
      <span class="report-mid"></span>
      <span class="report-right">${y.count} student${y.count !== 1 ? "s" : ""}</span>
    `;
    yearList.appendChild(row);
  });

  const topList = document.getElementById("topStudentsList");
  topList.innerHTML = data.top_students.length ? "" : `<p class="empty-state">No data yet</p>`;
  data.top_students.forEach((s, i) => {
    const row = document.createElement("div");
    row.className = "report-row";
    row.innerHTML = `
      <span class="rank-badge">#${i + 1}</span>
      <span class="report-mid">${escapeHtml(s.name)} <span class="card-roll">(${escapeHtml(s.roll_no)})</span></span>
      <span class="report-right"><b>${s.marks}</b> marks</span>
    `;
    topList.appendChild(row);
  });
}

async function loadDepartments() {
  const res = await fetch("/api/departments");
  const depts = await res.json();
  const grid = document.getElementById("deptCardsGrid");
  const empty = document.getElementById("deptEmptyState");
  grid.innerHTML = "";
  empty.style.display = depts.length ? "none" : "block";
  depts.forEach(d => {
    const color = colorFor(d.department);
    const card = document.createElement("div");
    card.className = "student-card";
    card.innerHTML = `
      <div class="card-top">
        <div class="avatar" style="background:${color}">🏛️</div>
        <div style="min-width:0;">
          <div class="card-name">${escapeHtml(d.department)}</div>
          <div class="card-roll">${d.count} student${d.count !== 1 ? "s" : ""}</div>
        </div>
      </div>
      <div class="marks-row">Average Marks: <span class="marks-val">${d.avg_marks ?? 0}</span></div>
    `;
    grid.appendChild(card);
  });
}

document.getElementById("exportBtn").addEventListener("click", async () => {
  const res = await fetch("/api/students");
  const students = await res.json();
  if (!students.length) {
    showToast("No students to export", true);
    return;
  }
  const headers = ["Name", "Roll No", "Department", "Year", "Email", "Phone", "Marks"];
  const rows = students.map(s => [s.name, s.roll_no, s.department, s.year, s.email, s.phone, s.marks]);
  let csv = headers.join(",") + "\n";
  rows.forEach(r => {
    csv += r.map(v => `"${(v ?? "").toString().replace(/"/g, '""')}"`).join(",") + "\n";
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "students.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("CSV exported successfully");
});

document.getElementById("resetBtn").addEventListener("click", async () => {
  if (!confirm("This will permanently delete ALL student records. Are you sure?")) return;
  const res = await fetch("/api/reset", { method: "POST" });
  const data = await res.json();
  showToast(data.message);
  loadStudents();
});

loadStudents();