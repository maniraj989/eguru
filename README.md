# EGURU - Online Learning Platform

EGURU is a premium, production-ready online learning platform tailored for management student boards (BBA, BBS, +2 Management, BBM, BIM, BBA BI, and BBA F) in Nepal. Built with Next.js 15, TypeScript, Tailwind CSS, and Supabase.

Tagline: **"From Zero To Hero"**

---

## Features

- 🌟 **Premium Responsive Design**: Seamless desktop, laptop, tablet, and mobile layouts styled with brand Blue, Red, and White accents.
- 🔐 **Passwordless Authentication**: Secure login via Google OAuth or Phone OTP.
- 🏛️ **Role-Based Workspaces**:
  - **Student Dashboard**: Browse enrolled courses, view subject-wise chapters, download PDFs, access Google Drive note files, and join live streams.
  - **Teacher Dashboard**: Manage subjects, upload notes, schedule live lectures, write notification alerts, and inspect student lists.
  - **Admin Console**: Monitor revenue/usage statistics, create course streams, map subjects, assign teachers, and toggle user suspensions.
- 📹 **1-Click Live Classes**: Seamless integration of Zoom meetings. Students join streaming sessions directly from their dashboards with one click.
- 📦 **Sandbox Sandbox Emulation**: Automatically detects if Supabase keys are missing and runs a high-fidelity local state emulation. Changes made in the teacher panel instantly reflect on the student dashboard!

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State & Sync**: Supabase Auth, Database, Storage, and React Context
- **Forms**: React Hook Form & Zod Validation
- **Charts**: Recharts
- **Icons**: Lucide Icons
- **Deployment**: Vercel & Supabase Cloud

---

## Project Folder Structure

```
eguru/
├── app/
│   ├── (public)/         # Public routes (Landing, etc.)
│   ├── login/            # Phone OTP & Google Login split screen
│   ├── dashboard/        # Student Dashboard, Courses, Live Classes, Profile, Settings
│   ├── teacher/          # Teacher Notes Editor, Zoom Scheduler, Student List
│   ├── admin/            # Admin Analytics Hub, Stream Creator, Security suspension
│   ├── layout.tsx        # Global SEO, Outfit & Inter fonts config
│   └── page.tsx          # Public marketing page
├── components/           # Reusable UI panels
├── contexts/
│   └── auth-context.tsx  # Authentication wrapper with Sandbox mode logic
├── lib/
│   └── supabase/
│       ├── client.ts     # Browser Supabase client
│       ├── server.ts     # Server component cookie client
│       └── middleware.ts # Token session refreshing middleware
├── public/
│   ├── logo/
│   │   └── logo.jpg      # Official EGURU logo
│   └── favicon.ico       # Favicon asset
├── types/
│   └── index.ts          # Database models typescript models
├── middleware.ts         # Route protection and token refreshes
├── schema.sql            # Supabase SQL table migrations
├── .env.local            # Environment variables configuration
└── package.json          # Node modules
```

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-username/eguru.git
cd eguru
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Supabase
1. Create a new project in your [Supabase Dashboard](https://supabase.com).
2. Go to the **SQL Editor** in Supabase.
3. Open the file `schema.sql` located at the root of the project, copy its contents, and execute the query in Supabase. This will setup:
   - Tables: `profiles`, `courses`, `semesters`, `subjects`, `chapters`, `live_classes`, `student_enrollments`, `notifications`
   - Row Level Security (RLS) security policies
   - Postgres triggers to auto-create user profiles upon signup
4. Configure Google Auth and Twilio/SMS Auth inside the **Authentication** settings of your Supabase dashboard.

### 4. Environment Variables
Create a `.env.local` file at the root of your project:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

---

## Sandbox Emulation Mode

If `.env.local` is not configured or contains placeholder credentials, EGURU runs in **Sandbox Sandbox Mode**. All user credentials and course updates are stored in browser local storage. You can test role routing using the OTP code **`123456`** and these mock numbers:

- **Student Dashboard Bypass**: Phone: `9800000001` | Role: `student` (Name: Sujal Shrestha)
- **Teacher Dashboard Bypass**: Phone: `9800000002` | Role: `teacher` (Name: Kushal Basnet)
- **Admin Dashboard Bypass**: Phone: `9800000003` | Role: `admin` (Name: Anish Adhikari)

*Tip: Log in as a Teacher in one tab, update a Zoom link or syllabus chapter notes, then log in as a Student in another tab to observe immediate synchronization!*

---

## Execution Command References

### Run Development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view.

### Compiling Build
```bash
npm run build
```

### Deployment to Vercel
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel login` and `vercel`
3. Add project variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel environment settings.
