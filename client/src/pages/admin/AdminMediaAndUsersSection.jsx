import React, { useEffect, useState } from 'react';
import { Upload, Trash2, Copy, Check, UserPlus, Shield, Loader2 } from 'lucide-react';
import { apiFetch } from '../../services/api';

export function AdminMediaSection() {
  const [items, setItems] = useState([]);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [error, setError] = useState('');

  const loadMedia = async () => {
    try {
      const res = await apiFetch('/admin/media');
      setItems(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', title || file.name);
      fd.append('altText', altText || file.name);
      await apiFetch('/admin/media', { method: 'POST', body: fd });
      setFile(null);
      setTitle('');
      setAltText('');
      await loadMedia();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete media asset?')) return;
    await apiFetch(`/admin/media/${id}`, { method: 'DELETE' });
    await loadMedia();
  };

  const copyUrl = (id, url) => {
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Media Library</h2>
        <p className="text-sm text-brand-muted">Upload images (WebP, AVIF, PNG, JPG, SVG) and PDFs for blogs, founder photo, and resources.</p>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 text-xs text-rose-700 border border-rose-200">{error}</div>}

      <form onSubmit={handleUpload} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Asset Title"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Alt Text (SEO)</label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Descriptive alt text"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Select File *</label>
          <input
            type="file"
            required
            accept=".png,.jpg,.jpeg,.webp,.avif,.svg,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>Upload</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item._id} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-card space-y-3">
            {item.mimeType?.startsWith('image/') ? (
              <img src={item.url} alt={item.altText} className="w-full h-36 object-cover rounded-xl bg-slate-100" />
            ) : (
              <div className="w-full h-36 rounded-xl bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                {item.mimeType}
              </div>
            )}
            <div>
              <p className="font-bold text-sm text-navy-900 truncate">{item.title}</p>
              <p className="text-[11px] font-mono text-brand-muted truncate">{item.url}</p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => copyUrl(item._id, item.url)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue"
              >
                {copiedId === item._id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === item._id ? 'Copied' : 'Copy URL'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminUsersRolesSection() {
  const [data, setData] = useState({ users: [], roles: [], permissions: [] });
  const [form, setForm] = useState({ name: '', email: '', password: '', roleId: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await apiFetch('/admin/users');
      setData(res.data || { users: [], roles: [], permissions: [] });
      if (!form.roleId && res.data?.roles?.[0]?._id) {
        setForm((prev) => ({ ...prev, roleId: res.data.roles[0]._id }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiFetch('/admin/users', { method: 'POST', body: JSON.stringify(form) });
      setForm({ name: '', email: '', password: '', roleId: data.roles?.[0]?._id || '' });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleUserActive = async (u) => {
    await apiFetch(`/admin/users/${u._id}`, {
      method: 'PUT',
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-navy-900">Admin Users, Roles &amp; Permissions</h2>
        <p className="text-sm text-brand-muted">Manage role-based access control across website administrators.</p>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 text-xs text-rose-700 border border-rose-200">{error}</div>}

      <form onSubmit={handleCreateUser} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Email *</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Password (8+ chars) *</label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-navy-900 mb-1">Role *</label>
          <select
            value={form.roleId}
            onChange={(e) => setForm({ ...form, roleId: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            {data.roles.map((r) => (
              <option key={r._id} value={r._id}>{r.name}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Admin</span>
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Toggle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.users.map((u) => (
              <tr key={u._id}>
                <td className="py-3 px-4">
                  <p className="font-bold text-navy-900">{u.name}</p>
                  <p className="text-xs text-brand-muted">{u.email}</p>
                </td>
                <td className="py-3 px-4">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-blue/10 text-brand-blue">
                    {u.role?.name || 'Admin'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-bold ${u.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {u.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleUserActive(u)}
                    className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200"
                  >
                    {u.isActive ? 'Disable' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.roles.map((r) => (
          <div key={r._id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-card space-y-2">
            <div className="flex items-center gap-2 font-bold text-navy-900">
              <Shield className="w-4 h-4 text-brand-blue" />
              <span>{r.name}</span>
            </div>
            <p className="text-xs text-brand-muted">{r.description}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(r.permissions || []).map((p) => (
                <span key={p} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {p}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
