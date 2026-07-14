'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { Profile, UserRole } from '@/types';

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  isSandbox: boolean;
  loginWithGoogle: () => Promise<{ error: any }>;
  sendOtp: (phone: string) => Promise<{ success: boolean; error: any }>;
  verifyOtp: (phone: string, token: string) => Promise<{ success: boolean; error: any }>;
  logout: () => Promise<void>;
  simulateLoginAs: (role: UserRole) => void;
  updateProfileState: (updated: Profile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Local Storage keys for mock database state
const STORAGE_KEYS = {
  USER: 'eguru_sandbox_user',
  PROFILE: 'eguru_sandbox_profile',
  ENROLLMENTS: 'eguru_sandbox_enrollments',
  COURSES: 'eguru_sandbox_courses',
  SUBJECTS: 'eguru_sandbox_subjects',
  CHAPTERS: 'eguru_sandbox_chapters',
  LIVE_CLASSES: 'eguru_sandbox_live_classes',
  NOTIFICATIONS: 'eguru_sandbox_notifications',
};

// Initial Mock Database setup
const initializeMockDb = () => {
  if (typeof window === 'undefined') return;

  // Migration logic for old/short course IDs in local storage:
  const cachedCoursesStr = localStorage.getItem(STORAGE_KEYS.COURSES);
  if (cachedCoursesStr) {
    try {
      const parsed = JSON.parse(cachedCoursesStr);
      if (parsed.some((c: any) => c.id === 'c1' || c.id === 'c2')) {
        localStorage.removeItem(STORAGE_KEYS.COURSES);
        localStorage.removeItem(STORAGE_KEYS.ENROLLMENTS);
        localStorage.removeItem(STORAGE_KEYS.PROFILE);
        localStorage.removeItem(STORAGE_KEYS.USER);
        localStorage.removeItem('eguru_sandbox_users');
      }
    } catch (e) {
      // ignore
    }
  }

  if (!localStorage.getItem(STORAGE_KEYS.ENROLLMENTS)) {
    const defaultEnrollments = [
      { id: 'enr1', student_id: 'u_student', course_id: 'c2222222-2222-2222-2222-222222222222', semester_id: 'sem1', status: 'active', payment_status: 'verified', payment_method: 'esewa', payment_reference: 'TXN82746' },
      { id: 'enr2', student_id: 'st_2', course_id: 'c3333333-3333-3333-3333-333333333333', semester_id: 'sem1', status: 'active', payment_status: 'pending', payment_method: 'khalti', payment_reference: 'TXN98214' },
      { id: 'enr3', student_id: 'st_3', course_id: 'bbs-stream', semester_id: 'sem1', status: 'suspended', payment_status: 'unpaid', payment_method: '', payment_reference: '' }
    ];
    localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify(defaultEnrollments));
  }

  if (!localStorage.getItem('eguru_sandbox_users')) {
    const defaultUsers = [
      { id: 'u_student', full_name: 'Sujal Shrestha', phone: '9800000001', email: 'student@eguru.com', role: 'student', status: 'active', joined: '2026-07-01', address: 'Baneshwor, Kathmandu', college_name: 'Apex College', study_details: 'BBA 1st Semester', is_onboarded: true },
      { id: 'u_teacher', full_name: 'Kushal Basnet', phone: '9800000002', email: 'teacher@eguru.com', role: 'teacher', status: 'active', joined: '2026-06-15' },
      { id: 'st_2', full_name: 'Bipul Karki', phone: '9812345678', email: 'bipul@gmail.com', role: 'student', status: 'active', joined: '2026-07-03', address: 'Lalitpur, Nepal', college_name: 'NCC College', study_details: 'BIM 1st Semester', is_onboarded: true },
      { id: 'st_3', full_name: 'Alisha Thapa', phone: '9876543210', email: 'alisha@outlook.com', role: 'student', status: 'suspended', joined: '2026-07-05', address: 'Bhaktapur, Nepal', college_name: 'Shanker Dev College', study_details: 'BBS 1st Year', is_onboarded: true },
    ];
    localStorage.setItem('eguru_sandbox_users', JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem(STORAGE_KEYS.COURSES)) {
    const defaultCourses = [
      { id: 'c1111111-1111-1111-1111-111111111111', name: '+2 Management', description: 'Grade 11 & 12 Management board exams prep.', thumbnail: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=500&auto=format&fit=crop&q=60' },
      { id: 'c2222222-2222-2222-2222-222222222222', name: 'BBA', description: 'Bachelor of Business Administration curriculum classes.', thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=60' },
      { id: 'bbs-stream', name: 'BBS', description: 'Bachelor of Business Studies degree reference coaching.', thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&auto=format&fit=crop&q=60' },
      { id: 'bbm-stream', name: 'BBM', description: 'Bachelor of Business Management tutorials.', thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&auto=format&fit=crop&q=60' },
      { id: 'c3333333-3333-3333-3333-333333333333', name: 'BIM', description: 'Bachelor of Information Management tech-business courses.', thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&auto=format&fit=crop&q=60' },
      { id: 'bbabi-stream', name: 'BBA BI', description: 'BBA in Banking and Insurance core topics.', thumbnail: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=60' },
      { id: 'bbaf-stream', name: 'BBA F', description: 'BBA in Finance specialized coaching modules.', thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&auto=format&fit=crop&q=60' },
    ];
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(defaultCourses));
  }

  if (!localStorage.getItem(STORAGE_KEYS.SUBJECTS)) {
    const defaultSubjects = [
      { id: 's1', semester_id: 'sem1', teacher_id: 't1', name: 'Financial Accounting', description: 'Principles and balance sheets analytics.' },
      { id: 's2', semester_id: 'sem1', teacher_id: 't1', name: 'Business Statistics', description: 'Data variance, analysis, and probability.' },
      { id: 's3', semester_id: 'sem1', teacher_id: 't1', name: 'Microeconomics', description: 'Market mechanics, demand and supply elasticities.' },
      { id: 's4', semester_id: 'sem2', teacher_id: 't1', name: 'Business Finance', description: 'Corporate funding and capital structure.' },
    ];
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(defaultSubjects));
  }

  if (!localStorage.getItem(STORAGE_KEYS.CHAPTERS)) {
    const defaultChapters = [
      { id: 'ch1', subject_id: 's1', chapter_name: 'Chapter 1: Introduction to Accounting', description: 'Overview of double entry booking, ledgers, and transactions.', notes_drive_link: 'https://drive.google.com', pdf_link: '#', order_no: 1 },
      { id: 'ch2', subject_id: 's1', chapter_name: 'Chapter 2: Journal & Ledger accounts', description: 'Recording cash, accounts receivables, and matching entries.', notes_drive_link: 'https://drive.google.com', pdf_link: '#', order_no: 2 },
      { id: 'ch3', subject_id: 's2', chapter_name: 'Chapter 1: Describing Data', description: 'Frequency distributions, histogram graphs, and averages.', notes_drive_link: 'https://drive.google.com', pdf_link: '#', order_no: 1 },
    ];
    localStorage.setItem(STORAGE_KEYS.CHAPTERS, JSON.stringify(defaultChapters));
  }

  if (!localStorage.getItem(STORAGE_KEYS.LIVE_CLASSES)) {
    const defaultLiveClasses = [
      { id: 'lc1', subject_id: 's1', zoom_link: 'https://zoom.us/j/123456789', title: 'Financial Accounting Live Session', date: new Date().toISOString().split('T')[0], time: '18:00', status: 'Live Now' },
      { id: 'lc2', subject_id: 's2', zoom_link: 'https://zoom.us/j/987654321', title: 'Statistics Q&A Seminar', date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '14:30', status: 'Upcoming' },
    ];
    localStorage.setItem(STORAGE_KEYS.LIVE_CLASSES, JSON.stringify(defaultLiveClasses));
  }

  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    const defaultNotifications = [
      { id: 'n1', title: 'Live Class Started', message: 'Financial Accounting is Live Now! Click My Courses -> Financial Accounting -> Join Zoom.', role: 'student', created_at: new Date().toISOString() },
      { id: 'n2', title: 'Notes Updated', message: 'Kushal Basnet has uploaded Google Drive notes for Business Statistics Chapter 1.', role: 'all', created_at: new Date(Date.now() - 3600000).toISOString() },
    ];
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(defaultNotifications));
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSandbox, setIsSandbox] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
      initializeMockDb();
      if (typeof window !== 'undefined') {
        localStorage.removeItem('eguru_force_sandbox');
      }
      const configured = isSupabaseConfigured();
      setIsSandbox(!configured);

      if (configured) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            setUser(session.user);
            const { data } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();
            setProfile(data);
          }
        } catch (e) {
          console.error('Error fetching Supabase session:', e);
        }
      } else {
        // Retrieve local sandbox session if any
        const cachedUser = localStorage.getItem(STORAGE_KEYS.USER);
        const cachedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
        if (cachedUser && cachedProfile) {
          setUser(JSON.parse(cachedUser));
          setProfile(JSON.parse(cachedProfile));
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const loginWithGoogle = async () => {
    if (isSandbox) {
      // Simulate Google auth as a Student
      simulateLoginAs('student');
      return { error: null };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    return { error };
  };

  const sendOtp = async (phone: string) => {
    if (isSandbox) {
      // Allow any phone starting with 98 for OTP
      if (phone.trim().length >= 10) {
        return { success: true, error: null };
      }
      return { success: false, error: 'Invalid phone number format. Use a 10-digit number.' };
    }
    const { data, error } = await supabase.auth.signInWithOtp({ phone });
    return { success: !error, error };
  };

  const verifyOtp = async (phone: string, token: string) => {
    if (isSandbox) {
      if (token === '123456' || token === '111111') {
        // Detect role from phone number if matching mock
        let role: UserRole = 'student';
        let fullName = 'Sujal Shrestha';
        if (phone.includes('3')) {
          role = 'admin';
          fullName = 'Anish Adhikari';
        } else if (phone.includes('2')) {
          role = 'teacher';
          fullName = 'Kushal Basnet';
        }
        
        const mockUser = { id: `u_${role}`, email: `${role}@eguru.com`, phone };
        const mockProfile: Profile = {
          id: mockUser.id,
          role,
          full_name: fullName,
          phone,
          email: mockUser.email,
          avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${role}`,
          created_at: new Date().toISOString(),
        };

        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(mockProfile));
        
        setUser(mockUser);
        setProfile(mockProfile);

        // Redirect based on role
        if (role === 'student') router.push('/dashboard');
        else if (role === 'teacher') router.push('/teacher');
        else if (role === 'admin') router.push('/admin');

        return { success: true, error: null };
      }
      return { success: false, error: 'Incorrect OTP code. Try "123456".' };
    }

    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });

    if (error) return { success: false, error: error.message };

    if (data.user) {
      setUser(data.user);
      // Fetch role profile
      const { data: pData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      
      setProfile(pData);
      
      const role = pData?.role || 'student';
      if (role === 'student') router.push('/dashboard');
      else if (role === 'teacher') router.push('/teacher');
      else if (role === 'admin') router.push('/admin');
    }

    return { success: true, error: null };
  };

  const simulateLoginAs = (role: UserRole) => {
    localStorage.setItem('eguru_force_sandbox', 'true');
    setIsSandbox(true);
    let fullName = 'Sujal Shrestha';
    let phone = '9800000001';
    if (role === 'teacher') {
      fullName = 'Kushal Basnet';
      phone = '9800000002';
    } else if (role === 'admin') {
      fullName = 'Anish Adhikari';
      phone = '9800000003';
    }

    const mockUser = { id: `u_${role}`, email: `${role}@eguru.com`, phone };
    const mockProfile: Profile = {
      id: mockUser.id,
      role,
      full_name: fullName,
      phone,
      email: mockUser.email,
      avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${role}`,
      created_at: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(mockProfile));

    setUser(mockUser);
    setProfile(mockProfile);

    if (role === 'student') router.push('/dashboard');
    else if (role === 'teacher') router.push('/teacher');
    else if (role === 'admin') router.push('/admin');
  };

  const updateProfileState = (updated: Profile) => {
    setProfile(updated);
    if (isSandbox) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
    }
  };

  const logout = async () => {
    localStorage.removeItem('eguru_force_sandbox');
    if (isSandbox) {
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
    } else {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isSandbox,
        loginWithGoogle,
        sendOtp,
        verifyOtp,
        logout,
        simulateLoginAs,
        updateProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
