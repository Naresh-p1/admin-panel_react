import React, { useState, useEffect } from 'react';
import { getServices, createService, updateService, deleteService } from '../utils/api';
import toast from 'react-hot-toast';

const ICONS = ['Home', 'Building', 'Key', 'Layers', 'ChefHat', 'Hammer', 'Star', 'Shield', 'Award', 'Brush'];
const initForm = { title: '', description: '', icon: 'Home', features: '', isPublished: true, order: 0 };

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(initForm);
  const [saving, setSaving] = useState(false);

  const fetch = () => {
    setLoading(true);
    getServices().then(r => setServices(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { fetch(); }, []);

  const openEdit = (s) => {
    setForm({ title: s.title, description: s.description, icon: s.icon || 'Home', features: (s.features || []).join('\n'), isPublished: s.isPublished, order: s.order || 0 });
    setModal(s._id);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) { toast.error('Title and description required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, features: form.features ? form.features.split('\n').map(s => s.trim()).filter(Boolean) : [] };
      if (modal === 'new') await createService(payload);
      else await updateService(modal, payload);
      toast.success('Saved');
      setModal(null);
      fetch();
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete service "${title}"?`)) return;
    try { await deleteService(id); toast.success('Deleted'); fetch(); }
    catch { toast.error('Failed'); }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-surface-100">Services</h1>
          <p className="text-surface-500 text-sm mt-0.5">{services.length} services</p>
        </div>
        <button onClick={() => { setForm(initForm); setModal('new'); }} className="btn-primary">+ Add Service</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-36 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(s => (
            <div key={s._id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 bg-brand-400/15 rounded-lg flex items-center justify-center text-brand-400 text-lg">{s.icon?.[0] || '◆'}</div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${s.isPublished ? 'bg-green-500/15 text-green-400' : 'bg-surface-700 text-surface-500'}`}>
                  {s.isPublished ? 'Live' : 'Hidden'}
                </span>
              </div>
              <div>
                <h3 className="text-surface-200 font-medium text-sm">{s.title}</h3>
                <p className="text-surface-500 text-xs mt-1 line-clamp-2">{s.description}</p>
              </div>
              {s.features?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {s.features.slice(0, 2).map((f, i) => <span key={i} className="bg-surface-700 text-surface-400 text-xs px-2 py-0.5 rounded">{f}</span>)}
                  {s.features.length > 2 && <span className="text-surface-600 text-xs px-1">+{s.features.length - 2}</span>}
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button onClick={() => openEdit(s)} className="btn-secondary py-1 px-3 text-xs">Edit</button>
                <button onClick={() => handleDelete(s._id, s.title)} className="text-red-500 hover:text-red-400 text-xs transition-colors px-2">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-900/80 backdrop-blur-sm">
          <div className="bg-surface-800 border border-surface-700 rounded-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-semibold text-surface-100">{modal === 'new' ? 'Add Service' : 'Edit Service'}</h2>
              <button onClick={() => setModal(null)} className="text-surface-500 hover:text-surface-300">✕</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="label">Service Title *</label>
                <input name="title" value={form.title} onChange={handleChange} className="input" placeholder="e.g. Residential Design" required />
              </div>
              <div>
                <label className="label">Icon</label>
                <select name="icon" value={form.icon} onChange={handleChange} className="input">
                  {ICONS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} className="input resize-none" rows={3} required />
              </div>
              <div>
                <label className="label">Features (one per line)</label>
                <textarea name="features" value={form.features} onChange={handleChange} className="input resize-none" rows={4} placeholder={"Feature 1\nFeature 2"} />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="isPublished" checked={form.isPublished} onChange={handleChange} className="accent-brand-400" />
                  <span className="text-surface-300 text-sm">Published</span>
                </label>
                <div className="flex items-center gap-2">
                  <label className="label mb-0">Order</label>
                  <input type="number" name="order" value={form.order} onChange={handleChange} className="input w-20 py-1" min={0} />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving…' : 'Save'}</button>
                <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
