import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, MapPin, CheckCircle2, Send, Loader2 } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { useWebsite } from '../context/WebsiteContext';
import { apiFetch } from '../services/api';

const ENQUIRY_TYPES = [
  { value: 'business', label: 'Business Enquiry' },
  { value: 'sales', label: 'Sales & Pricing Enquiry' },
  { value: 'support', label: 'Technical Support' },
  { value: 'partnership', label: 'Partnership Enquiry' },
  { value: 'software_access', label: 'Software Access Request' },
  { value: 'general', label: 'General Enquiry' },
];

export default function ContactPage() {
  const { settings } = useWebsite();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'sales';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    enquiryType: ENQUIRY_TYPES.some((t) => t.value === initialType) ? initialType : 'general',
    subject: '',
    message: '',
    websiteUrl: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType && ENQUIRY_TYPES.some((t) => t.value === paramType)) {
      setForm((prev) => ({ ...prev, enquiryType: paramType }));
    }
  }, [searchParams]);

  const contact = settings?.contact || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccess(true);
      setForm({
        name: '',
        email: '',
        phone: '',
        organization: '',
        enquiryType: 'general',
        subject: '',
        message: '',
        websiteUrl: '',
      });
    } catch (err) {
      setError(err.message || 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <SEOHead routePath="/contact" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Contact Us' }]} dark />
          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl sm:text-5xl font-extrabold">
              Get in Touch With the iDigiCampus Team
            </h1>
            <p className="text-slate-300 text-base sm:text-lg">
              Reach out for institutional sales, technical assistance, software access requests, or strategic partnerships.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Configurable Contact Info */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-card space-y-5">
              <h2 className="text-xl font-extrabold text-navy-900">Direct Channels</h2>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-navy-900">Sales &amp; Business</p>
                    <p className="text-brand-muted">{contact.salesEmail}</p>
                    <p className="font-bold text-navy-900 mt-2">Technical Support</p>
                    <p className="text-brand-muted">{contact.supportEmail}</p>
                    <p className="font-bold text-navy-900 mt-2">Partnerships</p>
                    <p className="text-brand-muted">{contact.partnershipEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-2 border-t border-slate-100">
                  <Phone className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-navy-900">Phone</p>
                    <p className="text-brand-muted">{contact.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-2 border-t border-slate-100">
                  <MapPin className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-navy-900">Office Location</p>
                    <p className="text-brand-muted">{contact.officeAddress}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map Integration Area */}
            <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-card">
              {contact.mapEmbedUrl ? (
                <iframe
                  title="iDigiCampus Office Map"
                  src={contact.mapEmbedUrl}
                  className="w-full h-56 border-0"
                  loading="lazy"
                />
              ) : (
                <div className="h-48 bg-navy-950 text-slate-300 flex flex-col items-center justify-center p-6 text-center">
                  <MapPin className="w-8 h-8 text-brand-blue mb-2" />
                  <p className="text-xs font-semibold text-white">Interactive Map Embed Slot</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Configure an official Google Maps / OpenStreetMap embed URL in Admin Website Settings.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-card">
              {success ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-navy-900">Message Received</h2>
                  <p className="text-sm text-brand-muted max-w-md mx-auto">
                    Thank you for contacting iDigiCampus. Your enquiry has been recorded and routed to the appropriate team.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSuccess(false)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-navy-900"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="text-2xl font-extrabold text-navy-900">Send an Enquiry</h2>
                  {error && (
                    <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                      {error}
                    </div>
                  )}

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
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Phone Number</label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1.5">Institution / Organization</label>
                      <input
                        type="text"
                        value={form.organization}
                        onChange={(e) => setForm({ ...form, organization: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1.5">Enquiry Department *</label>
                    <select
                      value={form.enquiryType}
                      onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-brand-blue focus:outline-none"
                    >
                      {ENQUIRY_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1.5">Subject *</label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1.5">Message *</label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-brand-blue focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] shadow-glow disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{submitting ? 'Sending...' : 'Send Enquiry'}</span>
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
