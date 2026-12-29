import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  GraduationCap,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  CalendarClock,
  CreditCard,
  BellRing,
} from 'lucide-react';

export default function HeroDashboardMockup() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -relY * 7, y: relX * 9 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className="relative w-full max-w-2xl mx-auto pt-4 pb-8 lg:py-6"
      style={{ perspective: '1200px' }}
    >
      {/* Animated gradient aura & 3D rotating orbital campus ring */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 bg-gradient-to-tr from-[#397BFF]/25 via-[#7955FF]/20 to-cyan-400/15 blur-3xl rounded-full pointer-events-none"
      />
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        animate={{ rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        className="hidden sm:block absolute -top-12 -right-12 w-56 h-56 opacity-25 pointer-events-none"
      >
        <circle cx="200" cy="200" r="160" stroke="#397BFF" strokeWidth="1.2" strokeDasharray="8 10" fill="none" />
        <circle cx="200" cy="200" r="118" stroke="#7955FF" strokeWidth="1" strokeDasharray="4 8" fill="none" />
        <circle cx="360" cy="200" r="5" fill="#397BFF" />
        <circle cx="82" cy="200" r="4" fill="#7955FF" />
      </motion.svg>

      {/* Main 3D tilted ERP console frame */}
      <motion.div
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        className="relative glass-dark rounded-3xl p-4 sm:p-6 shadow-glass border border-white/15"
      >
        {/* Top window bar */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-xs font-medium text-slate-400">
              iDigiCampus Unified ERP Console
            </span>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
            Interactive UI Preview
          </span>
        </div>

        {/* Simulated Admin Dashboard Layout */}
        <div className="grid grid-cols-12 gap-3.5">
          {/* Left mini sidebar */}
          <div className="hidden sm:flex col-span-3 flex-col gap-2 bg-navy-950/60 rounded-2xl p-3 border border-white/5">
            {['Dashboard', 'Admissions', 'Academics', 'Attendance', 'Fees', 'Exams', 'Leave'].map((tab, i) => (
              <div
                key={tab}
                className={`px-2.5 py-2 rounded-xl text-[11px] font-medium flex items-center gap-2 ${
                  i === 0
                    ? 'bg-gradient-to-r from-[#397BFF] to-[#7955FF] text-white shadow'
                    : 'text-slate-400'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                <span className="truncate">{tab}</span>
              </div>
            ))}
          </div>

          {/* Right analytics canvas */}
          <div className="col-span-12 sm:col-span-9 space-y-3.5">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-navy-950/70 rounded-2xl p-3 border border-white/10">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Core Features</p>
                <p className="text-lg sm:text-xl font-bold text-white mt-0.5">8 Modules</p>
                <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Synchronized
                </p>
              </div>
              <div className="bg-navy-950/70 rounded-2xl p-3 border border-white/10">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Role Panels</p>
                <p className="text-lg sm:text-xl font-bold text-white mt-0.5">4 Roles</p>
                <p className="text-[10px] text-brand-blue mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> RBAC Active
                </p>
              </div>
              <div className="bg-navy-950/70 rounded-2xl p-3 border border-white/10">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Campus Sync</p>
                <p className="text-lg sm:text-xl font-bold text-white mt-0.5">Real-Time</p>
                <p className="text-[10px] text-brand-violet mt-1 flex items-center gap-1">
                  <BellRing className="w-3 h-3" /> Cloud Ready
                </p>
              </div>
            </div>

            {/* Visual chart bars */}
            <div className="bg-navy-950/70 rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-brand-blue" />
                  <span className="text-xs font-semibold text-white">Department Academic &amp; Fee Flow (Preview)</span>
                </div>
                <span className="text-[10px] text-slate-400">Academic Year View</span>
              </div>
              <div className="flex items-end gap-2 h-24 pt-2">
                {[52, 74, 65, 88, 79, 94, 84, 91].map((height, idx) => (
                  <motion.div
                    key={idx}
                    initial={false}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.15 + idx * 0.05, duration: 0.5 }}
                    style={{ height: `${height}%`, originY: 1 }}
                    className={`flex-1 rounded-t-lg ${
                      idx % 2 === 0
                        ? 'bg-gradient-to-t from-[#397BFF]/40 to-[#397BFF]'
                        : 'bg-gradient-to-t from-[#7955FF]/40 to-[#7955FF]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Student Card */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="hidden sm:flex animate-float-slow absolute -left-6 -bottom-4 glass-dark rounded-2xl px-4 py-3 shadow-glass border border-white/15 items-center gap-3 max-w-[230px]"
      >
        <div className="w-9 h-9 rounded-xl bg-brand-blue/20 text-brand-blue flex items-center justify-center shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-white">Student Portal</p>
          <p className="text-[11px] text-slate-300">Attendance, Fees &amp; Marksheet</p>
        </div>
      </motion.div>

      {/* Floating Faculty / Admin Card */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="hidden sm:flex animate-float-delayed absolute -right-5 -top-4 glass-dark rounded-2xl px-4 py-3 shadow-glass border border-white/15 items-center gap-3 max-w-[230px]"
      >
        <div className="w-9 h-9 rounded-xl bg-brand-violet/25 text-brand-violet flex items-center justify-center shrink-0">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-white">Teacher Panel</p>
          <p className="text-[11px] text-slate-300">Attendance, Marks &amp; Leaves</p>
        </div>
      </motion.div>

      {/* Floating Finance / Exam Chip */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.5 }}
        className="hidden md:flex absolute right-8 -bottom-5 glass-dark rounded-xl px-3.5 py-2 shadow-glass border border-white/15 items-center gap-2.5"
      >
        <CreditCard className="w-4 h-4 text-emerald-400" />
        <span className="text-[11px] font-semibold text-white">Fee Receipts</span>
        <CalendarClock className="w-4 h-4 text-brand-blue ml-1" />
        <span className="text-[11px] font-semibold text-slate-300">Timetable</span>
      </motion.div>
    </div>
  );
}
