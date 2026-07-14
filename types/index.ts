export type UserRole = 'student' | 'teacher' | 'admin';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone?: string;
  email?: string;
  avatar_url?: string;
  address?: string;
  college_name?: string;
  study_details?: string;
  is_onboarded?: boolean;
  created_at: string;
}

export interface Course {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  created_at: string;
}

export interface Semester {
  id: string;
  course_id: string;
  semester_name: string;
}

export interface Subject {
  id: string;
  semester_id: string;
  teacher_id: string | null;
  name: string;
  description: string;
}

export interface Chapter {
  id: string;
  subject_id: string;
  chapter_name: string;
  description: string;
  notes_drive_link?: string;
  pdf_link?: string;
  order_no: number;
}

export interface LiveClass {
  id: string;
  subject_id: string;
  zoom_link: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS or HH:MM
  status: 'Live Now' | 'Upcoming' | 'Ended';
}

export interface StudentEnrollment {
  id: string;
  student_id: string;
  course_id: string;
  semester_id: string;
  status: 'active' | 'completed' | 'suspended';
  created_at: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  role: 'student' | 'teacher' | 'admin' | 'all';
  created_at: string;
}
