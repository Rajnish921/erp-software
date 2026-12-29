import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Target, Lightbulb, UserCheck, Linkedin, ArrowRight, Code2 } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { useWebsite } from '../context/WebsiteContext';

export default function AboutPage() {
  const { settings } = useWebsite();
  const founder = settings?.founder || {};

  return (
    <MainLayout>
      <SEOHead routePath="/about" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'About Us' }]} dark />
          <div className="max-w-3xl space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
              Our Story &amp; Purpose
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold">
              Building Digital Infrastructure for Higher Education
            </h1>
            <p className="text-slate-300 text-base sm:text-lg">
              &ldquo;{settings?.tagline || 'Transforming Campuses. Connecting Futures.'}&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Story, Vision, Mission, Philosophy */}
      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-card space-y-4">
            <h2 className="text-2xl font-extrabold text-navy-900">The iDigiCampus Story</h2>
            <p className="text-slate-600 leading-relaxed">
              iDigiCampus was envisioned to solve a persistent challenge across schools: administrative fragmentation. When admissions, attendance, examinations, fee records, and announcements rely on disconnected spreadsheets, daily operations slow down. Developed by <strong>{founder.developer || 'NovaNectar'}</strong>, iDigiCampus unifies the 8 core School ERP workflows into a single cohesive platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Compass,
                title: 'Our Vision',
                desc: 'To empower higher education institutions with clean, connected, enterprise-grade digital campus software that lets educators focus on teaching and student outcomes.',
              },
              {
                icon: Target,
                title: 'Our Mission',
                desc: 'To eliminate manual administrative bottlenecks across admissions, academics, finance, and communication through intuitive role-based software.',
              },
              {
                icon: Lightbulb,
                title: 'Product Philosophy',
                desc: 'Clarity over clutter, security by design, verified software distribution, and modular flexibility that respects each institution’s academic governance.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-card space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-brand-blue/15 text-brand-blue flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-extrabold text-navy-900">{item.title}</h3>
                  <p className="text-sm text-brand-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Founder Section (CMS Configurable) */}
      <section id="founder" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 border border-white/10 shadow-glass grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              {founder.photoUrl ? (
                <img
                  src={founder.photoUrl}
                  alt={founder.name || 'Avneesh Kumar'}
                  className="w-44 h-44 rounded-3xl object-cover border-2 border-brand-blue/50 shadow-glow"
                />
              ) : (
                <div className="w-44 h-44 rounded-3xl bg-gradient-to-br from-navy-800 to-navy-900 border border-white/15 flex flex-col items-center justify-center p-4 text-center">
                  <UserCheck className="w-12 h-12 text-brand-blue mb-2" />
                  <span className="text-[11px] text-slate-400">
                    Founder Photograph Placeholder (Configurable in Admin CMS)
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Leadership
              </span>
              <div>
                <h2 className="text-3xl font-extrabold">{founder.name || 'Avneesh Kumar'}</h2>
                <p className="text-sm font-semibold text-purple-300 mt-1">
                  {founder.designation || 'Founder of iDigiCampus'} &bull; Developed by {founder.developer || 'NovaNectar'}
                </p>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {founder.bio ||
                  'Placeholder founder biography. Verified biography and profile details are configurable directly through the iDigiCampus Website Admin Panel.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {founder.linkedinUrl ? (
                  <a
                    href={founder.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0A66C2] text-white hover:opacity-95"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn Profile</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs bg-white/5 border border-white/10 text-slate-400">
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn URL Configurable in Admin</span>
                  </span>
                )}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs bg-white/5 border border-white/10 text-slate-200">
                  <Code2 className="w-4 h-4 text-brand-blue" />
                  <span>Engineered by {founder.developer || 'NovaNectar'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow"
            >
              <span>Connect With Our Team</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
