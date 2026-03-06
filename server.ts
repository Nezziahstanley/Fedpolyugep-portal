import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("portal.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT, -- 'student', 'staff', 'admin'
    full_name TEXT,
    email TEXT,
    department TEXT,
    matric_number TEXT UNIQUE,
    staff_id TEXT UNIQUE,
    clearance_status TEXT DEFAULT 'Pending',
    can_edit_results INTEGER DEFAULT 0,
    can_register_students INTEGER DEFAULT 0,
    leave_balance INTEGER DEFAULT 20,
    employment_history TEXT,
    qualifications TEXT
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER, -- NULL for global notifications
    title TEXT,
    message TEXT,
    type TEXT, -- 'info', 'warning', 'deadline'
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS leave_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER,
    type TEXT, -- 'annual', 'sick', 'casual'
    start_date TEXT,
    end_date TEXT,
    reason TEXT,
    status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(staff_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS clearance_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS clearance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    item_name TEXT,
    status TEXT DEFAULT 'Pending',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(student_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS clearance_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    item_name TEXT,
    status TEXT,
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(student_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    title TEXT,
    units INTEGER,
    semester INTEGER,
    level TEXT,
    department TEXT,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS prerequisites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    prerequisite_id INTEGER,
    FOREIGN KEY(course_id) REFERENCES courses(id),
    FOREIGN KEY(prerequisite_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    course_id INTEGER,
    session TEXT,
    semester INTEGER,
    grade TEXT,
    score INTEGER,
    FOREIGN KEY(student_id) REFERENCES users(id),
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    amount REAL,
    purpose TEXT,
    status TEXT, -- 'pending', 'paid'
    reference TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.get("/api/user/:id/courses", (req, res) => {
    const courses = db.prepare(`
      SELECT c.*, r.grade, r.score 
      FROM courses c 
      JOIN registrations r ON c.id = r.course_id 
      WHERE r.student_id = ?
    `).all(req.params.id);
    res.json(courses);
  });

  app.get("/api/user/:id/clearance", (req, res) => {
    const items = db.prepare("SELECT * FROM clearance WHERE student_id = ?").all(req.params.id);
    res.json(items);
  });

  app.get("/api/stats", (req, res) => {
    const studentCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'").get().count;
    const staffCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'staff'").get().count;
    const courseCount = db.prepare("SELECT COUNT(*) as count FROM courses").get().count;
    
    // Detailed stats for admin
    const totalRevenue = db.prepare("SELECT SUM(amount) as total FROM payments WHERE status = 'paid'").get().total || 0;
    const pendingClearance = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student' AND clearance_status = 'Pending'").get().count;
    
    // Dynamic fee collection by month
    const feeCollection = db.prepare(`
      SELECT strftime('%Y-%m-%d', created_at) as date, SUM(amount) as amount, purpose as type
      FROM payments 
      WHERE status = 'paid' 
      GROUP BY date, type
      ORDER BY date ASC
    `).all();

    // Departmental performance comparisons
    const deptPerformance = db.prepare(`
      SELECT department, AVG(score) as avgScore 
      FROM users u 
      JOIN registrations r ON u.id = r.student_id 
      WHERE role = 'student' AND score IS NOT NULL
      GROUP BY department
    `).all();

    // Enrollment trends
    const enrollmentTrends = [
      { year: '2021', count: 450 },
      { year: '2022', count: 580 },
      { year: '2023', count: 720 },
      { year: '2024', count: 850 },
    ];

    res.json({ 
      studentCount, 
      staffCount, 
      courseCount, 
      totalRevenue, 
      pendingClearance,
      performanceTrend: [
        { semester: '2022/1', avgGpa: 3.2 },
        { semester: '2022/2', avgGpa: 3.4 },
        { semester: '2023/1', avgGpa: 3.5 },
        { semester: '2023/2', avgGpa: 3.6 },
      ],
      feeCollection: feeCollection.length > 0 ? feeCollection : [
        { month: 'Jan', amount: 0 },
        { month: 'Feb', amount: 0 },
        { month: 'Mar', amount: 0 },
      ],
      deptPerformance,
      enrollmentTrends
    });
  });

  // Global Search
  app.get("/api/search", (req, res) => {
    const { q } = req.query;
    if (!q) return res.json({ students: [], staff: [], courses: [] });

    const searchStr = `%${q}%`;
    const students = db.prepare("SELECT id, full_name, matric_number, department FROM users WHERE role = 'student' AND (full_name LIKE ? OR matric_number LIKE ?)").all(searchStr, searchStr);
    const staff = db.prepare("SELECT id, full_name, staff_id, department FROM users WHERE role = 'staff' AND (full_name LIKE ? OR staff_id LIKE ?)").all(searchStr, searchStr);
    const courses = db.prepare("SELECT id, code, title, department FROM courses WHERE code LIKE ? OR title LIKE ?").all(searchStr, searchStr);

    res.json({ students, staff, courses });
  });

  // Forgot Password (Mock)
  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (user) {
      // In a real app, send email with token
      res.json({ success: true, message: "Password reset instructions sent to your email." });
    } else {
      res.status(404).json({ success: false, message: "Email not found." });
    }
  });

  // Get course prerequisites
  app.get("/api/courses/:id/prerequisites", (req, res) => {
    const prereqs = db.prepare(`
      SELECT c.* 
      FROM courses c 
      JOIN prerequisites p ON c.id = p.prerequisite_id 
      WHERE p.course_id = ?
    `).all(req.params.id);
    res.json(prereqs);
  });

  // Admin: Update staff permissions
  app.post("/api/admin/staff-permissions", (req, res) => {
    const { staffId, canEditResults, canRegisterStudents, employment_history, qualifications, department } = req.body;
    db.prepare("UPDATE users SET can_edit_results = ?, can_register_students = ?, employment_history = ?, qualifications = ?, department = ? WHERE id = ? AND role = 'staff'")
      .run(canEditResults ? 1 : 0, canRegisterStudents ? 1 : 0, employment_history, qualifications, department, staffId);
    res.json({ success: true });
  });

  // Staff: Register course for student
  app.post("/api/staff/register-course", (req, res) => {
    const { studentId, courseId, session, semester } = req.body;
    try {
      // Check prerequisites
      const prereqs = db.prepare("SELECT prerequisite_id FROM prerequisites WHERE course_id = ?").all(courseId);
      for (const p of prereqs) {
        const passed = db.prepare("SELECT * FROM registrations WHERE student_id = ? AND course_id = ? AND (grade IN ('A', 'AB', 'B', 'BC', 'C'))").get(studentId, p.prerequisite_id);
        if (!passed) {
          const course = db.prepare("SELECT code FROM courses WHERE id = ?").get(p.prerequisite_id);
          return res.status(400).json({ success: false, message: `Prerequisite not met: ${course.code}` });
        }
      }

      db.prepare("INSERT INTO registrations (student_id, course_id, session, semester) VALUES (?, ?, ?, ?)")
        .run(studentId, courseId, session, semester);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ success: false, message: "Already registered or invalid data" });
    }
  });

  // Staff: List all students
  app.get("/api/students", (req, res) => {
    const students = db.prepare("SELECT id, full_name, matric_number, department, clearance_status FROM users WHERE role = 'student'").all();
    res.json(students);
  });

  // Admin: List all staff
  app.get("/api/staff", (req, res) => {
    const staff = db.prepare("SELECT id, full_name, staff_id, department, can_edit_results, can_register_students FROM users WHERE role = 'staff'").all();
    res.json(staff);
  });

  // Admin: List all courses
  app.get("/api/courses", (req, res) => {
    const courses = db.prepare("SELECT * FROM courses").all();
    res.json(courses);
  });

  app.post("/api/admin/courses", (req, res) => {
    const { code, title, units, semester, level, department, description } = req.body;
    try {
      const info = db.prepare("INSERT INTO courses (code, title, units, semester, level, department, description) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(code, title, units, semester, level, department, description);
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (err) {
      res.status(400).json({ success: false, message: "Course code already exists" });
    }
  });

  app.put("/api/admin/courses/:id", (req, res) => {
    const { code, title, units, semester, level, department, description } = req.body;
    db.prepare("UPDATE courses SET code = ?, title = ?, units = ?, semester = ?, level = ?, department = ?, description = ? WHERE id = ?")
      .run(code, title, units, semester, level, department, description, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/admin/courses/:id", (req, res) => {
    db.prepare("DELETE FROM registrations WHERE course_id = ?").run(req.params.id);
    db.prepare("DELETE FROM prerequisites WHERE course_id = ? OR prerequisite_id = ?").run(req.params.id, req.params.id);
    db.prepare("DELETE FROM courses WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Student: Register course
  app.post("/api/student/register-course", (req, res) => {
    const { studentId, courseId, session, semester } = req.body;
    try {
      // Check prerequisites
      const prereqs = db.prepare("SELECT prerequisite_id FROM prerequisites WHERE course_id = ?").all(courseId);
      for (const p of prereqs) {
        const passed = db.prepare("SELECT * FROM registrations WHERE student_id = ? AND course_id = ? AND (grade IN ('A', 'AB', 'B', 'BC', 'C'))").get(studentId, p.prerequisite_id);
        if (!passed) {
          const course = db.prepare("SELECT code FROM courses WHERE id = ?").get(p.prerequisite_id);
          return res.status(400).json({ success: false, message: `Prerequisite not met: ${course.code}` });
        }
      }

      // Check if already registered
      const existing = db.prepare("SELECT * FROM registrations WHERE student_id = ? AND course_id = ? AND session = ?").get(studentId, courseId, session);
      if (existing) {
        return res.status(400).json({ success: false, message: "Course already registered for this session" });
      }
      db.prepare("INSERT INTO registrations (student_id, course_id, session, semester) VALUES (?, ?, ?, ?)")
        .run(studentId, courseId, session, semester);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ success: false, message: "Invalid registration data" });
    }
  });

  // Admin: Clearance Items Management
  app.get("/api/admin/clearance-items", (req, res) => {
    const items = db.prepare("SELECT * FROM clearance_items").all();
    res.json(items);
  });

  app.post("/api/admin/clearance-items", (req, res) => {
    const { name } = req.body;
    try {
      const info = db.prepare("INSERT INTO clearance_items (name) VALUES (?)").run(name);
      // Also add this item for all existing students
      const students = db.prepare("SELECT id FROM users WHERE role = 'student'").all();
      const insertClearance = db.prepare("INSERT INTO clearance (student_id, item_name) VALUES (?, ?)");
      students.forEach(s => insertClearance.run(s.id, name));
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (err) {
      res.status(400).json({ success: false, message: "Item already exists" });
    }
  });

  app.put("/api/admin/clearance-items/:id", (req, res) => {
    const { name } = req.body;
    const { id } = req.params;
    try {
      const oldItem = db.prepare("SELECT name FROM clearance_items WHERE id = ?").get(id);
      if (oldItem) {
        db.prepare("UPDATE clearance_items SET name = ? WHERE id = ?").run(name, id);
        db.prepare("UPDATE clearance SET item_name = ? WHERE item_name = ?").run(name, oldItem.name);
        db.prepare("UPDATE clearance_history SET item_name = ? WHERE item_name = ?").run(name, oldItem.name);
      }
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ success: false, message: "Error updating item" });
    }
  });

  app.delete("/api/admin/clearance-items/:id", (req, res) => {
    const item = db.prepare("SELECT name FROM clearance_items WHERE id = ?").get(req.params.id);
    if (item) {
      db.prepare("DELETE FROM clearance WHERE item_name = ?").run(item.name);
      db.prepare("DELETE FROM clearance_items WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  });

  // Admin: Prerequisite Management
  app.post("/api/admin/prerequisites", (req, res) => {
    const { courseId, prerequisiteId } = req.body;
    try {
      db.prepare("INSERT INTO prerequisites (course_id, prerequisite_id) VALUES (?, ?)").run(courseId, prerequisiteId);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ success: false, message: "Prerequisite already exists" });
    }
  });

  app.delete("/api/admin/prerequisites", (req, res) => {
    const { courseId, prerequisiteId } = req.body;
    db.prepare("DELETE FROM prerequisites WHERE course_id = ? AND prerequisite_id = ?").run(courseId, prerequisiteId);
    res.json({ success: true });
  });

  // Student: Update clearance item status (for demo/staff use cases)
  app.post("/api/clearance/update", (req, res) => {
    const { studentId, itemName, status } = req.body;
    db.prepare("UPDATE clearance SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE student_id = ? AND item_name = ?")
      .run(status, studentId, itemName);
    
    // Record history
    db.prepare("INSERT INTO clearance_history (student_id, item_name, status) VALUES (?, ?, ?)")
      .run(studentId, itemName, status);
    
    // Check if all items are cleared
    const pending = db.prepare("SELECT COUNT(*) as count FROM clearance WHERE student_id = ? AND status != 'Cleared'").get(studentId).count;
    if (pending === 0) {
      db.prepare("UPDATE users SET clearance_status = 'Cleared' WHERE id = ?").run(studentId);
    } else {
      db.prepare("UPDATE users SET clearance_status = 'Pending' WHERE id = ?").run(studentId);
    }
    res.json({ success: true });
  });

  app.get("/api/user/:id/clearance-history", (req, res) => {
    const history = db.prepare("SELECT * FROM clearance_history WHERE student_id = ? ORDER BY changed_at DESC").all(req.params.id);
    res.json(history);
  });

  // Notifications
  app.get("/api/notifications", (req, res) => {
    const { userId } = req.query;
    const notifications = db.prepare("SELECT * FROM notifications WHERE user_id IS NULL OR user_id = ? ORDER BY created_at DESC LIMIT 20").all(userId);
    res.json(notifications);
  });

  app.post("/api/notifications/read-all", (req, res) => {
    const { userId } = req.body;
    db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id IS NULL OR user_id = ?").run(userId);
    res.json({ success: true });
  });

  app.post("/api/notifications/:id/read", (req, res) => {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/admin/notifications", (req, res) => {
    const { userId, title, message, type } = req.body;
    db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)").run(userId || null, title, message, type);
    res.json({ success: true });
  });

  // Leave Management
  app.get("/api/leave/requests", (req, res) => {
    const { staffId } = req.query;
    let requests;
    if (staffId) {
      requests = db.prepare("SELECT * FROM leave_requests WHERE staff_id = ? ORDER BY created_at DESC").all(staffId);
    } else {
      requests = db.prepare("SELECT l.*, u.full_name as staff_name FROM leave_requests l JOIN users u ON l.staff_id = u.id ORDER BY created_at DESC").all();
    }
    res.json(requests);
  });

  app.post("/api/leave/apply", (req, res) => {
    const { staffId, type, startDate, endDate, reason } = req.body;
    db.prepare("INSERT INTO leave_requests (staff_id, type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)").run(staffId, type, startDate, endDate, reason);
    res.json({ success: true });
  });

  app.post("/api/admin/leave/respond", (req, res) => {
    const { requestId, status } = req.body;
    const request = db.prepare("SELECT * FROM leave_requests WHERE id = ?").get(requestId);
    if (status === 'approved' && request) {
      // Deduct from balance (simplified)
      db.prepare("UPDATE users SET leave_balance = leave_balance - 1 WHERE id = ?").run(request.staff_id);
    }
    db.prepare("UPDATE leave_requests SET status = ? WHERE id = ?").run(status, requestId);
    res.json({ success: true });
  });

  // Admin: Register Student
  app.post("/api/admin/register-student", (req, res) => {
    const { username, password, full_name, email, matric_number, department } = req.body;
    try {
      const info = db.prepare("INSERT INTO users (username, password, role, full_name, email, matric_number, department) VALUES (?, ?, 'student', ?, ?, ?, ?)").run(username, password, full_name, email, matric_number, department);
      
      // Initialize clearance for new student
      const clearanceItems = db.prepare("SELECT name FROM clearance_items").all();
      const insertClearance = db.prepare("INSERT INTO clearance (student_id, item_name) VALUES (?, ?)");
      clearanceItems.forEach(item => insertClearance.run(info.lastInsertRowid, item.name));
      
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (err) {
      res.status(400).json({ success: false, message: "Username or Matric Number already exists" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Seed initial data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get().count;
if (userCount === 0) {
  const clearanceTypes = ['Academic Records', 'Bursary / Fees', 'Library Clearance', 'Departmental Clearance', 'ICT Center'];
  clearanceTypes.forEach(name => db.prepare("INSERT INTO clearance_items (name) VALUES (?)").run(name));

  db.prepare("INSERT INTO users (username, password, role, full_name, email) VALUES (?, ?, ?, ?, ?)").run(
    "admin", "admin123", "admin", "System Administrator", "admin@fedpolyugep.edu.ng"
  );
  db.prepare("INSERT INTO users (username, password, role, full_name, email, matric_number, department) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "student1", "pass123", "student", "John Doe", "john@example.com", "FPU/2024/001", "Computer Science"
  );
  db.prepare("INSERT INTO users (username, password, role, full_name, email, staff_id, department) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "staff1", "staff123", "staff", "Dr. Jane Smith", "jane@fedpolyugep.edu.ng", "STF/2024/001", "Computer Science"
  );
  db.prepare("INSERT INTO users (username, password, role, full_name, email, matric_number, department, clearance_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
    "student2", "pass123", "student", "Alice Brown", "alice@example.com", "FPU/2024/002", "Electrical Engineering", "Cleared"
  );
  db.prepare("INSERT INTO payments (user_id, amount, purpose, status, reference) VALUES (?, ?, ?, ?, ?)").run(2, 45000, "School Fees", "paid", "REF123");
  db.prepare("INSERT INTO payments (user_id, amount, purpose, status, reference) VALUES (?, ?, ?, ?, ?)").run(3, 45000, "School Fees", "paid", "REF456");
  db.prepare("INSERT INTO payments (user_id, amount, purpose, status, reference) VALUES (?, ?, ?, ?, ?)").run(2, 15000, "Hostel Fee", "paid", "REF789");
  db.prepare("INSERT INTO payments (user_id, amount, purpose, status, reference) VALUES (?, ?, ?, ?, ?)").run(3, 10000, "Library Fee", "paid", "REF012");
  db.prepare("INSERT INTO courses (code, title, units, semester, level, department, description) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "COM111", "Introduction to Computing", 3, 1, "ND1", "Computer Science", "Foundational concepts of computing systems and software."
  );
  db.prepare("INSERT INTO courses (code, title, units, semester, level, department, description) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "MTH111", "Logic and Linear Algebra", 3, 1, "ND1", "Computer Science", "Mathematical logic and linear algebraic structures."
  );
  db.prepare("INSERT INTO courses (code, title, units, semester, level, department, description) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "COM121", "Programming in Python", 3, 2, "ND1", "Computer Science", "Introduction to programming logic using Python language."
  );

  // Notifications seed
  db.prepare("INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)").run(
    "Semester Registration Deadline", "Please ensure all course registrations are completed by next Friday.", "deadline"
  );
  db.prepare("INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)").run(
    "New Library Resources", "We have added new digital resources to the library portal.", "info"
  );
  
  // Prerequisite: COM111 is required for COM121
  db.prepare("INSERT INTO prerequisites (course_id, prerequisite_id) VALUES (?, ?)").run(3, 1);

  db.prepare("INSERT INTO registrations (student_id, course_id, session, semester, grade, score) VALUES (?, ?, ?, ?, ?, ?)").run(2, 1, "2023/2024", 1, "A", 85);
  db.prepare("INSERT INTO registrations (student_id, course_id, session, semester, grade, score) VALUES (?, ?, ?, ?, ?, ?)").run(2, 2, "2023/2024", 1, "B", 65);

  // Seed clearance items for students
  const students = db.prepare("SELECT id FROM users WHERE role = 'student'").all();
  const clearanceItems = db.prepare("SELECT name FROM clearance_items").all();
  students.forEach(s => {
    clearanceItems.forEach(item => {
      db.prepare("INSERT INTO clearance (student_id, item_name, status) VALUES (?, ?, ?)").run(s.id, item.name, s.id === 3 ? 'Cleared' : 'Pending');
    });
  });
}

startServer();
