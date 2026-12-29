import React, { useState } from 'react';
import { CheckCircle2, CalendarCheck, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { apiFetch } from '../services/api';

const INSTITUTION_TYPES = [
  'University',
  'Autonomous College',
  'Affiliated College',
  'Engineering / Polytechnic',
  'Medical / Pharmacy',
  'Degree / Arts & Science',
  'Group of Institutions',
  'Other',
];

const MODULE_OPTIONS = [
  'Dashboard & Analytics',
  'Admission Management',
  'Student & Teacher Management',
  'Academic & Timetable Management',
  'Attendance Management',
  'Fee & Financial Management',
  'Examination & Marksheet',
  'Leave & Announcements',
];

const INITIAL_FORM = {
  fullName: '',
  collegeName: '',
  officialEmail: '',
  phoneNumber: '',
  institutionType: 'Autonomous College',
  studentCount: '',
  teacherCount: '',
  location: '',
  interestedModules: ['Dashboard & Analytics', 'Admission Management', 'Fee & Financial Management'],
  preferredDemoDate: '',
  additionalRequirements: '',
  websiteUrl: '', // honeypot
};

export default function DemoPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  const toggleModule = (mod) => {
    setForm((prev) => {
      const exists = prev.interestedModules.includes(mod);
      return {
        ...prev,
        interestedModules: exists
          ? prev.interestedModules.filter((m) => m !== mod)
          : [...prev.interestedModules, mod],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/demo', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmittedData(res.data || { collegeName: form.collegeName });
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message || 'Unable to submit demo request. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <SEOHead routePath="/demo" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Book a Free Demo' }]} dark />
          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl sm:text-5xl font-extrabold">
              Book a Personalized iDigiCampus Walkthrough
            </h1>
            <p className="text-slate-300 text-base sm:text-lg">
              See how iDigiCampus adapts to your institution’s academic programs, fee policies, examination rules, and role hierarchy.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-card space-y-4">
              <CalendarCheck className="w-8 h-8 text-brand-blue" />
              <h2 className="text-xl font-extrabold text-navy-900">What Happens During Your Demo</h2>
              <ul className="space-y-3 text-sm text-slate-700">
                {[
                  'Live tour of Super Admin, School Admin, Teacher & Student panels',
                  'Walkthrough of all 8 core School ERP features',
                  'Guidance on school onboarding, data setup & payment readiness',
                  'Tailored institutional quotation & deployment roadmap',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-navy-950 text-white rounded-3xl p-7 border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-brand-blue font-bold text-sm">
                <ShieldCheck className="w-5 h-5" /> Protected Submission
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Your enquiry is transmitted directly to the iDigiCampus solutions desk with rate limiting and spam protection.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-card">
              {submittedData ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-navy-900">Demo Request Confirmed</h2>
                  <p className="text-sm text-brand-muted max-w-md mx-auto">
                    Thank you! Your demo request for <strong>{submittedData.collegeName}</strong> has been saved and queued for our institutional solutions team.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-navy-900"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="text-2xl font-extrabold text-navy-900">Institution Details</h2>

                  {error && (
                    <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                      {error}
                    </div>
                  )}

                  {/* Honeypot anti-spam field */}
                  <input
                    type="text"
                    name="websiteUrl"
                    value={form.websiteUrl}
                    onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Dr. / Prof. Full Name"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">College / Institution Name *</label>
                      <input
                        type="text"
                        required
                        value={form.collegeName}
                        onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                        placeholder="Institution Name"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Official Email *</label>
                      <input
                        type="email"
                        required
                        value={form.officialEmail}
                        onChange={(e) => setForm({ ...form, officialEmail: e.target.value })}
                        placeholder="name@college.edu"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={form.phoneNumber}
                        onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Institution Type *</label>
                      <select
                        value={form.institutionType}
                        onChange={(e) => setForm({ ...form, institutionType: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none bg-white"
                      >
                        {INSTITUTION_TYPES.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Location (City, State) *</label>
                      <input
                        type="text"
                        required
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        placeholder="City, State / Country"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Number of Students *</label>
                      <select
                        required
                        value={form.studentCount}
                        onChange={(e) => setForm({ ...form, studentCount: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none bg-white"
                      >
                        <option value="">Select range</option>
                        <option value="Under 500">Under 500</option>
                        <option value="500 - 2,000">500 - 2,000</option>
                        <option value="2,000 - 5,000">2,000 - 5,000</option>
                        <option value="5,000 - 15,000">5,000 - 15,000</option>
                        <option value="15,000+">15,000+</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Number of Teachers *</label>
                      <select
                        required
                        value={form.teacherCount}
                        onChange={(e) => setForm({ ...form, teacherCount: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none bg-white"
                      >
                        <option value="">Select range</option>
                        <option value="Under 30">Under 30</option>
                        <option value="30 - 100">30 - 100</option>
                        <option value="100 - 300">100 - 300</option>
                        <option value="300+">300+</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-2">Interested Modules</label>
                    <div className="flex flex-wrap gap-2">
                      {MODULE_OPTIONS.map((mod) => {
                        const checked = form.interestedModules.includes(mod);
                        return (
                          <button
                            key={mod}
                            type="button"
                            onClick={() => toggleModule(mod)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                              checked
                                ? 'bg-brand-blue text-white border-brand-blue'
                                : 'bg-brand-surface text-slate-700 border-slate-200 hover:border-brand-blue/50'
                            }`}
                          >
                            {mod}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Preferred Demo Date</label>
                      <input
                        type="date"
                        value={form.preferredDemoDate}
                        onChange={(e) => setForm({ ...form, preferredDemoDate: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1.5">Additional Requirements</label>
                    <textarea
                      rows={3}
                      value={form.additionalRequirements}
                      onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
                      placeholder="Share specific workflows, multi-campus needs, or integration questions..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow hover:opacity-95 disabled:opacity-60 transition-all"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Request...</span>
                      </>
                    ) : (
                      <>
                        <span>Request Free Demo</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
