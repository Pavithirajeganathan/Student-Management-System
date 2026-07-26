from flask import Flask, render_template, request, jsonify
import sqlite3
import os

app = Flask(__name__)
DB_PATH = os.path.join(os.path.dirname(__file__), "students.db")


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            roll_no TEXT NOT NULL UNIQUE,
            department TEXT NOT NULL,
            year TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            marks REAL DEFAULT 0
        )
    """)
    conn.commit()
    conn.close()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/students", methods=["GET"])
def get_students():
    search = request.args.get("search", "")
    conn = get_db_connection()
    if search:
        query = "SELECT * FROM students WHERE name LIKE ? OR roll_no LIKE ? OR department LIKE ? ORDER BY id DESC"
        like = f"%{search}%"
        rows = conn.execute(query, (like, like, like)).fetchall()
    else:
        rows = conn.execute("SELECT * FROM students ORDER BY id DESC").fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])


@app.route("/api/students", methods=["POST"])
def add_student():
    data = request.get_json()
    required = ["name", "roll_no", "department", "year"]
    if not all(data.get(field) for field in required):
        return jsonify({"error": "Name, Roll No, Department and Year are required"}), 400

    conn = get_db_connection()
    try:
        conn.execute(
            "INSERT INTO students (name, roll_no, department, year, email, phone, marks) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                data["name"],
                data["roll_no"],
                data["department"],
                data["year"],
                data.get("email", ""),
                data.get("phone", ""),
                data.get("marks", 0),
            ),
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "Roll number already exists"}), 400
    conn.close()
    return jsonify({"message": "Student added successfully"}), 201


@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    data = request.get_json()
    conn = get_db_connection()
    student = conn.execute("SELECT * FROM students WHERE id = ?", (student_id,)).fetchone()
    if student is None:
        conn.close()
        return jsonify({"error": "Student not found"}), 404

    conn.execute(
        """UPDATE students SET name=?, roll_no=?, department=?, year=?, email=?, phone=?, marks=?
           WHERE id=?""",
        (
            data.get("name", student["name"]),
            data.get("roll_no", student["roll_no"]),
            data.get("department", student["department"]),
            data.get("year", student["year"]),
            data.get("email", student["email"]),
            data.get("phone", student["phone"]),
            data.get("marks", student["marks"]),
            student_id,
        ),
    )
    conn.commit()
    conn.close()
    return jsonify({"message": "Student updated successfully"})


@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    conn = get_db_connection()
    student = conn.execute("SELECT * FROM students WHERE id = ?", (student_id,)).fetchone()
    if student is None:
        conn.close()
        return jsonify({"error": "Student not found"}), 404
    conn.execute("DELETE FROM students WHERE id = ?", (student_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Student deleted successfully"})


@app.route("/api/stats", methods=["GET"])
def get_stats():
    conn = get_db_connection()
    total = conn.execute("SELECT COUNT(*) as count FROM students").fetchone()["count"]
    avg_marks = conn.execute("SELECT AVG(marks) as avg FROM students").fetchone()["avg"] or 0
    departments = conn.execute("SELECT COUNT(DISTINCT department) as count FROM students").fetchone()["count"]
    conn.close()
    return jsonify({
        "total_students": total,
        "average_marks": round(avg_marks, 2),
        "total_departments": departments
    })


@app.route("/api/reports", methods=["GET"])
def get_reports():
    conn = get_db_connection()
    dept_rows = conn.execute("""
        SELECT department, COUNT(*) as count, ROUND(AVG(marks), 2) as avg_marks
        FROM students GROUP BY department ORDER BY count DESC
    """).fetchall()
    year_rows = conn.execute("""
        SELECT year, COUNT(*) as count FROM students GROUP BY year ORDER BY year
    """).fetchall()
    top_students = conn.execute("""
        SELECT name, roll_no, department, marks FROM students ORDER BY marks DESC LIMIT 5
    """).fetchall()
    conn.close()
    return jsonify({
        "by_department": [dict(r) for r in dept_rows],
        "by_year": [dict(r) for r in year_rows],
        "top_students": [dict(r) for r in top_students],
    })


@app.route("/api/departments", methods=["GET"])
def get_departments():
    conn = get_db_connection()
    rows = conn.execute("""
        SELECT department, COUNT(*) as count, ROUND(AVG(marks), 2) as avg_marks
        FROM students GROUP BY department ORDER BY department
    """).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route("/api/reset", methods=["POST"])
def reset_data():
    conn = get_db_connection()
    conn.execute("DELETE FROM students")
    conn.commit()
    conn.close()
    return jsonify({"message": "All student records cleared"})


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)