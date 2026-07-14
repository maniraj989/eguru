'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import { Phone, ArrowRight, Loader2, Sparkles, AlertCircle, RefreshCw, Mail, Lock, Key } from 'lucide-react';

export default function LoginPage() {
  const { isSandbox, loginWithGoogle, simulateLoginAs, updateProfileState } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [loginMethod, setLoginMethod] = useState<'student' | 'teacher'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setError(null);
    setLoading(true);

    try {
      // Direct sandbox override for main demo credentials
      if (email.trim() === 'kb@gmail.com' && password === 'Teacher@123') {
        localStorage.setItem('eguru_force_sandbox', 'true');
        simulateLoginAs('teacher');
        setLoading(false);
        return;
      }
      
      if (email.trim() === 'admin@eguru.com' && password === 'Admin@123') {
        localStorage.setItem('eguru_force_sandbox', 'true');
        simulateLoginAs('admin');
        setLoading(false);
        return;
      }

      if (isSandbox) {
        setError('Invalid email or password. Use kb@gmail.com and Teacher@123 for sandbox teacher access.');
      } else {
        // Supabase Live Password login
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) throw signInError;

        if (data.user) {
          // Fetch role
          const { data: pData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profileError) throw profileError;

          // Update context
          updateProfileState(pData);

          // Redirect
          const role = pData?.role || 'student';
          if (role === 'student') router.push('/dashboard');
          else if (role === 'teacher') router.push('/teacher');
          else if (role === 'admin') router.push('/admin');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const { error: gError } = await loginWithGoogle();
      if (gError) {
        const msg = typeof gError === 'string' ? gError : gError?.message || 'Google Auth failed.';
        setError(msg);
      }
    } catch (err: any) {
      setError(err?.message || 'Google Auth failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-slate-950 font-sans">
      {/* Left Pane - Branding (Desktop only) */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-gradient-to-tr from-brand-blue-800 via-brand-blue-700 to-brand-red-700 text-white p-16 flex-col justify-between">
        {/* Glow Effects */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-x-12 -translate-y-12" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-red-500/10 rounded-full blur-3xl translate-x-12 translate-y-12" />

        {/* Top Header */}
        <div className="relative flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-white p-0.5 flex items-center justify-center border border-white/20">
              <Image
                src="/logo/logo.jpg"
                alt="EGURU Logo"
                width={40}
                height={40}
                className="object-contain"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xl font-bold tracking-tight text-white">EGURU</span>
              <span className="text-[9px] text-brand-red-300 font-bold uppercase tracking-widest leading-none">Nepal</span>
            </div>
          </Link>
        </div>

        {/* Center content */}
        <div className="relative space-y-6 max-w-lg my-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Nepal's Modern Online Learning Platform</span>
          </div>
          
          <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
            From Zero <br />
            To <span className="text-yellow-300">Hero</span>
          </h1>
          
          <p className="text-slate-200 text-lg font-light leading-relaxed">
            Welcome back! Log in to access your customized academic feeds, check upcoming live webinars, and browse semester study guides.
          </p>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-300" />
              <span className="text-sm text-slate-100 font-light">Interactive live Zoom broadcasts</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-300" />
              <span className="text-sm text-slate-100 font-light">Google Drive notes & syllabus PDFs</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-300" />
              <span className="text-sm text-slate-100 font-light">Assignment tracking & alerts</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative text-xs text-slate-300 font-light">
          &copy; {new Date().getFullYear()} EGURU online learning. Kathmandu, Nepal.
        </div>
      </div>

      {/* Right Pane - Authentication forms */}
      <div className="lg:col-span-6 flex flex-col justify-center items-center p-6 sm:p-16 relative">
        {/* Mobile Header Branding (visible on small screens only) */}
        <div className="lg:hidden flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-white p-0.5 flex items-center justify-center border shadow-sm">
            <Image
              src="/logo/logo.jpg"
              alt="EGURU Logo"
              width={34}
              height={34}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-lg font-bold tracking-tight text-brand-blue-700 dark:text-brand-blue-500">EGURU</span>
            <span className="text-[8px] text-brand-red-600 font-bold uppercase tracking-widest leading-none">Nepal</span>
          </div>
        </div>

        {/* Auth Card container */}
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
              Log In to Portal
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-light">
              Access your Student, Teacher, or Admin workspace.
            </p>
          </div>

          {/* Portal Switch Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded-2xl">
            <button
              onClick={() => { setLoginMethod('student'); setError(null); }}
              className={`py-2 rounded-xl font-bold text-xs cursor-pointer transition-all ${
                loginMethod === 'student'
                  ? 'bg-white dark:bg-slate-800 text-brand-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-550 hover:text-slate-850 dark:text-slate-400'
              }`}
            >
              Student Portal
            </button>
            <button
              onClick={() => { setLoginMethod('teacher'); setError(null); }}
              className={`py-2 rounded-xl font-bold text-xs cursor-pointer transition-all ${
                loginMethod === 'teacher'
                  ? 'bg-white dark:bg-slate-800 text-brand-blue-700 dark:text-white shadow-sm'
                  : 'text-slate-550 hover:text-slate-850 dark:text-slate-400'
              }`}
            >
              Teacher / Staff
            </button>
          </div>

          {/* Sandbox warning helper */}
          {isSandbox && (
            <div className="p-4 rounded-2xl bg-brand-blue-50 dark:bg-brand-blue-950/20 border border-brand-blue-100 dark:border-brand-blue-800/40 text-xs text-brand-blue-800 dark:text-brand-blue-300 flex flex-col space-y-2 text-left">
              <div className="flex gap-2 items-center font-bold">
                <AlertCircle className="w-4 h-4 shrink-0 text-brand-blue-600" />
                <span>Sandbox Mode Active</span>
              </div>
              <p className="font-light">
                {loginMethod === 'student' 
                  ? 'Google Sign-In runs locally (Simulates Student).' 
                  : 'Sign in as Teacher with email kb@gmail.com and password Teacher@123.'}
              </p>
            </div>
          )}

          {/* Error notifications */}
          {error && (
            <div className="p-4 rounded-xl bg-brand-red-50 dark:bg-brand-red-950/20 border border-brand-red-200 dark:border-brand-red-800/50 text-xs text-brand-red-650 flex gap-2 items-center text-left">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Info notifications */}
          {infoMsg && (
            <div className="p-4 rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/50 text-xs text-green-700 dark:text-green-400 flex gap-2 items-center text-left">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* Render Active Login Method form */}
          {loginMethod === 'student' ? (
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-4 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-sm shadow-md shadow-brand-blue-500/15 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50"
            >
              {/* Google Icon SVG */}
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#ffffff"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#ffffff" opacity="0.8"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#ffffff" opacity="0.7"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#ffffff" opacity="0.9"/>
              </svg>
              {loading ? <span>Connecting...</span> : <span>Log In with Google</span>}
            </button>
          ) : (
            <form onSubmit={handlePasswordLogin} className="space-y-4 text-left">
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
                  className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900 focus:outline-none focus:border-brand-blue-500 transition-all text-sm font-sans"
                  placeholder="kb@gmail.com"
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-brand-blue-600" />
                  <span>Password</span>
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900 focus:outline-none focus:border-brand-blue-500 transition-all text-sm font-sans"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-sm shadow-md shadow-brand-blue-500/15 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Log In with Password</span>}
              </button>
            </form>
          )}

          {/* Sandbox Role Picker Dashboard Bypass */}
          {isSandbox && (
            <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
                Sandbox Quick Login
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => simulateLoginAs('student')}
                  className="py-2.5 rounded-lg bg-brand-blue-50 hover:bg-brand-blue-100 text-brand-blue-700 font-bold text-xs border border-brand-blue-200/50 cursor-pointer transition-all"
                >
                  Student
                </button>
                <button
                  onClick={() => simulateLoginAs('teacher')}
                  className="py-2.5 rounded-lg bg-brand-red-50 hover:bg-brand-red-100 text-brand-red-700 font-bold text-xs border border-brand-red-200/50 cursor-pointer transition-all"
                >
                  Teacher
                </button>
                <button
                  onClick={() => simulateLoginAs('admin')}
                  className="py-2.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs border border-slate-350 cursor-pointer transition-all"
                >
                  Admin
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
