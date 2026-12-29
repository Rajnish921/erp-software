import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  CreditCard,
  FileCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

const TABS = [
  {
    id: 'executive',
    label: 'Dashboard & Analytics',
    icon: LayoutDashboard,
    title: 'Real-Time School Dashboard & Analytics',
    summary: 'Monitor student strength, staff count, daily attendance, fee collection, pending fees, and school activities from one clear dashboard.',
    bullets: [
      'Live overview of student strength and staff counts',
      'Instant summary of collected fees and pending dues',
      'Daily attendance trends and recent school activities',
    ],
    cards: [
      { label: 'Scope', value: 'School-Wide', tag: 'Tenant Isolated' },
      { label: 'Access Control', value: '4 Role Panels', tag: 'RBAC Enforced' },
      { label: 'Metrics', value: 'Real-Time', tag: 'Live DB' },
    ],
  },
  {
    id: 'attendance',
    label: 'Attendance & Timetable',
    icon: CheckSquare,
    title: 'Daily Attendance & Conflict-Free Timetables',
    summary: 'Manage academic sessions, classes, sections, subjects, departments, timetables, and daily student and teacher attendance.',
    bullets: [
      'Daily student and teacher attendance marking',
      'Session, class, section, subject & department setup',
      'Conflict-free timetable scheduling & attendance reports',
    ],
    cards: [
      { label: 'Attendance', value: 'Daily Tracking', tag: 'Students & Staff' },
      { label: 'Reports', value: 'Summary Ready', tag: 'Session-Wise' },
      { label: 'Timetable', value: 'Clash-Free', tag: 'Live Schedule' },
    ],
  },
  {
    id: 'finance',
    label: 'Fees & Expenses',
    icon: CreditCard,
    title: 'Fee Collection, Digital Receipts & Expense Tracking',
    summary: 'Track pending payments, paid fees, payment history, downloadable digital receipts, and extra school expenses in one place.',
    bullets: [
      'Clear pending fees and paid fees ledgers',
      'Complete payment history with digital receipt downloads',
      'Dedicated extra expense tracking & financial summaries',
    ],
    cards: [
      { label: 'Fee Tracking', value: 'Paid & Pending', tag: 'Clear Ledger' },
      { label: 'Receipts', value: 'Digital', tag: 'Downloadable' },
      { label: 'Expenses', value: 'Tracked', tag: 'School-Scoped' },
    ],
  },
  {
    id: 'exams',
    label: 'Exams & Marksheet',
    icon: FileCheck,
    title: 'Exam Scheduling, Marks Entry & Marksheets',
    summary: 'Schedule examinations, enter subject marks, manage results, and generate digital marksheets cleanly.',
    bullets: [
      'Structured exam scheduling by class and session',
      'Fast marks entry and automated result calculation',
      'Instant digital marksheet generation for students',
    ],
    cards: [
      { label: 'Scheduling', value: 'Class & Session', tag: 'Organized' },
      { label: 'Results', value: 'Auto-Computed', tag: 'Accurate' },
      { label: 'Marksheets', value: 'Digital', tag: 'Instant View' },
    ],
  },
  {
    id: 'leave',
    label: 'Leave & Announcements',
    icon: Sparkles,
    title: 'Leave Requests, Approvals & School Announcements',
    summary: 'Simplify student leave requests, teacher approvals, and school-wide announcements and updates.',
    bullets: [
      'Easy leave request submission with status tracking',
      'Streamlined teacher approval workflow',
      'School and class-level announcements and updates',
    ],
    cards: [
      { label: 'Leave Requests', value: 'Tracked', tag: 'Approval Flow' },
      { label: 'Approvals', value: 'Teacher & Admin', tag: 'Role-Gated' },
      { label: 'Announcements', value: 'Live Updates', tag: 'Targeted' },
    ],
  },
];

export default function InteractiveDemoPreview() {
  const [activeId, setActiveId] = useState('executive');
  const activeTab = TABS.find((t) => t.id === activeId) || TABS[0];

  return (
    <div className="bg-navy-950 rounded-3xl border border-white/10 shadow-glass overflow-hidden">
      {/* Tab header */}
      <div className="flex flex-wrap gap-2 p-4 sm:p-5 border-b border-white/10 bg-navy-900/60">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#397BFF] to-[#7955FF] text-white shadow-glow'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-6 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab.id}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-blue/15 text-brand-blue border border-brand-blue/30">
                Interactive Module Preview
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                {activeTab.title}
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {activeTab.summary}
              </p>
              <ul className="space-y-2.5">
                {activeTab.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] hover:opacity-95 transition-opacity"
                >
                  <span>See This Live in Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/features"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <span>Explore All 8 Features</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-semibold text-slate-300">
                    iDigiCampus &bull; {activeTab.label} Workspace
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    Simulated UI Preview
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeTab.cards.map((card) => (
                    <div
                      key={card.label}
                      className="bg-navy-950/80 border border-white/10 rounded-xl p-3.5"
                    >
                      <p className="text-[11px] text-slate-400">{card.label}</p>
                      <p className="text-base font-bold text-white mt-1">{card.value}</p>
                      <span className="inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-brand-blue/15 text-brand-blue">
                        {card.tag}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="bg-navy-950/80 border border-white/10 rounded-xl p-4 space-y-2.5">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Workflow Automation Readiness</span>
                    <span className="text-white font-semibold">Configured</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#397BFF] to-[#7955FF]" />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Tailored permissions, automated notifications, and exportable audit reports enabled.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
