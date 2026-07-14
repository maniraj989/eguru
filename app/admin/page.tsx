'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import {
  ShieldAlert,
  Users,
  BookOpen,
  FolderPlus,
  TrendingUp,
  Settings,
  LogOut,
  Save,
  Trash2,
  Lock,
  Unlock,
  CheckCircle,
  PlusCircle,
  Clock,
  Sparkles,
  PieChart as ChartIcon
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function AdminDashboard() {
  const { user, profile, loading, isSandbox, logout } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  // Redirect Guard
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (profile && profile.role !== 'admin') {
        if (profile.role === 'student') router.push('/dashboard');
        else if (profile.role === 'teacher') router.push('/teacher');
      }
    }
  }, [user, profile, loading]);

  // Tab State
  const [activeTab, setActiveTab] = useState<'analytics' | 'courses' | 'users' | 'logs'>('analytics');

  // Database States
  const [courses, setCourses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [chapters, setChapters] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);

  // Forms
  const [courseForm, setCourseForm] = useState({ name: '', description: '', thumbnail: '' });
  const [subjectForm, setSubjectForm] = useState({ name: '', description: '', course_id: '', semester_name: 'Semester 1', teacher_id: 't1' });
  
  // Teacher Creation Form State
  const [teacherForm, setTeacherForm] = useState({ fullName: '', email: '', phone: '', password: 'Teacher@123' });
  const [submittingTeacher, setSubmittingTeacher] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Load Initial State
  useEffect(() => {
    const loadAdminData = async () => {
      if (typeof window === 'undefined') return;

      const defaultUsers = [
        { id: 'u_student', full_name: 'Sujal Shrestha', phone: '9800000001', email: 'student@eguru.com', role: 'student', status: 'active', joined: '2026-07-01' },
        { id: 'u_teacher', full_name: 'Kushal Basnet', phone: '9800000002', email: 'teacher@eguru.com', role: 'teacher', status: 'active', joined: '2026-06-15' },
        { id: 'st_2', full_name: 'Bipul Karki', phone: '9812345678', email: 'bipul@gmail.com', role: 'student', status: 'active', joined: '2026-07-03' },
        { id: 'st_3', full_name: 'Alisha Thapa', phone: '9876543210', email: 'alisha@outlook.com', role: 'student', status: 'suspended', joined: '2026-07-05' },
      ];

      try {
        if (isSandbox) {
          const c = JSON.parse(localStorage.getItem('eguru_sandbox_courses') || '[]');
          const s = JSON.parse(localStorage.getItem('eguru_sandbox_subjects') || '[]');
          const ch = JSON.parse(localStorage.getItem('eguru_sandbox_chapters') || '[]');
          const u = JSON.parse(localStorage.getItem('eguru_sandbox_users') || '[]');

          setCourses(c);
          setSubjects(s);
          setChapters(ch);
          setUsersList(u.length > 0 ? u : defaultUsers);

          if (c.length > 0) {
            setSubjectForm(prev => ({ ...prev, course_id: c[0].id }));
          }
        } else {
          // Live Supabase
          const { data: dbCourses } = await supabase.from('courses').select('*');
          const { data: dbSubjects } = await supabase.from('subjects').select('*');
          const { data: dbChapters } = await supabase.from('chapters').select('*');
          const { data: dbProfiles } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });

          setCourses(dbCourses || []);
          setSubjects(dbSubjects || []);
          setChapters(dbChapters || []);
          setUsersList(dbProfiles || []);

          if (dbCourses && dbCourses.length > 0) {
            setSubjectForm(prev => ({ ...prev, course_id: dbCourses[0].id }));
          }
        }
      } catch (err) {
        console.error('Error loading admin details:', err);
      }

      // Mock Logs
      const defaultLogs = [
        { id: 1, action: 'Course BBA Created', user: 'Admin Anish', time: '2026-07-13 18:24' },
        { id: 2, action: 'Subject Financial Accounting Assigned to Kushal Basnet', user: 'Admin Anish', time: '2026-07-13 18:32' },
        { id: 3, action: 'Student Alisha Thapa Account Suspended (Non-Payment)', user: 'Admin Anish', time: '2026-07-13 19:40' },
      ];
      setSystemLogs(defaultLogs);
    };

    if (!loading && user) {
      loadAdminData();
    }
  }, [loading, user, isSandbox, activeTab]);

  const triggerSuccessAlert = (message: string) => {
    setActionSuccess(message);
    setTimeout(() => {
      setActionSuccess(null);
    }, 4000);
  };

  // 1. Create new course
  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.name) return;

    const newCourse = {
      id: `c_${Date.now()}`,
      name: courseForm.name,
      description: courseForm.description,
      thumbnail: courseForm.thumbnail || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=60',
      created_at: new Date().toISOString()
    };

    const updated = [...courses, newCourse];
    localStorage.setItem('eguru_sandbox_courses', JSON.stringify(updated));
    setCourses(updated);
    
    // Log action
    const newLog = { id: Date.now(), action: `Course "${newCourse.name}" created`, user: 'Admin Anish', time: new Date().toISOString().replace('T', ' ').substring(0, 16) };
    setSystemLogs([newLog, ...systemLogs]);

    setCourseForm({ name: '', description: '', thumbnail: '' });
    triggerSuccessAlert(`Course "${newCourse.name}" registered successfully.`);
  };

  // 2. Create Subject
  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.name) return;

    const newSub = {
      id: `s_${Date.now()}`,
      semester_id: 'sem1', // Mock simple semester mapping
      teacher_id: subjectForm.teacher_id,
      name: subjectForm.name,
      description: subjectForm.description
    };

    const updated = [...subjects, newSub];
    localStorage.setItem('eguru_sandbox_subjects', JSON.stringify(updated));
    setSubjects(updated);

    // Log action
    const newLog = { id: Date.now(), action: `Subject "${newSub.name}" created and assigned to Kushal Basnet`, user: 'Admin Anish', time: new Date().toISOString().replace('T', ' ').substring(0, 16) };
    setSystemLogs([newLog, ...systemLogs]);

    setSubjectForm(prev => ({ ...prev, name: '', description: '' }));
    triggerSuccessAlert(`Subject "${newSub.name}" assigned successfully.`);
  };

  // 3. User Suspension toggle
  const toggleUserStatus = async (uId: string) => {
    const student = usersList.find(u => u.id === uId);
    if (!student) return;
    const nextStatus = student.status === 'active' ? 'suspended' : 'active';

    try {
      if (isSandbox) {
        const updated = usersList.map(u => {
          if (u.id === uId) {
            return { ...u, status: nextStatus };
          }
          return u;
        });
        localStorage.setItem('eguru_sandbox_users', JSON.stringify(updated));
        setUsersList(updated);
      } else {
        // Live Supabase Status Update
        // Note: For live, you might map it to profiles or user management endpoints. We simulate by updates to profiles.
        const { error } = await supabase
          .from('profiles')
          .update({ status: nextStatus }) // Assuming profiles has status, if not fallback to RLS profiles handling
          .eq('id', uId);
        
        // Optimistic State update
        setUsersList(prev => prev.map(u => u.id === uId ? { ...u, status: nextStatus } : u));
      }

      const newLog = { 
        id: Date.now(), 
        action: `User "${student.full_name}" account ${nextStatus === 'suspended' ? 'SUSPENDED' : 'ACTIVATED'}`, 
        user: 'Admin Anish', 
        time: new Date().toISOString().replace('T', ' ').substring(0, 16) 
      };
      setSystemLogs(prev => [newLog, ...prev]);
      triggerSuccessAlert('User profile security status updated.');
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    }
  };

  // 4. Create Teacher Profile
  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherForm.fullName || !teacherForm.email) return;
    setSubmittingTeacher(true);

    try {
      if (isSandbox) {
        const newTeacher = {
          id: `u_t_${Date.now()}`,
          full_name: teacherForm.fullName,
          phone: teacherForm.phone || '9800000000',
          email: teacherForm.email,
          role: 'teacher',
          status: 'active',
          joined: new Date().toISOString().split('T')[0]
        };

        const updated = [...usersList, newTeacher];
        localStorage.setItem('eguru_sandbox_users', JSON.stringify(updated));
        setUsersList(updated);
      } else {
        const newId = crypto.randomUUID();
        const { error } = await supabase
          .from('profiles')
          .insert([{
            id: newId,
            full_name: teacherForm.fullName,
            phone: teacherForm.phone || null,
            email: teacherForm.email,
            role: 'teacher',
            created_at: new Date().toISOString()
          }]);

        if (error) throw error;

        // Reload
        const { data: dbProfiles } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
        setUsersList(dbProfiles || []);
      }

      const newLog = { 
        id: Date.now(), 
        action: `Registered new Teacher: "${teacherForm.fullName}"`, 
        user: 'Admin Anish', 
        time: new Date().toISOString().replace('T', ' ').substring(0, 16) 
      };
      setSystemLogs(prev => [newLog, ...prev]);

      triggerSuccessAlert(`Teacher profile for "${teacherForm.fullName}" created successfully.`);
      setTeacherForm({ fullName: '', email: '', phone: '', password: 'Teacher@123' });
    } catch (err: any) {
      alert(err.message || 'Failed to register teacher.');
    } finally {
      setSubmittingTeacher(false);
    }
  };

  // 5. Delete User Profile
  const handleDeleteUser = async (uId: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete the profile for "${name}"?`)) return;

    try {
      if (isSandbox) {
        const updated = usersList.filter(u => u.id !== uId);
        localStorage.setItem('eguru_sandbox_users', JSON.stringify(updated));
        setUsersList(updated);
      } else {
        const { error } = await supabase
          .from('profiles')
          .delete()
          .eq('id', uId);
        if (error) throw error;

        setUsersList(prev => prev.filter(u => u.id !== uId));
      }

      const newLog = { 
        id: Date.now(), 
        action: `Deleted User Profile: "${name}"`, 
        user: 'Admin Anish', 
        time: new Date().toISOString().replace('T', ' ').substring(0, 16) 
      };
      setSystemLogs(prev => [newLog, ...prev]);
      triggerSuccessAlert(`User "${name}" profile removed successfully.`);
    } catch (err: any) {
      alert(err.message || 'Delete operation failed.');
    }
  };

  const revenueData = [
    { month: 'Feb', revenue: 45000 },
    { month: 'Mar', revenue: 62000 },
    { month: 'Apr', revenue: 78000 },
    { month: 'May', revenue: 95000 },
    { month: 'Jun', revenue: 120000 },
    { month: 'Jul', revenue: 145000 },
  ];

  if (loading || !user || (profile && profile.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow border animate-bounce">
            <Image src="/logo/logo.jpg" alt="Logo" width={48} height={48} className="object-contain" />
          </div>
          <div className="text-slate-500 text-xs font-semibold">Authorizing Administrative Terminal...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      {/* Sandbox banner */}
      {isSandbox && (
        <div className="bg-brand-blue-800 text-white text-[11px] font-medium py-1.5 px-4 text-center z-50">
          <span>Sandbox Mode Active</span>
          <span className="opacity-75 mx-2">|</span>
          <span>Logged in as Admin: <strong>Anish Adhikari</strong></span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-850 px-6 sm:px-12 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border p-0.5 flex items-center justify-center">
            <Image src="/logo/logo.jpg" alt="Logo" width={32} height={32} className="object-contain" />
          </div>
          <div className="text-left">
            <span className="text-base font-bold text-brand-blue-700 dark:text-brand-blue-500">EGURU</span>
            <span className="text-[10px] text-brand-red-650 font-bold uppercase tracking-wider block">Admin Console</span>
          </div>
        </div>

        {/* Tabs */}
        <nav className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'analytics' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Analytics Hub
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'courses' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Academic Manager
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'users' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Users & Security
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'logs' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Audit Logs
          </button>
        </nav>

        <button
          onClick={() => logout()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-brand-red-655 hover:bg-brand-red-50 dark:hover:bg-brand-red-950/20 border border-transparent hover:border-brand-red-200/30 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30 text-xs text-green-700 dark:text-green-400 rounded-2xl flex items-center gap-2.5 shadow-xs animate-fade-in text-left">
            <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Tab 1: Analytics Hub */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-brand-blue-50 dark:bg-brand-blue-950/20 text-brand-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <span className="text-2xs text-slate-400 font-bold uppercase tracking-wider block">Total Students</span>
                  <span className="text-lg font-bold text-slate-850 dark:text-white block mt-0.5">
                    {usersList.filter(u => u.role === 'student').length} Accounts
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-brand-red-50 dark:bg-brand-red-950/20 text-brand-red-500 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <span className="text-2xs text-slate-400 font-bold uppercase tracking-wider block">Active Faculty</span>
                  <span className="text-lg font-bold text-slate-850 dark:text-white block mt-0.5">
                    {usersList.filter(u => u.role === 'teacher').length} Teachers
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-green-50 dark:bg-green-950/20 text-green-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <span className="text-2xs text-slate-400 font-bold uppercase tracking-wider block">Active Streams</span>
                  <span className="text-lg font-bold text-slate-850 dark:text-white block mt-0.5">{courses.length} Streams</span>
                </div>
              </div>
            </div>

            {/* System Events Log Panel */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4 text-left">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b dark:border-slate-850 flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-blue-600" />
                <span>System Events Audit Log</span>
              </h3>
              <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                {systemLogs.map((log) => (
                  <div key={log.id} className="text-xs flex gap-2.5 items-start leading-relaxed border-b border-slate-100 dark:border-slate-850 pb-2.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-slate-650 dark:text-slate-300 font-medium">{log.action}</p>
                      <span className="text-[9px] text-slate-400 mt-0.5 block">{log.time} by {log.user}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Academic Manager */}
        {activeTab === 'courses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Create course and subject forms */}
            <div className="lg:col-span-6 space-y-6 text-left">
              {/* Course form */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Create Course Stream</h3>
                  <p className="text-[11px] text-slate-400 font-light mt-0.5">Define new streams like BIM, BBM, or MBS.</p>
                </div>
                
                <form onSubmit={handleCreateCourse} className="space-y-3">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Course Stream Name</label>
                    <input
                      type="text"
                      required
                      value={courseForm.name}
                      onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                      className="py-2 px-3 rounded-lg border text-xs focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                      placeholder="e.g. BIM"
                    />
                  </div>
                  <div className="flex flex-col space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Course Description</label>
                    <input
                      type="text"
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                      className="py-2 px-3 rounded-lg border text-xs focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                      placeholder="Bachelor of Information Management stream coaching details."
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>Create Course Stream</span>
                  </button>
                </form>
              </div>

              {/* Subject Form */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Create Subject & Assign Teacher</h3>
                  <p className="text-[11px] text-slate-400 font-light mt-0.5">Map new subjects to course semesters and assign lecturers.</p>
                </div>

                <form onSubmit={handleCreateSubject} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[11px] font-semibold text-slate-500">Target Course</label>
                      <select
                        value={subjectForm.course_id}
                        onChange={(e) => setSubjectForm({ ...subjectForm, course_id: e.target.value })}
                        className="py-2 px-2.5 rounded-lg border text-xs dark:bg-slate-950 dark:border-slate-800"
                      >
                        {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label className="text-[11px] font-semibold text-slate-500">Assigned Lecturer</label>
                      <select
                        value={subjectForm.teacher_id}
                        onChange={(e) => setSubjectForm({ ...subjectForm, teacher_id: e.target.value })}
                        className="py-2 px-2.5 rounded-lg border text-xs dark:bg-slate-950 dark:border-slate-800"
                      >
                        <option value="t1">Kushal Basnet</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Subject Name</label>
                    <input
                      type="text"
                      required
                      value={subjectForm.name}
                      onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                      className="py-2 px-3 rounded-lg border text-xs focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                      placeholder="e.g. Economics or Corporate Finance"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Subject Description</label>
                    <input
                      type="text"
                      value={subjectForm.description}
                      onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
                      className="py-2 px-3 rounded-lg border text-xs focus:outline-none dark:bg-slate-950 dark:border-slate-800"
                      placeholder="Basics of macro-micro balances and market supply structures."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create Subject & Assign Lecturer</span>
                  </button>
                </form>
              </div>
            </div>

            {/* List of active subjects and courses */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4 text-left">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b">
                Registered Subject Map
              </h3>

              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {subjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 bg-slate-50 dark:bg-slate-850 border rounded-2xl flex justify-between items-center text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-slate-850 dark:text-white">{sub.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{sub.description}</p>
                      <span className="text-[9px] text-brand-blue-600 font-semibold block mt-1.5">
                        Teacher: Kushal Basnet
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-200/50 dark:bg-slate-800 px-3 py-1 rounded">
                      Sem 1
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Users and Security */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* User Registry Table */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left">
              <div>
                <h2 className="text-lg font-bold text-slate-850 dark:text-white font-sans">User Management and Access Security</h2>
                <p className="text-xs text-slate-400 font-light mt-0.5">View user registries, trigger suspensions, or delete student and faculty profiles.</p>
              </div>

              <div className="overflow-x-auto rounded-2xl border dark:border-slate-850">
                <table className="w-full text-xs text-left text-slate-550">
                  <thead className="bg-slate-50 dark:bg-slate-950 font-bold uppercase tracking-wider text-slate-700 dark:text-slate-400 border-b dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-4">Name</th>
                      <th className="px-4 py-4">Contact Detail</th>
                      <th className="px-4 py-4">Role</th>
                      <th className="px-4 py-4 text-center">Status</th>
                      <th className="px-4 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-slate-850">
                    {usersList.map((userItem) => (
                      <tr key={userItem.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50">
                        <td className="px-4 py-4 font-bold text-slate-850 dark:text-white">
                          {userItem.full_name}
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-mono">{userItem.phone}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{userItem.email}</div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`font-bold uppercase tracking-wider text-[9px] px-2 py-0.5 rounded ${
                            userItem.role === 'teacher' ? 'bg-brand-red-50 text-brand-red-700 dark:bg-brand-red-950/20' : userItem.role === 'admin' ? 'bg-slate-100 text-slate-700' : 'bg-brand-blue-50 text-brand-blue-700'
                          }`}>
                            {userItem.role}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full border ${
                            userItem.status === 'active' || !userItem.status
                              ? 'bg-green-55/10 text-green-700 border-green-200/30'
                              : 'bg-brand-red-50 dark:bg-brand-red-950/20 text-brand-red-650 border-brand-red-200/30'
                          }`}>
                            {userItem.status || 'active'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          {userItem.role !== 'admin' ? (
                            <div className="flex justify-center gap-1.5">
                              <button
                                onClick={() => toggleUserStatus(userItem.id)}
                                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                  userItem.status === 'suspended'
                                    ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                    : 'bg-slate-50 text-slate-655 dark:bg-slate-800 dark:border-slate-750 dark:text-slate-350 hover:bg-slate-100'
                                }`}
                                title={userItem.status === 'suspended' ? 'Activate Account' : 'Suspend Account'}
                              >
                                {userItem.status === 'suspended' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(userItem.id, userItem.full_name)}
                                className="p-1.5 rounded-lg border bg-brand-red-50 text-brand-red-650 border-brand-red-200 hover:bg-brand-red-600 hover:text-white cursor-pointer transition-all"
                                title="Delete Profile"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-light">Root Admin</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Create Teacher Account Panel */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6 text-left">
              <div>
                <h2 className="text-lg font-bold text-slate-850 dark:text-white">Register Teacher Dashboard</h2>
                <p className="text-xs text-slate-400 font-light mt-0.5">Provision a new lecturer login dashboard and profiles.</p>
              </div>

              <form onSubmit={handleCreateTeacher} className="space-y-4">
                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Lecturer Full Name</label>
                  <input
                    type="text"
                    required
                    value={teacherForm.fullName}
                    onChange={(e) => setTeacherForm({ ...teacherForm, fullName: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                    placeholder="e.g. Kushal Basnet"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Email Address (Gmail)</label>
                  <input
                    type="email"
                    required
                    value={teacherForm.email}
                    onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                    placeholder="kb@gmail.com"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Nepalese Mobile Phone</label>
                  <input
                    type="tel"
                    value={teacherForm.phone}
                    onChange={(e) => setTeacherForm({ ...teacherForm, phone: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 font-mono"
                    placeholder="e.g. 9812345678"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Default Access Password</label>
                  <input
                    type="text"
                    required
                    value={teacherForm.password}
                    onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 font-mono"
                    placeholder="Teacher@123"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingTeacher}
                  className="w-full py-3.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-md shadow-brand-blue-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{submittingTeacher ? 'Registering...' : 'Provision Teacher Account'}</span>
                </button>
              </form>
            </div>
            
          </div>
        )}

        {/* Tab 4: Audit Logs */}
        {activeTab === 'logs' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left">
            <div>
              <h2 className="text-lg font-bold text-slate-850 dark:text-white">Audit Event Logs</h2>
              <p className="text-xs text-slate-400 font-light mt-0.5">Chronological log of administrative actions, user logins, and syllabus notes changes.</p>
            </div>

            <div className="space-y-3">
              {systemLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-200/50 dark:border-slate-800/50 flex justify-between items-center text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200/60 dark:bg-slate-800 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-slate-800 dark:text-white">{log.action}</p>
                      <span className="text-[10px] text-slate-400 font-light mt-0.5">Triggered by {log.user}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {log.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
