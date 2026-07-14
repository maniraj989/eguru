'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import {
  Video,
  FileText,
  Bell,
  Users,
  Save,
  BookOpen,
  ArrowRight,
  LogOut,
  CheckCircle,
  ExternalLink,
  PlusCircle,
  Clock,
  Sparkles,
  AlertCircle,
  Lock,
  GraduationCap
} from 'lucide-react';

export default function TeacherDashboard() {
  const { user, profile, loading, isSandbox, logout } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  // Redirect Guard
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (profile && profile.role !== 'teacher') {
        if (profile.role === 'student') router.push('/dashboard');
        else if (profile.role === 'admin') router.push('/admin');
      }
    }
  }, [user, profile, loading]);

  // Tab State
  const [activeTab, setActiveTab] = useState<'classes' | 'notes' | 'notifications' | 'students'>('classes');

  // Database State
  const [courses, setCourses] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [chapters, setChapters] = useState<any[]>([]);
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  
  // Form States
  const [liveForm, setLiveForm] = useState({
    id: '',
    course_id: '',
    subject_id: '',
    title: '',
    zoom_link: '',
    date: '',
    time: '',
    status: 'Upcoming' as 'Live Now' | 'Upcoming' | 'Ended'
  });

  const [notesForm, setNotesForm] = useState({
    course_id: '',
    semester_id: 'sem1',
    subject_id: '',
    chapter_id: '',
    chapter_name: '',
    description: '',
    notes_drive_link: '',
    pdf_link: '',
    order_no: 1
  });

  const [notifForm, setNotifForm] = useState({
    title: '',
    message: '',
    role: 'student' as 'student' | 'all'
  });

  const [students, setStudents] = useState<any[]>([]);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Load Initial Data
  useEffect(() => {
    const loadDashboardData = async () => {
      if (typeof window === 'undefined') return;

      const c = JSON.parse(localStorage.getItem('eguru_sandbox_courses') || '[]');
      const s = JSON.parse(localStorage.getItem('eguru_sandbox_subjects') || '[]');
      const ch = JSON.parse(localStorage.getItem('eguru_sandbox_chapters') || '[]');
      const l = JSON.parse(localStorage.getItem('eguru_sandbox_live_classes') || '[]');
      const n = JSON.parse(localStorage.getItem('eguru_sandbox_notifications') || '[]');

      setCourses(c);
      setSubjects(s);
      setChapters(ch);
      setLiveClasses(l);
      setNotifications(n);

      // Pre-populate active forms
      if (s.length > 0) {
        setNotesForm(prev => ({ ...prev, course_id: c[0]?.id || '', subject_id: s[0]?.id }));
        if (l.length > 0) {
          setLiveForm(l[0]);
        } else {
          setLiveForm(prev => ({ ...prev, subject_id: s[0]?.id }));
        }
      }

      // Fetch and map student list
      try {
        if (isSandbox) {
          const c = JSON.parse(localStorage.getItem('eguru_sandbox_courses') || '[]');
          const s = JSON.parse(localStorage.getItem('eguru_sandbox_subjects') || '[]');
          const ch = JSON.parse(localStorage.getItem('eguru_sandbox_chapters') || '[]');
          const l = JSON.parse(localStorage.getItem('eguru_sandbox_live_classes') || '[]');
          const n = JSON.parse(localStorage.getItem('eguru_sandbox_notifications') || '[]');
          const sem = JSON.parse(localStorage.getItem('eguru_sandbox_semesters') || '[]');

          setCourses(c);
          setSubjects(s);
          setChapters(ch);
          setLiveClasses(l);
          setNotifications(n);
          setSemesters(sem);

          // Pre-populate active forms
          if (s.length > 0) {
            setNotesForm(prev => ({ ...prev, course_id: c[0]?.id || '', subject_id: s[0]?.id }));
            if (l.length > 0) {
              setLiveForm(l[0]);
            } else {
              setLiveForm(prev => ({ ...prev, subject_id: s[0]?.id, course_id: c[0]?.id || '' }));
            }
          }

          const usersList = JSON.parse(localStorage.getItem('eguru_sandbox_users') || '[]');
          const enrolls = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
          const studentsList = usersList.filter((u: any) => u.role === 'student');

          const mapped = studentsList.map((stu: any) => {
            const enroll = enrolls.find((e: any) => e.student_id === stu.id);
            const course = c.find((crs: any) => crs.id === enroll?.course_id);
            return {
              id: stu.id,
              enrollment_id: enroll?.id || '',
              full_name: stu.full_name,
              phone: stu.phone,
              email: stu.email,
              address: stu.address || 'Kathmandu, Nepal',
              college_name: stu.college_name || 'Apex College',
              study_details: stu.study_details || 'BBA 1st Semester',
              enrolled: course ? course.name : 'Not Enrolled',
              payment_status: enroll?.payment_status || 'unpaid',
              payment_method: enroll?.payment_method || '',
              payment_reference: enroll?.payment_reference || '',
              status: stu.status || 'Active'
            };
          });
          setStudents(mapped);
        } else {
          // Live Supabase Mode
          const { data: dbCourses } = await supabase.from('courses').select('*');
          const { data: dbSubjects } = await supabase.from('subjects').select('*');
          const { data: dbChapters } = await supabase.from('chapters').select('*').order('order_no', { ascending: true });
          const { data: dbLive } = await supabase.from('live_classes').select('*');
          const { data: dbNotifs } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
          const { data: dbSemesters } = await supabase.from('semesters').select('*');

          setCourses(dbCourses || []);
          setSubjects(dbSubjects || []);
          setChapters(dbChapters || []);
          setLiveClasses(dbLive || []);
          setNotifications(dbNotifs || []);
          setSemesters(dbSemesters || []);

          if (dbSubjects && dbSubjects.length > 0) {
            setNotesForm(prev => ({ ...prev, course_id: dbCourses?.[0]?.id || '', subject_id: dbSubjects[0]?.id }));
            const existingLive = dbLive?.find(l => l.subject_id === dbSubjects[0]?.id);
            if (existingLive) {
              setLiveForm(existingLive);
            } else {
              setLiveForm(prev => ({ ...prev, subject_id: dbSubjects[0]?.id, course_id: dbCourses?.[0]?.id || '' }));
            }
          }

          const { data: enrolls } = await supabase
            .from('student_enrollments')
            .select(`
              id,
              student_id,
              course_id,
              semester_id,
              payment_status,
              payment_method,
              payment_reference,
              profiles (
                full_name,
                phone,
                email,
                address,
                college_name,
                study_details
              ),
              courses (
                name
              )
            `);
          
          if (enrolls) {
            const mapped = enrolls.map((e: any) => ({
              id: e.student_id,
              enrollment_id: e.id,
              full_name: e.profiles?.full_name || 'Unknown Student',
              phone: e.profiles?.phone || '',
              email: e.profiles?.email || '',
              address: e.profiles?.address || '',
              college_name: e.profiles?.college_name || '',
              study_details: e.profiles?.study_details || '',
              enrolled: e.courses?.name || 'Not Enrolled',
              payment_status: e.payment_status || 'unpaid',
              payment_method: e.payment_method || '',
              payment_reference: e.payment_reference || '',
              status: 'Active'
            }));
            setStudents(mapped);
          }
        }
      } catch (err) {
        console.error('Error loading students registry:', err);
      }
    };

    if (!loading && user) {
      loadDashboardData();
    }
  }, [loading, user, isSandbox, activeTab]);

  const getFilteredSubjects = (courseId: string) => {
    const courseSemIds = semesters.filter((sem: any) => sem.course_id === courseId).map((sem: any) => sem.id);
    return subjects.filter((sub: any) => courseSemIds.includes(sub.semester_id));
  };

  const triggerSuccessAlert = (message: string) => {
    setActionSuccess(message);
    setTimeout(() => {
      setActionSuccess(null);
    }, 4000);
  };

  const handleTogglePayment = async (studentId: string, enrollmentId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'verified' ? 'unpaid' : 'verified';

    try {
      if (isSandbox) {
        // Sandbox Mock Update
        const enrolls = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
        const updated = enrolls.map((enr: any) => {
          if (enr.id === enrollmentId || enr.student_id === studentId) {
            return {
              ...enr,
              payment_status: nextStatus,
              payment_method: nextStatus === 'verified' ? enr.payment_method || 'manual' : '',
              payment_reference: nextStatus === 'verified' ? enr.payment_reference || 'VERIFIED' : ''
            };
          }
          return enr;
        });
        localStorage.setItem('eguru_sandbox_enrollments', JSON.stringify(updated));

        // Update local state list
        setStudents(prev => prev.map(s => {
          if (s.id === studentId) {
            return {
              ...s,
              payment_status: nextStatus,
              payment_method: nextStatus === 'verified' ? s.payment_method || 'manual' : '',
              payment_reference: nextStatus === 'verified' ? s.payment_reference || 'VERIFIED' : ''
            };
          }
          return s;
        }));

        triggerSuccessAlert(`Student payment access ${nextStatus === 'verified' ? 'Unlocked (Verified)' : 'Locked (Unpaid)'} successfully.`);
      } else {
        // Supabase Live Update
        const { error } = await supabase
          .from('student_enrollments')
          .update({
            payment_status: nextStatus
          })
          .eq('id', enrollmentId);

        if (error) throw error;

        setStudents(prev => prev.map(s => {
          if (s.id === studentId) {
            return { ...s, payment_status: nextStatus };
          }
          return s;
        }));

        triggerSuccessAlert(`Student payment access ${nextStatus === 'verified' ? 'Unlocked' : 'Locked'} successfully.`);
      }
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    }
  };

  // 1. Save Live Class Link
  const handleSaveLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();

    const liveClassPayload = {
      subject_id: liveForm.subject_id,
      zoom_link: liveForm.zoom_link,
      title: liveForm.title,
      date: liveForm.date || new Date().toISOString().split('T')[0],
      time: liveForm.time || '18:00',
      status: liveForm.status
    };

    try {
      if (isSandbox) {
        const updated = liveClasses.map(lc => {
          if (lc.id === liveForm.id || (lc.subject_id === liveForm.subject_id && !liveForm.id)) {
            return { ...lc, ...liveForm };
          }
          return lc;
        });

        // If it's a new session setup
        if (!liveForm.id) {
          const newClass = { ...liveForm, id: `lc_${Date.now()}` };
          updated.push(newClass);
          setLiveForm(newClass);
        }

        localStorage.setItem('eguru_sandbox_live_classes', JSON.stringify(updated));
        setLiveClasses(updated);

        // Also auto-broadcast notification if class went Live Now
        if (liveForm.status === 'Live Now') {
          const subName = subjects.find(s => s.id === liveForm.subject_id)?.name || 'Subject Class';
          const newNotif = {
            id: `n_${Date.now()}`,
            title: 'Live Class Started',
            message: `${subName} lecture "${liveForm.title}" is streaming now! Join Zoom directly from your Live Classes tab.`,
            role: 'student',
            created_at: new Date().toISOString()
          };
          const updatedNotifs = [newNotif, ...notifications];
          localStorage.setItem('eguru_sandbox_notifications', JSON.stringify(updatedNotifs));
          setNotifications(updatedNotifs);
        }
      } else {
        // Live Supabase Mode
        if (liveForm.id) {
          const { error } = await supabase
            .from('live_classes')
            .update(liveClassPayload)
            .eq('id', liveForm.id);
          if (error) throw error;
        } else {
          // Check if there is an existing live class for this subject
          const { data: existing } = await supabase
            .from('live_classes')
            .select('id')
            .eq('subject_id', liveForm.subject_id)
            .maybeSingle();

          if (existing) {
            const { error } = await supabase
              .from('live_classes')
              .update(liveClassPayload)
              .eq('id', existing.id);
            if (error) throw error;
          } else {
            const { error } = await supabase
              .from('live_classes')
              .insert([liveClassPayload]);
            if (error) throw error;
          }
        }

        // Live notification broadcast
        if (liveForm.status === 'Live Now') {
          const subName = subjects.find(s => s.id === liveForm.subject_id)?.name || 'Subject Class';
          await supabase.from('notifications').insert([{
            title: 'Live Class Started',
            message: `${subName} lecture "${liveForm.title}" is streaming now! Join Zoom directly.`,
            role: 'student'
          }]);
        }

        // Reload lists
        const { data: dbLive } = await supabase.from('live_classes').select('*');
        setLiveClasses(dbLive || []);
        const { data: dbNotifs } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
        setNotifications(dbNotifs || []);
      }

      triggerSuccessAlert('Live Class Zoom details updated successfully.');
    } catch (err: any) {
      alert(err.message || 'Saving live class failed.');
    }
  };

  // 2. Save/Update Chapter notes
  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();

    const chapterPayload = {
      subject_id: notesForm.subject_id,
      chapter_name: notesForm.chapter_name,
      description: notesForm.description,
      notes_drive_link: notesForm.notes_drive_link,
      pdf_link: notesForm.pdf_link,
      order_no: Number(notesForm.order_no)
    };

    try {
      if (isSandbox) {
        let updatedChapters = [...chapters];
        if (notesForm.chapter_id) {
          updatedChapters = chapters.map(ch => {
            if (ch.id === notesForm.chapter_id) {
              return { ...ch, ...chapterPayload };
            }
            return ch;
          });
        } else {
          const newCh = { ...chapterPayload, id: `ch_${Date.now()}` };
          updatedChapters.push(newCh);
        }

        localStorage.setItem('eguru_sandbox_chapters', JSON.stringify(updatedChapters));
        setChapters(updatedChapters);

        // Auto notify note updates
        const subName = subjects.find(s => s.id === notesForm.subject_id)?.name || 'Subject';
        const newNotif = {
          id: `n_${Date.now()}`,
          title: 'Study Notes Updated',
          message: `Lecturer Kushal Basnet updated G-Drive resources for "${subName} - ${notesForm.chapter_name}".`,
          role: 'student',
          created_at: new Date().toISOString()
        };
        const updatedNotifs = [newNotif, ...notifications];
        localStorage.setItem('eguru_sandbox_notifications', JSON.stringify(updatedNotifs));
        setNotifications(updatedNotifs);
      } else {
        // Live Supabase
        if (notesForm.chapter_id) {
          const { error } = await supabase
            .from('chapters')
            .update(chapterPayload)
            .eq('id', notesForm.chapter_id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('chapters')
            .insert([chapterPayload]);
          if (error) throw error;
        }

        // Live notification broadcast
        const subName = subjects.find(s => s.id === notesForm.subject_id)?.name || 'Subject';
        await supabase.from('notifications').insert([{
          title: 'Study Notes Updated',
          message: `Lecturer Kushal Basnet updated G-Drive resources for "${subName} - ${notesForm.chapter_name}".`,
          role: 'student'
        }]);

        // Reload lists
        const { data: dbChapters } = await supabase.from('chapters').select('*').order('order_no', { ascending: true });
        setChapters(dbChapters || []);
        const { data: dbNotifs } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
        setNotifications(dbNotifs || []);
      }

      triggerSuccessAlert('Syllabus notes and Google Drive links updated.');

      // Reset inputs
      setNotesForm(prev => ({
        ...prev,
        chapter_id: '',
        chapter_name: '',
        description: '',
        notes_drive_link: '',
        pdf_link: '',
        order_no: prev.order_no + 1
      }));
    } catch (err: any) {
      alert(err.message || 'Saving chapter notes failed.');
    }
  };

  // 3. Broadcast notifications
  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifForm.title || !notifForm.message) return;

    const newNotif = {
      id: `n_${Date.now()}`,
      title: notifForm.title,
      message: notifForm.message,
      role: notifForm.role,
      created_at: new Date().toISOString()
    };

    const updated = [newNotif, ...notifications];
    localStorage.setItem('eguru_sandbox_notifications', JSON.stringify(updated));
    setNotifications(updated);
    setNotifForm({ title: '', message: '', role: 'student' });
    triggerSuccessAlert('Broadcast notice dispatched successfully.');
  };

  const handleSelectChapterForEdit = (ch: any) => {
    setNotesForm({
      course_id: courses[0]?.id || '',
      semester_id: 'sem1',
      subject_id: ch.subject_id,
      chapter_id: ch.id,
      chapter_name: ch.chapter_name,
      description: ch.description || '',
      notes_drive_link: ch.notes_drive_link || '',
      pdf_link: ch.pdf_link || '',
      order_no: ch.order_no
    });
    triggerSuccessAlert('Chapter contents loaded into form for editing.');
  };

  if (loading || !user || (profile && profile.role !== 'teacher')) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow border animate-bounce">
            <Image src="/logo/logo.jpg" alt="Logo" width={48} height={48} className="object-contain" />
          </div>
          <div className="text-slate-500 text-xs font-semibold">Authorizing Teacher Console...</div>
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
          <span>Logged in as Teacher: <strong>Kushal Basnet</strong></span>
        </div>
      )}

      {/* Main Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-850 px-6 sm:px-12 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border p-0.5 flex items-center justify-center">
            <Image src="/logo/logo.jpg" alt="Logo" width={32} height={32} className="object-contain" />
          </div>
          <div className="text-left">
            <span className="text-base font-bold text-brand-blue-700 dark:text-brand-blue-500">EGURU</span>
            <span className="text-[10px] text-brand-red-600 font-bold uppercase tracking-wider block">Teacher Panel</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('classes')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'classes' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Live Classes
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'notes' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Syllabus & Notes
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'notifications' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Broadcasts
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === 'students' ? 'bg-white dark:bg-slate-900 text-brand-blue-650 shadow-xs' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            Students list
          </button>
        </nav>

        <button
          onClick={() => logout()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-brand-red-650 hover:bg-brand-red-50 dark:hover:bg-brand-red-950/20 border border-transparent hover:border-brand-red-200/30 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Alerts */}
        {actionSuccess && (
          <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30 text-xs text-green-700 dark:text-green-400 rounded-2xl flex items-center gap-2.5 shadow-xs animate-fade-in text-left">
            <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Tab 1: Live Classes */}
        {activeTab === 'classes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Live details editor */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6 text-left">
              <div>
                <h2 className="text-lg font-bold text-slate-850 dark:text-white">Configure Live Meeting Room</h2>
                <p className="text-xs text-slate-400 font-light mt-0.5">Students immediately see updated status indicators and join Zoom links.</p>
              </div>

              <form onSubmit={handleSaveLiveClass} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Target Course Stream</label>
                    <select
                      value={liveForm.course_id}
                      onChange={(e) => {
                        const nextCourseId = e.target.value;
                        const filtered = getFilteredSubjects(nextCourseId);
                        setLiveForm({
                          ...liveForm,
                          course_id: nextCourseId,
                          subject_id: filtered[0]?.id || ''
                        });
                      }}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                    >
                      <option value="">-- Select Course --</option>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Target Subject</label>
                    <select
                      value={liveForm.subject_id}
                      onChange={(e) => setLiveForm({ ...liveForm, subject_id: e.target.value })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                    >
                      <option value="">-- Select Subject --</option>
                      {getFilteredSubjects(liveForm.course_id || courses[0]?.id).map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Live Status</label>
                    <select
                      value={liveForm.status}
                      onChange={(e) => setLiveForm({ ...liveForm, status: e.target.value as any })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                    >
                      <option value="Live Now">Live Now</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Ended">Ended</option>
                    </select>
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Meeting Room Title</label>
                    <input
                      type="text"
                      required
                      value={liveForm.title}
                      onChange={(e) => setLiveForm({ ...liveForm, title: e.target.value })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                      placeholder="e.g. Chapter 2 Q&A Class"
                    />
                  </div>
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Zoom Invitation Link</label>
                  <input
                    type="url"
                    required
                    value={liveForm.zoom_link}
                    onChange={(e) => setLiveForm({ ...liveForm, zoom_link: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 font-mono"
                    placeholder="https://zoom.us/j/meeting_id"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Schedule Date</label>
                    <input
                      type="date"
                      required
                      value={liveForm.date}
                      onChange={(e) => setLiveForm({ ...liveForm, date: e.target.value })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Start Time</label>
                    <input
                      type="time"
                      required
                      value={liveForm.time}
                      onChange={(e) => setLiveForm({ ...liveForm, time: e.target.value })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-md shadow-brand-blue-500/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Update and Broadcast Meeting</span>
                </button>
              </form>
            </div>

            {/* Existing Live listings */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4 text-left">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100">
                Scheduled Streams
              </h3>

              <div className="space-y-4">
                {liveClasses.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border flex flex-col space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        item.status === 'Live Now' ? 'bg-brand-red-650 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}>
                        {item.status}
                      </span>
                      <span className="text-[10px] text-slate-450 font-medium">
                        {subjects.find(s => s.id === item.subject_id)?.name}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-white">{item.title}</h4>
                      <p className="text-[10px] text-slate-400 font-light mt-0.5">Date: {item.date} | Time: {item.time}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setLiveForm(item)}
                        className="py-1.5 px-3 rounded-lg border text-[10px] font-bold bg-white hover:bg-slate-50 cursor-pointer"
                      >
                        Edit Room
                      </button>
                      <a
                        href={item.zoom_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 rounded-lg bg-brand-blue-50 text-brand-blue-700 text-[10px] font-bold border border-brand-blue-200/50 flex items-center gap-1"
                      >
                        Join Room <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Syllabus & Notes Manager */}
        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Notes upload Form */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6 text-left">
              <div>
                <h2 className="text-lg font-bold text-slate-850 dark:text-white">
                  {notesForm.chapter_id ? 'Modify Selected Module' : 'Add Study Module & Notes'}
                </h2>
                <p className="text-xs text-slate-400 font-light mt-0.5">Paste Google Drive note links or PDF files links to distribute to enrolled students.</p>
              </div>

              <form onSubmit={handleSaveNotes} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Course Stream</label>
                    <select
                      value={notesForm.course_id}
                      onChange={(e) => {
                        const nextCourseId = e.target.value;
                        const filtered = getFilteredSubjects(nextCourseId);
                        setNotesForm({
                          ...notesForm,
                          course_id: nextCourseId,
                          subject_id: filtered[0]?.id || ''
                        });
                      }}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm"
                    >
                      <option value="">-- Select Course --</option>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Course Subject</label>
                    <select
                      value={notesForm.subject_id}
                      onChange={(e) => setNotesForm({ ...notesForm, subject_id: e.target.value })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm"
                    >
                      <option value="">-- Select Subject --</option>
                      {getFilteredSubjects(notesForm.course_id || courses[0]?.id).map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-3 flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Chapter Module Name</label>
                    <input
                      type="text"
                      required
                      value={notesForm.chapter_name}
                      onChange={(e) => setNotesForm({ ...notesForm, chapter_name: e.target.value })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm"
                      placeholder="e.g. Chapter 2: Ledger Accounts & Ledger Postings"
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-bold text-slate-500">Order No</label>
                    <input
                      type="number"
                      required
                      value={notesForm.order_no}
                      onChange={(e) => setNotesForm({ ...notesForm, order_no: Number(e.target.value) })}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Brief Description</label>
                  <textarea
                    rows={2}
                    value={notesForm.description}
                    onChange={(e) => setNotesForm({ ...notesForm, description: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm resize-none"
                    placeholder="Provide a short overview of double entry ledger entries, journals, T-accounts..."
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Google Drive Notes Folder URL</label>
                  <input
                    type="url"
                    value={notesForm.notes_drive_link}
                    onChange={(e) => setNotesForm({ ...notesForm, notes_drive_link: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm font-mono"
                    placeholder="https://drive.google.com/drive/folders/your-note-folder"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Direct PDF Document File URL</label>
                  <input
                    type="text"
                    value={notesForm.pdf_link}
                    onChange={(e) => setNotesForm({ ...notesForm, pdf_link: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm font-mono"
                    placeholder="/pdfs/accounting_ledger_notes.pdf"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-grow py-3.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>{notesForm.chapter_id ? 'Save Changes' : 'Publish Study Module'}</span>
                  </button>
                  {notesForm.chapter_id && (
                    <button
                      type="button"
                      onClick={() => setNotesForm(prev => ({ ...prev, chapter_id: '', chapter_name: '', description: '', notes_drive_link: '', pdf_link: '' }))}
                      className="py-3.5 px-5 rounded-xl border text-xs font-bold hover:bg-slate-50 cursor-pointer transition-all"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List of uploaded chapters */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4 text-left">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100">
                Published Study Material
              </h3>

              <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                {chapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border flex flex-col space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="bg-brand-blue-50 dark:bg-brand-blue-950/20 text-brand-blue-600 text-[9px] font-bold px-2 py-0.5 rounded border border-brand-blue-200/30">
                        Order #{ch.order_no}
                      </span>
                      <span className="text-[10px] text-slate-400 font-light truncate max-w-[150px]">
                        {subjects.find(s => s.id === ch.subject_id)?.name}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-white">{ch.chapter_name}</h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{ch.description}</p>
                    </div>

                    <div className="flex gap-2 pt-1.5 border-t border-slate-200/50 dark:border-slate-850/50">
                      <button
                        onClick={() => handleSelectChapterForEdit(ch)}
                        className="text-[10px] font-bold text-brand-blue-600 hover:underline cursor-pointer"
                      >
                        Edit Module
                      </button>
                      <span className="text-slate-300">|</span>
                      <a
                        href={ch.notes_drive_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-slate-500 hover:underline flex items-center gap-0.5"
                      >
                        Drive Link <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Broadcast Notifications */}
        {activeTab === 'notifications' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6 text-left">
              <div>
                <h2 className="text-lg font-bold text-slate-850 dark:text-white">Broadcast Alerts & Notices</h2>
                <p className="text-xs text-slate-400 font-light mt-0.5">Send a high-priority alert notification to all students dashboard.</p>
              </div>

              <form onSubmit={handleSendNotification} className="space-y-4">
                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Notice Title</label>
                  <input
                    type="text"
                    required
                    value={notifForm.title}
                    onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm"
                    placeholder="e.g. Schedule Update or Homework Assignment Deadline"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Notice message</label>
                  <textarea
                    rows={4}
                    required
                    value={notifForm.message}
                    onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm resize-none"
                    placeholder="Write details of the schedule change or reading materials..."
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-bold text-slate-500">Send To Role</label>
                  <select
                    value={notifForm.role}
                    onChange={(e) => setNotifForm({ ...notifForm, role: e.target.value as any })}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none"
                  >
                    <option value="student">Students Only</option>
                    <option value="all">Everyone</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Bell className="w-4 h-4" />
                  <span>Send Broadcast Notification</span>
                </button>
              </form>
            </div>

            {/* List of past notifications */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4 text-left">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100">
                Notice Archive
              </h3>

              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div key={n.id} className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border text-xs">
                    <h5 className="font-bold text-slate-850 dark:text-white flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-blue-650" />
                        {n.title}
                      </span>
                      <span className="text-[9px] font-bold uppercase text-slate-400 bg-slate-200/50 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {n.role}
                      </span>
                    </h5>
                    <p className="text-slate-550 dark:text-slate-400 mt-1 font-light leading-relaxed">
                      {n.message}
                    </p>
                    <span className="text-[9px] text-slate-400 block mt-2 font-mono">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Students list */}
        {activeTab === 'students' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left">
            <div>
              <h2 className="text-lg font-bold text-slate-850 dark:text-white">Active Student Registry</h2>
              <p className="text-xs text-slate-400 font-light mt-0.5">List of students currently enrolled in your subject streams.</p>
            </div>

            <div className="overflow-x-auto rounded-2xl border dark:border-slate-800">
              <table className="w-full text-xs text-left text-slate-550">
                <thead className="bg-slate-50 dark:bg-slate-950 font-bold uppercase tracking-wider text-slate-700 dark:text-slate-400 border-b dark:border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Student & College</th>
                    <th className="px-6 py-4">Contact Info</th>
                    <th className="px-6 py-4">Course Stream</th>
                    <th className="px-6 py-4">Payment Summary</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-slate-850">
                  {students.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-850 dark:text-white">{student.full_name}</div>
                        <div className="text-[10px] text-slate-450 font-light flex items-center gap-1 mt-0.5">
                          <GraduationCap className="w-3.5 h-3.5 text-brand-red-500 shrink-0" />
                          <span>{student.college_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-mono">{student.phone}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{student.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{student.enrolled}</div>
                        <div className="text-[10px] text-slate-450 mt-0.5">{student.study_details}</div>
                      </td>
                      <td className="px-6 py-4">
                        {student.payment_status === 'verified' ? (
                          <div className="flex flex-col space-y-0.5">
                            <span className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-green-200/30 w-max">
                              Verified / Unlocked
                            </span>
                            {student.payment_reference && (
                              <span className="text-[10px] text-slate-450 font-mono">
                                Ref: {student.payment_reference}
                              </span>
                            )}
                          </div>
                        ) : student.payment_status === 'pending' ? (
                          <div className="flex flex-col space-y-0.5">
                            <span className="bg-brand-blue-50 dark:bg-brand-blue-950/20 text-brand-blue-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-brand-blue-200/30 w-max">
                              Pending Review
                            </span>
                            <span className="text-[10px] text-slate-550">
                              {student.payment_method.toUpperCase()} txn ID: <strong className="font-mono text-slate-700 dark:text-slate-300">{student.payment_reference}</strong>
                            </span>
                          </div>
                        ) : (
                          <span className="bg-brand-red-50 dark:bg-brand-red-950/20 text-brand-red-650 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-brand-red-200/30">
                            Unpaid / Locked
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {student.payment_status === 'verified' ? (
                          <button
                            onClick={() => handleTogglePayment(student.id, student.enrollment_id, student.payment_status)}
                            className="px-3 py-1.5 rounded-xl bg-brand-red-50 hover:bg-brand-red-100 text-brand-red-700 text-xs font-bold border border-brand-red-200/50 cursor-pointer transition-all flex items-center gap-1 mx-auto"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Lock Student</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleTogglePayment(student.id, student.enrollment_id, student.payment_status)}
                            className="px-3 py-1.5 rounded-xl bg-green-50 hover:bg-green-100 text-green-700 text-xs font-bold border border-green-200/30 cursor-pointer transition-all flex items-center gap-1 mx-auto shadow-xs"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Verify & Unlock</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
