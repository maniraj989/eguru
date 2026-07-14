-- ====================================================================
-- EGURU Database Migrations & Schemas
-- Copy and paste this script directly into your Supabase SQL Editor.
-- ====================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  role text not null check (role in ('student', 'teacher', 'admin')) default 'student',
  full_name text,
  phone text unique,
  email text unique,
  avatar_url text,
  address text,
  college_name text,
  study_details text,
  is_onboarded boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by authenticated users" 
  on public.profiles for select using (auth.role() = 'authenticated');

create policy "Users can update their own profile" 
  on public.profiles for update using (auth.uid() = id);

-- Trigger to automatically create a profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, phone, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.phone,
    new.raw_user_meta_data->>'avatar_url',
    coalesce(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Courses Table
create table public.courses (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  thumbnail text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.courses enable row level security;
create policy "Courses are viewable by anyone" on public.courses for select using (true);
create policy "Courses are manageable by admin" on public.courses for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- 3. Semesters Table
create table public.semesters (
  id uuid default gen_random_uuid() primary key,
  course_id uuid references public.courses(id) on delete cascade not null,
  semester_name text not null -- e.g., 'Semester 1', 'Semester 2', etc.
);

alter table public.semesters enable row level security;
create policy "Semesters are viewable by anyone" on public.semesters for select using (true);
create policy "Semesters are manageable by admin" on public.semesters for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- 4. Subjects Table
create table public.subjects (
  id uuid default gen_random_uuid() primary key,
  semester_id uuid references public.semesters(id) on delete cascade not null,
  teacher_id uuid references public.profiles(id) on delete set null,
  name text not null,
  description text
);

alter table public.subjects enable row level security;
create policy "Subjects are viewable by authenticated users" on public.subjects for select using (auth.role() = 'authenticated');
create policy "Subjects are manageable by admin" on public.subjects for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- 5. Chapters Table
create table public.chapters (
  id uuid default gen_random_uuid() primary key,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  chapter_name text not null,
  description text,
  notes_drive_link text,
  pdf_link text,
  order_no integer not null default 0
);

alter table public.chapters enable row level security;
create policy "Chapters are viewable by authenticated users" on public.chapters for select using (auth.role() = 'authenticated');
create policy "Chapters are manageable by admin and assigned teacher" on public.chapters for all using (
  exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ) or exists (
    select 1 from public.subjects s 
    where s.id = subject_id and s.teacher_id = auth.uid()
  )
);

-- 6. Live Classes Table
create table public.live_classes (
  id uuid default gen_random_uuid() primary key,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  zoom_link text not null,
  title text not null,
  date date not null,
  time time not null,
  status text check (status in ('Live Now', 'Upcoming', 'Ended')) default 'Upcoming' not null
);

alter table public.live_classes enable row level security;
create policy "Live classes are viewable by authenticated users" on public.live_classes for select using (auth.role() = 'authenticated');
create policy "Live classes are manageable by admin and assigned teacher" on public.live_classes for all using (
  exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ) or exists (
    select 1 from public.subjects s 
    where s.id = subject_id and s.teacher_id = auth.uid()
  )
);

-- 7. Student Enrollments Table
create table public.student_enrollments (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  course_id uuid references public.courses(id) on delete cascade not null,
  semester_id uuid references public.semesters(id) on delete cascade not null,
  status text check (status in ('active', 'completed', 'suspended')) default 'active' not null,
  payment_status text check (payment_status in ('unpaid', 'pending', 'verified')) default 'unpaid' not null,
  payment_method text,
  payment_reference text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.student_enrollments enable row level security;
create policy "Students can view their own enrollments" on public.student_enrollments for select using (auth.uid() = student_id);
create policy "Students can insert their own enrollments" on public.student_enrollments for insert with check (auth.uid() = student_id);
create policy "Students can update their own enrollments" on public.student_enrollments for update using (auth.uid() = student_id) with check (auth.uid() = student_id);
create policy "Enrollments are manageable by admin" on public.student_enrollments for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Enrollments are manageable by assigned teachers" on public.student_enrollments for update using (
  exists (
    select 1 from public.subjects s 
    where s.semester_id = student_enrollments.semester_id and s.teacher_id = auth.uid()
  )
) with check (
  exists (
    select 1 from public.subjects s 
    where s.semester_id = student_enrollments.semester_id and s.teacher_id = auth.uid()
  )
);

-- 8. Notifications Table
create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  message text not null,
  role text check (role in ('student', 'teacher', 'admin', 'all')) default 'all' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.notifications enable row level security;
create policy "Notifications viewable by role" on public.notifications for select using (
  role = 'all' or role = (select role from public.profiles where id = auth.uid())
);
create policy "Notifications manageable by admin and teacher" on public.notifications for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

-- ====================================================================
-- SEED DATA (Optional, for manual testing)
-- ====================================================================
-- INSERT INTO public.courses (name, description, thumbnail) VALUES
-- ('+2 Management', 'Grade 11 & 12 Management preparation', '/images/mgmt.jpg'),
-- ('BBA', 'Bachelor of Business Administration', '/images/bba.jpg');
