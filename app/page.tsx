'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/auth-context';
import {
  BookOpen,
  Video,
  FileText,
  CheckCircle,
  HelpCircle,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Menu,
  X,
  Award,
  Sparkles,
  Users,
  Clock,
  ExternalLink,
  Lock,
  ChevronDown,
  Sun,
  Moon
} from 'lucide-react';

export default function LandingPage() {
  const { user, profile, isSandbox, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setContactForm({ name: '', email: '', message: '' });
      }, 3000);
    }
  };

  const courses = [
    { id: 'c1111111-1111-1111-1111-111111111111', name: '+2 Management', desc: 'Comprehensive preparation for NEB Grade 11 & 12 Management board exams with active tutorials.', img: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=80' },
    { id: 'c2222222-2222-2222-2222-222222222222', name: 'BBA', desc: 'Bachelor of Business Administration preparation covering accounting, finance, and organizational behavior.', img: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80' },
    { id: 'bbs-stream', name: 'BBS', desc: 'Bachelor of Business Studies course guides, case study analysis, and exam solution banks.', img: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80' },
    { id: 'bbm-stream', name: 'BBM', desc: 'Bachelor of Business Management syllabus breakdown with key conceptual frameworks.', img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80' },
    { id: 'c3333333-3333-3333-3333-333333333333', name: 'BIM', desc: 'Bachelor of Information Management merging computer programming, database design, and business admin.', img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80' },
    { id: 'bbabi-stream', name: 'BBA BI', desc: 'BBA in Banking & Insurance. Dive into risk management, commercial banking, and investment portfolio structures.', img: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600&auto=format&fit=crop&q=80' },
    { id: 'bbaf-stream', name: 'BBA F', desc: 'BBA in Finance. Deep focus on corporate valuation, financial modeling, and asset markets.', img: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&auto=format&fit=crop&0=80' },
  ];

  const faqs = [
    { q: 'How do I log in to EGURU classes?', a: 'EGURU utilizes passwordless login. You can log in securely using Google Auth or Phone OTP (verification code sent via SMS). There are no passwords to remember.' },
    { q: 'Do I need a separate Zoom account to join live classes?', a: 'No, you do not need to sign in or have a premium Zoom account. When a class is live, clicking the "Live Now" button on your student portal will launch Zoom directly, bypassing login or configuration blocks.' },
    { q: 'Where can I access lecture notes and assignments?', a: 'Notes are hosted securely on Google Drive and linked in PDF format. Teachers update these links directly. Once updated, they are instantly available on your subject detail dashboard.' },
    { q: 'Can I study on my mobile phone?', a: 'Yes! The EGURU web application is fully responsive. It works flawlessly on iPhones, Android devices, tablets, laptops, and desktop computers.' },
    { q: 'Is there a sandbox to preview dashboard features?', a: 'Yes, if you do not have Supabase credentials set up, EGURU automatically launches in sandbox mode. You can log in using phone numbers ending in "1" for Student, "2" for Teacher, or "3" for Admin, with code 123456.' },
  ];

  // Dashboard routing helper
  const getDashboardLink = () => {
    if (!profile) return '/login';
    if (profile.role === 'admin') return '/admin';
    if (profile.role === 'teacher') return '/teacher';
    return '/dashboard';
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Sandbox / Demo Banner */}
      {isSandbox && (
        <div className="bg-brand-blue-800 text-white text-xs py-2 px-4 text-center border-b border-white/10 flex items-center justify-center flex-wrap gap-2 animate-fade-in z-50">
          <span className="font-semibold bg-brand-red-600 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">Sandbox Mode</span>
          <span>Database not connected. Test roles using OTP code <strong className="underline text-yellow-300">123456</strong> with:</span>
          <div className="flex gap-3 font-mono text-[11px] justify-center mt-1 sm:mt-0">
            <span>Student: <strong className="text-yellow-300">9800000001</strong></span>
            <span>Teacher: <strong className="text-yellow-300">9800000002</strong></span>
            <span>Admin: <strong className="text-yellow-300">9800000003</strong></span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-nav shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-3 group">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden border-2 border-brand-blue-600 shadow-md bg-white p-0.5 flex items-center justify-center">
                  <Image
                    src="/logo/logo.jpg"
                    alt="EGURU Logo"
                    width={44}
                    height={44}
                    className="object-contain"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold tracking-tight text-brand-blue-700 dark:text-brand-blue-500">EGURU</span>
                  <span className="text-[10px] text-brand-red-600 font-bold uppercase tracking-widest leading-none">Nepal</span>
                </div>
              </Link>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#about" className="text-sm font-medium hover:text-brand-blue-600 transition-colors">About Us</a>
              <a href="#courses" className="text-sm font-medium hover:text-brand-blue-600 transition-colors">Courses</a>
              <a href="#features" className="text-sm font-medium hover:text-brand-blue-600 transition-colors">Live Learning</a>
              <a href="#faq" className="text-sm font-medium hover:text-brand-blue-600 transition-colors">FAQ</a>
              <a href="#contact" className="text-sm font-medium hover:text-brand-blue-600 transition-colors">Contact</a>

              {user ? (
                <div className="flex items-center gap-4">
                  <Link
                    href={getDashboardLink()}
                    className="px-5 py-2.5 rounded-full bg-brand-blue-600 text-white font-medium text-sm hover:bg-brand-blue-700 transition-all shadow-md shadow-brand-blue-500/20 flex items-center gap-2 hover:scale-[1.02]"
                  >
                    <span>My Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => logout()}
                    className="text-xs text-slate-500 hover:text-brand-red-600 transition-colors cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-6 py-2.5 rounded-full bg-brand-blue-600 text-white font-semibold text-sm hover:bg-brand-blue-700 transition-all shadow-md shadow-brand-blue-500/20 hover:scale-[1.02] flex items-center gap-2"
                >
                  <span>Enroll Now</span>
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                </Link>
              )}

              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-full hover:bg-slate-105 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all cursor-pointer flex items-center justify-center shrink-0"
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-card border-x-0 border-t border-b py-4 px-6 flex flex-col space-y-4 shadow-xl">
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-base font-medium py-1">About Us</a>
            <a href="#courses" onClick={() => setMobileMenuOpen(false)} className="text-base font-medium py-1">Courses</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-base font-medium py-1">Live Learning</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="text-base font-medium py-1">FAQ</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="text-base font-medium py-1">Contact</a>
            
            <button
              onClick={() => {
                toggleTheme();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 py-2 text-base font-medium text-left text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-5 h-5 text-slate-500" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-5 h-5 text-yellow-500" />
                  <span>Light Mode</span>
                </>
              )}
            </button>

            <hr className="border-slate-200 dark:border-slate-800" />
            {user ? (
              <>
                <Link
                  href={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-5 py-3 rounded-full bg-brand-blue-600 text-white font-medium text-center shadow-md flex items-center justify-center gap-2"
                >
                  <span>My Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-center py-2 text-brand-red-600 font-semibold cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="px-5 py-3 rounded-full bg-brand-blue-600 text-white font-semibold text-center shadow-md flex items-center justify-center gap-2"
              >
                <span>Enroll Now</span>
                <Sparkles className="w-4 h-4 text-yellow-300" />
              </Link>
            )}
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <header className="relative bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-10 pb-20 overflow-hidden flex-1 flex items-center">
        {/* Abstract Background Blobs */}
        <div className="absolute top-1/4 -left-36 w-96 h-96 rounded-full bg-brand-blue-500/10 blur-3xl" />
        <div className="absolute bottom-1/4 -right-36 w-96 h-96 rounded-full bg-brand-red-500/10 blur-3xl" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Details */}
            <div className="lg:col-span-7 flex flex-col space-y-6 text-center lg:text-left">
              <div className="inline-flex self-center lg:self-start items-center gap-2 bg-brand-blue-50 dark:bg-brand-blue-900/30 px-4 py-1.5 rounded-full border border-brand-blue-100 dark:border-brand-blue-800/40">
                <Sparkles className="w-4 h-4 text-brand-blue-600" />
                <span className="text-xs font-semibold text-brand-blue-700 dark:text-brand-blue-400">Nepal's Modern Online Learning Platform</span>
              </div>
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none">
                <span className="block text-slate-800 dark:text-white mb-2">From Zero</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-brand-blue-600 via-brand-blue-700 to-brand-red-500">To Hero</span>
              </h1>
              <p className="max-w-2xl mx-auto lg:mx-0 text-lg sm:text-xl text-slate-600 dark:text-slate-300 font-light leading-relaxed">
                Empower your academic journey with live classrooms, detailed PDF notes, active assignments, and professional teachers. Expert-led prep for management exams.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                <Link
                  href="/login"
                  className="px-8 py-4 rounded-full bg-brand-blue-600 text-white font-semibold shadow-lg shadow-brand-blue-500/30 hover:bg-brand-blue-700 hover:scale-[1.03] transition-all flex items-center justify-center gap-2 group"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#courses"
                  className="px-8 py-4 rounded-full bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 font-semibold border border-slate-200 dark:border-slate-750 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:scale-[1.03] transition-all flex items-center justify-center gap-2"
                >
                  Browse Courses
                </a>
              </div>
              
              {/* Stats badges */}
              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-2xl sm:text-3xl font-extrabold text-brand-blue-600">10k+</span>
                  <span className="text-xs text-slate-500 font-medium">Active Students</span>
                </div>
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-2xl sm:text-3xl font-extrabold text-brand-red-500">98%</span>
                  <span className="text-xs text-slate-500 font-medium">Success Rate</span>
                </div>
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-700 dark:text-slate-200">50+</span>
                  <span className="text-xs text-slate-500 font-medium">Expert Teachers</span>
                </div>
              </div>
            </div>

            {/* Illustration */}
            <div className="lg:col-span-5 relative flex justify-center items-center">
              <div className="relative w-full max-w-md animate-float">
                {/* Decorative gradients */}
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-blue-600 to-brand-red-500 rounded-3xl rotate-6 scale-95 opacity-20 blur-xl" />
                
                {/* Core illustration layout glassmorphism */}
                <div className="relative glass-card p-6 rounded-3xl shadow-2xl flex flex-col space-y-6 bg-white/70 dark:bg-slate-900/60">
                  <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-brand-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-400" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    </div>
                    <span className="text-xs font-semibold text-slate-400">eguru_live_classroom.exe</span>
                  </div>

                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
                    <Image
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=80"
                      alt="Student learning online"
                      fill
                      className="object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                    
                    {/* Live indicator badge */}
                    <div className="absolute top-3 left-3 bg-brand-red-600 text-white font-bold text-[10px] px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      Live Now
                    </div>
                    
                    {/* Presentation Overlay */}
                    <div className="absolute bottom-3 left-3 right-3 text-white flex flex-col">
                      <span className="text-xs font-semibold text-brand-blue-300">Financial Accounting II</span>
                      <span className="text-sm font-bold truncate">Chapter 2: Ledger Posting & Adjustments</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-brand-blue-50/50 dark:bg-brand-blue-950/20 p-3 rounded-xl border border-brand-blue-100/30 flex items-center gap-3">
                      <Video className="w-5 h-5 text-brand-blue-600" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold">Zoom Link</span>
                        <span className="text-[10px] text-slate-400 truncate">1-Click Launch</span>
                      </div>
                    </div>
                    <div className="bg-brand-red-50/50 dark:bg-brand-red-950/20 p-3 rounded-xl border border-brand-red-100/30 flex items-center gap-3">
                      <FileText className="w-5 h-5 text-brand-red-500" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold">G-Drive Notes</span>
                        <span className="text-[10px] text-slate-400">PDFs available</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50 flex items-center gap-3 justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-bold text-sm">
                        KB
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-bold">Kushal Basnet</span>
                        <span className="text-[10px] text-slate-400">Senior Faculty Lecturer</span>
                      </div>
                    </div>
                    <span className="bg-green-150 dark:bg-green-950/30 text-green-700 dark:text-green-400 text-[10px] px-2 py-0.5 rounded-full border border-green-200/30 font-semibold">Online</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* About Section */}
      <section id="about" className="py-20 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold text-brand-red-600 uppercase tracking-widest">About EGURU</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white">
              Revolutionizing Online Learning in Nepal
            </p>
            <div className="w-16 h-1 bg-brand-blue-600 mx-auto rounded-full" />
            <p className="text-slate-500 dark:text-slate-400 font-light leading-relaxed pt-2">
              EGURU is a dedicated portal aiming to bridge educational gaps by presenting highly interactive management curriculum tools. We focus on simplicity, responsiveness, and direct availability of syllabus components.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/50 space-y-4 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-blue-50 dark:bg-brand-blue-900/30 text-brand-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Direct Live Sessions</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Connect directly with your instructor on Zoom with a single click. No extra sign-ins, landing pages, or validation codes needed.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/50 space-y-4 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-red-50 dark:bg-brand-red-900/30 text-brand-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Synced Drive Notes</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Never miss lecture details. Browse synced Google Drive links, download official lecture PDFs, and keep course materials organized by semester.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/50 space-y-4 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-850 text-slate-700 dark:text-slate-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Management Specialists</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Curriculum tailored specifically for Nepal’s +2 Management, BBA, BBS, BBM, BIM, BBA BI, and BBA F course boards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-20 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold text-brand-blue-600 uppercase tracking-widest">Our Curriculum</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white">
              Explore Academic Streams
            </p>
            <div className="w-16 h-1 bg-brand-red-600 mx-auto rounded-full" />
            <p className="text-slate-500 dark:text-slate-400 font-light pt-2">
              Select your course of study and find the perfect semester breakdown. From foundational concepts to professional skills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course) => (
              <div key={course.id} className="group relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all border border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900">
                <div className="relative aspect-video bg-slate-100 overflow-hidden">
                  <img
                    src={course.img}
                    alt={course.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
                  <span className="absolute bottom-4 left-4 font-bold text-white text-lg bg-brand-blue-600/80 px-3 py-1 rounded backdrop-blur-sm shadow-sm">
                    {course.name}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light">
                    {course.desc}
                  </p>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-brand-blue-600 text-brand-blue-700 dark:text-brand-blue-400 text-sm font-semibold hover:bg-brand-blue-600 hover:text-white transition-all w-full text-center"
                  >
                    <span>View Curriculum</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Learning Section */}
      <section id="features" className="py-20 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Image Illustration */}
            <div className="relative order-2 lg:order-1 flex justify-center">
              <div className="relative w-full max-w-md">
                <div className="absolute inset-0 bg-brand-blue-600/10 rounded-3xl -rotate-3 scale-98 blur-lg" />
                <div className="glass-card p-6 rounded-3xl shadow-xl space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
                  <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Live Zoom Broadcast</span>
                    <div className="flex items-center gap-1.5 bg-brand-red-50 dark:bg-brand-red-950/20 text-brand-red-600 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-red-600 animate-pulse" />
                      Live Now
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-bold">
                        Z
                      </div>
                      <div>
                        <h4 className="text-sm font-bold">Business Statistics Seminar</h4>
                        <p className="text-xs text-slate-400">Class link is ready for deployment</p>
                      </div>
                    </div>
                    <button className="w-full py-3 rounded-xl bg-brand-blue-600 text-white font-semibold text-sm hover:bg-brand-blue-700 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-brand-blue-500/10">
                      <ExternalLink className="w-4 h-4" />
                      Launch Zoom Session
                    </button>
                  </div>
                  <div className="text-xs text-slate-400 text-center font-light leading-relaxed px-4">
                    "When student clicks, Zoom meeting opens directly. No login screen or redundant configurations required."
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Text */}
            <div className="space-y-6 order-1 lg:order-2">
              <h2 className="text-xs font-bold text-brand-red-600 uppercase tracking-widest">Key Integration</h2>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white">
                One-Click Zoom Live Classes
              </h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-light">
                We value your study time. The Live Class indicator alerts students instantly when a class is in session. By tapping the launch trigger, the native Zoom application responds and establishes connection. There are no confirmation filters.
              </p>
              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200">No login hurdles</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-light">Students join straight using the meeting link configured by the teacher.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200">Dynamic Status Control</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-light">Meeting status toggles in real-time between Live Now, Upcoming, or Ended.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold text-brand-red-600 uppercase tracking-widest">Simplicity</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white">
              How EGURU Works
            </p>
            <div className="w-16 h-1 bg-brand-blue-600 mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center space-y-3 p-4">
              <div className="w-12 h-12 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-bold text-lg mx-auto shadow-md">
                1
              </div>
              <h4 className="font-bold">Register / Login</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">Secure Phone OTP or instant Google Account sync.</p>
            </div>

            <div className="text-center space-y-3 p-4">
              <div className="w-12 h-12 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-bold text-lg mx-auto shadow-md">
                2
              </div>
              <h4 className="font-bold">Enroll in Stream</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">Select from NEB Management, BBA, BBS, BIM, BBM streams.</p>
            </div>

            <div className="text-center space-y-3 p-4">
              <div className="w-12 h-12 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-bold text-lg mx-auto shadow-md">
                3
              </div>
              <h4 className="font-bold">Join Live Classes</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">Tap Zoom class triggers to attend webinars instantly.</p>
            </div>

            <div className="text-center space-y-3 p-4">
              <div className="w-12 h-12 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-bold text-lg mx-auto shadow-md">
                4
              </div>
              <h4 className="font-bold">Download Material</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">Get Google Drive note links and download PDFs instantly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-white dark:bg-slate-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-xs font-bold text-brand-red-600 uppercase tracking-widest">Got Questions?</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white">
              Frequently Asked Questions
            </p>
            <div className="w-16 h-1 bg-brand-blue-600 mx-auto rounded-full" />
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-slate-200 dark:border-slate-850 rounded-xl overflow-hidden hover:border-slate-350 dark:hover:border-slate-750 transition-all bg-slate-50/50 dark:bg-slate-900/30"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full py-5 px-6 flex justify-between items-center font-bold text-left text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <span className="text-base flex gap-3 items-center">
                    <HelpCircle className="w-5 h-5 text-brand-blue-600 shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-light leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Contact details */}
            <div className="lg:col-span-5 space-y-6 flex flex-col justify-center">
              <h2 className="text-xs font-bold text-brand-red-600 uppercase tracking-widest">Connect</h2>
              <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">Get in Touch with Us</h3>
              <p className="text-slate-500 dark:text-slate-400 font-light leading-relaxed">
                Have inquiries about enrollment structures, corporate training packages, or course additions? Send us a message, and our staff will respond within 24 hours.
              </p>
              
              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-blue-50 dark:bg-brand-blue-900/20 text-brand-blue-600 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs text-slate-400 font-semibold uppercase">Email Us</h5>
                    <p className="text-sm font-bold">info@eguru.edu.np</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-red-50 dark:bg-brand-red-900/20 text-brand-red-600 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs text-slate-400 font-semibold uppercase">Call Support</h5>
                    <p className="text-sm font-bold">+977 1 4543210 / 9801234567</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-350 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs text-slate-400 font-semibold uppercase">Visit Campus</h5>
                    <p className="text-sm font-bold">Putalisadak, Kathmandu, Nepal</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-md">
              <h4 className="text-xl font-bold text-slate-850 dark:text-white mb-6">Send Message</h4>
              {submitted ? (
                <div className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 p-6 rounded-2xl border border-green-200/50 flex flex-col items-center text-center space-y-2">
                  <CheckCircle className="w-12 h-12 text-green-500 animate-pulse" />
                  <h4 className="font-bold text-lg">Thank You!</h4>
                  <p className="text-sm font-light">Your inquiry has been successfully sent. We will contact you soon.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col space-y-2">
                      <label className="text-xs font-semibold text-slate-500">Your Name</label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="flex flex-col space-y-2">
                      <label className="text-xs font-semibold text-slate-500">Email Address</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-brand-blue-500 transition-all text-sm"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <label className="text-xs font-semibold text-slate-500">Your Message</label>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-brand-blue-500 transition-all text-sm resize-none"
                      placeholder="Hi, I am interested in enrolling for the BBA course program..."
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-4 rounded-xl bg-brand-blue-600 text-white font-bold text-sm shadow-md hover:bg-brand-blue-700 transition-all cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-white p-0.5 flex items-center justify-center border border-slate-800">
                  <Image
                    src="/logo/logo.jpg"
                    alt="EGURU Logo"
                    width={36}
                    height={36}
                    className="object-contain"
                  />
                </div>
                <span className="text-lg font-bold tracking-tight text-white">EGURU</span>
              </div>
              <p className="text-xs font-light leading-relaxed">
                Nepal's modern online learning platform. From Zero to Hero in professional management streams.
              </p>
              <div className="text-[10px] text-brand-red-500 font-bold uppercase tracking-wider">
                Tagline: "From Zero To Hero"
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Academics</h4>
              <ul className="space-y-2 text-xs font-light">
                <li><Link href="/login" className="hover:text-white transition-colors">+2 Management</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">BBA / BBS Reference</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">BIM / BBM Syllabus</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">BBA BI & BBA Finance</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">EGURU Platform</h4>
              <ul className="space-y-2 text-xs font-light">
                <li><a href="#about" className="hover:text-white transition-colors">About Portal</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Live Lectures</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">Questions Database</a></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Enroll Portal</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Developer Admin</h4>
              <ul className="space-y-2 text-xs font-light">
                {isSandbox && (
                  <li>
                    <span className="text-brand-red-500 font-semibold bg-brand-red-950/20 px-2 py-0.5 rounded text-[10px]">
                      Sandbox Mode Active
                    </span>
                  </li>
                )}
                <li>
                  <Link href="/login" className="text-brand-blue-400 hover:underline">
                    Access Portal Login
                  </Link>
                </li>
                <li><span className="text-[10px] text-slate-500">Built using Next.js 15 & Supabase</span></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-xs font-light flex flex-col sm:flex-row justify-between items-center gap-4">
            <span>&copy; {new Date().getFullYear()} EGURU Learning Platform. All rights reserved.</span>
            <span>Putalisadak, Kathmandu, Nepal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
