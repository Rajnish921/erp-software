import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cloud,
  Monitor,
  Smartphone,
  ShieldCheck,
  Zap,
  BarChart3,
  Layers,
  Users,
  Workflow,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';

const PILLARS = [
  { icon: Layers, title: 'Dashboard & Analytics', desc: 'Real-time overview of student strength, staff, attendance, fee collection, pending fees, and school activities.' },
  { icon: Users, title: '4 Dedicated Role Panels', desc: 'Focused workspaces for Super Admin, School Admin, Teacher, and Student with strict multi-tenant isolation.' },
  { icon: Cloud, title: 'Cloud-Based Management', desc: 'Browser-accessible school workspace engineered for fast adoption without complex local server maintenance.' },
  { icon: Monitor, title: 'Desktop Software Availability', desc: 'Dedicated Windows desktop client channel managed via our verified Software Download Center.' },
  { icon: Smartphone, title: 'Mobile Application Channels', desc: 'Android and iOS release channels keeping admins, teachers, and students connected.' },
  { icon: Workflow, title: 'Core School Workflows', desc: 'Admissions, student & teacher records, academics, timetables, attendance, fees, expenses, exams, marksheets, leave & announcements.' },
  { icon: ShieldCheck, title: 'Enterprise Security', desc: 'Bcrypt authentication, JWT refresh tokens, tenant-scoped isolation, RBAC permissions, and audit logging.' },
  { icon: BarChart3, title: 'Real-Time Reporting', desc: 'Clear summaries for student strength, daily attendance, fee collection, pending payments, and extra expenses.' },
  { icon: Zap, title: 'Payment & Email Ready', desc: 'Backend-verified Razorpay payment readiness, SMTP email notifications, and secure document storage.' },
];

export default function ProductPage() {
  return (
    <MainLayout>
      <SEOHead
        routePath="/product"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: 'iDigiCampus College ERP Platform',
          brand: { '@type': 'Brand', name: 'iDigiCampus' },
          description: 'Multi-tenant School ERP Software built by NovaNectar with 8 core features.',
        }}
      />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Product Overview' }]} dark />
          <div className="max-w-3xl space-y-5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
              Platform Architecture
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              The Operating System for Modern Higher Education Campuses
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              iDigiCampus brings academic governance, institutional finance, student engagement, and campus logistics into a single high-performance MERN and cloud-ready ecosystem.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow"
              >
                <span>Schedule Platform Demo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-white/10 border border-white/15 hover:bg-white/15"
              >
                <span>Inspect All 8 Core Features</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#397BFF]/15 to-[#7955FF]/15 text-brand-blue flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-navy-900">{item.title}</h2>
                  <p className="text-sm text-brand-muted mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-3xl font-extrabold text-navy-900">
              Modular Architecture Built for Institutional Longevity
            </h2>
            <p className="text-brand-muted leading-relaxed">
              Whether you manage a single degree college or a multi-campus university, iDigiCampus adapts to your academic statutes, fee structures, and departmental reporting requirements.
            </p>
            <ul className="space-y-3 pt-2">
              {[
                'RESTful API architecture with strict multi-tenant isolation',
                'Role-scoped dashboards for Super Admin, School Admin, Teacher, and Student',
                'Focused strictly on the 8 core School ERP features',
                'Verified desktop, mobile, and web access channels',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5 text-sm font-medium text-navy-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6 bg-navy-950 text-white rounded-3xl p-8 border border-white/10 shadow-glass space-y-4">
            <h3 className="text-xl font-bold">Cross-Platform Access Channels</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Web Application', desc: 'Modern browser access for all 4 ERP panels', link: '/demo' },
                { label: 'Windows Desktop', desc: 'Dedicated installer via Download Center', link: '/download' },
                { label: 'Android Application', desc: 'Play Store & verified release channel', link: '/download' },
                { label: 'iOS Application', desc: 'App Store distribution channel', link: '/download' },
              ].map((ch) => (
                <Link
                  key={ch.label}
                  to={ch.link}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 transition-colors block"
                >
                  <p className="font-bold text-sm text-white">{ch.label}</p>
                  <p className="text-xs text-slate-300 mt-1">{ch.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
