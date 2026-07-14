'use client';

import React, { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Bell, Shield, HelpCircle, CheckCircle, Sun, Moon } from 'lucide-react';

export default function StudentSettings() {
  const [success, setSuccess] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [liveReminders, setLiveReminders] = useState(true);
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

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleSettingsSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
    }, 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-left">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
          Workspace Settings
        </h1>
        <p className="text-sm text-slate-500 font-light mt-1">
          Adjust notifications, email alerts, and security properties.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/30 text-xs text-green-700 dark:text-green-400 rounded-2xl flex items-center gap-2.5 shadow-xs">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <span>Settings saved successfully.</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
        <form onSubmit={handleSettingsSave} className="space-y-6">
          {/* Section 1: Notifications */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-1 border-b flex items-center gap-2">
              <Bell className="w-4 h-4 text-brand-blue-600" />
              <span>Alert Notifications</span>
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="rounded border-slate-300 text-brand-blue-650 focus:ring-brand-blue-500 w-4 h-4"
                />
                <div className="flex flex-col">
                  <span>Receive Email Summaries</span>
                  <span className="text-[10px] text-slate-400 font-light">Get course announcements sent to your inbox.</span>
                </div>
              </label>

              <label className="flex items-center gap-3 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="rounded border-slate-300 text-brand-blue-650 focus:ring-brand-blue-500 w-4 h-4"
                />
                <div className="flex flex-col">
                  <span>SMS OTP Messages</span>
                  <span className="text-[10px] text-slate-400 font-light">Receive SMS codes on OTP login steps (Standard charges apply).</span>
                </div>
              </label>

              <label className="flex items-center gap-3 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={liveReminders}
                  onChange={(e) => setLiveReminders(e.target.checked)}
                  className="rounded border-slate-300 text-brand-blue-650 focus:ring-brand-blue-500 w-4 h-4"
                />
                <div className="flex flex-col">
                  <span>Live Class Reminders</span>
                  <span className="text-[10px] text-slate-400 font-light">Display active screen alerts when lecturer starts Zoom webinars.</span>
                </div>
              </label>
            </div>
          </div>

          {/* Section 2: Theme Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-1 border-b flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Workspace Theme</span>
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleThemeChange('light')}
                className={`p-4 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${
                  theme === 'light'
                    ? 'border-brand-blue-500 bg-brand-blue-50/50 dark:bg-brand-blue-950/20 text-brand-blue-600 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
                }`}
              >
                <Sun className="w-6 h-6 text-amber-500" />
                <span className="text-xs">Light Theme</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeChange('dark')}
                className={`p-4 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${
                  theme === 'dark'
                    ? 'border-brand-blue-500 bg-brand-blue-50/50 dark:bg-brand-blue-950/20 text-brand-blue-450 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
                }`}
              >
                <Moon className="w-6 h-6 text-slate-400" />
                <span className="text-xs">Dark Theme</span>
              </button>
            </div>
          </div>

          {/* Section 3: Security & Devices */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-1 border-b flex items-center gap-2">
              <Shield className="w-4 h-4 text-brand-red-500" />
              <span>Access Control</span>
            </h3>

            <div className="text-xs space-y-2 leading-relaxed font-light">
              <div className="flex justify-between items-center py-2 border-b dark:border-slate-850">
                <span>Account Status</span>
                <span className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 font-bold px-2 py-0.5 rounded text-[10px] border border-green-200/30">
                  Verified Active
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b dark:border-slate-850">
                <span>Login Method</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">Google Auth / Phone OTP</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span>Current IP Location</span>
                <span className="font-mono text-slate-450">Putalisadak, Kathmandu</span>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs shadow-md shadow-brand-blue-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <SettingsIcon className="w-4 h-4" />
              <span>Save Settings Preferences</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
