import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Download,
  Compass,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Lock,
  Cpu,
  Layers,
  Quote,
  Building2,
  XCircle,
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import AnimatedCounter from '../components/common/AnimatedCounter';
import Accordion from '../components/common/Accordion';
import IconResolver from '../components/common/IconResolver';
import HeroDashboardMockup from '../components/home/HeroDashboardMockup';
import InteractiveDemoPreview from '../components/home/InteractiveDemoPreview';
import { useWebsite } from '../context/WebsiteContext';
import { apiFetch } from '../services/api';
import { USER_PANELS } from '../data/userPanels';
import { DEFAULT_FAQS } from '../data/staticFallback';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const INSTITUTION_CATEGORIES = [
  'State & Private Universities',
  'Autonomous Colleges',
  'Affiliated Degree Colleges',
  'Engineering & Polytechnic Institutes',
  'Medical & Pharmacy Colleges',
  'Multi-Campus Education Groups',
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Configure School Structure',
    desc: 'Set up academic sessions, classes, sections, subjects, departments, and fee structures for your school.',
  },
  {
    step: '02',
    title: 'Onboard Students & Teachers',
    desc: 'Manage admissions, student profiles, teacher profiles, class assignments, and subject allocation across 4 role panels.',
  },
  {
    step: '03',
    title: 'Run Daily Operations',
    desc: 'Track daily attendance, timetables, fee collection, pending dues, extra expenses, exams, marksheets, leave requests, and announcements.',
  },
  {
    step: '04',
    title: 'Monitor Real-Time Analytics',
    desc: 'View live dashboards for student strength, staff, attendance, fee collection, pending fees, and school activities.',
  },
];

const INTEGRATIONS = [
  { name: 'Razorpay Payment Gateway', category: 'Online Fee Payment', desc: 'Backend-verified fee payments with digital receipt generation.' },
  { name: 'SMTP & Email Services', category: 'Notifications', desc: 'Automated email delivery for password resets, confirmations, and announcements.' },
  { name: 'Cloud Object Storage', category: 'Admission Documents', desc: 'Secure document storage for admission applications, photos, and receipts.' },
];

export default function HomePage() {
  const { settings, features } = useWebsite();
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [testimonials, setTestimonials] = useState([]);
  const rootRef = useRef(null);

  useEffect(() => {
    Promise.all([
      apiFetch('/faqs?scope=home').catch(() => ({ data: [] })),
      apiFetch('/testimonials').catch(() => ({ data: [] })),
    ]).then(([faqRes, testRes]) => {
      if (Array.isArray(faqRes?.data) && faqRes.data.length > 0) setFaqs(faqRes.data);
      if (Array.isArray(testRes?.data)) setTestimonials(testRes.data);
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray('.gsap-reveal').forEach((el, index) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            delay: (index % 3) * 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray('.gsap-parallax').forEach((el) => {
        gsap.to(el, {
          yPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const showcaseFeatures = (features.length ? features : []).slice(0, 8);

  const faqSchema = faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      }
    : null;

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'iDigiCampus',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web, Windows, Android, iOS',
    description: settings?.hero?.subheadline,
  };

  return (
    <MainLayout>
      <SEOHead
        routePath="/"
        structuredData={faqSchema ? [softwareSchema, faqSchema] : [softwareSchema]}
      />

      <div ref={rootRef}>
        {/* 3. HERO SECTION */}
        <section className="relative overflow-hidden bg-navy-950 bg-hero-mesh text-white pt-14 pb-20 lg:pt-20 lg:pb-28">
          <div aria-hidden="true" className="absolute inset-0 bg-grid-dark opacity-70 pointer-events-none" />
          {/* Animated gradient blobs */}
          <div
            aria-hidden="true"
            className="absolute -top-24 -left-24 w-96 h-96 bg-[#397BFF]/20 rounded-full blur-3xl animate-pulse pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute top-1/3 -right-24 w-96 h-96 bg-[#7955FF]/20 rounded-full blur-3xl animate-pulse pointer-events-none"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-semibold text-blue-200">
                <Sparkles className="w-4 h-4 text-brand-blue" />
                <span>{settings?.hero?.badge || 'Enterprise College ERP & Digital Campus Platform'}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.1]">
                {settings?.hero?.headline || 'One Campus. One Platform. Complete Digital Transformation.'}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {settings?.hero?.subheadline ||
                  'Manage your entire college ecosystem with one intelligent platform. From admissions and attendance to examinations, fees, faculty and student engagement.'}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/product"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-all"
                >
                  <Compass className="w-4 h-4 text-brand-blue" />
                  <span>Explore Platform</span>
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] hover:opacity-95 shadow-glow transition-all"
                >
                  <span>Book a Free Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/download"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-slate-200 hover:text-white bg-navy-900/80 hover:bg-navy-800 border border-white/15 transition-all"
                >
                  <Download className="w-4 h-4 text-brand-violet" />
                  <span>Download Software</span>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 8 Core School ERP Features
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 4 Dedicated User Panels
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Built by NovaNectar
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroDashboardMockup />
            </div>
          </div>
        </section>

        {/* 4. INSTITUTION TYPES / ECOSYSTEM STRIP (No invented college logos) */}
        <section className="bg-white border-b border-slate-200/80 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-brand-muted mb-6">
              Engineered For Every Higher Education Institution Model
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {INSTITUTION_CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  className="rounded-xl bg-brand-surface border border-slate-200/80 px-3 py-3 text-center flex flex-col items-center justify-center gap-1.5"
                >
                  <Building2 className="w-4 h-4 text-brand-blue" />
                  <span className="text-xs font-semibold text-navy-900">{cat}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. ANIMATED STATISTICS SECTION */}
        <section className="py-16 bg-brand-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 gsap-reveal">
              {(settings?.statistics || []).map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between"
                >
                  <div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    </div>
                    <h3 className="text-sm font-bold text-navy-900 mt-2">{stat.label}</h3>
                  </div>
                  <p className="text-xs text-brand-muted mt-3">
                    {stat.isPlaceholder ? 'Configurable benchmark — editable in Admin' : stat.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. PROBLEM AND SOLUTION SECTION */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14 gsap-reveal">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Why Campuses Modernize
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                Replace Fragmented Campus Chaos With One Connected Architecture
              </h2>
              <p className="text-brand-muted mt-3 text-base sm:text-lg">
                Traditional colleges lose thousands of staff hours reconciling isolated spreadsheets, manual registers, and disconnected fee ledgers.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 gsap-reveal">
              <div className="rounded-3xl p-8 bg-rose-50/60 border border-rose-200/70 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold uppercase">
                  <AlertTriangle className="w-4 h-4" /> The Legacy Bottleneck
                </div>
                <h3 className="text-2xl font-bold text-navy-900">Disconnected Systems &amp; Manual Delays</h3>
                <ul className="space-y-3 text-sm sm:text-base text-slate-700">
                  {[
                    'Admission lists, attendance sheets, and fee ledgers stored in separate files',
                    'Long physical queues outside accounts counters during fee deadlines',
                    'Delayed exam schedules, manual marks totals, and paper marksheets',
                    'No unified visibility for School Admins, Teachers, and Students',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl p-8 bg-navy-950 text-white border border-white/10 shadow-glass space-y-5 relative overflow-hidden">
                <div aria-hidden="true" className="absolute -right-16 -top-16 w-56 h-56 bg-brand-blue/20 rounded-full blur-3xl" />
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue text-xs font-bold uppercase border border-brand-blue/30">
                  <CheckCircle2 className="w-4 h-4" /> The iDigiCampus Solution
                </div>
                <h3 className="text-2xl font-bold">One Intelligent Digital Campus Ecosystem</h3>
                <ul className="space-y-3 text-sm sm:text-base text-slate-200 relative">
                  {[
                    'One connected system for admissions, academics, attendance, fees, exams & announcements',
                    'Fee collection, pending fees, digital receipts, and extra expense tracking',
                    'Automated timetables, exam scheduling, marks entry, and marksheet generation',
                    '4 role-specific panels with real-time dashboards and tenant isolation',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 7. COMPLETE ERP MODULE SHOWCASE */}
        <section className="py-20 bg-brand-surface bg-grid-light">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 gsap-reveal">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                  Core School ERP Features
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                  Essential School ERP Suite
                </h2>
                <p className="text-brand-muted mt-2">
                  The 8 core modules required to run admissions, academics, attendance, fees, examinations, and communication in one platform.
                </p>
              </div>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 transition-colors shrink-0"
              >
                <span>Explore All 8 Features</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 gsap-reveal">
              {showcaseFeatures.map((feat) => (
                <div
                  key={feat.slug}
                  className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#397BFF]/15 to-[#7955FF]/15 text-brand-blue flex items-center justify-center group-hover:scale-105 transition-transform">
                        <IconResolver name={feat.icon} className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                        {feat.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-navy-900">{feat.title}</h3>
                    <p className="text-sm text-brand-muted mt-2 leading-relaxed">{feat.shortDescription}</p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-navy-800">Module #{feat.number}</span>
                    <Link
                      to={`/features#${feat.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-blue hover:text-brand-violet transition-colors"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. INTERACTIVE DASHBOARD PREVIEW */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12 gsap-reveal">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Interactive Product Walkthrough
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                Experience the iDigiCampus Workspace
              </h2>
              <p className="text-brand-muted mt-3">
                Switch across core ERP workspaces below to preview how iDigiCampus streamlines campus decision-making.
              </p>
            </div>
            <div className="gsap-reveal">
              <InteractiveDemoPreview />
            </div>
          </div>
        </section>

        {/* 9. HOW IDIGICAMPUS WORKS (TIMELINE) */}
        <section className="py-20 bg-navy-950 text-white relative overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-grid-dark opacity-60 pointer-events-none" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14 gsap-reveal">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Implementation Journey
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
                How iDigiCampus Transforms Your Campus
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 gsap-reveal">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="glass-dark rounded-2xl p-6 border border-white/10 hover:border-brand-blue/50 transition-colors relative"
                >
                  <span className="text-3xl font-extrabold gradient-text">{item.step}</span>
                  <h3 className="text-lg font-bold text-white mt-3">{item.title}</h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. USER ROLE SHOWCASE */}
        <section className="py-20 bg-brand-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 gsap-reveal">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                  Role-Based Campus Portals
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                  4 Dedicated Panels Built for Every Role
                </h2>
              </div>
              <Link
                to="/user-panels"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shrink-0"
              >
                <span>View All 4 Role Panels</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 gsap-reveal">
              {USER_PANELS.map((panel) => (
                <div
                  key={panel.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:border-brand-blue/40 transition-all"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${panel.accent} text-white flex items-center justify-center mb-3`}>
                    <IconResolver name={panel.icon} className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-navy-900 text-sm">{panel.role}</h3>
                  <p className="text-xs text-brand-muted mt-1 line-clamp-2">{panel.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 11. FEATURE COMPARISON SECTION */}
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 gsap-reveal">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Platform Comparison
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                Why Institutions Choose iDigiCampus
              </h2>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-card gsap-reveal">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-navy-950 text-white">
                    <th className="py-4 px-6 font-bold">Capability</th>
                    <th className="py-4 px-6 font-bold text-slate-300">Manual / Fragmented Tools</th>
                    <th className="py-4 px-6 font-bold text-brand-blue">iDigiCampus Unified ERP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {[
                    ['Admissions & Profiles', 'Separate files per department', 'Online enquiries, tracking, documents & student/teacher profiles'],
                    ['Academics & Timetable', 'Manual class schedules', 'Sessions, classes, sections, subjects, departments & timetable'],
                    ['Attendance Tracking', 'Paper registers & manual totals', 'Daily student & teacher attendance with reports'],
                    ['Fees & Expenses', 'Manual receipts & slow tracking', 'Paid/pending fees, payment history, digital receipts & expenses'],
                    ['Examinations & Marksheets', 'Error-prone spreadsheet totals', 'Exam scheduling, marks entry, results & marksheet generation'],
                    ['Leave & Announcements', 'Paper notes & missed notices', 'Student leave requests, teacher approvals & announcements'],
                  ].map(([cap, legacy, idc]) => (
                    <tr key={cap} className="hover:bg-slate-50">
                      <td className="py-4 px-6 font-semibold text-navy-900">{cap}</td>
                      <td className="py-4 px-6 text-brand-muted">{legacy}</td>
                      <td className="py-4 px-6 font-semibold text-navy-900">
                        <span className="inline-flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          {idc}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 12. SECURITY & DATA PROTECTION */}
        <section className="py-20 bg-navy-950 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4 gsap-reveal">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-blue">
                <ShieldCheck className="w-4 h-4" /> Enterprise Security
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold">
                Institutional Data Protection by Design
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Campus student, examination, and financial records demand strict governance. Every layer of iDigiCampus enforces role-scoped permissions and verifiable software distribution.
              </p>
              <Link
                to="/data-protection"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:text-white transition-colors pt-2"
              >
                <span>Read Data Protection Policy</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 gsap-reveal">
              {[
                { icon: Lock, title: 'Granular RBAC Permissions', desc: '4 dedicated role panels ensure users access only authorized school records.' },
                { icon: ShieldCheck, title: 'SHA-256 Verified Releases', desc: 'Every desktop or APK package published in the Download Center is checksum-verified.' },
                { icon: Layers, title: 'Immutable Audit Trails', desc: 'Critical admin updates, release changes, and permission edits are logged.' },
                { icon: Cpu, title: 'Encrypted Auth & Transport', desc: 'Bcrypt password hashing, JWT authentication, rate limiting, and HTTPS readiness.' },
              ].map((sec) => {
                const Icon = sec.icon;
                return (
                  <div key={sec.title} className="glass-dark rounded-2xl p-6 border border-white/10">
                    <Icon className="w-6 h-6 text-brand-blue mb-3" />
                    <h3 className="font-bold text-white">{sec.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">{sec.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 13. INTEGRATIONS SECTION */}
        <section className="py-20 bg-brand-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 gsap-reveal">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Connected Ecosystem
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                Integration-Ready Campus Infrastructure
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 gsap-reveal">
              {INTEGRATIONS.map((intg) => (
                <div key={intg.name} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-violet">
                    {intg.category}
                  </span>
                  <h3 className="text-lg font-bold text-navy-900 mt-1">{intg.name}</h3>
                  <p className="text-sm text-brand-muted mt-2">{intg.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 14. TESTIMONIALS SECTION (Clearly marked sample content) */}
        {testimonials.length > 0 && (
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12 gsap-reveal">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                  Institutional Perspectives (Sample Preview)
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                  Built for Campus Leaders &amp; Administrators
                </h2>
                <p className="text-xs text-brand-muted mt-2">
                  Sample placeholder testimonials shown below can be replaced with verified institution reviews in the Admin Panel.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 gsap-reveal">
                {testimonials.map((t) => (
                  <div key={t._id} className="rounded-2xl p-6 bg-brand-surface border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <Quote className="w-6 h-6 text-brand-blue/60" />
                        {t.isSample && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                            Sample Content
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-navy-900 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                    </div>
                    <div className="pt-5 mt-5 border-t border-slate-200/80">
                      <p className="font-bold text-sm text-navy-900">{t.authorName}</p>
                      <p className="text-xs text-brand-muted">{t.designation}</p>
                      <p className="text-xs text-brand-blue font-medium">{t.institutionName}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 15. FAQ SECTION */}
        <section className="py-20 bg-brand-surface">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 gsap-reveal">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Common Questions
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="gsap-reveal">
              <Accordion items={faqs} />
            </div>
          </div>
        </section>

        {/* 16. FINAL CTA */}
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white p-8 sm:p-14 text-center relative overflow-hidden shadow-glass">
              <div aria-hidden="true" className="absolute -top-24 -right-24 w-80 h-80 bg-brand-blue/25 rounded-full blur-3xl" />
              <div aria-hidden="true" className="absolute -bottom-24 -left-24 w-80 h-80 bg-brand-violet/25 rounded-full blur-3xl" />
              <div className="relative max-w-2xl mx-auto space-y-5">
                <h2 className="text-3xl sm:text-4xl font-extrabold">
                  Ready to Digitize Your Entire Campus?
                </h2>
                <p className="text-slate-300 text-sm sm:text-base">
                  Schedule a personalized demo tailored to your institution’s academic structure, student strength, and administrative workflows.
                </p>
                <div className="flex flex-wrap justify-center gap-4 pt-2">
                  <Link
                    to="/demo"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow hover:opacity-95 transition-opacity"
                  >
                    <span>Book a Free Demo</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/pricing"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
                  >
                    <span>View Pricing Plans</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
