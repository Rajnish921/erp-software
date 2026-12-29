import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Info } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Accordion from '../components/common/Accordion';
import { apiFetch } from '../services/api';

const COMPARISON_ROWS = [
  ['students', 'Number of Students'],
  ['teachers', 'Number of Teachers'],
  ['adminAccounts', 'Admin Accounts'],
  ['storage', 'Cloud Storage'],
  ['academicModules', 'Academic Modules'],
  ['financeModules', 'Finance Modules'],
  ['mobileAccess', 'Mobile Access'],
  ['desktopAccess', 'Desktop Access'],
  ['reports', 'Reports & Exports'],
  ['integrations', 'Integrations'],
  ['support', 'Support SLA'],
  ['customBranding', 'Custom Branding'],
];

export default function PricingPage() {
  const [plans, setPlans] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [billing, setBilling] = useState('yearly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/pricing').catch(() => ({ data: [] })),
      apiFetch('/faqs?category=pricing').catch(() => ({ data: [] })),
    ]).then(([planRes, faqRes]) => {
      if (Array.isArray(planRes?.data)) setPlans(planRes.data);
      if (Array.isArray(faqRes?.data)) setFaqs(faqRes.data);
      setLoading(false);
    });
  }, []);

  return (
    <MainLayout>
      <SEOHead routePath="/pricing" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Pricing' }]} dark />
          <div className="text-center max-w-3xl mx-auto space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
              <Info className="w-3.5 h-3.5" /> Configurable Sample Reference Pricing
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold">
              Flexible Plans Designed for Every Campus Size
            </h1>
            <p className="text-slate-300 text-sm sm:text-base">
              Sample commercial plans below are controlled from the iDigiCampus Admin Panel. Request a formal institutional quotation tailored to your student strength and modules.
            </p>

            {/* Monthly / Yearly Toggle */}
            <div className="inline-flex items-center p-1.5 rounded-2xl bg-navy-900 border border-white/10">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  billing === 'monthly' ? 'bg-brand-blue text-white shadow' : 'text-slate-300 hover:text-white'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all inline-flex items-center gap-2 ${
                  billing === 'yearly' ? 'bg-gradient-to-r from-[#397BFF] to-[#7955FF] text-white shadow' : 'text-slate-300 hover:text-white'
                }`}
              >
                <span>Annual Billing</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300">
                  Sample Save 20%
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-96 rounded-3xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans.map((plan) => (
                <div
                  key={plan.slug}
                  className={`rounded-3xl p-7 flex flex-col justify-between transition-all ${
                    plan.isPopular
                      ? 'bg-navy-950 text-white border-2 border-brand-blue shadow-glass'
                      : 'bg-white text-navy-900 border border-slate-200/90 shadow-card'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xl font-extrabold">{plan.name}</h2>
                      {plan.isPopular && (
                        <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-brand-blue text-white">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className={`text-xs leading-relaxed ${plan.isPopular ? 'text-slate-300' : 'text-brand-muted'}`}>
                      {plan.tagline}
                    </p>

                    <div className="pt-2 pb-4 border-b border-current/10">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-extrabold">
                          {billing === 'yearly' ? plan.priceDisplayYearly : plan.priceDisplayMonthly}
                        </span>
                        {!plan.isCustom && (
                          <span className={`text-xs ${plan.isPopular ? 'text-slate-400' : 'text-brand-muted'}`}>
                            / month (sample)
                          </span>
                        )}
                      </div>
                      {plan.isSamplePricing && (
                        <span className="inline-block mt-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-600">
                          Sample Pricing Tier
                        </span>
                      )}
                    </div>

                    <ul className="space-y-2.5">
                      {(plan.features || []).map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 space-y-2">
                    <Link
                      to={plan.ctaLink || '/demo'}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        plan.isPopular
                          ? 'bg-gradient-to-r from-[#397BFF] to-[#7955FF] text-white shadow-glow'
                          : 'bg-navy-900 text-white hover:bg-navy-800'
                      }`}
                    >
                      <span>{plan.ctaLabel || 'Request Quotation'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/contact?type=sales"
                      className={`w-full inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold ${
                        plan.isPopular ? 'text-slate-300 hover:text-white' : 'text-brand-muted hover:text-navy-900'
                      }`}
                    >
                      Contact Sales
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Full Feature Comparison Matrix */}
          {plans.length > 0 && (
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 text-center mb-8">
                Complete Plan Comparison
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-navy-950 text-white">
                      <th className="py-4 px-5 font-bold">Specification</th>
                      {plans.map((p) => (
                        <th key={p.slug} className="py-4 px-5 font-bold">
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {COMPARISON_ROWS.map(([key, label]) => (
                      <tr key={key} className="hover:bg-slate-50">
                        <td className="py-3.5 px-5 font-semibold text-navy-900">{label}</td>
                        {plans.map((p) => (
                          <td key={p.slug + key} className="py-3.5 px-5 text-slate-700 text-xs sm:text-sm">
                            {p.limits?.[key] || 'Configurable'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pricing FAQs */}
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-extrabold text-navy-900 text-center mb-6">
              Pricing &amp; Licensing FAQs
            </h2>
            <Accordion items={faqs} />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
