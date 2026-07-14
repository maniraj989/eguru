'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import {
  GraduationCap,
  BookOpen,
  Award,
  Video,
  Clock,
  ArrowRight,
  ExternalLink,
  PlusCircle,
  FileText,
  CheckSquare,
  Lock,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function StudentDashboard() {
  const { user, profile, isSandbox } = useAuth();
  const supabase = createClient();
  const [courseName, setCourseName] = useState('Loading...');
  const [subjectsCount, setSubjectsCount] = useState(0);
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  // Payment system state
  const [paymentStatus, setPaymentStatus] = useState<'unpaid' | 'pending' | 'verified'>('unpaid');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [enrollmentId, setEnrollmentId] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('esewa');
  const [transactionId, setTransactionId] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  // Load enrollment statistics
  useEffect(() => {
    const loadDashboardData = async () => {
      if (!user) return;
      setLoadingStats(true);

      try {
        if (isSandbox) {
          // Sandbox Mode logic
          const enrollments = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
          const userEnroll = enrollments.find((e: any) => e.student_id === user.id);
          const courseId = userEnroll ? userEnroll.course_id : 'c2222222-2222-2222-2222-222222222222';
          
          if (userEnroll) {
            setEnrollmentId(userEnroll.id);
            setPaymentStatus(userEnroll.payment_status || 'unpaid');
            setPaymentMethod(userEnroll.payment_method || '');
            setPaymentRef(userEnroll.payment_reference || '');
          }

          const courses = JSON.parse(localStorage.getItem('eguru_sandbox_courses') || '[]');
          const course = courses.find((c: any) => c.id === courseId);
          setCourseName(course ? course.name : 'BBA');

          const subjects = JSON.parse(localStorage.getItem('eguru_sandbox_subjects') || '[]');
          setSubjectsCount(subjects.length);

          const live = JSON.parse(localStorage.getItem('eguru_sandbox_live_classes') || '[]');
          setLiveClasses(live);
        } else {
          // Live Supabase Mode logic
          const { data: enroll } = await supabase
            .from('student_enrollments')
            .select('*')
            .eq('student_id', user.id)
            .eq('status', 'active')
            .maybeSingle();

          if (enroll) {
            setEnrollmentId(enroll.id);
            setPaymentStatus(enroll.payment_status as any || 'unpaid');
            setPaymentMethod(enroll.payment_method || '');
            setPaymentRef(enroll.payment_reference || '');

            const { data: course } = await supabase
              .from('courses')
              .select('name')
              .eq('id', enroll.course_id)
              .maybeSingle();
            setCourseName(course ? course.name : 'Unknown Course');

            const { data: semesters } = await supabase
              .from('semesters')
              .select('id')
              .eq('course_id', enroll.course_id);
            
            const semIds = semesters?.map((s: any) => s.id) || [];
            if (semIds.length > 0) {
              const { data: subs } = await supabase
                .from('subjects')
                .select('id')
                .in('semester_id', semIds);
              setSubjectsCount(subs?.length || 0);

              const { data: live } = await supabase
                .from('live_classes')
                .select('*')
                .in('subject_id', subs?.map((s: any) => s.id) || []);
              setLiveClasses(live || []);
            } else {
              setSubjectsCount(0);
              setLiveClasses([]);
            }
          } else {
            setCourseName('Not Enrolled');
            setSubjectsCount(0);
            setLiveClasses([]);
          }
        }

        const defaultActivities = [
          { id: 1, type: 'note', text: 'Kushal Basnet uploaded PDF notes for "Chapter 2: Ledger Posting"', time: '2 hours ago' },
          { id: 2, type: 'live', text: 'Financial Accounting Live Session was set to Live Now', time: '5 hours ago' },
          { id: 3, type: 'assignment', text: 'New assignment added for "Business Statistics - Regression Analysis"', time: '1 day ago' },
          { id: 4, type: 'admin', text: 'Admin approved your enrollment in the BBA program stream', time: '2 days ago' },
        ];
        setRecentActivities(defaultActivities);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoadingStats(false);
      }
    };

    loadDashboardData();
  }, [user, isSandbox]);

  // Filter active live classes
  const liveNow = liveClasses.find(lc => lc.status === 'Live Now');
  const upcomingClasses = liveClasses.filter(lc => lc.status === 'Upcoming');

  const chartData = [
    { day: 'Sun', hours: 2 },
    { day: 'Mon', hours: 3.5 },
    { day: 'Tue', hours: 5 },
    { day: 'Wed', hours: 4.2 },
    { day: 'Thu', hours: 6.5 },
    { day: 'Fri', hours: 4 },
    { day: 'Sat', hours: 1.5 },
  ];

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId) return;

    setSubmittingPayment(true);
    try {
      if (isSandbox) {
        // Sandbox Mock Update
        const enrollments = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
        const updated = enrollments.map((enr: any) => {
          if (enr.student_id === user.id) {
            return {
              ...enr,
              payment_status: 'pending',
              payment_method: selectedMethod,
              payment_reference: transactionId
            };
          }
          return enr;
        });
        localStorage.setItem('eguru_sandbox_enrollments', JSON.stringify(updated));
        
        setPaymentStatus('pending');
        setPaymentMethod(selectedMethod);
        setPaymentRef(transactionId);
      } else {
        // Supabase Live Update
        const { error } = await supabase
          .from('student_enrollments')
          .update({
            payment_status: 'pending',
            payment_method: selectedMethod,
            payment_reference: transactionId
          })
          .eq('id', enrollmentId);

        if (error) throw error;

        setPaymentStatus('pending');
        setPaymentMethod(selectedMethod);
        setPaymentRef(transactionId);
      }
      setShowPaymentModal(false);
      setTransactionId('');
    } catch (err: any) {
      alert(err.message || 'Payment submission failed.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Greetings Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
            Welcome back, {profile?.full_name || 'Student'}!
          </h1>
          <p className="text-sm text-slate-500 font-light mt-1">
            Track your semester statistics, notes, and attend direct live classrooms.
          </p>
        </div>
        <Link
          href="/dashboard/courses"
          className="px-5 py-2.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-semibold text-xs transition-all shadow-md shadow-brand-blue-500/10 flex items-center gap-2"
        >
          <span>Continue Learning</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Payment Warnings Banners */}
      {!loadingStats && paymentStatus === 'unpaid' && (
        <div className="p-5 bg-brand-red-50 dark:bg-brand-red-950/20 border border-brand-red-200 dark:border-brand-red-800/40 rounded-3xl text-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-red-500/10 text-brand-red-650 flex items-center justify-center shrink-0 border border-brand-red-200/20">
              <Lock className="w-5 h-5" />
            </div>
            <div className="text-left space-y-0.5">
              <h3 className="font-bold text-slate-800 dark:text-white">Access Locked (Payment Required)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-light">All live lectures and notes (except Chapter 1) are locked. Please submit payment details to unlock.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            <a
              href={`https://wa.me/9779801234567?text=Hi%20EGURU%2520Support,%2520I%2520would%2520like%2520to%2520make%2520a%2520payment%2520to%2520unlock%2520my%2520student%2520dashboard.%2520Registered%2520Name:%2520${encodeURIComponent(profile?.full_name || 'Student')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-md shadow-green-500/15 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.022-.079-.116-.208-.27-.287-.154-.078-.91-.45-1.05-.501-.14-.051-.24-.078-.34.078-.1.157-.387.487-.474.587-.087.1-.174.113-.329.035-.154-.078-.651-.24-1.24-0.767-.46-.41-.77-0.916-.86-1.07-.09-.157-.01-.24.068-.317l.3-.356c.06-.07.086-.12.13-.198.043-.078.021-.145-.01-.208-.031-.063-.34-.817-.466-1.122-.122-.294-.247-.254-.34-.259-.088-.004-.19-.004-.29-.004-.1-.004-.263.037-.4.186-.137.15-.523.511-.523 1.246 0 .734.536 1.442.611 1.542.076.1 1.052 1.605 2.55 2.25.357.153.635.244.852.313.359.113.687.097.945.059.288-.041.91-.372 1.04-.73.13-.356.13-.662.09-.73-.04-.07-.13-.12-.27-.198zm-5.46 8.529h-.001c-2.03 0-4.02-.546-5.78-1.579l-.415-.247-4.3 1.127 1.147-4.19-.271-.432c-1.135-1.806-1.734-3.923-1.733-6.108 0-6.273 5.105-11.378 11.385-11.378 3.04 0 5.9 1.18 8.04 3.32 2.14 2.14 3.32 4.99 3.32 8.04 0 6.273-5.105 11.378-11.385 11.378z" />
              </svg>
              <span>Pay via WhatsApp Support</span>
            </a>
            <button
              onClick={() => setShowPaymentModal(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200/50 dark:border-slate-800/50 transition-all cursor-pointer shrink-0"
            >
              Submit Transaction ID
            </button>
          </div>
        </div>
      )}

      {!loadingStats && paymentStatus === 'pending' && (
        <div className="p-5 bg-brand-blue-50 dark:bg-brand-blue-950/20 border border-brand-blue-100 dark:border-brand-blue-800/40 rounded-3xl text-sm flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-2xl bg-brand-blue-550/15 text-brand-blue-600 flex items-center justify-center shrink-0 border border-brand-blue-200/30">
            <RefreshCw className="w-5 h-5 animate-spin" />
          </div>
          <div className="text-left space-y-0.5">
            <h3 className="font-bold text-slate-800 dark:text-white">Payment Verification Pending</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light">
              Method: <strong>{paymentMethod.toUpperCase()}</strong> | Ref ID: <strong>{paymentRef}</strong>. Assigned teacher Kushal Basnet is reviewing your payment.
            </p>
          </div>
        </div>
      )}

      {/* Main Alert for Live Class */}
      {liveNow && (
        paymentStatus === 'verified' ? (
          <div className="p-6 rounded-3xl bg-gradient-to-r from-brand-blue-700 to-brand-red-700 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl animate-pulse relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl" />
            <div className="flex items-center gap-5 relative">
              <div className="w-14 h-14 rounded-2xl bg-white/10 text-white flex items-center justify-center border border-white/25 shrink-0">
                <Video className="w-8 h-8" />
              </div>
              <div className="text-left space-y-1">
                <div className="inline-flex items-center gap-1.5 bg-brand-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  Live Now
                </div>
                <h3 className="text-lg font-bold truncate max-w-sm sm:max-w-md">{liveNow.title}</h3>
                <p className="text-xs text-white/80 font-light">Subject classes are streaming. Join Zoom directly.</p>
              </div>
            </div>
            <a
              href={liveNow.zoom_link}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full bg-white text-brand-blue-700 hover:bg-slate-100 font-bold text-sm shadow-md flex items-center gap-2 shrink-0 group transition-all"
            >
              <span>Join Live Room</span>
              <ExternalLink className="w-4 h-4 text-brand-blue-600 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-slate-150 dark:bg-slate-900 border text-slate-650 dark:text-slate-400 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden opacity-75 text-left">
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-300/10 rounded-full blur-2xl" />
            <div className="flex items-center gap-5 relative">
              <div className="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-400 flex items-center justify-center shrink-0 border border-slate-300/30">
                <Lock className="w-8 h-8 text-brand-red-500" />
              </div>
              <div className="text-left space-y-1">
                <div className="inline-flex items-center gap-1 bg-slate-700 text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                  <Lock className="w-2.5 h-2.5" />
                  Locked
                </div>
                <h3 className="text-lg font-bold truncate max-w-sm sm:max-w-md text-slate-800 dark:text-white">{liveNow.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-light flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-brand-red-500" /> Unlocks upon verifying payment details
                </p>
              </div>
            </div>
            <button
              disabled
              className="px-6 py-3 rounded-full bg-slate-300 dark:bg-slate-850 text-slate-400 font-bold text-sm shadow-sm flex items-center gap-2 shrink-0 cursor-not-allowed border dark:border-slate-800"
            >
              <Lock className="w-4 h-4 text-brand-red-500" />
              <span>Join Locked</span>
            </button>
          </div>
        )
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-brand-blue-50 dark:bg-brand-blue-950/20 text-brand-blue-600 flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xs text-slate-400 font-bold uppercase tracking-wider block">My Stream</span>
            <span className="text-sm font-bold text-slate-850 dark:text-white block mt-0.5">{courseName}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-brand-red-50 dark:bg-brand-red-950/20 text-brand-red-500 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xs text-slate-400 font-bold uppercase tracking-wider block">Subjects</span>
            <span className="text-lg font-bold text-slate-850 dark:text-white block mt-0.5">{subjectsCount} Modules</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-green-50 dark:bg-green-950/20 text-green-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xs text-slate-400 font-bold uppercase tracking-wider block">Completed</span>
            <span className="text-lg font-bold text-slate-850 dark:text-white block mt-0.5">2 Chapters</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Recharts + Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Stats Area */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Study Analytics</h3>
              <p className="text-xs text-slate-400 font-light">Your weekly study time metrics in hours.</p>
            </div>
            <span className="text-xs font-semibold bg-brand-blue-550/10 text-brand-blue-600 px-3 py-1 rounded-full border border-brand-blue-500/10">
              Weekly view
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.3)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Area type="monotone" dataKey="hours" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Updates & Upcoming schedules */}
        <div className="space-y-6">
          {/* Upcoming live scheduling */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Clock className="w-4.5 h-4.5 text-brand-blue-600" />
              <span>Upcoming Seminars</span>
            </h3>
            <div className="space-y-3">
              {upcomingClasses.length === 0 ? (
                <p className="text-xs text-slate-400 font-light text-center py-4">No seminars scheduled.</p>
              ) : (
                upcomingClasses.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-850 rounded-2xl border flex flex-col space-y-1">
                    <span className="text-[10px] text-brand-blue-600 font-bold uppercase tracking-wider">{item.date} @ {item.time}</span>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white">{item.title}</h4>
                    <span className="text-[10px] text-slate-400 font-light">Zoom details will unlock upon streaming</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Activities list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <CheckSquare className="w-4.5 h-4.5 text-brand-red-500" />
              <span>Recent Activity Feed</span>
            </h3>
            <div className="space-y-3.5 max-h-56 overflow-y-auto">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex gap-3 text-xs leading-relaxed">
                  <div className="shrink-0 mt-0.5">
                    {act.type === 'note' && <FileText className="w-3.5 h-3.5 text-brand-blue-600" />}
                    {act.type === 'live' && <Video className="w-3.5 h-3.5 text-brand-red-500 animate-pulse" />}
                    {act.type === 'assignment' && <CheckSquare className="w-3.5 h-3.5 text-yellow-500" />}
                    {act.type === 'admin' && <GraduationCap className="w-3.5 h-3.5 text-green-500" />}
                  </div>
                  <div>
                    <p className="text-slate-650 dark:text-slate-300 font-light">{act.text}</p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Payment details submission modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative text-left space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-850 dark:text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-brand-red-500" />
                <span>Verify Your Payment</span>
              </h3>
              <p className="text-xs text-slate-450 font-light">
                Pay Rs. 5,000 to lock in your semester access. Provide your txn reference ID below.
              </p>
            </div>

            {/* Simulated QR Code details */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl flex flex-col items-center space-y-4">
              {/* Mock QR SVG */}
              <div className="w-36 h-36 bg-white p-2 rounded-xl border flex items-center justify-center shadow-xs">
                <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10 10H30V30H10V10ZM15 15V25H25V15H15Z" fill="currentColor"/>
                  <path d="M70 10H90V30H70V10ZM75 15V25H85V15H75Z" fill="currentColor"/>
                  <path d="M10 70H30V90H10V70ZM15 75V85H25V75H15Z" fill="currentColor"/>
                  <rect x="40" y="40" width="8" height="8" fill="currentColor"/>
                  <rect x="52" y="40" width="8" height="8" fill="currentColor"/>
                  <rect x="40" y="52" width="8" height="8" fill="currentColor"/>
                  <rect x="60" y="60" width="10" height="10" fill="currentColor"/>
                  <rect x="70" y="70" width="10" height="10" fill="currentColor"/>
                  <rect x="80" y="50" width="8" height="8" fill="currentColor"/>
                  <rect x="50" y="80" width="8" height="8" fill="currentColor"/>
                  <rect x="80" y="80" width="10" height="10" fill="currentColor"/>
                </svg>
              </div>

              <div className="text-center space-y-1">
                <span className="text-[10px] font-bold text-brand-red-600 bg-brand-red-50 dark:bg-brand-red-950/20 px-2 py-0.5 rounded-full border">
                  Scan to Pay (eSewa / Khalti / Fonepay)
                </span>
                <p className="text-2xs text-slate-400 font-light mt-1">
                  Or transfer directly: Global IME Bank<br />
                  A/C: <strong>123456789012</strong> | Name: EGURU Online Learning
                </p>
              </div>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-bold text-slate-500">Select Gateway</label>
                <select
                  value={selectedMethod}
                  onChange={(e) => setSelectedMethod(e.target.value)}
                  className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all w-full"
                >
                  <option value="esewa">eSewa Wallet</option>
                  <option value="khalti">Khalti Wallet</option>
                  <option value="fonepay">FonePay QR</option>
                  <option value="bank">Direct Bank Transfer</option>
                </select>
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-bold text-slate-500">Transaction ID / Reference Number</label>
                <input
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all w-full font-mono"
                  placeholder="e.g. 7X38A9D21"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="flex-grow py-3 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submittingPayment ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Submit Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="py-3 px-5 rounded-xl border hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 hover:text-brand-red-650 text-xs font-semibold cursor-pointer transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
