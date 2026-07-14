'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import {
  LayoutDashboard,
  BookOpen,
  FolderKanban,
  Video,
  FileText,
  User,
  Settings as SettingsIcon,
  LogOut,
  Bell,
  Menu,
  X,
  Search,
  CheckCircle2,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, isSandbox, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const getActiveTheme = () => {
        const storedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        return storedTheme === 'dark' || (!storedTheme && prefersDark) ? 'dark' : 'light';
      };

      const activeTheme = getActiveTheme();
      setTheme(activeTheme);
      
      if (activeTheme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      }

      const observer = new MutationObserver(() => {
        const isDark = document.documentElement.classList.contains('dark');
        setTheme(isDark ? 'dark' : 'light');
      });

      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });

      return () => observer.disconnect();
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Role Guard and redirection
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (profile) {
        if (profile.role !== 'student') {
          // Redirect to appropriate dashboard if role is different
          if (profile.role === 'teacher') router.push('/teacher');
          else if (profile.role === 'admin') router.push('/admin');
        } else if (!profile.is_onboarded) {
          router.push('/onboarding');
        }
      }
    }
  }, [user, profile, loading]);

  // Load sandbox notifications
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('eguru_sandbox_notifications');
      if (cached) {
        setNotifications(JSON.parse(cached));
      }
    }
  }, [notificationsOpen]);

  if (loading || !user || (profile && profile.role !== 'student')) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-16 h-16 rounded-2xl bg-white p-1 flex items-center justify-center shadow-lg border animate-bounce">
            <Image src="/logo/logo.jpg" alt="EGURU Logo" width={56} height={56} className="object-contain" />
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            <div className="w-2 h-2 rounded-full bg-brand-blue-600 animate-ping" />
            <span>Loading EGURU Student Workspace...</span>
          </div>
        </div>
      </div>
    );
  }

  const sidebarLinks = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Courses', href: '/dashboard/courses', icon: BookOpen },
    { label: 'Live Classes', href: '/dashboard/live-classes', icon: Video },
    { label: 'Profile', href: '/dashboard/profile', icon: User },
    { label: 'Settings', href: '/dashboard/settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans">
      {/* Sandbox banner inside dashboard */}
      {isSandbox && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-brand-blue-600 text-white text-[11px] font-medium py-1.5 px-4 text-center flex items-center justify-center gap-2">
          <span>Sandbox Mode Active</span>
          <span className="opacity-75">|</span>
          <span>Logged in as Student: <strong>{profile?.full_name}</strong></span>
        </div>
      )}

      {/* Sidebar for Desktop */}
      <aside className={`hidden lg:flex flex-col w-64 fixed inset-y-0 left-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30 ${isSandbox ? 'pt-8' : ''}`}>
        {/* Brand */}
        <div className="h-20 flex items-center px-6 border-b border-slate-100 dark:border-slate-800">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border p-0.5 flex items-center justify-center">
              <Image src="/logo/logo.jpg" alt="Logo" width={32} height={32} className="object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-brand-blue-700 dark:text-brand-blue-500">EGURU</span>
              <span className="text-[8px] text-brand-red-600 font-bold uppercase tracking-widest leading-none">Student</span>
            </div>
          </Link>
        </div>

        {/* Links */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-brand-blue-600 text-white shadow-md shadow-brand-blue-500/15'
                    : 'text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-brand-blue-600'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout section */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => logout()}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-brand-red-600 hover:bg-brand-red-50 dark:hover:bg-brand-red-950/20 w-full text-left transition-all cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col lg:pl-64 min-w-0 ${isSandbox ? 'pt-8' : ''}`}>
        {/* Top Navbar */}
        <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-20 shadow-sm">
          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link href="/dashboard" className="flex items-center gap-2">
              <Image src="/logo/logo.jpg" alt="Logo" width={28} height={28} className="object-contain" />
              <span className="font-bold text-sm text-brand-blue-700">EGURU</span>
            </Link>
          </div>

          {/* Search bar (Desktop) */}
          <div className="hidden sm:flex relative max-w-xs w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search course materials..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-brand-blue-500 transition-all"
            />
          </div>

          {/* Actions & Profiles */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 transition-all cursor-pointer flex items-center justify-center shrink-0"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 relative cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-red-600 animate-pulse" />
                )}
              </button>

              {/* Notification drop */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 glass-card rounded-2xl shadow-xl py-4 z-50 border bg-white dark:bg-slate-900">
                  <div className="px-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider">Alerts</span>
                    {notifications.length > 0 && (
                      <span className="text-[10px] text-brand-blue-600 font-bold bg-brand-blue-50 dark:bg-brand-blue-950/20 px-2 py-0.5 rounded-full">
                        {notifications.length} New
                      </span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto pt-2 px-2 space-y-1">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400 font-light">
                        No notifications at the moment.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-all border border-transparent hover:border-slate-200/50">
                          <h5 className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-blue-600" />
                            {notif.title}
                          </h5>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-light leading-relaxed mt-1">
                            {notif.message}
                          </p>
                          <span className="text-[9px] text-slate-400 block mt-1.5">
                            {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-850">
              <div className="relative w-9 h-9 rounded-xl overflow-hidden border bg-slate-100 flex items-center justify-center font-bold text-brand-blue-700">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  profile?.full_name?.charAt(0) || 'S'
                )}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[120px]">
                  {profile?.full_name}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  {profile?.role}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic page contents */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Slide-over Mobile Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-64 max-w-xs bg-white dark:bg-slate-900 h-full flex flex-col shadow-2xl p-6 border-r border-slate-200 dark:border-slate-800">
            {/* Close button */}
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>

            {/* Branding logo */}
            <div className="flex items-center gap-3 pb-6 border-b border-slate-100 dark:border-slate-800 mb-6">
              <Image src="/logo/logo.jpg" alt="Logo" width={32} height={32} />
              <div className="flex flex-col text-left">
                <span className="text-base font-bold text-brand-blue-700">EGURU</span>
                <span className="text-[9px] text-brand-red-600 font-bold uppercase tracking-wider">Student</span>
              </div>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 space-y-1.5">
              {sidebarLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-brand-blue-600 text-white shadow-md'
                        : 'text-slate-600 dark:text-slate-350 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Logout button */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  logout();
                  setMobileSidebarOpen(false);
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-brand-red-600 hover:bg-brand-red-50 w-full text-left cursor-pointer"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
