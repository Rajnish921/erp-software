import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, ArrowRight, Search } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import IconResolver from '../components/common/IconResolver';
import { USER_PANELS } from '../data/userPanels';

export default function UserPanelsPage() {
  const [query, setQuery] = useState('');

  const filtered = USER_PANELS.filter((p) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      p.role.toLowerCase().includes(q) ||
      p.audience.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q)
    );
  });

  return (
    <MainLayout>
      <SEOHead routePath="/user-panels" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'User Panels (4 Roles)' }]} dark />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-violet/20 text-purple-200 border border-brand-violet/30">
                4 Role-Based Workspaces
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold">
                Dedicated Panels for Every Campus Stakeholder
              </h1>
              <p className="text-slate-300 text-base sm:text-lg">
                Every user in your institution gets a focused interface scoped by strict role-based access control.
              </p>
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by role..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((panel, idx) => (
            <article
              key={panel.id}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between hover:shadow-xl transition-shadow"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${panel.accent} text-white flex items-center justify-center shadow shrink-0`}>
                    <IconResolver name={panel.icon} className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                    Panel #{String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-navy-900">{panel.role}</h2>
                  <p className="text-xs font-semibold text-brand-blue mt-0.5">{panel.audience}</p>
                  <p className="text-sm text-brand-muted mt-2 leading-relaxed">{panel.summary}</p>
                </div>

                <div className="space-y-1.5 pt-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-navy-900">Key Capabilities</h3>
                  <ul className="space-y-1.5">
                    {panel.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-100 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {panel.permissions.map((perm) => (
                    <span
                      key={perm}
                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-navy-950/5 text-navy-900"
                    >
                      <ShieldCheck className="w-3 h-3 text-brand-blue" />
                      {perm}
                    </span>
                  ))}
                </div>
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-violet transition-colors"
                >
                  <span>Preview {panel.role} Panel in Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </MainLayout>
  );
}
