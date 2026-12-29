import React, { useEffect, useState } from 'react';
import { LifeBuoy, Search, CheckCircle2, Ticket, Wrench, MonitorDown, Loader2 } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import SEOHead from '../components/common/SEOHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Accordion from '../components/common/Accordion';
import { apiFetch } from '../services/api';

const TROUBLESHOOTING = [
  {
    icon: MonitorDown,
    title: 'Installation & Checksum Help',
    items: [
      'Always verify the SHA-256 checksum printed on the Download Center before running an installer.',
      'On Windows, run campus workstation installers with local administrator privileges.',
      'Ensure institutional firewalls allow HTTPS traffic to your configured iDigiCampus tenant domain.',
    ],
  },
  {
    icon: Wrench,
    title: 'Common Troubleshooting',
    items: [
      'If an admin session expires, sign out and re-authenticate to refresh your JWT token.',
      'Verify SMTP credentials in environment config if transactional demo/ticket emails are only logging in dev.',
      'Check file size and extension limits (.exe, .msi, .apk, .zip) when uploading software releases.',
    ],
  },
];

export default function SupportPage() {
  const [faqs, setFaqs] = useState([]);
  const [ticketForm, setTicketForm] = useState({
    name: '',
    email: '',
    institutionName: '',
    category: 'general',
    priority: 'medium',
    subject: '',
    description: '',
    websiteUrl: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const [trackQuery, setTrackQuery] = useState({ ticketNumber: '', email: '' });
  const [trackedTicket, setTrackedTicket] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    apiFetch('/faqs')
      .then((res) => {
        if (Array.isArray(res?.data)) setFaqs(res.data);
      })
      .catch(() => {});
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/support/tickets', {
        method: 'POST',
        body: JSON.stringify(ticketForm),
      });
      setCreatedTicket(res.data);
      setTicketForm({
        name: '',
        email: '',
        institutionName: '',
        category: 'general',
        priority: 'medium',
        subject: '',
        description: '',
        websiteUrl: '',
      });
    } catch (err) {
      setSubmitError(err.message || 'Could not submit support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackTicket = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTrackedTicket(null);
    setTracking(true);
    try {
      const params = new URLSearchParams({
        ticketNumber: trackQuery.ticketNumber.trim(),
        email: trackQuery.email.trim(),
      });
      const res = await apiFetch(`/support/tickets/track?${params.toString()}`);
      setTrackedTicket(res.data);
    } catch (err) {
      setTrackError(err.message || 'Ticket not found.');
    } finally {
      setTracking(false);
    }
  };

  return (
    <MainLayout>
      <SEOHead routePath="/support" />

      <section className="bg-navy-950 bg-hero-mesh text-white pt-12 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Support Center' }]} dark />
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-blue/20 text-brand-blue border border-brand-blue/30">
              <LifeBuoy className="w-4 h-4" /> Knowledge Base &amp; Ticket Desk
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold">
              How Can We Help Your Campus Today?
            </h1>
            <p className="text-slate-300 text-base sm:text-lg">
              Browse installation help, troubleshooting guides, FAQs, or open and track a live support ticket.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Knowledge Base & Troubleshooting */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TROUBLESHOOTING.map((block) => {
              const Icon = block.icon;
              return (
                <div key={block.title} className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-card space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-blue/15 text-brand-blue flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-extrabold text-navy-900">{block.title}</h2>
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    {block.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Support Ticket Form & Ticket Tracking */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card">
              <div className="flex items-center gap-2.5 mb-5">
                <Ticket className="w-5 h-5 text-brand-blue" />
                <h2 className="text-2xl font-extrabold text-navy-900">Submit a Support Ticket</h2>
              </div>

              {createdTicket ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <p className="font-bold text-emerald-900 text-lg">Ticket Created Successfully</p>
                  <p className="text-sm text-emerald-800">
                    Your reference ticket number is <strong className="font-mono">{createdTicket.ticketNumber}</strong>. Keep this number and your email address to track ticket progress anytime.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCreatedTicket(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-700"
                  >
                    Create Another Ticket
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateTicket} className="space-y-4">
                  {submitError && (
                    <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                      {submitError}
                    </div>
                  )}

                  <input
                    type="text"
                    name="websiteUrl"
                    value={ticketForm.websiteUrl}
                    onChange={(e) => setTicketForm({ ...ticketForm, websiteUrl: e.target.value })}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={ticketForm.name}
                        onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        value={ticketForm.email}
                        onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy-900 mb-1">Institution Name</label>
                      <input
                        type="text"
                        value={ticketForm.institutionName}
                        onChange={(e) => setTicketForm({ ...ticketForm, institutionName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-bold text-navy-900 mb-1">Category</label>
                        <select
                          value={ticketForm.category}
                          onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="installation">Installation</option>
                          <option value="bug_report">Bug Report</option>
                          <option value="account_access">Account Access</option>
                          <option value="billing">Billing</option>
                          <option value="integration">Integration</option>
                          <option value="general">General</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-navy-900 mb-1">Priority</label>
                        <select
                          value={ticketForm.priority}
                          onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="critical">Critical</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1">Subject *</label>
                    <input
                      type="text"
                      required
                      value={ticketForm.subject}
                      onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-navy-900 mb-1">Issue Description *</label>
                    <textarea
                      rows={4}
                      required
                      value={ticketForm.description}
                      onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF] disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{submitting ? 'Creating Ticket...' : 'Submit Ticket'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Track Ticket */}
            <div className="lg:col-span-5 bg-navy-950 text-white rounded-3xl p-6 sm:p-8 border border-white/10 shadow-glass space-y-5 h-fit">
              <div className="flex items-center gap-2.5">
                <Search className="w-5 h-5 text-brand-blue" />
                <h2 className="text-xl font-extrabold">Track Existing Ticket</h2>
              </div>
              <p className="text-xs text-slate-300">
                Enter your ticket reference number (e.g. <span className="font-mono">IDC-...</span>) and the email used during submission.
              </p>

              <form onSubmit={handleTrackTicket} className="space-y-3">
                <input
                  type="text"
                  required
                  value={trackQuery.ticketNumber}
                  onChange={(e) => setTrackQuery({ ...trackQuery, ticketNumber: e.target.value })}
                  placeholder="Ticket Number (IDC-...)"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400"
                />
                <input
                  type="email"
                  required
                  value={trackQuery.email}
                  onChange={(e) => setTrackQuery({ ...trackQuery, email: e.target.value })}
                  placeholder="Registered Email"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={tracking}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold bg-brand-blue hover:opacity-95"
                >
                  {tracking ? 'Checking Status...' : 'Check Ticket Status'}
                </button>
              </form>

              {trackError && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/30 text-xs text-rose-200">
                  {trackError}
                </div>
              )}

              {trackedTicket && (
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-brand-blue">{trackedTicket.ticketNumber}</span>
                    <span className="uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      {trackedTicket.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-white">{trackedTicket.subject}</p>
                  <p className="text-slate-300">Category: {trackedTicket.category} &bull; Priority: {trackedTicket.priority}</p>
                  {trackedTicket.resolutionNotes && (
                    <p className="pt-2 border-t border-white/10 text-slate-200">
                      <strong>Notes:</strong> {trackedTicket.resolutionNotes}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* All FAQs */}
          <div id="faqs" className="max-w-4xl mx-auto scroll-mt-24">
            <h2 className="text-2xl font-extrabold text-navy-900 text-center mb-6">
              Knowledge Base FAQs
            </h2>
            <Accordion items={faqs} />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
