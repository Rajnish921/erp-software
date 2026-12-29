import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import IconResolver from '../components/common/IconResolver';
import { useWebsite } from '../context/WebsiteContext';

export default function FeaturesPage() {
  const { features } = useWebsite();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(features.map((f) => f.category)));
    return ['All', ...cats];
  }, [features]);

  const filtered = useMemo(() => {
    return features.filter((f) => {
      const catOk = selectedCategory === 'All' || f.category === selectedCategory;
      const q = searchTerm.trim().toLowerCase();
      const qOk =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.shortDescription.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [features, selectedCategory, searchTerm]);

  return (
    <MainLayout>
      <SEOHead
        routePath="/features"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: 'iDigiCampus Core School ERP Features',
          description: 'Core School ERP features: Dashboard & Analytics, Admission Management, Student & Teacher Management, Academic & Timetable Management, Attendance Management, Fee & Financial Management, Examination & Marksheet, and Leave & Announcements.',
        }}
      />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Core School ERP Features' }]} dark />
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
              <Sparkles className="w-3.5 h-3.5" /> 8 Core School ERP Features
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold">
              Core School ERP Features. Focused and Complete.
            </h1>
            <p className="text-slate-300 text-base sm:text-lg">
              Explore the 8 essential modules built into iDigiCampus to manage school operations cleanly without unnecessary clutter.
            </p>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="sticky top-[64px] lg:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ERP modules..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
            />
          </div>
        </div>
      </section>

      <section className="py-14 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <p className="font-bold text-navy-900">No matching modules found.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchTerm('');
                }}
                className="mt-3 text-sm font-semibold text-brand-blue hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filtered.map((feat) => (
              <article
                id={feat.slug}
                key={feat.slug}
                className="scroll-mt-36 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#397BFF] to-[#7955FF] text-white flex items-center justify-center shadow">
                      <IconResolver name={feat.icon} className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                        Module {String(feat.number).padStart(2, '0')} &bull; {feat.category}
                      </span>
                      <h2 className="text-2xl font-extrabold text-navy-900">{feat.title}</h2>
                    </div>
                  </div>

                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{feat.description}</p>

                  {feat.benefits?.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">Key Institutional Benefits</h3>
                      <ul className="space-y-1.5">
                        {feat.benefits.map((b) => (
                          <li key={b} className="flex items-start gap-2 text-sm text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {feat.highlights?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {feat.highlights.map((h) => (
                        <span
                          key={h}
                          className="text-xs font-semibold px-3 py-1 rounded-lg bg-brand-surface border border-slate-200 text-navy-800"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-2">
                    <Link
                      to={feat.ctaLink || '/demo'}
                      className="inline-flex items-center gap-2 text-sm font-bold text-brand-blue hover:text-brand-violet transition-colors"
                    >
                      <span>{feat.ctaLabel || 'Request Module Demo'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Dashboard Preview Card */}
                <div className="lg:col-span-5">
                  <div className="bg-navy-950 text-white rounded-2xl p-6 border border-white/10 shadow-glass space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="text-xs font-semibold text-slate-300">{feat.title} Preview</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-blue/20 text-brand-blue">
                        UI Mockup
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(feat.previewMetrics?.length ? feat.previewMetrics : [{ label: 'Status', value: 'Active' }, { label: 'Access', value: 'Role-Gated' }]).map((m) => (
                        <div key={m.label} className="bg-white/5 rounded-xl p-3.5 border border-white/10">
                          <p className="text-[11px] text-slate-400">{m.label}</p>
                          <p className="text-sm font-bold text-white mt-1">{m.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="bg-white/5 rounded-xl p-3.5 border border-white/10 flex items-center justify-between text-xs text-slate-300">
                      <span>Audit Trail &amp; Export Ready</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </MainLayout>
  );
}
