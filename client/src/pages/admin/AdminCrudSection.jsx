import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, Edit3, X, Loader2 } from 'lucide-react';
import { apiFetch } from '../../services/api';

export default function AdminCrudSection({ config }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [formState, setFormState] = useState({});
  const [saving, setSaving] = useState(false);
  const [dynamicOptions, setDynamicOptions] = useState({});

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(config.endpoint);
      setItems(Array.isArray(res?.data) ? res.data : res?.data?.items || []);

      const optionLoaders = (config.fields || []).filter((f) => f.optionsEndpoint);
      if (optionLoaders.length > 0) {
        const results = await Promise.all(
          optionLoaders.map(async (f) => {
            const optRes = await apiFetch(f.optionsEndpoint).catch(() => ({ data: [] }));
            return [
              f.name,
              (optRes?.data || []).map((o) => ({ value: o._id, label: o.name || o.title })),
            ];
          })
        );
        setDynamicOptions(Object.fromEntries(results));
      } else {
        setDynamicOptions({});
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, config.fields]);

  useEffect(() => {
    loadItems();
    setEditingItem(null);
  }, [loadItems]);

  const openCreate = () => {
    const defaults = {};
    config.fields.forEach((f) => {
      const opts = dynamicOptions[f.name] || f.options;
      if (f.defaultValue !== undefined) {
        defaults[f.name] = f.defaultValue;
      } else if (f.type === 'checkbox') {
        defaults[f.name] = false;
      } else if (f.type === 'select' && opts?.length) {
        defaults[f.name] = opts[0].value ?? opts[0];
      } else {
        defaults[f.name] = '';
      }
    });
    setFormState(defaults);
    setEditingItem('new');
  };

  const openEdit = (item) => {
    const initial = {};
    config.fields.forEach((f) => {
      let val = item[f.name];
      if (f.type === 'array' && Array.isArray(val)) val = val.join(', ');
      if (f.name === 'category' && typeof val === 'object' && val?._id) val = val._id;
      initial[f.name] = val ?? '';
    });
    setFormState(initial);
    setEditingItem(item);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...formState };
      config.fields.forEach((f) => {
        if (f.type === 'array' && typeof payload[f.name] === 'string') {
          payload[f.name] = payload[f.name]
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        }
        if (f.type === 'number') {
          payload[f.name] = Number(payload[f.name]) || 0;
        }
      });

      if (editingItem === 'new') {
        await apiFetch(config.endpoint, { method: 'POST', body: JSON.stringify(payload) });
      } else {
        await apiFetch(`${config.endpoint}/${editingItem._id}`, { method: 'PUT', body: JSON.stringify(payload) });
      }
      setEditingItem(null);
      await loadItems();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await apiFetch(`${config.endpoint}/${id}`, { method: 'DELETE' });
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-navy-900">{config.title}</h2>
          <p className="text-sm text-brand-muted">{config.subtitle}</p>
        </div>
        {config.allowCreate !== false && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
          >
            <Plus className="w-4 h-4" />
            <span>Add New</span>
          </button>
        )}
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">{error}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              {config.columns.map((col) => (
                <th key={col.key} className="py-3 px-4">{col.label}</th>
              ))}
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={config.columns.length + 1} className="py-8 text-center text-brand-muted">Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={config.columns.length + 1} className="py-8 text-center text-brand-muted">No records found.</td></tr>
            ) : (
              items.map((row) => (
                <tr key={row._id} className="hover:bg-slate-50/70">
                  {config.columns.map((col) => (
                    <td key={col.key} className="py-3 px-4 text-xs sm:text-sm text-navy-900 max-w-xs truncate">
                      {col.render ? col.render(row) : String(row[col.key] ?? '—')}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="p-1.5 rounded-lg text-brand-blue hover:bg-blue-50 mr-1"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {config.allowDelete !== false && (
                      <button
                        type="button"
                        onClick={() => handleDelete(row._id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingItem && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-glass border border-slate-200 max-h-[88vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-navy-900">
                {editingItem === 'new' ? `Create ${config.singular}` : `Edit ${config.singular}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editingItem !== 'new' && config.detailSummaryFields?.length > 0 && (
              <div className="bg-brand-surface rounded-2xl p-4 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {config.detailSummaryFields.map((df) => {
                  const raw = editingItem[df.key];
                  const formatted = Array.isArray(raw) ? raw.join(', ') : raw ? String(raw) : '—';
                  return (
                    <div key={df.key} className={df.fullWidth ? 'sm:col-span-2' : ''}>
                      <span className="font-bold text-slate-500 block">{df.label}</span>
                      <span className="text-navy-900 whitespace-pre-wrap">{formatted}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {config.fields.map((field) => (
                <div key={field.name}>
                  {field.type === 'checkbox' ? (
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(formState[field.name])}
                        onChange={(e) => setFormState({ ...formState, [field.name]: e.target.checked })}
                      />
                      <span>{field.label}</span>
                    </label>
                  ) : (
                    <>
                      <label className="block text-xs font-bold text-navy-900 mb-1">{field.label}</label>
                      {field.type === 'textarea' ? (
                        <textarea
                          rows={field.rows || 3}
                          required={field.required}
                          value={formState[field.name] ?? ''}
                          onChange={(e) => setFormState({ ...formState, [field.name]: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      ) : field.type === 'select' ? (
                        <select
                          value={formState[field.name] ?? ''}
                          onChange={(e) => setFormState({ ...formState, [field.name]: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          {(dynamicOptions[field.name] || field.options || []).map((opt) => (
                            <option key={opt.value ?? opt} value={opt.value ?? opt}>
                              {opt.label ?? opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type || 'text'}
                          required={field.required}
                          value={formState[field.name] ?? ''}
                          onChange={(e) => setFormState({ ...formState, [field.name]: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      )}
                    </>
                  )}
                </div>
              ))}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#397BFF] to-[#7955FF]"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
