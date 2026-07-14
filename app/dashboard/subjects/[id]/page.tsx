'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Download,
  ExternalLink,
  Video,
  Clock,
  User,
  CheckCircle,
  AlertCircle,
  Lock
} from 'lucide-react';

export default function SubjectDetails() {
  const params = useParams();
  const router = useRouter();
  const subjectId = params.id as string;

  const { user, isSandbox } = useAuth();
  const supabase = createClient();
  const [subject, setSubject] = useState<any | null>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [liveClass, setLiveClass] = useState<any | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'unpaid' | 'pending' | 'verified'>('unpaid');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSubjectData = async () => {
      if (typeof window === 'undefined' || !user) return;
      setLoading(true);

      try {
        // Fetch payment status
        if (isSandbox) {
          const enrollments = JSON.parse(localStorage.getItem('eguru_sandbox_enrollments') || '[]');
          const userEnroll = enrollments.find((e: any) => e.student_id === user.id);
          setPaymentStatus(userEnroll?.payment_status || 'unpaid');
        } else {
          const { data: enroll } = await supabase
            .from('student_enrollments')
            .select('payment_status')
            .eq('student_id', user.id)
            .eq('status', 'active')
            .maybeSingle();
          if (enroll) {
            setPaymentStatus(enroll.payment_status as any);
          }
        }

        // Fetch subject details, chapters and live classes
        if (isSandbox) {
          const cachedSubjects = JSON.parse(localStorage.getItem('eguru_sandbox_subjects') || '[]');
          const cachedChapters = JSON.parse(localStorage.getItem('eguru_sandbox_chapters') || '[]');
          const cachedLive = JSON.parse(localStorage.getItem('eguru_sandbox_live_classes') || '[]');

          const currentSubject = cachedSubjects.find((s: any) => s.id === subjectId);
          if (currentSubject) {
            setSubject(currentSubject);
            const subChapters = cachedChapters
              .filter((ch: any) => ch.subject_id === subjectId)
              .sort((a: any, b: any) => a.order_no - b.order_no);
            setChapters(subChapters);
            const subLive = cachedLive.find((lc: any) => lc.subject_id === subjectId);
            setLiveClass(subLive || null);
          }
        } else {
          const { data: subData } = await supabase
            .from('subjects')
            .select('*')
            .eq('id', subjectId)
            .maybeSingle();

          if (subData) {
            setSubject(subData);
            const { data: chData } = await supabase
              .from('chapters')
              .select('*')
              .eq('subject_id', subjectId)
              .order('order_no', { ascending: true });
            setChapters(chData || []);

            const { data: liveData } = await supabase
              .from('live_classes')
              .select('*')
              .eq('subject_id', subjectId)
              .maybeSingle();
            setLiveClass(liveData || null);
          }
        }
      } catch (err) {
        console.error('Error loading subject details:', err);
      } finally {
        setLoading(false);
      }
    };

    loadSubjectData();
  }, [subjectId, user, isSandbox]);

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-slate-400 font-light flex items-center justify-center gap-2">
        <div className="w-2 h-2 rounded-full bg-brand-blue-600 animate-ping" />
        <span>Loading Subject Curriculum...</span>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="space-y-4 text-center py-20">
        <AlertCircle className="w-12 h-12 text-brand-red-500 mx-auto" />
        <h3 className="text-lg font-bold">Subject Not Found</h3>
        <p className="text-sm text-slate-500 font-light">The requested subject model does not exist.</p>
        <Link href="/dashboard/courses" className="text-brand-blue-600 font-semibold hover:underline">
          Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left">
      {/* Header and Back Link */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          <Link
            href="/dashboard/courses"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-brand-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Courses</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
            {subject.name}
          </h1>
          <p className="text-sm text-slate-500 font-light">
            {subject.description}
          </p>
        </div>

        {/* Faculty card */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-blue-50 dark:bg-brand-blue-950/20 text-brand-blue-600 flex items-center justify-center font-bold font-mono border">
            KB
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Assigned Lecturer</span>
            <span className="text-xs font-bold text-slate-800 dark:text-white block mt-0.5">Kushal Basnet</span>
          </div>
        </div>
      </div>

      {/* Live Class Status Banner */}
      {liveClass && (
        <div className={`p-6 rounded-3xl border flex flex-col sm:flex-row justify-between items-center gap-6 shadow-sm ${
          liveClass.status === 'Live Now'
            ? 'bg-brand-red-50 dark:bg-brand-red-950/20 border-brand-red-200 dark:border-brand-red-800/30'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850'
        }`}>
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
              liveClass.status === 'Live Now'
                ? 'bg-brand-red-600 text-white border-brand-red-700'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
            }`}>
              <Video className="w-6 h-6" />
            </div>
            <div className="text-left space-y-1">
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                  liveClass.status === 'Live Now'
                    ? 'bg-brand-red-600 text-white animate-pulse'
                    : liveClass.status === 'Upcoming'
                    ? 'bg-brand-blue-100 text-brand-blue-700'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {liveClass.status}
                </span>
                <span className="text-xs text-slate-400 font-light">
                  {liveClass.date} @ {liveClass.time}
                </span>
              </div>
              <h3 className="text-sm font-bold">{liveClass.title}</h3>
            </div>
          </div>

          {liveClass.status === 'Live Now' ? (
            paymentStatus === 'verified' ? (
              <a
                href={liveClass.zoom_link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-xl bg-brand-red-650 hover:bg-brand-red-700 text-white font-bold text-xs shadow-md shadow-brand-red-500/10 flex items-center gap-2 w-full sm:w-auto justify-center transition-all cursor-pointer"
              >
                <span>Join Live Class</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <button
                disabled
                className="px-6 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 font-bold text-xs flex items-center gap-2 w-full sm:w-auto justify-center cursor-not-allowed border"
              >
                <Lock className="w-4 h-4 text-brand-red-500" />
                <span>Live Locked (Requires Payment)</span>
              </button>
            )
          ) : liveClass.status === 'Upcoming' ? (
            <span className="text-xs font-semibold text-brand-blue-600 bg-brand-blue-50 dark:bg-brand-blue-950/20 px-4 py-2.5 rounded-xl border border-brand-blue-100/30">
              Unlocks when teacher starts broadcast
            </span>
          ) : (
            <span className="text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 px-4 py-2.5 rounded-xl border">
              Class session has ended
            </span>
          )}
        </div>
      )}

      {/* Chapters list */}
      <div className="space-y-5">
        <h3 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800">
          Chapter Modules
        </h3>

        {chapters.length === 0 ? (
          <div className="p-10 text-center bg-white dark:bg-slate-900 border rounded-3xl">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-xs text-slate-500 font-light">No chapters have been uploaded yet for this subject.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {chapters.map((chapter, index) => {
              const isLocked = index > 0 && paymentStatus !== 'verified';
              return (
                <div
                  key={chapter.id}
                  className={`p-6 border rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xs hover:shadow-md transition-all ${
                    isLocked 
                      ? 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/50 dark:border-slate-800/50 opacity-80' 
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850'
                  }`}
                >
                  <div className="text-left space-y-1">
                    <span className="text-[10px] text-brand-blue-600 font-bold uppercase tracking-wider block">
                      Module Order: #{chapter.order_no}
                    </span>
                    <h4 className="font-bold text-slate-850 dark:text-white flex items-center gap-2">
                      <span>{chapter.chapter_name}</span>
                      {isLocked && <Lock className="w-3.5 h-3.5 text-brand-red-500 shrink-0" />}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-light max-w-xl leading-relaxed">
                      {chapter.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full md:w-auto">
                    {isLocked ? (
                      <button
                        disabled
                        className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-850 text-slate-400 text-xs font-bold border dark:border-slate-800 flex items-center justify-center gap-2 cursor-not-allowed"
                      >
                        <Lock className="w-4 h-4 text-brand-red-500" />
                        <span>Locked (Requires Payment)</span>
                      </button>
                    ) : (
                      <>
                        {chapter.notes_drive_link && (
                          <a
                            href={chapter.notes_drive_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200/50 dark:border-slate-800/50 flex items-center justify-center gap-2 transition-all"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>Open Notes</span>
                          </a>
                        )}

                        {chapter.pdf_link && (
                          <a
                            href={chapter.pdf_link}
                            download
                            className="px-4 py-2.5 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white text-xs font-bold shadow-md shadow-brand-blue-500/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            <span>Download PDF</span>
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
