import React, { useEffect, useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { useWebsite } from '../../context/WebsiteContext';

export default function AdminWebsiteSettingsSection() {
  const { refreshConfig } = useWebsite();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    apiFetch('/admin/website')
      .then((res) => setForm(res.data))
      .catch((e) => setErr(e.message));
  }, []);

  if (!form) {
    return <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-brand-muted">Loading website settings...</div>;
  }

  const updateNested = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [field]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/admin/website', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      await refreshConfig();
      setMsg('Website settings saved and synced across the public site.');
    } catch (error) {
      setErr(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-900">Website Content &amp; Global Settings</h2>
          <p className="text-sm text-brand-muted">Manage hero copy, announcement bar, founder profile, contact details, legal drafts, and analytics keys.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save All Changes</span>
        </button>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-semibold">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">{err}</div>}

      {/* Brand & Announcement Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-4">
        <h3 className="font-bold text-navy-900">Brand &amp; Announcement Bar</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline || ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Copyright Year</label>
            <input
              type="text"
              value={form.footerCopyrightYear || ''}
              onChange={(e) => setForm({ ...form, footerCopyrightYear: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(form.announcementBar?.enabled)}
              onChange={(e) => updateNested('announcementBar', 'enabled', e.target.checked)}
            />
            <span className="text-xs font-semibold text-navy-900">Enable Top Announcement Bar</span>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-navy-900 mb-1">Announcement Text</label>
            <input
              type="text"
              value={form.announcementBar?.text || ''}
              onChange={(e) => updateNested('announcementBar', 'text', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-4">
        <h3 className="font-bold text-navy-900">Home Hero Section</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Hero Badge</label>
            <input
              type="text"
              value={form.hero?.badge || ''}
              onChange={(e) => updateNested('hero', 'badge', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Hero Headline</label>
            <input
              type="text"
              value={form.hero?.headline || ''}
              onChange={(e) => updateNested('hero', 'headline', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Hero Supporting Text</label>
            <textarea
              rows={2}
              value={form.hero?.subheadline || ''}
              onChange={(e) => updateNested('hero', 'subheadline', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Founder Profile */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-4">
        <h3 className="font-bold text-navy-900">Founder &amp; Developer Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Founder Name</label>
            <input
              type="text"
              value={form.founder?.name || ''}
              onChange={(e) => updateNested('founder', 'name', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Designation</label>
            <input
              type="text"
              value={form.founder?.designation || ''}
              onChange={(e) => updateNested('founder', 'designation', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Founder Photo URL</label>
            <input
              type="text"
              value={form.founder?.photoUrl || ''}
              onChange={(e) => updateNested('founder', 'photoUrl', e.target.value)}
              placeholder="/uploads/media/..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">LinkedIn Profile URL</label>
            <input
              type="url"
              value={form.founder?.linkedinUrl || ''}
              onChange={(e) => updateNested('founder', 'linkedinUrl', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-navy-900 mb-1">Founder Biography</label>
            <textarea
              rows={3}
              value={form.founder?.bio || ''}
              onChange={(e) => updateNested('founder', 'bio', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Contact & Analytics */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-4">
        <h3 className="font-bold text-navy-900">Contact Details &amp; Web Analytics</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Sales Email</label>
            <input
              type="text"
              value={form.contact?.salesEmail || ''}
              onChange={(e) => updateNested('contact', 'salesEmail', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Support Email</label>
            <input
              type="text"
              value={form.contact?.supportEmail || ''}
              onChange={(e) => updateNested('contact', 'supportEmail', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Phone Number</label>
            <input
              type="text"
              value={form.contact?.phone || ''}
              onChange={(e) => updateNested('contact', 'phone', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Office Address</label>
            <input
              type="text"
              value={form.contact?.officeAddress || ''}
              onChange={(e) => updateNested('contact', 'officeAddress', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Google Analytics Measurement ID</label>
            <input
              type="text"
              value={form.analytics?.gaMeasurementId || ''}
              onChange={(e) => updateNested('analytics', 'gaMeasurementId', e.target.value)}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Google Search Console Verification Code</label>
            <input
              type="text"
              value={form.analytics?.gscVerificationCode || ''}
              onChange={(e) => updateNested('analytics', 'gscVerificationCode', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Legal Pages */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-4">
        <h3 className="font-bold text-navy-900">Editable Legal Documents (HTML)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ['privacyPolicy', 'Privacy Policy'],
            ['termsAndConditions', 'Terms & Conditions'],
            ['cookiePolicy', 'Cookie Policy'],
            ['refundPolicy', 'Refund Policy'],
            ['dataProtection', 'Data Protection Policy'],
            ['softwareLicense', 'Software License'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-bold text-navy-900 mb-1">{label}</label>
              <textarea
                rows={4}
                value={form.legalPages?.[key] || ''}
                onChange={(e) => updateNested('legalPages', key, e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
