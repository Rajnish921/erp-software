import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { SOLUTIONS_LANDING_PAGES } from '../data/solutionsData';

export default function SolutionLandingPage() {
  const { slug } = useParams();
  const data = SOLUTIONS_LANDING_PAGES[slug] || SOLUTIONS_LANDING_PAGES['college-management-software'];

  return (
    <MainLayout>
      <SEOHead
        routePath={`/solutions/${data.slug}`}
        title={data.title}
        description={data.metaDescription}
        keywords={[data.keyword, 'iDigiCampus', 'College ERP']}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: `iDigiCampus ${data.keyword}`,
          description: data.metaDescription,
        }}
      />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Solutions', path: '/features' }, { label: data.keyword }]} dark />
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
              <Sparkles className="w-3.5 h-3.5" /> {data.keyword}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">{data.headline}</h1>
            <p className="text-slate-300 text-base sm:text-lg">{data.subheadline}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow"
              >
                <span>Book a Free Demo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-white/10 border border-white/15"
              >
                <span>Explore All 8 Core Features</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-card space-y-5">
            <h2 className="text-2xl font-extrabold text-navy-900">
              Key Capabilities of iDigiCampus {data.keyword}
            </h2>
            <ul className="space-y-3">
              {data.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-slate-700">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-card space-y-4">
            <h3 className="text-lg font-extrabold text-navy-900">Related Platform Modules</h3>
            <div className="flex flex-wrap gap-3">
              {data.relatedModules.map((mod) => (
                <Link
                  key={mod}
                  to="/features"
                  className="px-4 py-2 rounded-xl bg-brand-surface border border-slate-200 text-sm font-semibold text-navy-900 hover:border-brand-blue"
                >
                  {mod}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
