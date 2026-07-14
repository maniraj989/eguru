'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, User, ArrowRight, Award, BarChart } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';

export default function MyCourses() {
  const { user, isSandbox } = useAuth();
  const supabase = createClient();
  const [courses, setCourses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEnrolledCourses = async () => {
      if (!user) return;
      setLoading(true);

      try {
        if (isSandbox) {
          // Sandbox Mode Filtering
          const enrollments = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
          const userEnroll = enrollments.find((e: any) => e.student_id === user.id);
          const courseId = userEnroll ? userEnroll.course_id : 'c2222222-2222-2222-2222-222222222222';

          const cachedCourses = JSON.parse(localStorage.getItem('eguru_sandbox_courses') || '[]');
          const enrolledCourse = cachedCourses.find((c: any) => c.id === courseId);
          setCourses(enrolledCourse ? [enrolledCourse] : []);

          const cachedSubjects = JSON.parse(localStorage.getItem('eguru_sandbox_subjects') || '[]');
          setSubjects(cachedSubjects);
        } else {
          // Live Supabase Filtering
          const { data: enroll } = await supabase
            .from('student_enrollments')
            .select('course_id')
            .eq('student_id', user.id)
            .eq('status', 'active')
            .maybeSingle();

          if (enroll) {
            const { data: courseData } = await supabase
              .from('courses')
              .select('*')
              .eq('id', enroll.course_id);

            setCourses(courseData || []);

            const { data: semesters } = await supabase
              .from('semesters')
              .select('id')
              .eq('course_id', enroll.course_id);
            
            const semIds = semesters?.map((s: any) => s.id) || [];
            if (semIds.length > 0) {
              const { data: subsData } = await supabase
                .from('subjects')
                .select('*')
                .in('semester_id', semIds);
              setSubjects(subsData || []);
            } else {
              setSubjects([]);
            }
          } else {
            setCourses([]);
            setSubjects([]);
          }
        }
      } catch (err) {
        console.error('Error loading enrolled course stream:', err);
      } finally {
        setLoading(false);
      }
    };

    loadEnrolledCourses();
  }, [user, isSandbox]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
        <span className="text-sm">Loading enrolled courses...</span>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-12 rounded-3xl text-center shadow-sm">
        <BookOpen className="w-12 h-12 mx-auto text-slate-350 dark:text-slate-700 mb-4" />
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">No Active Enrollment</h3>
        <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto font-light">
          You are currently not enrolled in any course streams. Please contact support or check your profile setup.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          My Enrolled Courses
        </h1>
        <p className="text-sm text-slate-500 font-light mt-1">
          Select your course and subject stream to access Google Drive notes and class sessions.
        </p>
      </div>

      <div className="space-y-8">
        {courses.map((course) => (
          <div
            key={course.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
          >
            {/* Header Course Panel */}
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-blue-50 dark:bg-brand-blue-950/20 text-brand-blue-600 flex items-center justify-center shrink-0 border border-brand-blue-100/30">
                  <BookOpen className="w-7 h-7" />
                </div>
                <div className="text-left">
                  <h2 className="text-xl font-bold text-slate-850 dark:text-white">{course.name}</h2>
                  <p className="text-xs text-slate-400 font-light mt-0.5">{course.description}</p>
                </div>
              </div>

              {/* Progress */}
              <div className="w-full md:w-64 flex flex-col space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-slate-400">Overall Course Progress</span>
                  <span className="text-brand-blue-600">24% Completed</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-brand-blue-600 rounded-full" style={{ width: '24%' }} />
                </div>
              </div>
            </div>

            {/* Semester Division Title */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider">
                  Semester 1 Subjects
                </h3>
                <span className="text-xs text-slate-400">Total: {subjects.length} Subjects</span>
              </div>

              {/* Subjects list */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {subjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between space-y-4 hover:shadow-md hover:border-slate-300 transition-all group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="bg-brand-blue-50 dark:bg-brand-blue-950/20 text-brand-blue-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-brand-blue-200/30">
                          Active
                        </span>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-light">
                          <User className="w-3.5 h-3.5" />
                          <span>Kushal Basnet</span>
                        </div>
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-white group-hover:text-brand-blue-600 transition-colors">
                        {sub.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-light line-clamp-2">
                        {sub.description}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/subjects/${sub.id}`}
                      className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white dark:bg-slate-900 border text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-brand-blue-600 hover:text-white hover:border-brand-blue-600 transition-all w-full text-center"
                    >
                      <span>Continue Studies</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
