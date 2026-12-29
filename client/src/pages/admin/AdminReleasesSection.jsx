import React, { useEffect, useState } from 'react';
import { Upload, ShieldCheck, Trash2, CheckCircle2, Clock, Loader2, Download } from 'lucide-react';
import { apiFetch } from '../../services/api';

export default function AdminReleasesSection() {
  const [releases, setReleases] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    platform: 'windows',
    version: '',
    releaseName: '',
    releaseNotes: '',
    fileUrl: '',
    supportedOsVersions: '',
    minimumRequirements: '',
    distributionType: 'installer',
    isVerified: false,
    isPublished: false,
    isLatest: true,
  });
  const [file, setFile] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/admin/releases');
      setReleases(res?.data?.releases || []);
      setEvents(res?.data?.recentEvents || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (file) fd.append('installerFile', file);

      await apiFetch('/admin/releases', { method: 'POST', body: fd });
      setSuccess('Software release saved successfully. SHA-256 checksum generated if binary was attached.');
      setForm({
        platform: 'windows',
        version: '',
        releaseName: '',
        releaseNotes: '',
        fileUrl: '',
        supportedOsVersions: '',
        minimumRequirements: '',
        distributionType: 'installer',
        isVerified: false,
        isPublished: false,
        isLatest: true,
      });
      setFile(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFlag = async (rel, field) => {
    setError('');
    try {
      await apiFetch(`/admin/releases/${rel._id}`, {
        method: 'PUT',
        body: JSON.stringify({ [field]: !rel[field] }),
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this software release permanently?')) return;
    try {
      await apiFetch(`/admin/releases/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Software Releases &amp; Download Center</h2>
        <p className="text-sm text-brand-muted">
          Upload verified Windows (.exe/.msi), Android (.apk), or official Store links. Releases cannot be published until marked verified.
        </p>
      </div>

      {error && <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">{error}</div>}
      {success && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">{success}</div>}

      {/* Create New Release Form */}
      <form onSubmit={handleCreate} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card space-y-4">
        <h3 className="font-bold text-navy-900 flex items-center gap-2">
          <Upload className="w-4 h-4 text-brand-blue" /> Publish / Stage New Release
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Platform *</label>
            <select
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="windows">Windows (.exe / .msi)</option>
              <option value="android">Android (Play Store / APK)</option>
              <option value="ios">iOS (App Store Link)</option>
              <option value="web">Web Portal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Version *</label>
            <input
              type="text"
              required
              value={form.version}
              onChange={(e) => setForm({ ...form, version: e.target.value })}
              placeholder="e.g. 2.4.0"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Release Name *</label>
            <input
              type="text"
              required
              value={form.releaseName}
              onChange={(e) => setForm({ ...form, releaseName: e.target.value })}
              placeholder="e.g. Campus Desktop Stable"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Upload Installer File (.exe, .msi, .apk, .zip)</label>
            <input
              type="file"
              accept=".exe,.msi,.apk,.zip"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-navy-900 file:text-white file:font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Or Official Store / External URL</label>
            <input
              type="url"
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Supported OS Versions</label>
            <input
              type="text"
              value={form.supportedOsVersions}
              onChange={(e) => setForm({ ...form, supportedOsVersions: e.target.value })}
              placeholder="Windows 10 / 11 (64-bit)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1">Distribution Type</label>
            <select
              value={form.distributionType}
              onChange={(e) => setForm({ ...form, distributionType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="installer">Direct Installer</option>
              <option value="apk">Verified APK</option>
              <option value="store_link">Official App Store Link</option>
              <option value="web_portal">Web Portal Link</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Minimum System Requirements</label>
          <input
            type="text"
            value={form.minimumRequirements}
            onChange={(e) => setForm({ ...form, minimumRequirements: e.target.value })}
            placeholder="4 GB RAM, 500 MB free disk space"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Release Notes</label>
          <textarea
            rows={3}
            value={form.releaseNotes}
            onChange={(e) => setForm({ ...form, releaseNotes: e.target.value })}
            placeholder="What changed in this release..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-semibold text-navy-900">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVerified}
              onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
            />
            <span>Security &amp; Checksum Verified</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            <span>Publish to Download Center</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isLatest}
              onChange={(e) => setForm({ ...form, isLatest: e.target.checked })}
            />
            <span>Set as Latest for Platform</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Save Software Release</span>
        </button>
      </form>

      {/* Release Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <th className="py-3 px-4">Platform &amp; Version</th>
              <th className="py-3 px-4">Checksum / Size</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Downloads</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-brand-muted">Loading releases...</td></tr>
            ) : releases.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-brand-muted">No software releases uploaded yet.</td></tr>
            ) : (
              releases.map((rel) => (
                <tr key={rel._id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-navy-900 text-white">{rel.platform}</span>
                      <span className="font-bold text-navy-900">v{rel.version}</span>
                      {rel.isLatest && <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">Latest</span>}
                    </div>
                    <p className="text-xs text-brand-muted mt-0.5">{rel.releaseName}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <p className="font-semibold text-navy-900">{rel.fileSize || 'External Link'}</p>
                    {rel.checksum && <p className="font-mono text-[11px] text-slate-500 max-w-[200px] truncate">{rel.checksum}</p>}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFlag(rel, 'isVerified')}
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                          rel.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" /> {rel.isVerified ? 'Verified' : 'Verify'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFlag(rel, 'isPublished')}
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                          rel.isPublished ? 'bg-brand-blue/15 text-brand-blue' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {rel.isPublished ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {rel.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-navy-900">
                    <span className="inline-flex items-center gap-1">
                      <Download className="w-3.5 h-3.5 text-brand-blue" /> {rel.downloadCount}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(rel._id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Delete release"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Recent Download Events */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card">
        <h3 className="font-bold text-navy-900 mb-3 text-sm">Recent Download Analytics Events</h3>
        {events.length === 0 ? (
          <p className="text-xs text-brand-muted">No download events recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
            {events.slice(0, 9).map((ev) => (
              <div key={ev._id} className="p-2.5 rounded-xl bg-brand-surface border border-slate-200 flex items-center justify-between">
                <span>
                  <strong className="uppercase">{ev.platform}</strong> v{ev.version} ({ev.userAgentFamily})
                </span>
                <span className="font-semibold text-emerald-600">{ev.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
