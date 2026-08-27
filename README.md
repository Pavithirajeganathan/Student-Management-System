# 🎓 Student Management System (Dashboard Edition)
demo:https://student-management-system-hxa1.onrender.com

A full-stack web application to manage student records with a sidebar-dashboard interface, built with **Python (Flask)**, **SQLite**, **HTML**, **CSS**, and **JavaScript**.

![Python](https://img.shields.io/badge/Python-3.10-blue)
![Flask](https://img.shields.io/badge/Flask-3.0-black)
![SQLite](https://img.shields.io/badge/Database-SQLite-lightgrey)

## ✨ Features

- ➕ Add new student records (Name, Roll No, Department, Year, Email, Phone, Marks)
- ✏️ Edit / update existing records
- 🗑️ Delete records with confirmation
- 🔍 Real-time search by name, roll number, or department
- 📊 Live dashboard stats — total students, average marks, total departments
- 🃏 Card-based student layout with color-coded department avatars
- 🧭 Sidebar navigation dashboard UI
- 🔔 Toast notifications for success/error feedback

## 🛠️ Tech Stack

| Layer      | Technology            |
|------------|------------------------|
| Backend    | Python, Flask          |
| Database   | SQLite                 |
| Frontend   | HTML5, CSS3, JavaScript (vanilla) |
| API Style  | REST (JSON)            |

## 📂 Project Structure

```
student-dashboard/
├── app.py                 # Flask backend & API routes
├── requirements.txt       # Python dependencies
├── students.db             # SQLite database (auto-created)
├── templates/
│   └── index.html         # Dashboard UI page
└── static/
    ├── css/
    │   └── style.css      # Sidebar dashboard styling
    └── js/
        └── script.js      # Frontend logic (fetch API calls)
```

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/YOUR-USERNAME/student-dashboard.git
cd student-dashboard
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Run the application
```bash
python app.py
```

### 4. Open in browser
```
http://127.0.0.1:5000
```

## 📡 API Endpoints

| Method | Endpoint              | Description             |
|--------|------------------------|--------------------------|
| GET    | `/api/students`        | Get all students (supports `?search=`) |
| POST   | `/api/students`        | Add a new student        |
| PUT    | `/api/students/<id>`   | Update a student         |
| DELETE | `/api/students/<id>`   | Delete a student         |
| GET    | `/api/stats`           | Get dashboard statistics |

## 👩‍💻 Author

**Pavithira**
MSc Computer Science | Aspiring Full-Stack Developer

---
⭐ If you like this project, give it a star on GitHub!
