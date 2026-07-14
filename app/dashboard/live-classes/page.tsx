'use client';

import React, { useEffect, useState } from 'react';
import { Video, ExternalLink, Clock, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';

export default function LiveClassesList() {
  const { user, isSandbox } = useAuth();
  const supabase = createClient();
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLiveClasses = async () => {
      if (!user) return;
      setLoading(true);

      try {
        if (isSandbox) {
          // Sandbox Mode Filtering
          const enrollments = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
          const userEnroll = enrollments.find((e: any) => e.student_id === user.id);
          const courseId = userEnroll ? userEnroll.course_id : 'c2222222-2222-2222-2222-222222222222';

          const cachedSubjects = JSON.parse(localStorage.getItem('eguru_sandbox_subjects') || '[]');
          setSubjects(cachedSubjects);

          const cachedLive = JSON.parse(localStorage.getItem('eguru_sandbox_live_classes') || '[]');
          setLiveClasses(cachedLive);
        } else {
          // Live Supabase Filtering
          const { data: enroll } = await supabase
            .from('student_enrollments')
            .select('course_id')
            .eq('student_id', user.id)
            .eq('status', 'active')
            .maybeSingle();

          if (enroll) {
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

              const subIds = subsData?.map((s: any) => s.id) || [];
              if (subIds.length > 0) {
                const { data: liveData } = await supabase
                  .from('live_classes')
                  .select('*')
                  .in('subject_id', subIds);
                setLiveClasses(liveData || []);
              } else {
                setLiveClasses([]);
              }
            } else {
              setSubjects([]);
              setLiveClasses([]);
            }
          } else {
            setSubjects([]);
            setLiveClasses([]);
          }
        }
      } catch (err) {
        console.error('Error loading live classes:', err);
      } finally {
        setLoading(false);
      }
    };

    loadLiveClasses();
  }, [user, isSandbox]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-450">
        <span className="text-xs font-semibold">Loading live interactive schedule...</span>
      </div>
    );
  }

  const getSubjectName = (subId: string) => {
    const sub = subjects.find(s => s.id === subId);
    return sub ? sub.name : 'General Subject';
  };

  const liveNow = liveClasses.filter(lc => lc.status === 'Live Now');
  const upcoming = liveClasses.filter(lc => lc.status === 'Upcoming');
  const ended = liveClasses.filter(lc => lc.status === 'Ended');

  return (
    <div className="space-y-8 text-left">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          Live Interactive Classrooms
        </h1>
        <p className="text-sm text-slate-500 font-light mt-1">
          Attend scheduled management lectures and interact with teachers directly on Zoom.
        </p>
      </div>

      {/* Live Now section */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-brand-red-650 uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-red-650 animate-ping" />
          <span>Active Broadcasts</span>
        </h3>
        
        {liveNow.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border rounded-2xl text-xs text-slate-400 font-light">
            No live classes are currently broadcasting. Check upcoming schedules.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {liveNow.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-3xl bg-gradient-to-tr from-brand-blue-700 to-brand-red-700 text-white space-y-4 shadow-lg hover:shadow-xl transition-all"
              >
                <div className="flex justify-between items-center">
                  <span className="bg-brand-red-650 text-white font-bold text-[9px] px-2.5 py-0.5 rounded uppercase tracking-wider">
                    Live Now
                  </span>
                  <span className="text-xs text-white/80 font-mono">Zoom Stream</span>
                </div>
                <div>
                  <span className="text-xs text-brand-blue-200 font-medium block">{getSubjectName(item.subject_id)}</span>
                  <h4 className="font-bold text-lg leading-tight mt-0.5">{item.title}</h4>
                </div>
                <a
                  href={item.zoom_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl bg-white text-brand-blue-700 font-bold text-xs hover:bg-slate-100 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Launch Zoom Session</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming & Ended columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Upcoming */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-brand-blue-600 uppercase tracking-widest flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Scheduled Lectures</span>
          </h3>

          {upcoming.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border rounded-2xl text-xs text-slate-400 font-light">
              No upcoming schedules found.
            </div>
          ) : (
            <div className="space-y-4">
              {upcoming.map((item) => (
                <div
                  key={item.id}
                  className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl flex justify-between items-center shadow-2xs"
                >
                  <div className="space-y-1">
                    <span className="text-brand-blue-600 font-semibold text-[10px] block">{getSubjectName(item.subject_id)}</span>
                    <h4 className="font-bold text-xs text-slate-800 dark:text-white">{item.title}</h4>
                    <span className="text-[10px] text-slate-400 block font-light">
                      Date: {item.date} | Time: {item.time}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-brand-blue-700 bg-brand-blue-50 dark:bg-brand-blue-950/20 px-3 py-1.5 rounded-lg border border-brand-blue-100/30">
                    Upcoming
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ended */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>Completed Lectures</span>
          </h3>

          {ended.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border rounded-2xl text-xs text-slate-400 font-light">
              No completed sessions listed.
            </div>
          ) : (
            <div className="space-y-3 opacity-60">
              {ended.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-slate-50 dark:bg-slate-900/50 border rounded-2xl flex justify-between items-center"
                >
                  <div>
                    <span className="text-[10px] text-slate-400 block">{getSubjectName(item.subject_id)}</span>
                    <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">{item.title}</h4>
                    <span className="text-[9px] text-slate-400 font-light">{item.date}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded">
                    Ended
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
