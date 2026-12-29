import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, FileText, Video, Download, Sparkles, ArrowRight, HelpCircle } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { apiFetch } from '../services/api';

const RESOURCE_TYPES = [
  { key: 'all', label: 'All Resources' },
  { key: 'erp_guide', label: 'College ERP Guides' },
  { key: 'tutorial', label: 'Product Tutorials' },
  { key: 'documentation', label: 'Documentation' },
  { key: 'user_manual', label: 'User Manuals' },
  { key: 'video_tutorial', label: 'Video Tutorials' },
  { key: 'product_update', label: 'Product Updates' },
  { key: 'downloadable_guide', label: 'Downloadable Guides' },
];

export default function ResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'all';
  const [selectedType, setSelectedType] = useState(initialType);
  const [resources, setResources] = useState([]);
  const [activeResource, setActiveResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = searchParams.get('type') || 'all';
    setSelectedType(t);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const query = selectedType !== 'all' ? `?type=${selectedType}` : '';
    apiFetch(`/resources${query}`)
      .then((res) => {
        if (Array.isArray(res?.data)) setResources(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedType]);

  const handleSelectType = (key) => {
    setSelectedType(key);
    if (key === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ type: key });
    }
  };

  return (
    <MainLayout>
      <SEOHead routePath="/resources" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Resources' }]} dark />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-4">
              <h1 className="text-3xl sm:text-5xl font-extrabold">
                iDigiCampus Resource Center
              </h1>
              <p className="text-slate-300 text-base sm:text-lg">
                Implementation guides, product tutorials, technical documentation, user manuals, and product updates.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15"
              >
                <BookOpen className="w-4 h-4 text-brand-blue" />
                <span>Read Blog</span>
              </Link>
              <Link
                to="/support#faqs"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15"
              >
                <HelpCircle className="w-4 h-4 text-brand-violet" />
                <span>FAQs &amp; Support</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap gap-2">
            {RESOURCE_TYPES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => handleSelectType(t.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  selectedType === t.key
                    ? 'bg-navy-900 text-white shadow'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-blue'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-56 rounded-2xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((res) => (
                <article
                  key={res._id}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-blue/10 text-brand-blue">
                        {res.category}
                      </span>
                      <span className="text-brand-muted">{res.readTime}</span>
                    </div>
                    <h2 className="text-lg font-extrabold text-navy-900">{res.title}</h2>
                    <p className="text-sm text-brand-muted leading-relaxed">{res.summary}</p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveResource(res)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-violet"
                    >
                      {res.type === 'video_tutorial' ? <Video className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                      <span>Open Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {res.externalOrFileUrl && (
                      <a
                        href={res.externalOrFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {activeResource && (
            <div className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-glass border border-slate-200 max-h-[85vh] overflow-y-auto space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase text-brand-blue">{activeResource.category}</span>
                    <h3 className="text-2xl font-extrabold text-navy-900 mt-1">{activeResource.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveResource(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-navy-900 hover:bg-slate-200"
                  >
                    Close
                  </button>
                </div>
                <p className="text-sm font-medium text-slate-600">{activeResource.summary}</p>
                <div className="p-5 rounded-2xl bg-brand-surface border border-slate-200 text-sm text-navy-900 leading-relaxed whitespace-pre-line">
                  {activeResource.content || activeResource.summary}
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Link
                    to="/demo"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Book Walkthrough</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
