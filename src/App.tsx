import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  CreditCard, 
  User, 
  LogOut, 
  Bell, 
  ChevronRight, 
  GraduationCap, 
  Users, 
  FileText, 
  Settings,
  Menu,
  X,
  Search,
  Calendar,
  ChevronDown,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';

// --- Types ---
type Role = 'student' | 'staff' | 'admin' | null;

interface UserData {
  id: number;
  username: string;
  role: Role;
  full_name: string;
  email: string;
  department?: string;
  matric_number?: string;
  staff_id?: string;
  clearance_status?: string;
  can_edit_results?: number;
  can_register_students?: number;
  leave_balance?: number;
  employment_history?: string;
  qualifications?: string;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'deadline';
  is_read: number;
  created_at: string;
}

interface LeaveRequest {
  id: number;
  staff_id: number;
  staff_name?: string;
  type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface Course {
  id: number;
  code: string;
  title: string;
  units: number;
  semester: number;
  level: string;
  grade?: string;
  score?: number;
  department?: string;
  prerequisites?: string[];
  description?: string;
}

interface Stats {
  studentCount: number;
  staffCount: number;
  courseCount: number;
  totalRevenue: number;
  pendingClearance: number;
  performanceTrend: { semester: string; avgGpa: number }[];
  feeCollection: { date: string; amount: number; type: string }[];
  deptPerformance: { department: string; avgScore: number }[];
  enrollmentTrends: { year: string; count: number }[];
}

// --- Components ---

const Navbar = ({ user, onLogout, onSearch, notifications, onMarkAllRead }: { user: UserData | null; onLogout: () => void; onSearch: (q: string) => void; notifications: Notification[]; onMarkAllRead: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <nav className="bg-white border-b border-emerald-100 px-4 py-2.5 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2 lg:gap-8">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-800 p-1.5 rounded-lg shadow-sm shadow-emerald-200">
            <GraduationCap className="text-yellow-400 w-6 h-6" />
          </div>
          <div className="flex flex-col leading-tight hidden lg:block">
            <span className="font-bold text-emerald-900 text-sm">FEDERAL POLYTECHNIC UGEP</span>
            <span className="text-[10px] text-emerald-600 font-medium tracking-widest uppercase">Academic Portal</span>
          </div>
        </div>

        <div className="relative hidden md:block w-64 lg:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-emerald-100 rounded-xl leading-5 bg-emerald-50/30 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all"
            placeholder="Search students, staff, or courses..."
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="flex items-center gap-2 md:gap-4">
        <div className="relative">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-gray-500 hover:bg-emerald-50 hover:text-emerald-700 rounded-full relative transition-colors"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-yellow-500 text-white text-[8px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-emerald-50 overflow-hidden z-50"
              >
                <div className="p-4 border-b border-emerald-50 bg-emerald-50/30 flex justify-between items-center">
                  <h3 className="font-bold text-emerald-900 text-sm">Notifications</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={() => {
                        onMarkAllRead();
                        setIsOpen(false);
                      }}
                      className="text-[10px] font-black uppercase tracking-widest text-emerald-700 hover:text-emerald-800 bg-white px-2 py-1 rounded-md shadow-sm transition-all"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto divide-y divide-emerald-50">
                  {notifications.length > 0 ? notifications.map(n => (
                    <div key={n.id} className={`p-4 hover:bg-emerald-50/50 transition-colors relative ${!n.is_read ? 'bg-emerald-50/10' : ''}`}>
                      {!n.is_read && (
                        <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-emerald-600 rounded-full shadow-[0_0_8px_rgba(5,150,105,0.5)]" />
                      )}
                      <div className="flex items-start gap-3 pl-2">
                        <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                          n.type === 'deadline' ? 'bg-red-500' : 
                          n.type === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
                        }`} />
                        <div>
                          <p className={`text-xs font-bold ${!n.is_read ? 'text-emerald-950' : 'text-gray-600'}`}>{n.title}</p>
                          <p className={`text-[10px] mt-1 leading-relaxed ${!n.is_read ? 'text-gray-700' : 'text-gray-500'}`}>{n.message}</p>
                          <p className="text-[9px] text-gray-400 mt-2 uppercase font-bold tracking-tighter">
                            {new Date(n.created_at).toLocaleDateString()} • {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="p-8 text-center text-gray-400 text-xs italic">
                      No new notifications
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {user && (
          <div className="flex items-center gap-3 pl-4 border-l border-emerald-100">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900">{user.full_name}</p>
              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-tighter">{user.role}</p>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
            >
              <LogOut size={20} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

const Sidebar = ({ role, activeTab, setActiveTab }: { role: Role; activeTab: string; setActiveTab: (t: string) => void }) => {
  const menuItems = {
    student: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'course-catalog', label: 'Course Catalog', icon: BookOpen },
      { id: 'courses', label: 'Course Registration', icon: BookOpen },
      { id: 'grades', label: 'Grades', icon: GraduationCap },
      { id: 'results', label: 'View Results', icon: FileText },
      { id: 'payments', label: 'Fees & Payments', icon: CreditCard },
      { id: 'clearance', label: 'Clearance Status', icon: Settings },
      { id: 'profile', label: 'My Profile', icon: User },
    ],
    staff: [
      { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
      { id: 'leave-mgmt', label: 'Leave Management', icon: Calendar },
      { id: 'results-upload', label: 'Upload Results', icon: FileText },
      { id: 'student-reg', label: 'Register Students', icon: BookOpen },
      { id: 'students', label: 'My Students', icon: Users },
      { id: 'profile', label: 'My Profile', icon: User },
    ],
    admin: [
      { id: 'dashboard', label: 'Admin Panel', icon: LayoutDashboard },
      { id: 'student-registration', label: 'New Registration', icon: User },
      { id: 'manage-users', label: 'Manage Users', icon: Users },
      { id: 'manage-courses', label: 'Curriculum', icon: BookOpen },
      { id: 'course-mgmt', label: 'Course Management', icon: Settings },
      { id: 'prereq-mgmt', label: 'Prerequisites', icon: BookOpen },
      { id: 'clearance-mgmt', label: 'Clearance Items', icon: Settings },
      { id: 'leave-requests', label: 'Leave Requests', icon: Calendar },
      { id: 'permissions', label: 'Staff Permissions', icon: Settings },
      { id: 'finances', label: 'Financial Reports', icon: CreditCard },
    ]
  };

  const items = role ? menuItems[role] : [];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-[calc(100vh-57px)] hidden md:block">
      <div className="p-4 space-y-1">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === item.id 
                ? 'bg-emerald-800 text-yellow-400 shadow-lg shadow-emerald-100' 
                : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-800'
            }`}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </div>
    </aside>
  );
};

const DashboardCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        {trend && (
          <p className={`text-xs mt-2 ${trend.startsWith('+') ? 'text-emerald-600' : 'text-red-600'}`}>
            {trend} from last semester
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="text-white" size={24} />
      </div>
    </div>
  </div>
);

// --- Main App ---

const LandingPage = ({ onLoginClick }: { onLoginClick: () => void }) => (
  <div className="min-h-screen bg-white font-sans">
    {/* Hero Section */}
    <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
      <div className="flex items-center gap-2">
        <div className="bg-emerald-700 p-2 rounded-xl">
          <GraduationCap className="text-white w-8 h-8" />
        </div>
        <span className="font-bold text-2xl text-emerald-900">FEDPOLY UGEP</span>
      </div>
      <button 
        onClick={onLoginClick}
        className="bg-emerald-700 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-100"
      >
        Portal Login
      </button>
    </nav>

    <main>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <h1 className="text-5xl lg:text-7xl font-extrabold text-emerald-950 leading-tight">
            Empowering the <span className="text-emerald-600">Future</span> through Technology.
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
            Welcome to the Federal Polytechnic Ugep Digital Portal. Access your academic records, 
            manage courses, and track your progress with our smart management system.
          </p>
          <div className="flex gap-4">
            <button 
              onClick={onLoginClick}
              className="bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-emerald-800 transition-all shadow-xl shadow-emerald-100 flex items-center gap-2"
            >
              Get Started <ChevronRight size={20} />
            </button>
            <button className="border-2 border-emerald-100 text-emerald-900 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-emerald-50 transition-all">
              Learn More
            </button>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <div className="absolute -inset-4 bg-emerald-100 rounded-[40px] blur-2xl opacity-50"></div>
          <img 
            src="https://picsum.photos/seed/poly/800/600" 
            alt="Campus Life" 
            className="relative rounded-[32px] shadow-2xl border-8 border-white"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </div>

      {/* Features Grid */}
      <div className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-emerald-950">Integrated Academic Solutions</h2>
            <p className="text-gray-500 mt-4">Everything you need to succeed in your academic journey.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Course Management', desc: 'Seamless registration and tracking of academic units.', icon: BookOpen },
              { title: 'Result Processing', desc: 'Real-time access to grades and GPA calculations.', icon: FileText },
              { title: 'Digital Payments', desc: 'Secure online fee payments and receipt generation.', icon: CreditCard },
            ].map((f, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="bg-emerald-50 w-14 h-14 rounded-2xl flex items-center justify-center text-emerald-700 mb-6">
                  <f.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-emerald-950 mb-3">{f.title}</h3>
                <p className="text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>

    <footer className="bg-emerald-950 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-8 h-8" />
          <span className="font-bold text-xl">FEDPOLY UGEP</span>
        </div>
        <div className="flex gap-8 text-sm text-emerald-200">
          <a href="#" className="hover:text-white">Privacy Policy</a>
          <a href="#" className="hover:text-white">Terms of Service</a>
          <a href="#" className="hover:text-white">Contact Support</a>
        </div>
        <p className="text-sm text-emerald-400">© 2024 Federal Polytechnic Ugep. All rights reserved.</p>
      </div>
    </footer>
  </div>
);

export default function App() {
  const [view, setView] = useState<'landing' | 'login' | 'portal' | 'forgot-password'>('landing');
  const [user, setUser] = useState<UserData | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [forgotEmail, setForgotEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [allStudents, setAllStudents] = useState<UserData[]>([]);
  const [allStaff, setAllStaff] = useState<UserData[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [globalClearanceItems, setGlobalClearanceItems] = useState<{ id: number; name: string }[]>([]);
  const [newClearanceItemName, setNewClearanceItemName] = useState('');
  const [selectedCourseForPrereq, setSelectedCourseForPrereq] = useState<number | ''>('');
  const [selectedPrereqCourse, setSelectedPrereqCourse] = useState<number | ''>('');
  const [selectedStudent, setSelectedStudent] = useState<UserData | null>(null);
  const [clearanceItems, setClearanceItems] = useState<{ item_name: string; status: string }[]>([]);
  const [coursePrereqs, setCoursePrereqs] = useState<Record<number, string[]>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ students: any[], staff: any[], courses: any[] } | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [newCourse, setNewCourse] = useState({ code: '', title: '', units: 2, semester: 1, level: 'ND1', department: '', description: '' });
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [clearanceHistory, setClearanceHistory] = useState<{ id: number; item_name: string; status: string; changed_at: string }[]>([]);
  const [editingClearanceItem, setEditingClearanceItem] = useState<{ id: number; name: string } | null>(null);
  const [isQualsOpen, setIsQualsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [newStudentData, setNewStudentData] = useState({
    username: '', password: '', full_name: '', email: '', matric_number: '', department: ''
  });
  const [newLeaveData, setNewLeaveData] = useState({
    type: 'annual', startDate: '', endDate: '', reason: ''
  });

  useEffect(() => {
    if (searchQuery.length > 2) {
      const delayDebounceFn = setTimeout(() => {
        fetch(`/api/search?q=${searchQuery}`)
          .then(res => res.json())
          .then(setSearchResults);
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    } else {
      setSearchResults(null);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (user) {
      fetch(`/api/notifications?userId=${user.id}`).then(res => res.json()).then(setNotifications);
      
      if (user.role === 'student') {
        fetch(`/api/user/${user.id}/courses`)
          .then(res => res.json())
          .then(data => setCourses(data));
        fetch(`/api/user/${user.id}/clearance`)
          .then(res => res.json())
          .then(data => setClearanceItems(data));
        fetch(`/api/user/${user.id}/clearance-history`)
          .then(res => res.json())
          .then(data => setClearanceHistory(data));
        fetch('/api/courses')
          .then(res => res.json())
          .then(async (data: Course[]) => {
            setAllCourses(data);
            const prereqMap: Record<number, string[]> = {};
            for (const c of data) {
              const res = await fetch(`/api/courses/${c.id}/prerequisites`);
              const prereqs = await res.json();
              if (prereqs.length > 0) {
                prereqMap[c.id] = prereqs.map((p: any) => p.code);
              }
            }
            setCoursePrereqs(prereqMap);
          });
      }
      if (user.role === 'admin') {
        fetch('/api/stats').then(res => res.json()).then(setStats);
        fetch('/api/staff').then(res => res.json()).then(setAllStaff);
        fetch('/api/admin/clearance-items').then(res => res.json()).then(setGlobalClearanceItems);
        fetch('/api/courses').then(res => res.json()).then(setAllCourses);
        fetch('/api/leave/requests').then(res => res.json()).then(setLeaveRequests);
      }
      if (user.role === 'staff') {
        fetch('/api/students').then(res => res.json()).then(setAllStudents);
        fetch('/api/courses').then(res => res.json()).then(setAllCourses);
        fetch('/api/admin/clearance-items').then(res => res.json()).then(setGlobalClearanceItems);
        fetch(`/api/leave/requests?staffId=${user.id}`).then(res => res.json()).then(setLeaveRequests);
      }
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    if (!user) return;
    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      if (response.ok) {
        setNotifications(notifications.map(n => ({ ...n, is_read: 1 })));
      }
    } catch (error) {
      console.error('Error marking all read:', error);
    }
  };

  const handleAddCourse = async () => {
    try {
      const response = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourse),
      });
      if (response.ok) {
        const data = await response.json();
        setAllCourses([...allCourses, { ...newCourse, id: data.id }]);
        setNewCourse({ code: '', title: '', units: 2, semester: 1, level: 'ND1', department: '', description: '' });
        alert('Course added successfully');
      }
    } catch (error) {
      console.error('Error adding course:', error);
    }
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse) return;
    try {
      const response = await fetch(`/api/admin/courses/${editingCourse.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCourse),
      });
      if (response.ok) {
        setAllCourses(allCourses.map(c => c.id === editingCourse.id ? editingCourse : c));
        setEditingCourse(null);
        alert('Course updated successfully');
      }
    } catch (error) {
      console.error('Error updating course:', error);
    }
  };

  const handleDeleteCourse = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this course? This will also remove all registrations and prerequisites for this course.')) return;
    try {
      const response = await fetch(`/api/admin/courses/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setAllCourses(allCourses.filter(c => c.id !== id));
      }
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  const handleUpdatePermissions = async (staffId: number, canEdit: boolean, canReg: boolean, history?: string, quals?: string, dept?: string) => {
    await fetch('/api/admin/staff-permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        staffId, 
        canEditResults: canEdit, 
        canRegisterStudents: canReg,
        employment_history: history,
        qualifications: quals,
        department: dept
      })
    });
    const res = await fetch('/api/staff');
    const data = await res.json();
    setAllStaff(data);
  };

  const handleRegisterStudent = async (studentId: number, courseId: number) => {
    const endpoint = user?.role === 'staff' ? '/api/staff/register-course' : '/api/student/register-course';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, courseId, session: '2023/2024', semester: 1 })
    });
    const data = await res.json();
    if (data.success) {
      alert('Registration successful');
      if (user?.role === 'student') {
        fetch(`/api/user/${user.id}/courses`)
          .then(res => res.json())
          .then(data => setCourses(data));
      }
    }
    else alert(data.message);
  };

  const handleAddClearanceItem = async (name: string) => {
    const res = await fetch('/api/admin/clearance-items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const data = await res.json();
    if (data.success) {
      fetch('/api/admin/clearance-items').then(res => res.json()).then(setGlobalClearanceItems);
    } else alert(data.message);
  };

  const handleDeleteClearanceItem = async (id: number) => {
    await fetch(`/api/admin/clearance-items/${id}`, { method: 'DELETE' });
    fetch('/api/admin/clearance-items').then(res => res.json()).then(setGlobalClearanceItems);
  };

  const handleEditClearanceItem = async (id: number, name: string) => {
    const res = await fetch(`/api/admin/clearance-items/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    if (res.ok) {
      fetch('/api/admin/clearance-items').then(res => res.json()).then(setGlobalClearanceItems);
      setEditingClearanceItem(null);
    }
  };

  const handleAddPrerequisite = async (courseId: number, prerequisiteId: number) => {
    const res = await fetch('/api/admin/prerequisites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, prerequisiteId })
    });
    const data = await res.json();
    if (data.success) {
      // Refresh prerequisites map
      const res = await fetch('/api/courses');
      const coursesData = await res.json();
      const prereqMap: Record<number, string[]> = {};
      for (const c of coursesData) {
        const pRes = await fetch(`/api/courses/${c.id}/prerequisites`);
        const prereqs = await pRes.json();
        if (prereqs.length > 0) {
          prereqMap[c.id] = prereqs.map((p: any) => p.code);
        }
      }
      setCoursePrereqs(prereqMap);
    } else alert(data.message);
  };

  const handleDeletePrerequisite = async (courseId: number, prerequisiteId: number) => {
    await fetch('/api/admin/prerequisites', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, prerequisiteId })
    });
    // Refresh prerequisites map
    const res = await fetch('/api/courses');
    const coursesData = await res.json();
    const prereqMap: Record<number, string[]> = {};
    for (const c of coursesData) {
      const pRes = await fetch(`/api/courses/${c.id}/prerequisites`);
      const prereqs = await pRes.json();
      if (prereqs.length > 0) {
        prereqMap[c.id] = prereqs.map((p: any) => p.code);
      }
    }
    setCoursePrereqs(prereqMap);
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/leave/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ staffId: user?.id, ...newLeaveData })
    });
    if ((await res.json()).success) {
      alert('Leave application submitted');
      fetch(`/api/leave/requests?staffId=${user?.id}`).then(res => res.json()).then(setLeaveRequests);
      setNewLeaveData({ type: 'annual', startDate: '', endDate: '', reason: '' });
    }
  };

  const handleRespondLeave = async (requestId: number, status: string) => {
    const res = await fetch('/api/admin/leave/respond', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, status })
    });
    if ((await res.json()).success) {
      fetch('/api/leave/requests').then(res => res.json()).then(setLeaveRequests);
    }
  };

  const handleAdminRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/register-student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStudentData)
    });
    const data = await res.json();
    if (data.success) {
      alert('Student registered successfully');
      setNewStudentData({ username: '', password: '', full_name: '', email: '', matric_number: '', department: '' });
    } else {
      alert(data.message);
    }
  };

  const handleUpdateClearance = async (studentId: number, itemName: string, status: string) => {
    await fetch('/api/clearance/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, itemName, status })
    });
    // Refresh students list
    fetch('/api/students').then(res => res.json()).then(setAllStudents);
    // If current user is the student, refresh their clearance
    if (user?.id === studentId) {
      fetch(`/api/user/${user.id}/clearance`).then(res => res.json()).then(setClearanceItems);
      // Also refresh user object to get new overall status
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      }).then(res => res.json()).then(data => { if(data.success) setUser(data.user); });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setView('portal');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Connection failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
    setActiveTab('dashboard');
  };

  const calculateGPA = (courseList: Course[]) => {
    const gradePoints: Record<string, number> = { 'A': 4.0, 'AB': 3.5, 'B': 3.0, 'BC': 2.5, 'C': 2.0, 'CD': 1.5, 'D': 1.0, 'F': 0.0 };
    let totalPoints = 0;
    let totalUnits = 0;
    courseList.forEach(c => {
      if (c.grade && gradePoints[c.grade] !== undefined) {
        totalPoints += gradePoints[c.grade] * c.units;
        totalUnits += c.units;
      }
    });
    return totalUnits === 0 ? 0 : (totalPoints / totalUnits).toFixed(2);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(data.message);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Connection failed');
    } finally {
      setLoading(false);
    }
  };

  if (view === 'landing') {
    return <LandingPage onLoginClick={() => setView('login')} />;
  }

  if (view === 'forgot-password') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
        <button 
          onClick={() => setView('login')}
          className="absolute top-8 left-8 flex items-center gap-2 text-gray-500 hover:text-emerald-700 transition-colors font-medium"
        >
          <ChevronRight className="rotate-180" size={20} /> Back to Login
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div className="text-center mb-8">
            <div className="inline-block bg-emerald-700 p-4 rounded-3xl shadow-lg mb-4">
              <GraduationCap className="text-white w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold text-emerald-900">Reset Password</h1>
            <p className="text-gray-500 mt-2">Enter your email to receive reset instructions.</p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
            {successMsg ? (
              <div className="text-center space-y-4">
                <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl font-medium">
                  {successMsg}
                </div>
                <button 
                  onClick={() => setView('login')}
                  className="text-emerald-700 font-bold hover:underline"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    placeholder="Enter your registered email"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                  />
                </div>
                
                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-emerald-200 disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Send Reset Link'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  if (view === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
        <button 
          onClick={() => setView('landing')}
          className="absolute top-8 left-8 flex items-center gap-2 text-gray-500 hover:text-emerald-700 transition-colors font-medium"
        >
          <ChevronRight className="rotate-180" size={20} /> Back to Home
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div className="text-center mb-8">
            <div className="inline-block bg-emerald-700 p-4 rounded-3xl shadow-lg mb-4">
              <GraduationCap className="text-white w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold text-emerald-900">Federal Polytechnic Ugep</h1>
            <p className="text-gray-500 mt-2">Smart Academic Portal</p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Sign in to your account</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username / ID</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your ID"
                  value={loginData.username}
                  onChange={e => setLoginData({ ...loginData, username: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                />
              </div>
              
              {error && <p className="text-red-500 text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-emerald-200 disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Login to Portal'}
              </button>
            </form>
            
            <div className="mt-6 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                Forgot password? <button onClick={() => setView('forgot-password')} className="text-emerald-700 font-medium hover:underline">Reset here</button>
              </p>
            </div>
          </div>
          
          <p className="text-center text-xs text-gray-400 mt-8">
            © 2024 Federal Polytechnic Ugep. All rights reserved.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Navbar user={user} onLogout={handleLogout} onSearch={setSearchQuery} notifications={notifications} onMarkAllRead={handleMarkAllRead} />
      
      <div className="flex relative">
        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
            />
          )}
        </AnimatePresence>

        {/* Sidebar with Mobile Support */}
        <div className={`
          fixed md:sticky top-[57px] z-50 md:z-0 transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <Sidebar role={user?.role || null} activeTab={activeTab} setActiveTab={(t) => { setActiveTab(t); setIsMobileMenuOpen(false); }} />
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="fixed bottom-6 right-6 p-4 bg-emerald-800 text-white rounded-full shadow-2xl z-50 md:hidden"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        
        <main className="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-57px)]">
          {/* Global Search Results Overlay */}
          <AnimatePresence>
            {searchResults && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-0 left-0 right-0 z-40 p-4 md:p-8"
              >
                <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 max-w-4xl mx-auto overflow-hidden">
                  <div className="p-4 border-b border-emerald-50 bg-emerald-50/30 flex items-center justify-between">
                    <h3 className="font-bold text-emerald-900">Search Results for "{searchQuery}"</h3>
                    <button onClick={() => setSearchResults(null)} className="p-1 hover:bg-emerald-100 rounded-lg transition-colors">
                      <X size={20} className="text-emerald-700" />
                    </button>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8 max-h-[60vh] overflow-y-auto">
                    <div>
                      <h4 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4">Students</h4>
                      <div className="space-y-3">
                        {searchResults.students.length > 0 ? searchResults.students.map(s => (
                          <div key={s.id} className="p-3 bg-slate-50 rounded-xl border border-gray-100">
                            <p className="font-bold text-sm text-gray-900">{s.full_name}</p>
                            <p className="text-[10px] text-gray-500">{s.matric_number} • {s.department}</p>
                          </div>
                        )) : <p className="text-xs text-gray-400 italic">No students found</p>}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4">Staff</h4>
                      <div className="space-y-3">
                        {searchResults.staff.length > 0 ? searchResults.staff.map(s => (
                          <div key={s.id} className="p-3 bg-slate-50 rounded-xl border border-gray-100">
                            <p className="font-bold text-sm text-gray-900">{s.full_name}</p>
                            <p className="text-[10px] text-gray-500">{s.staff_id} • {s.department}</p>
                          </div>
                        )) : <p className="text-xs text-gray-400 italic">No staff found</p>}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4">Courses</h4>
                      <div className="space-y-3">
                        {searchResults.courses.length > 0 ? searchResults.courses.map(c => (
                          <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-gray-100">
                            <p className="font-bold text-sm text-gray-900">{c.code}: {c.title}</p>
                            <p className="text-[10px] text-gray-500">{c.department}</p>
                          </div>
                        )) : <p className="text-xs text-gray-400 italic">No courses found</p>}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* Dashboard View */}
              {activeTab === 'dashboard' && user && (
                <div className="space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.full_name}</h1>
                    <p className="text-gray-500">Here's what's happening with your academic profile today.</p>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {user.role === 'student' ? (
                      <>
                        <DashboardCard title="Current GPA" value={calculateGPA(courses)} icon={GraduationCap} trend="+0.15" color="bg-emerald-600" />
                        <DashboardCard title="Registered Units" value={courses.reduce((acc, c) => acc + c.units, 0)} icon={BookOpen} color="bg-blue-600" />
                        <DashboardCard title="Fee Status" value="Paid" icon={CreditCard} color="bg-amber-600" />
                        <DashboardCard title="Attendance" value="94%" icon={Calendar} trend="+2%" color="bg-purple-600" />
                      </>
                    ) : (
                      <>
                        <DashboardCard title="Total Students" value={stats?.studentCount || '...'} icon={Users} trend="+12%" color="bg-emerald-600" />
                        <DashboardCard title="Active Courses" value={stats?.courseCount || '...'} icon={BookOpen} color="bg-blue-600" />
                        <DashboardCard title="Revenue" value={`₦${(stats?.totalRevenue || 0).toLocaleString()}`} icon={CreditCard} trend="+5%" color="bg-amber-600" />
                        <DashboardCard title="Pending Clearance" value={stats?.pendingClearance || '0'} icon={Settings} color="bg-purple-600" />
                      </>
                    )}
                  </div>

                  {user.role === 'admin' && stats && (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <section className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
                          <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <GraduationCap size={18} /> Performance Trends
                          </h3>
                          <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={stats.performanceTrend}>
                                <defs>
                                  <linearGradient id="colorGpa" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#065f46" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#065f46" stopOpacity={0}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0fdf4" />
                                <XAxis dataKey="semester" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#065f46'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#065f46'}} domain={[0, 4]} />
                                <Tooltip 
                                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Area type="monotone" dataKey="avgGpa" stroke="#065f46" fillOpacity={1} fill="url(#colorGpa)" strokeWidth={3} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </section>
                        <section className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
                          <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <CreditCard size={18} /> Fee Collection Summary
                          </h3>
                          <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={stats.feeCollection}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0fdf4" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#065f46'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#065f46'}} />
                                <Tooltip 
                                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                                <Bar dataKey="amount" fill="#065f46" radius={[4, 4, 0, 0]} name="Collection Amount" />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </section>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <section className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
                          <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <Users size={18} /> Enrollment Trends
                          </h3>
                          <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={stats.enrollmentTrends}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0fdf4" />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#065f46'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#065f46'}} />
                                <Tooltip 
                                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Line type="monotone" dataKey="count" stroke="#065f46" strokeWidth={3} dot={{ r: 4, fill: '#065f46' }} activeDot={{ r: 6 }} />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </section>
                        <section className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
                          <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <GraduationCap size={18} /> Departmental Performance
                          </h3>
                          <div className="space-y-4">
                            {stats.deptPerformance.map((d, i) => (
                              <div key={i} className="flex items-center justify-between p-3 bg-emerald-50/30 rounded-xl">
                                <span className="text-sm font-bold text-gray-700">{d.department}</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${(d.avgScore / 100) * 100}%` }}
                                      className="h-full bg-emerald-600"
                                    ></motion.div>
                                  </div>
                                  <span className="text-xs font-black text-emerald-800">{d.avgScore.toFixed(1)}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      </div>

                      <section className="bg-white p-8 rounded-3xl border border-emerald-100 shadow-sm">
                        <h3 className="font-bold text-emerald-900 mb-6 flex items-center gap-2">
                          <Bell size={18} /> Send Global Announcement
                        </h3>
                        <form 
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const form = e.target as HTMLFormElement;
                            const formData = new FormData(form);
                            const res = await fetch('/api/admin/notifications', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                title: formData.get('title'),
                                message: formData.get('message'),
                                type: formData.get('type')
                              })
                            });
                            if ((await res.json()).success) {
                              alert('Announcement sent');
                              form.reset();
                              fetch(`/api/notifications?userId=${user.id}`).then(res => res.json()).then(setNotifications);
                            }
                          }}
                          className="grid grid-cols-1 md:grid-cols-3 gap-4"
                        >
                          <input 
                            name="title" 
                            required 
                            placeholder="Announcement Title" 
                            className="px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                          />
                          <select 
                            name="type" 
                            className="px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                          >
                            <option value="info">Information</option>
                            <option value="warning">Warning</option>
                            <option value="deadline">Deadline</option>
                          </select>
                          <div className="md:col-span-2">
                            <input 
                              name="message" 
                              required 
                              placeholder="Announcement Message..." 
                              className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                            />
                          </div>
                          <button type="submit" className="bg-emerald-700 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-800 transition-all">
                            Send Announcement
                          </button>
                        </form>
                      </section>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                          <h3 className="font-bold text-gray-900">Current Semester Courses</h3>
                          <button className="text-emerald-700 text-sm font-medium hover:underline">View All</button>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {courses.length > 0 ? courses.map(course => (
                            <div key={course.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-700 font-bold text-xs">
                                  {course.code}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{course.title}</p>
                                  <p className="text-xs text-gray-500">{course.units} Units • {course.level}</p>
                                </div>
                              </div>
                              <ChevronRight className="text-gray-300" size={18} />
                            </div>
                          )) : (
                            <div className="p-8 text-center text-gray-500">No courses registered yet.</div>
                          )}
                        </div>
                      </section>
                    </div>

                    <div className="space-y-6">
                      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <h3 className="font-bold text-gray-900 mb-4">Announcements</h3>
                        <div className="space-y-4">
                          {[
                            { title: 'Semester Exams Schedule', date: 'Mar 15, 2024', type: 'Academic' },
                            { title: 'Hostel Maintenance Notice', date: 'Mar 10, 2024', type: 'Facilities' },
                            { title: 'New Library Resources', date: 'Mar 05, 2024', type: 'General' }
                          ].map((ann, i) => (
                            <div key={i} className="group cursor-pointer">
                              <p className="text-xs text-emerald-600 font-medium mb-1">{ann.type}</p>
                              <h4 className="text-sm font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">{ann.title}</h4>
                              <p className="text-xs text-gray-400 mt-1">{ann.date}</p>
                            </div>
                          ))}
                        </div>
                        <button className="w-full mt-6 py-2.5 text-sm font-medium text-gray-600 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                          View All Notices
                        </button>
                      </section>
                    </div>
                  </div>
                </div>
              )}

              {/* Profile Tab */}
              {activeTab === 'profile' && user && (
                <div className="max-w-2xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
                    <p className="text-gray-500">Manage your personal information and academic credentials.</p>
                  </header>
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="h-32 bg-emerald-700"></div>
                    <div className="px-8 pb-8">
                      <div className="relative -mt-12 mb-6">
                        <div className="w-24 h-24 bg-white rounded-2xl p-1 shadow-lg">
                          <div className="w-full h-full bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                            <User size={48} />
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="text-xs text-gray-400 uppercase font-bold tracking-wider">Full Name</label>
                          <p className="text-lg font-semibold text-gray-900">{user.full_name}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-400 uppercase font-bold tracking-wider">Email Address</label>
                          <p className="text-lg font-semibold text-gray-900">{user.email}</p>
                        </div>
                        {user.role === 'student' && (
                          <div>
                            <label className="text-xs text-gray-400 uppercase font-bold tracking-wider">Matric Number</label>
                            <p className="text-lg font-semibold text-emerald-700">{user.matric_number}</p>
                          </div>
                        )}
                        {user.role === 'staff' && (
                          <div>
                            <label className="text-xs text-gray-400 uppercase font-bold tracking-wider">Staff ID</label>
                            <p className="text-lg font-semibold text-emerald-700">{user.staff_id || 'STF/2024/042'}</p>
                          </div>
                        )}
                        <div>
                          <label className="text-xs text-gray-400 uppercase font-bold tracking-wider">Department</label>
                          <p className="text-lg font-semibold text-gray-900">{user.department || 'General Studies'}</p>
                        </div>
                      </div>

                      {user.role === 'staff' && (
                        <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                          <div className="border border-gray-100 rounded-2xl overflow-hidden">
                            <button 
                              onClick={() => setIsQualsOpen(!isQualsOpen)}
                              className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
                            >
                              <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Qualifications</span>
                              <ChevronDown size={16} className={`text-gray-400 transition-transform ${isQualsOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isQualsOpen && (
                              <div className="p-4 bg-white">
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{user.qualifications || 'No qualifications listed.'}</p>
                              </div>
                            )}
                          </div>
                          
                          <div className="border border-gray-100 rounded-2xl overflow-hidden">
                            <button 
                              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                              className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
                            >
                              <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Employment History</span>
                              <ChevronDown size={16} className={`text-gray-400 transition-transform ${isHistoryOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isHistoryOpen && (
                              <div className="p-4 bg-white">
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{user.employment_history || 'No history listed.'}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {user.role === 'student' && (
                        <div className="mt-12 pt-12 border-t border-gray-100">
                          <h3 className="text-lg font-bold text-emerald-900 mb-6 flex items-center gap-2">
                            <GraduationCap size={20} /> Academic Summary
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                              <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mb-1">Current GPA</p>
                              <p className="text-2xl font-black text-emerald-900">{calculateGPA(courses)}</p>
                            </div>
                            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                              <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mb-1">Registered Units</p>
                              <p className="text-2xl font-black text-emerald-900">{courses.reduce((acc, c) => acc + c.units, 0)}</p>
                            </div>
                            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                              <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mb-1">Total Courses</p>
                              <p className="text-2xl font-black text-emerald-900">{courses.length}</p>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Registered Courses</p>
                            <div className="grid grid-cols-1 gap-3">
                              {courses.map(c => (
                                <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-gray-100">
                                  <div className="flex items-center gap-3">
                                    <span className="bg-emerald-800 text-yellow-400 text-[10px] font-black px-2 py-1 rounded-lg uppercase">{c.code}</span>
                                    <span className="text-sm font-bold text-gray-900">{c.title}</span>
                                  </div>
                                  <span className="text-xs font-bold text-emerald-700">{c.units} Units</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="mt-12 pt-12 border-t border-gray-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-6 flex items-center gap-2">
                              <Settings size={20} /> Clearance Status
                            </h3>
                            <div className="bg-emerald-50/30 rounded-2xl p-6 border border-emerald-100">
                              <div className="flex items-center justify-between mb-6">
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold text-gray-700">Overall Status</span>
                                  <span className="text-[10px] text-emerald-600 font-bold">Student ID: {user.matric_number}</span>
                                </div>
                                <span className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${
                                  user.clearance_status === 'Cleared' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {user.clearance_status || 'Pending'}
                                </span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                                {clearanceItems.map((item, i) => (
                                  <div key={i} className="flex items-center justify-between p-3 bg-white rounded-xl border border-emerald-50">
                                    <span className="text-xs font-semibold text-emerald-900">{item.item_name}</span>
                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase ${
                                      item.status === 'Cleared' ? 'text-emerald-600' : 'text-amber-600'
                                    }`}>
                                      {item.status}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div className="mt-8 pt-8 border-t border-emerald-100">
                                <h4 className="text-xs font-black text-emerald-800 uppercase tracking-widest mb-4">Clearance History</h4>
                                <div className="space-y-3">
                                  {clearanceHistory.length > 0 ? clearanceHistory.map(h => (
                                    <div key={h.id} className="flex items-center justify-between p-3 bg-white/50 rounded-xl border border-emerald-50/50">
                                      <div>
                                        <p className="text-xs font-bold text-emerald-900">{h.item_name}</p>
                                        <p className="text-[9px] text-gray-400">{new Date(h.changed_at).toLocaleString()}</p>
                                      </div>
                                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase ${
                                        h.status === 'Cleared' ? 'text-emerald-600' : 'text-amber-600'
                                      }`}>
                                        {h.status}
                                      </span>
                                    </div>
                                  )) : (
                                    <p className="text-xs text-gray-400 italic">No history available yet.</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Clearance Tab */}
              {activeTab === 'clearance' && user && (
                <div className="max-w-3xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Clearance Status</h1>
                    <p className="text-gray-500">Track your academic and administrative clearance progress.</p>
                  </header>
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <p className="text-sm text-gray-500">Overall Status</p>
                        <h2 className={`text-2xl font-bold ${user.clearance_status === 'Cleared' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {user.clearance_status || 'Pending'}
                        </h2>
                        <p className="text-[10px] text-emerald-600 font-bold mt-1">Student ID: {user.matric_number}</p>
                      </div>
                      <div className={`p-4 rounded-2xl ${user.clearance_status === 'Cleared' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        <Settings size={32} />
                      </div>
                    </div>
                    <div className="space-y-4 mb-12">
                      {clearanceItems.length > 0 ? clearanceItems.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-emerald-50/30 border border-emerald-50 rounded-2xl hover:bg-emerald-50 transition-colors">
                          <span className="font-bold text-emerald-900 text-sm">{item.item_name}</span>
                          <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                            item.status === 'Cleared' ? 'bg-emerald-100 text-emerald-700' : 
                            item.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                      )) : (
                        <div className="text-center py-8 text-gray-500 italic">No clearance items found.</div>
                      )}
                    </div>

                    <div className="pt-8 border-t border-gray-100">
                      <h3 className="text-sm font-black text-emerald-900 uppercase tracking-widest mb-6">Clearance History</h3>
                      <div className="space-y-4">
                        {clearanceHistory.length > 0 ? clearanceHistory.map(h => (
                          <div key={h.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-gray-100/50">
                            <div>
                              <p className="text-sm font-bold text-emerald-950">{h.item_name}</p>
                              <p className="text-[10px] text-gray-500">{new Date(h.changed_at).toLocaleString()}</p>
                            </div>
                            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                              h.status === 'Cleared' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                              {h.status}
                            </span>
                          </div>
                        )) : (
                          <p className="text-center text-gray-400 py-4 italic text-sm">No history available yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Permissions Tab (Admin) */}
              {activeTab === 'permissions' && user?.role === 'admin' && (
                <div className="space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Staff Permissions & Profiles</h1>
                    <p className="text-gray-500">Configure administrative access and professional details for academic staff.</p>
                  </header>
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-gray-100">
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Staff Member</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Professional Info</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Edit Results</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Reg. Students</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {allStaff.map(staff => (
                          <tr key={staff.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4">
                              <p className="font-semibold text-gray-900">{staff.full_name}</p>
                              <p className="text-xs text-gray-500">{staff.staff_id}</p>
                              <p className="text-[10px] text-emerald-600 font-bold uppercase">{staff.department}</p>
                            </td>
                            <td className="p-4">
                              <div className="space-y-2">
                                <textarea 
                                  placeholder="Qualifications..."
                                  className="w-full text-[10px] p-2 border border-gray-100 rounded-lg h-12 resize-none"
                                  defaultValue={staff.qualifications}
                                  onBlur={(e) => handleUpdatePermissions(staff.id, staff.can_edit_results === 1, staff.can_register_students === 1, staff.employment_history, e.target.value, staff.department)}
                                />
                                <textarea 
                                  placeholder="Employment History..."
                                  className="w-full text-[10px] p-2 border border-gray-100 rounded-lg h-12 resize-none"
                                  defaultValue={staff.employment_history}
                                  onBlur={(e) => handleUpdatePermissions(staff.id, staff.can_edit_results === 1, staff.can_register_students === 1, e.target.value, staff.qualifications, staff.department)}
                                />
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <input 
                                type="checkbox" 
                                checked={staff.can_edit_results === 1}
                                onChange={(e) => handleUpdatePermissions(staff.id, e.target.checked, staff.can_register_students === 1, staff.employment_history, staff.qualifications, staff.department)}
                                className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                              />
                            </td>
                            <td className="p-4 text-center">
                              <input 
                                type="checkbox" 
                                checked={staff.can_register_students === 1}
                                onChange={(e) => handleUpdatePermissions(staff.id, staff.can_edit_results === 1, e.target.checked, staff.employment_history, staff.qualifications, staff.department)}
                                className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                              />
                            </td>
                            <td className="p-4 text-right">
                              <button 
                                onClick={() => {
                                  const dept = prompt('Update Department:', staff.department || '');
                                  if (dept !== null) handleUpdatePermissions(staff.id, staff.can_edit_results === 1, staff.can_register_students === 1, staff.employment_history, staff.qualifications, dept);
                                }}
                                className="text-emerald-700 font-bold text-[10px] hover:underline"
                              >
                                Edit Dept
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Course Management Tab (Admin) */}
              {activeTab === 'course-mgmt' && user?.role === 'admin' && (
                <div className="space-y-8">
                  <header className="flex justify-between items-center">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">Course Management</h1>
                      <p className="text-gray-500">Add, edit, or remove courses from the curriculum.</p>
                    </div>
                    <button 
                      onClick={() => setEditingCourse({ id: 0, code: '', title: '', units: 2, semester: 1, level: 'ND1', department: '', description: '' })}
                      className="bg-emerald-800 text-white px-6 py-2.5 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-900 transition-all shadow-lg shadow-emerald-100"
                    >
                      <BookOpen size={20} /> Add New Course
                    </button>
                  </header>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-gray-100">
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Course</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Level/Sem</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Units</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Department</th>
                          <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {allCourses.map(course => (
                          <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4">
                              <p className="font-bold text-emerald-800">{course.code}</p>
                              <p className="text-sm text-gray-900">{course.title}</p>
                            </td>
                            <td className="p-4 text-sm text-gray-600">{course.level} • S{course.semester}</td>
                            <td className="p-4 text-sm text-gray-600 font-bold">{course.units}</td>
                            <td className="p-4 text-sm text-gray-600">{course.department || 'N/A'}</td>
                            <td className="p-4 text-right space-x-2">
                              <button 
                                onClick={() => setEditingCourse(course)}
                                className="text-emerald-600 font-bold text-xs hover:underline"
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => handleDeleteCourse(course.id)}
                                className="text-red-600 font-bold text-xs hover:underline"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Course Edit Modal */}
                  <AnimatePresence>
                    {editingCourse && (
                      <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
                        >
                          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-emerald-50/30">
                            <h3 className="font-bold text-emerald-900">{editingCourse.id === 0 ? 'Add New Course' : 'Edit Course'}</h3>
                            <button onClick={() => setEditingCourse(null)} className="p-2 hover:bg-emerald-100 rounded-xl transition-colors">
                              <X size={20} className="text-emerald-700" />
                            </button>
                          </div>
                          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Course Code</label>
                              <input 
                                type="text"
                                value={editingCourse.code}
                                onChange={e => setEditingCourse({...editingCourse, code: e.target.value})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                placeholder="e.g. COM 111"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Course Title</label>
                              <input 
                                type="text"
                                value={editingCourse.title}
                                onChange={e => setEditingCourse({...editingCourse, title: e.target.value})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                placeholder="e.g. Introduction to Computing"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Credit Units</label>
                              <input 
                                type="number"
                                value={editingCourse.units}
                                onChange={e => setEditingCourse({...editingCourse, units: parseInt(e.target.value)})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Department</label>
                              <input 
                                type="text"
                                value={editingCourse.department || ''}
                                onChange={e => setEditingCourse({...editingCourse, department: e.target.value})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                placeholder="e.g. Computer Science"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Level</label>
                              <select 
                                value={editingCourse.level}
                                onChange={e => setEditingCourse({...editingCourse, level: e.target.value})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                              >
                                <option value="ND1">ND1</option>
                                <option value="ND2">ND2</option>
                                <option value="HND1">HND1</option>
                                <option value="HND2">HND2</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Semester</label>
                              <select 
                                value={editingCourse.semester}
                                onChange={e => setEditingCourse({...editingCourse, semester: parseInt(e.target.value)})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                              >
                                <option value={1}>Semester 1</option>
                                <option value={2}>Semester 2</option>
                              </select>
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Description</label>
                              <textarea 
                                value={editingCourse.description || ''}
                                onChange={e => setEditingCourse({...editingCourse, description: e.target.value})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm h-24 resize-none"
                                placeholder="Enter course description..."
                              />
                            </div>
                          </div>
                          <div className="p-6 bg-slate-50 border-t border-gray-100 flex justify-end gap-3">
                            <button 
                              onClick={() => setEditingCourse(null)}
                              className="px-6 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={editingCourse.id === 0 ? handleAddCourse : handleUpdateCourse}
                              className="bg-emerald-800 text-white px-8 py-2 rounded-xl font-bold hover:bg-emerald-900 transition-all shadow-lg shadow-emerald-100"
                            >
                              {editingCourse.id === 0 ? 'Create Course' : 'Save Changes'}
                            </button>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Grades Tab (Student) */}
              {activeTab === 'grades' && user?.role === 'student' && (
                <div className="max-w-4xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">My Grades</h1>
                    <p className="text-gray-500">View your academic performance and grade history.</p>
                  </header>

                  <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-emerald-50 bg-emerald-50/30 flex justify-between items-center">
                      <h3 className="font-bold text-emerald-900">Current Semester Grades</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">GPA:</span>
                        <span className="text-lg font-black text-emerald-900">{calculateGPA(courses)}</span>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-emerald-800 uppercase tracking-widest">
                            <th className="p-4">Course</th>
                            <th className="p-4 text-center">Units</th>
                            <th className="p-4 text-center">Grade</th>
                            <th className="p-4 text-center">Points</th>
                            <th className="p-4 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-50">
                          {courses.map(c => {
                            const gradePoints: Record<string, number> = { 'A': 4.0, 'AB': 3.5, 'B': 3.0, 'BC': 2.5, 'C': 2.0, 'CD': 1.5, 'D': 1.0, 'F': 0.0 };
                            const points = c.grade ? gradePoints[c.grade] : null;
                            return (
                              <tr key={c.id} className="hover:bg-emerald-50/30 transition-colors">
                                <td className="p-4">
                                  <p className="font-bold text-emerald-700">{c.code}</p>
                                  <p className="text-xs text-gray-600">{c.title}</p>
                                </td>
                                <td className="p-4 text-center text-sm font-medium">{c.units}</td>
                                <td className="p-4 text-center">
                                  <span className={`inline-block px-3 py-1 rounded-lg text-xs font-black ${
                                    c.grade === 'A' ? 'bg-emerald-100 text-emerald-700' :
                                    c.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                                    c.grade === 'F' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {c.grade || 'N/A'}
                                  </span>
                                </td>
                                <td className="p-4 text-center text-sm font-bold text-gray-700">{points !== null ? points.toFixed(1) : '-'}</td>
                                <td className="p-4 text-center">
                                  {c.grade ? (
                                    <span className={`text-[10px] font-bold uppercase tracking-widest ${c.grade === 'F' ? 'text-red-600' : 'text-emerald-600'}`}>
                                      {c.grade === 'F' ? 'Failed' : 'Passed'}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest italic">Pending</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Student Registration Tab (Staff) */}
              {activeTab === 'student-reg' && (
                <div className="space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Student Course Registration</h1>
                    <p className="text-gray-500">Register courses for students in your department.</p>
                  </header>
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h3 className="font-bold text-gray-900 mb-4">1. Select Student</h3>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                          {allStudents.map(s => (
                            <button 
                              key={s.id}
                              onClick={() => setSelectedStudent(s)}
                              className={`w-full text-left p-3 rounded-xl border transition-all ${
                                selectedStudent?.id === s.id 
                                  ? 'border-emerald-500 bg-emerald-50' 
                                  : 'border-gray-100 hover:border-emerald-200 hover:bg-emerald-50'
                              }`}
                            >
                              <p className="font-semibold text-sm">{s.full_name}</p>
                              <p className="text-xs text-gray-500">{s.matric_number}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 mb-4">2. Select Course</h3>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                          {allCourses.map(c => (
                            <button 
                              key={c.id}
                              disabled={!selectedStudent}
                              onClick={() => selectedStudent && handleRegisterStudent(selectedStudent.id, c.id)}
                              className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-emerald-200 hover:bg-emerald-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <p className="font-semibold text-sm">{c.code}: {c.title}</p>
                              <p className="text-xs text-gray-500">{c.units} Units • {c.level}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Results Tab */}
              {activeTab === 'results' && user && (
                <div className="max-w-4xl mx-auto space-y-8">
                  <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">Academic Performance</h1>
                      <p className="text-gray-500">View your semester results and GPA breakdown.</p>
                    </div>
                    <div className="bg-emerald-800 text-white p-4 rounded-2xl shadow-lg flex items-center gap-4">
                      <div className="bg-yellow-400/20 p-2 rounded-xl">
                        <GraduationCap className="text-yellow-400" size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-emerald-200 tracking-widest">Current CGPA</p>
                        <p className="text-2xl font-black text-yellow-400">{calculateGPA(courses)}</p>
                      </div>
                    </div>
                  </header>

                  <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-emerald-50 bg-emerald-50/30">
                      <h3 className="font-bold text-emerald-900">2023/2024 Session - Semester 1</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-emerald-800 uppercase tracking-widest">
                            <th className="p-4">Course Code</th>
                            <th className="p-4">Course Title</th>
                            <th className="p-4 text-center">Units</th>
                            <th className="p-4 text-center">Score</th>
                            <th className="p-4 text-center">Grade</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-50">
                          {courses.map(c => (
                            <tr key={c.id} className="hover:bg-emerald-50/30 transition-colors">
                              <td className="p-4 font-bold text-emerald-700">{c.code}</td>
                              <td className="p-4 text-sm text-gray-700">{c.title}</td>
                              <td className="p-4 text-center text-sm font-medium">{c.units}</td>
                              <td className="p-4 text-center text-sm font-bold">{c.score || '-'}</td>
                              <td className="p-4 text-center">
                                <span className={`inline-block px-3 py-1 rounded-lg text-xs font-black ${
                                  c.grade === 'A' ? 'bg-emerald-100 text-emerald-700' :
                                  c.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                                  c.grade === 'F' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {c.grade || 'N/A'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="p-6 bg-emerald-900 text-white flex justify-between items-center">
                      <span className="text-sm font-bold text-emerald-200 uppercase tracking-widest">Semester GPA</span>
                      <span className="text-xl font-black text-yellow-400">{calculateGPA(courses)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Course Registration (Student) */}
              {activeTab === 'courses' && user && (
                <div className="max-w-4xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Course Registration</h1>
                    <p className="text-gray-500">Select and register for courses in the current semester.</p>
                  </header>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                      <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-emerald-50 flex items-center justify-between">
                          <h3 className="font-bold text-emerald-900">Available Courses</h3>
                          <span className="text-xs font-bold bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full uppercase">ND1 • Semester 1</span>
                        </div>
                        <div className="divide-y divide-emerald-50">
                          {allCourses.filter(ac => !courses.find(c => c.id === ac.id)).map(course => (
                            <div key={course.id} className="p-4 flex items-center justify-between hover:bg-emerald-50/50 transition-colors">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-emerald-800 rounded-2xl flex items-center justify-center text-yellow-400 font-black text-xs shadow-sm">
                                  {course.code}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-gray-900">{course.title}</p>
                                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">{course.units} Units • {course.level}</p>
                                  {coursePrereqs[course.id] && (
                                    <p className="text-[10px] text-amber-600 font-bold mt-1">
                                      Prerequisites: {coursePrereqs[course.id].join(', ')}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <button 
                                onClick={() => handleRegisterStudent(user.id, course.id)}
                                className="bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-800 transition-all shadow-md shadow-emerald-100"
                              >
                                Register
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-emerald-900 rounded-3xl p-6 text-white shadow-xl shadow-emerald-200">
                        <h3 className="font-bold text-yellow-400 mb-4 flex items-center gap-2">
                          <BookOpen size={20} /> Registered Summary
                        </h3>
                        <div className="space-y-4">
                          <div className="flex justify-between text-sm border-b border-emerald-800 pb-2">
                            <span className="text-emerald-300">Total Courses</span>
                            <span className="font-bold">{courses.length}</span>
                          </div>
                          <div className="flex justify-between text-sm border-b border-emerald-800 pb-2">
                            <span className="text-emerald-300">Total Units</span>
                            <span className="font-bold">{courses.reduce((acc, c) => acc + c.units, 0)}</span>
                          </div>
                          <div className="pt-2">
                            <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-widest mb-2">Max Units Allowed</p>
                            <div className="h-2 bg-emerald-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-yellow-400" 
                                style={{ width: `${(courses.reduce((acc, c) => acc + c.units, 0) / 24) * 100}%` }}
                              ></div>
                            </div>
                            <p className="text-right text-[10px] mt-1 text-emerald-300">24 Units Max</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Course Catalog (Student) */}
              {activeTab === 'course-catalog' && user?.role === 'student' && (
                <div className="space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Course Catalog</h1>
                    <p className="text-gray-500">Browse all available courses and their requirements.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {allCourses.map(course => (
                      <div key={course.id} className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                        <div className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest">
                              {course.code}
                            </span>
                            <span className="text-emerald-600 font-bold text-sm">{course.units} Units</span>
                          </div>
                          <h3 className="font-bold text-emerald-950 mb-2">{course.title}</h3>
                          <p className="text-xs text-gray-500 line-clamp-3 mb-4">{course.description || 'No description available.'}</p>
                          <div className="space-y-2">
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Prerequisites</p>
                            <div className="flex flex-wrap gap-1">
                              {coursePrereqs[course.id] ? coursePrereqs[course.id].map(p => (
                                <span key={p} className="bg-slate-100 text-slate-600 text-[9px] font-bold px-2 py-0.5 rounded-md">{p}</span>
                              )) : <span className="text-[9px] text-gray-400 italic">None</span>}
                            </div>
                          </div>
                        </div>
                        <div className="px-6 py-3 bg-emerald-50/30 border-t border-emerald-50 flex justify-between items-center">
                          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">{course.level} • Semester {course.semester}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Leave Management (Staff) */}
              {activeTab === 'leave-mgmt' && user?.role === 'staff' && (
                <div className="max-w-4xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
                    <p className="text-gray-500">Apply for leave and track your requests. Current Balance: <span className="font-bold text-emerald-700">{user.leave_balance} Days</span></p>
                  </header>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                      <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6">
                        <h3 className="font-bold text-emerald-900 mb-6">New Leave Request</h3>
                        <form onSubmit={handleApplyLeave} className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Leave Type</label>
                            <select 
                              value={newLeaveData.type}
                              onChange={e => setNewLeaveData({...newLeaveData, type: e.target.value})}
                              className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                            >
                              <option value="annual">Annual Leave</option>
                              <option value="sick">Sick Leave</option>
                              <option value="casual">Casual Leave</option>
                            </select>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Start Date</label>
                              <input 
                                type="date" 
                                required
                                value={newLeaveData.startDate}
                                onChange={e => setNewLeaveData({...newLeaveData, startDate: e.target.value})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">End Date</label>
                              <input 
                                type="date" 
                                required
                                value={newLeaveData.endDate}
                                onChange={e => setNewLeaveData({...newLeaveData, endDate: e.target.value})}
                                className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Reason</label>
                            <textarea 
                              required
                              value={newLeaveData.reason}
                              onChange={e => setNewLeaveData({...newLeaveData, reason: e.target.value})}
                              className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm h-24"
                              placeholder="Briefly explain the reason..."
                            ></textarea>
                          </div>
                          <button type="submit" className="w-full bg-emerald-700 text-white py-3 rounded-xl font-bold hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-100">
                            Submit Request
                          </button>
                        </form>
                      </div>
                    </div>
                    
                    <div className="lg:col-span-2">
                      <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-emerald-50">
                          <h3 className="font-bold text-emerald-900">Recent Requests</h3>
                        </div>
                        <div className="divide-y divide-emerald-50">
                          {leaveRequests.length > 0 ? leaveRequests.map(req => (
                            <div key={req.id} className="p-6 flex items-center justify-between">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-bold text-gray-900 capitalize">{req.type} Leave</span>
                                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
                                    req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                                    req.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                  }`}>
                                    {req.status}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500">{req.start_date} to {req.end_date}</p>
                                <p className="text-[10px] text-gray-400 mt-2 italic">"{req.reason}"</p>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Applied on</p>
                                <p className="text-xs font-bold text-gray-900">{new Date(req.created_at).toLocaleDateString()}</p>
                              </div>
                            </div>
                          )) : (
                            <div className="p-12 text-center text-gray-400 text-sm italic">
                              No leave requests found.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Leave Requests (Admin) */}
              {activeTab === 'leave-requests' && user?.role === 'admin' && (
                <div className="max-w-5xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Staff Leave Requests</h1>
                    <p className="text-gray-500">Review and manage leave applications from polytechnic staff.</p>
                  </header>
                  <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-emerald-50/50 border-b border-emerald-100">
                        <tr>
                          <th className="px-6 py-4 text-[10px] font-black text-emerald-800 uppercase tracking-widest">Staff Name</th>
                          <th className="px-6 py-4 text-[10px] font-black text-emerald-800 uppercase tracking-widest">Type</th>
                          <th className="px-6 py-4 text-[10px] font-black text-emerald-800 uppercase tracking-widest">Duration</th>
                          <th className="px-6 py-4 text-[10px] font-black text-emerald-800 uppercase tracking-widest">Reason</th>
                          <th className="px-6 py-4 text-[10px] font-black text-emerald-800 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4 text-[10px] font-black text-emerald-800 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-50">
                        {leaveRequests.map(req => (
                          <tr key={req.id} className="hover:bg-emerald-50/20 transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-bold text-sm text-gray-900">{req.staff_name}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-medium text-emerald-700 capitalize">{req.type}</span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-xs text-gray-600">{req.start_date} to {req.end_date}</p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-xs text-gray-500 truncate max-w-[200px]">{req.reason}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
                                req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                                req.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                              }`}>
                                {req.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              {req.status === 'pending' && (
                                <div className="flex justify-end gap-2">
                                  <button 
                                    onClick={() => handleRespondLeave(req.id, 'approved')}
                                    className="px-3 py-1 bg-emerald-700 text-white text-[10px] font-bold rounded-lg hover:bg-emerald-800 transition-all"
                                  >
                                    Approve
                                  </button>
                                  <button 
                                    onClick={() => handleRespondLeave(req.id, 'rejected')}
                                    className="px-3 py-1 bg-red-500 text-white text-[10px] font-bold rounded-lg hover:bg-red-600 transition-all"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Student Registration (Admin) */}
              {activeTab === 'student-registration' && user?.role === 'admin' && (
                <div className="max-w-2xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">New Student Registration</h1>
                    <p className="text-gray-500">Onboard a new student to the polytechnic portal.</p>
                  </header>
                  <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-8">
                    <form onSubmit={handleAdminRegisterStudent} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Full Name</label>
                          <input 
                            type="text" 
                            required
                            value={newStudentData.full_name}
                            onChange={e => setNewStudentData({...newStudentData, full_name: e.target.value})}
                            className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                            placeholder="John Doe"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Email Address</label>
                          <input 
                            type="email" 
                            required
                            value={newStudentData.email}
                            onChange={e => setNewStudentData({...newStudentData, email: e.target.value})}
                            className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                            placeholder="john@example.com"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Matric Number</label>
                          <input 
                            type="text" 
                            required
                            value={newStudentData.matric_number}
                            onChange={e => setNewStudentData({...newStudentData, matric_number: e.target.value})}
                            className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                            placeholder="FPU/2024/001"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Department</label>
                          <select 
                            required
                            value={newStudentData.department}
                            onChange={e => setNewStudentData({...newStudentData, department: e.target.value})}
                            className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                          >
                            <option value="">Select Department</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Electrical Engineering">Electrical Engineering</option>
                            <option value="Business Administration">Business Administration</option>
                            <option value="Accountancy">Accountancy</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Username</label>
                          <input 
                            type="text" 
                            required
                            value={newStudentData.username}
                            onChange={e => setNewStudentData({...newStudentData, username: e.target.value})}
                            className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                            placeholder="student_username"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Initial Password</label>
                          <input 
                            type="password" 
                            required
                            value={newStudentData.password}
                            onChange={e => setNewStudentData({...newStudentData, password: e.target.value})}
                            className="w-full px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                            placeholder="••••••••"
                          />
                        </div>
                      </div>
                      <button type="submit" className="w-full bg-emerald-700 text-white py-4 rounded-xl font-bold hover:bg-emerald-800 transition-all shadow-xl shadow-emerald-100">
                        Register Student
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* Course Prerequisites Management (Admin) */}
              {activeTab === 'prereq-mgmt' && user?.role === 'admin' && (
                <div className="max-w-4xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Course Prerequisites Management</h1>
                    <p className="text-gray-500">Link courses to enforce academic progression requirements.</p>
                  </header>
                  <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                      <select 
                        value={selectedCourseForPrereq}
                        onChange={(e) => setSelectedCourseForPrereq(Number(e.target.value))}
                        className="px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      >
                        <option value="">Select Target Course</option>
                        {allCourses.map(c => <option key={c.id} value={c.id}>{c.code}: {c.title}</option>)}
                      </select>
                      <select 
                        value={selectedPrereqCourse}
                        onChange={(e) => setSelectedPrereqCourse(Number(e.target.value))}
                        className="px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      >
                        <option value="">Select Prerequisite</option>
                        {allCourses.map(c => <option key={c.id} value={c.id}>{c.code}: {c.title}</option>)}
                      </select>
                      <button 
                        onClick={() => {
                          if (selectedCourseForPrereq && selectedPrereqCourse) {
                            handleAddPrerequisite(Number(selectedCourseForPrereq), Number(selectedPrereqCourse));
                            setSelectedCourseForPrereq('');
                            setSelectedPrereqCourse('');
                          }
                        }}
                        className="bg-emerald-700 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-800 transition-all"
                      >
                        Link Prerequisite
                      </button>
                    </div>

                    <div className="space-y-6">
                      <h3 className="font-bold text-emerald-900 border-b border-emerald-50 pb-2">Active Prerequisites</h3>
                      <div className="grid grid-cols-1 gap-4">
                        {allCourses.map(course => {
                          const prereqs = coursePrereqs[course.id];
                          if (!prereqs || prereqs.length === 0) return null;
                          return (
                            <div key={course.id} className="p-4 bg-emerald-50/30 border border-emerald-50 rounded-2xl">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-bold text-emerald-900">{course.code}: {course.title}</span>
                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Requires</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {prereqs.map((pCode, idx) => (
                                  <div key={idx} className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-emerald-100 text-xs font-bold text-emerald-700">
                                    {pCode}
                                    <button 
                                      onClick={async () => {
                                        const pCourse = allCourses.find(ac => ac.code === pCode);
                                        if (pCourse) handleDeletePrerequisite(course.id, pCourse.id);
                                      }}
                                      className="text-red-400 hover:text-red-600"
                                    >
                                      <X size={14} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* My Students Tab (Staff) */}
              {activeTab === 'students' && user?.role === 'staff' && (
                <div className="space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Student Directory</h1>
                    <p className="text-gray-500">Manage student records and update clearance status.</p>
                  </header>
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-emerald-800 uppercase tracking-widest">
                            <th className="p-4">Student</th>
                            <th className="p-4">Matric Number</th>
                            <th className="p-4">Overall Clearance</th>
                            <th className="p-4">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {allStudents.map(s => (
                            <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4">
                                <p className="font-bold text-gray-900">{s.full_name}</p>
                                <p className="text-xs text-gray-500">{s.department}</p>
                              </td>
                              <td className="p-4 text-sm font-medium text-emerald-700">{s.matric_number}</td>
                              <td className="p-4">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                  s.clearance_status === 'Cleared' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {s.clearance_status}
                                </span>
                              </td>
                              <td className="p-4">
                                <button 
                                  onClick={() => setSelectedStudent(s)}
                                  className="text-emerald-700 hover:text-emerald-900 text-xs font-bold hover:underline"
                                >
                                  Manage Clearance
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {selectedStudent && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-emerald-900 rounded-3xl p-8 text-white shadow-2xl"
                    >
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className="text-xl font-bold text-yellow-400">Clearance Management: {selectedStudent.full_name}</h3>
                          <p className="text-emerald-300 text-sm">Update individual clearance items for this student.</p>
                        </div>
                        <button onClick={() => setSelectedStudent(null)} className="p-2 hover:bg-emerald-800 rounded-xl transition-colors">
                          <X size={24} />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {globalClearanceItems.map(item => (
                          <div key={item.id} className="bg-emerald-800/50 p-4 rounded-2xl border border-emerald-700">
                            <p className="font-bold text-sm mb-3">{item.name}</p>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleUpdateClearance(selectedStudent.id, item.name, 'Cleared')}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-[10px] font-black uppercase py-2 rounded-lg transition-all"
                              >
                                Clear
                              </button>
                              <button 
                                onClick={() => handleUpdateClearance(selectedStudent.id, item.name, 'Pending')}
                                className="flex-1 bg-amber-600 hover:bg-amber-500 text-[10px] font-black uppercase py-2 rounded-lg transition-all"
                              >
                                Pend
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              )}

              {/* Clearance Management Tab (Admin) */}
              {activeTab === 'clearance-mgmt' && user?.role === 'admin' && (
                <div className="max-w-4xl mx-auto space-y-8">
                  <header>
                    <h1 className="text-2xl font-bold text-gray-900">Clearance Items Management</h1>
                    <p className="text-gray-500">Define the items students must clear before graduation.</p>
                  </header>
                  
                  <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-8">
                    <div className="flex gap-4 mb-8">
                      <input 
                        type="text"
                        value={newClearanceItemName}
                        onChange={(e) => setNewClearanceItemName(e.target.value)}
                        placeholder="e.g. Library Clearance"
                        className="flex-1 px-4 py-2 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                      <button 
                        onClick={() => {
                          if (newClearanceItemName) {
                            handleAddClearanceItem(newClearanceItemName);
                            setNewClearanceItemName('');
                          }
                        }}
                        className="bg-emerald-700 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-800 transition-all"
                      >
                        Add Item
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {globalClearanceItems.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-4 bg-emerald-50/30 border border-emerald-50 rounded-2xl">
                          {editingClearanceItem?.id === item.id ? (
                            <div className="flex gap-2 flex-1 mr-4">
                              <input 
                                type="text"
                                value={editingClearanceItem.name}
                                onChange={(e) => setEditingClearanceItem({ ...editingClearanceItem, name: e.target.value })}
                                className="flex-1 px-3 py-1 text-sm border border-emerald-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                              />
                              <button 
                                onClick={() => handleEditClearanceItem(item.id, editingClearanceItem.name)}
                                className="bg-emerald-600 text-white px-3 py-1 rounded-lg text-xs font-bold"
                              >
                                Save
                              </button>
                              <button 
                                onClick={() => setEditingClearanceItem(null)}
                                className="bg-gray-200 text-gray-600 px-3 py-1 rounded-lg text-xs font-bold"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="font-bold text-emerald-900 text-sm">{item.name}</span>
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => setEditingClearanceItem({ id: item.id, name: item.name })}
                                  className="p-2 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-100 rounded-lg transition-all"
                                >
                                  <Edit2 size={18} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteClearanceItem(item.id)}
                                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                >
                                  <X size={18} />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Placeholder for other tabs */}
              {['dashboard', 'profile', 'clearance', 'permissions', 'student-reg', 'results', 'courses', 'course-mgmt', 'prereq-mgmt', 'clearance-mgmt', 'students', 'leave-mgmt', 'leave-requests', 'student-registration'].indexOf(activeTab) === -1 && (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                  <div className="bg-emerald-50 p-6 rounded-full mb-4">
                    <Settings className="text-emerald-700 w-12 h-12 animate-spin-slow" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 capitalize">{activeTab.replace('-', ' ')}</h2>
                  <p className="text-gray-500 max-w-md mt-2">
                    This module is currently being optimized for the Federal Polytechnic Ugep portal. 
                    Please check back shortly.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
