-- ====================================================================
-- EGURU Database Seed Script
-- Run this in the Supabase SQL Editor AFTER users have logged in once.
-- ====================================================================

-- 1. SET UP USER ROLES
-- Note: When a user logs in for the first time via Google or Phone OTP, 
-- Supabase Auth automatically creates their account, and our trigger
-- handle_new_user() inserts their profile with the default role of 'student'.
-- Run these queries to change roles for your test accounts:

-- Update a profile to be a TEACHER:
-- UPDATE public.profiles 
-- SET role = 'teacher', full_name = 'Kushal Basnet'
-- WHERE phone = '+9779800000002'; -- Replace with your registered phone number

-- Update a profile to be an ADMIN:
-- UPDATE public.profiles 
-- SET role = 'admin', full_name = 'Anish Adhikari'
-- WHERE phone = '+9779800000003'; -- Replace with your registered phone number


-- 2. SEED SAMPLE COURSES
-- Run this to create the initial study streams:
INSERT INTO public.courses (id, name, description, thumbnail) VALUES
('c1111111-1111-1111-1111-111111111111', '+2 Management', 'Grade 11 & 12 Management board prep classes.', 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=500&auto=format&fit=crop&q=60'),
('c2222222-2222-2222-2222-222222222222', 'BBA', 'Bachelor of Business Administration core modules.', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=60'),
('c3333333-3333-3333-3333-333333333333', 'BIM', 'Bachelor of Information Management tech-business stream.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&auto=format&fit=crop&q=60');


-- 3. SEED SEMESTERS
-- Map semesters to BBA course stream:
INSERT INTO public.semesters (id, course_id, semester_name) VALUES
('e1111111-1111-1111-1111-111111111111', 'c2222222-2222-2222-2222-222222222222', 'Semester 1'),
('e2222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222', 'Semester 2');


-- 4. SEED SUBJECTS
-- Map subjects to BBA Semester 1:
-- Note: Replace 'teacher_uuid_here' with the actual ID from public.profiles for Kushal Basnet
INSERT INTO public.subjects (id, semester_id, teacher_id, name, description) VALUES
('a1111111-1111-1111-1111-111111111111', 'e1111111-1111-1111-1111-111111111111', null, 'Financial Accounting', 'Double entry ledger postings and sheet balances.'),
('a2222222-2222-2222-2222-222222222222', 'e1111111-1111-1111-1111-111111111111', null, 'Business Statistics', 'Data probabilities, deviations, and variances.');


-- 5. SEED CHAPTERS
-- Add chapters to Financial Accounting:
INSERT INTO public.chapters (id, subject_id, chapter_name, description, notes_drive_link, pdf_link, order_no) VALUES
('b1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'Chapter 1: Intro to Accounting', 'Intro to assets, liabilities, and journal entries.', 'https://drive.google.com', '#', 1),
('b2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'Chapter 2: Ledger Postings', 'Posting journals to T-accounts and matching sheets.', 'https://drive.google.com', '#', 2);


-- 6. SEED LIVE CLASSROOMS
-- Add Zoom classrooms:
INSERT INTO public.live_classes (id, subject_id, zoom_link, title, date, time, status) VALUES
('d1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'https://zoom.us/j/123456789', 'Accounting Live Review Class', CURRENT_DATE, '18:00:00', 'Live Now'),
('d2222222-2222-2222-2222-222222222222', 'a2222222-2222-2222-2222-222222222222', 'https://zoom.us/j/987654321', 'Statistics Probability Seminar', CURRENT_DATE + 1, '14:30:00', 'Upcoming');


-- 7. SEED NOTIFICATIONS
INSERT INTO public.notifications (title, message, role) VALUES
('Live class started', 'Financial Accounting class is streaming now. Click Live Classes to join.', 'student'),
('Syllabus notes updated', 'Lecturer Kushal Basnet uploaded G-Drive notes for Business Statistics Chapter 1.', 'all');
