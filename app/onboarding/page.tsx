'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import { Sparkles, BookOpen, GraduationCap, MapPin, Mail, Phone, User, Loader2, AlertCircle } from 'lucide-react';

export default function OnboardingPage() {
  const { user, profile, loading, isSandbox, updateProfileState, logout } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  // Onboarding Form state
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [studyDetails, setStudyDetails] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('c2222222-2222-2222-2222-222222222222'); // BBA by default

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect Guard: If already onboarded, send to dashboard.
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (profile) {
        if (profile.role !== 'student') {
          if (profile.role === 'teacher') router.push('/teacher');
          else if (profile.role === 'admin') router.push('/admin');
        } else if (profile.is_onboarded) {
          router.push('/dashboard');
        } else {
          // Pre-populate fields from available auth metadata
          setFullName(profile.full_name || user.user_metadata?.full_name || '');
          setPhone(profile.phone || user.phone || '');
          setEmail(profile.email || user.email || '');
        }
      }
    }
  }, [user, profile, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !address || !phone || !email || !collegeName || !studyDetails) {
      setError('Please fill in all the details.');
      return;
    }

    setError(null);
    setSaving(true);

    try {
      const updatedProfile = {
        ...profile,
        id: user.id,
        role: 'student' as const,
        full_name: fullName,
        phone,
        email,
        address,
        college_name: collegeName,
        study_details: studyDetails,
        is_onboarded: true,
        created_at: profile?.created_at || new Date().toISOString()
      };

      if (isSandbox) {
        // Mock Sandbox Save
        updateProfileState(updatedProfile);
        
        // Also simulate creating/updating an enrollment in local storage sandbox
        const currentEnrollments = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
        const existingEnrollIndex = currentEnrollments.findIndex((e: any) => e.student_id === user.id);
        
        if (existingEnrollIndex > -1) {
          currentEnrollments[existingEnrollIndex].course_id = selectedCourse;
        } else {
          currentEnrollments.push({
            id: `enr_${Date.now()}`,
            student_id: user.id,
            course_id: selectedCourse,
            semester_id: 'sem1',
            status: 'active',
            created_at: new Date().toISOString()
          });
        }
        localStorage.setItem('eguru_sandbox_enrollments', JSON.stringify(currentEnrollments));
        
        setSaving(false);
        router.push('/dashboard');
      } else {
        // Supabase Live Save
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            full_name: fullName,
            phone,
            email,
            address,
            college_name: collegeName,
            study_details: studyDetails,
            is_onboarded: true
          })
          .eq('id', user.id);

        if (profileError) throw profileError;

        // Create student enrollment record
        const { error: enrollError } = await supabase
          .from('student_enrollments')
          .insert({
            student_id: user.id,
            course_id: selectedCourse,
            semester_id: 'e1111111-1111-1111-1111-111111111111', // default Semester 1
            status: 'active'
          });

        if (enrollError) throw enrollError;

        // Update context state
        updateProfileState(updatedProfile);

        setSaving(false);
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save student profile details. Try again.');
      setSaving(false);
    }
  };

  if (loading || !user || (profile && profile.is_onboarded)) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow border animate-bounce">
            <Image src="/logo/logo.jpg" alt="Logo" width={48} height={48} className="object-contain" />
          </div>
          <div className="text-slate-500 text-xs font-semibold">Redirecting to Student Dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-tr from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center font-sans relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 -left-36 w-96 h-96 rounded-full bg-brand-blue-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 -right-36 w-96 h-96 rounded-full bg-brand-red-500/10 blur-3xl" />

      {/* Header Logo */}
      <div className="flex items-center gap-3 mb-8 relative z-10">
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-white p-0.5 flex items-center justify-center border shadow-md">
          <Image src="/logo/logo.jpg" alt="EGURU Logo" width={40} height={40} className="object-contain" />
        </div>
        <div className="flex flex-col text-left">
          <span className="text-xl font-bold tracking-tight text-brand-blue-700 dark:text-brand-blue-500">EGURU</span>
          <span className="text-[9px] text-brand-red-600 font-bold uppercase tracking-widest leading-none">Nepal</span>
        </div>
      </div>

      {/* Main card */}
      <div className="w-full max-w-2xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 p-8 sm:p-10 rounded-3xl shadow-xl relative z-10">
        <div className="text-center sm:text-left space-y-2 mb-8 pb-4 border-b">
          <div className="inline-flex items-center gap-2 bg-brand-blue-50 dark:bg-brand-blue-900/30 px-3 py-1 rounded-full text-xs font-semibold text-brand-blue-700 dark:text-brand-blue-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>First-Time Account Setup</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-850 dark:text-white">
            Complete Student Profile
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-light">
            Fill in your college registration details to unlock your dynamic student dashboard feed.
          </p>
        </div>

        {error && (
          <div className="p-4 mb-6 rounded-xl bg-brand-red-50 dark:bg-brand-red-950/20 border border-brand-red-200 dark:border-brand-red-800/50 text-xs text-brand-red-650 flex gap-2 items-center text-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 text-left">
          {/* Section 1: Basic details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-brand-blue-600" />
                <span>Full Name</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
                placeholder="Sujal Shrestha"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-blue-600" />
                <span>Permanent Address</span>
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
                placeholder="Putalisadak, Kathmandu"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-brand-blue-600" />
                <span>Contact Phone</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 focus:outline-none focus:border-brand-blue-500 transition-all text-sm font-mono"
                placeholder="98XXXXXXXX"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-brand-blue-600" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
                placeholder="student@eguru.com"
              />
            </div>
          </div>

          {/* Section 2: Study details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-brand-red-500" />
                <span>College Name</span>
              </label>
              <input
                type="text"
                required
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
                placeholder="e.g. Apex College"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-red-500" />
                <span>Study Level / Details</span>
              </label>
              <input
                type="text"
                required
                value={studyDetails}
                onChange={(e) => setStudyDetails(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
                placeholder="e.g. BBA 1st Year / Semester 1"
              />
            </div>
          </div>

          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand-blue-600" />
              <span>Enroll Course Stream</span>
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950/50 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
            >
              <option value="c2222222-2222-2222-2222-222222222222">BBA (Bachelor of Business Administration)</option>
              <option value="c1111111-1111-1111-1111-111111111111">+2 Management (High School)</option>
              <option value="c3333333-3333-3333-3333-333333333333">BIM (Bachelor of Information Management)</option>
              <option value="bbs-stream">BBS (Bachelor of Business Studies)</option>
              <option value="bbm-stream">BBM (Bachelor of Business Management)</option>
              <option value="bbabi-stream">BBA BI (Banking & Insurance)</option>
              <option value="bbaf-stream">BBA F (Finance)</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t">
            <button
              type="submit"
              disabled={saving}
              className="flex-grow py-3.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-sm shadow-md shadow-brand-blue-500/15 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Save Details & Enter Portal</span>}
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="py-3.5 px-6 rounded-xl border hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 hover:text-brand-red-650 text-xs font-semibold cursor-pointer transition-all"
            >
              Logout / Cancel
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
