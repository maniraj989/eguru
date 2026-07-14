'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/types';
import { User, Phone, Mail, Award, Save, Camera, CheckCircle, MapPin, GraduationCap, Loader2, AlertCircle } from 'lucide-react';

export default function StudentProfile() {
  const { user, profile, isSandbox, updateProfileState } = useAuth();
  const supabase = createClient();

  const [fullName, setFullName] = useState(profile?.full_name || 'Sujal Shrestha');
  const [phone, setPhone] = useState(profile?.phone || '9800000001');
  const [email, setEmail] = useState(profile?.email || 'student@eguru.com');
  const [address, setAddress] = useState(profile?.address || '');
  const [collegeName, setCollegeName] = useState(profile?.college_name || '');
  const [studyDetails, setStudyDetails] = useState(profile?.study_details || '');

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courseName, setCourseName] = useState('Loading...');

  useEffect(() => {
    const fetchCourseName = async () => {
      if (!user) return;
      try {
        if (isSandbox) {
          const enrollments = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
          const userEnroll = enrollments.find((e: any) => e.student_id === user.id);
          const courseId = userEnroll ? userEnroll.course_id : 'c2222222-2222-2222-2222-222222222222';
          
          const courses = JSON.parse(localStorage.getItem('eguru_sandbox_courses') || '[]');
          const course = courses.find((c: any) => c.id === courseId);
          setCourseName(course ? course.name : 'BBA');
        } else {
          const { data: enroll } = await supabase
            .from('student_enrollments')
            .select('course_id')
            .eq('student_id', user.id)
            .eq('status', 'active')
            .maybeSingle();

          if (enroll) {
            const { data: course } = await supabase
              .from('courses')
              .select('name')
              .eq('id', enroll.course_id)
              .maybeSingle();
            setCourseName(course ? course.name : 'Unknown Course');
          } else {
            setCourseName('Not Enrolled');
          }
        }
      } catch (e) {
        console.error(e);
        setCourseName('Student');
      }
    };
    fetchCourseName();
  }, [user, isSandbox]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !address || !phone || !email || !collegeName || !studyDetails) {
      setError('Please fill in all details.');
      return;
    }

    setError(null);
    setSaving(true);
    setSuccess(false);

    try {
      const updatedProfile = {
        ...profile,
        id: profile?.id || user?.id || '',
        role: profile?.role || 'student',
        full_name: fullName,
        phone,
        email,
        address,
        college_name: collegeName,
        study_details: studyDetails
      } as Profile;

      if (isSandbox) {
        // Mock Sandbox Update
        updateProfileState(updatedProfile);
        setSaving(false);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        // Supabase Live Update
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            full_name: fullName,
            phone,
            email,
            address,
            college_name: collegeName,
            study_details: studyDetails
          })
          .eq('id', profile?.id);

        if (profileError) throw profileError;

        updateProfileState(updatedProfile);
        setSaving(false);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile. Try again.');
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-left">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          My Profile Details
        </h1>
        <p className="text-sm text-slate-500 font-light mt-1">
          Review your enrolled details and modify contact details.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30 text-xs text-green-700 dark:text-green-400 rounded-2xl flex items-center gap-2.5 shadow-xs">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <span>Profile updates saved successfully.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-brand-red-50 dark:bg-brand-red-950/20 border border-brand-red-200 dark:border-brand-red-800/50 text-xs text-brand-red-650 flex gap-2 items-center">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
        {/* Avatar display */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b">
          <div className="relative group cursor-pointer w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border flex items-center justify-center">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-slate-400" />
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all text-white">
              <Camera className="w-5 h-5" />
            </div>
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">{fullName}</h3>
            <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border inline-block mt-1 font-medium">
              Role: student ({courseName} Stream)
            </span>
          </div>
        </div>

        {/* Edit fields */}
        <form onSubmit={handleProfileSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Contact Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all font-mono"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t">
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500">College Name</label>
              <input
                type="text"
                required
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all"
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Study Level / Semester</label>
              <input
                type="text"
                required
                value={studyDetails}
                onChange={(e) => setStudyDetails(e.target.value)}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-sm focus:outline-none focus:border-brand-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-md shadow-brand-blue-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Profile Updates</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
