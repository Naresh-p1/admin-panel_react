import React, { useState, useEffect } from 'react';
import { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } from '../utils/api';
import toast from 'react-hot-toast';

const initForm = { name: '', position: '', company: '', content: '', rating: 5, isPublished: true, order: 0 };

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'new' | id
  const [form, setForm] = useState(initForm);
  const [saving, setSaving] = useState(false);

  const fetch = () => {
    setLoading(true);
    getTestimonials().then(r => setTestimonials(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const openNew = () => { setForm(initForm); setModal('new'); };
  const openEdit = (t) => {
    setForm({ name: t.name, position: t.position || '', company: t.company || '', content: t.content, rating: t.rating, isPublished: t.isPublished, order: t.order || 0 });
    setModal(t._id);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.content) { toast.error('Name and content required'); return; }
    setSaving(true);
    try {
      if (modal === 'new') await createTestimonial(form);
      else await updateTestimonial(modal, form);
      toast.success(modal === 'new' ? 'Testimonial added' : 'Testimonial updated');
      setModal(null);
      fetch();
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete testimonial from "${name}"?`)) return;
    try {
      await deleteTestimonial(id);
      toast.success('Deleted');
      fetch();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-surface-100">Testimonials</h1>
          <p className="text-surface-500 text-sm mt-0.5">{testimonials.length} testimonials</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add Testimonial</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="card h-40 animate-pulse" />)}
        </div>
      ) : testimonials.length === 0 ? (
        <div className="card p-12 text-center text-surface-600">No testimonials yet. Add your first one!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map(t => (
            <div key={t._id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex gap-0.5 mb-1">{[...Array(t.rating)].map((_, i) => <span key={i} className="text-brand-400 text-sm">★</span>)}</div>
                  <p className="text-surface-200 font-medium text-sm">{t.name}</p>
                  <p className="text-surface-500 text-xs">{t.position}{t.company ? `, ${t.company}` : ''}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${t.isPublished ? 'bg-green-500/15 text-green-400' : 'bg-surface-700 text-surface-500'}`}>
                  {t.isPublished ? 'Live' : 'Hidden'}
                </span>
              </div>
              <p className="text-surface-400 text-sm leading-relaxed line-clamp-3">"{t.content}"</p>
              <div className="flex gap-2 pt-1">
                <button onClick={() => openEdit(t)} className="btn-secondary py-1 px-3 text-xs">Edit</button>
                <button onClick={() => handleDelete(t._id, t.name)} className="text-red-500 hover:text-red-400 text-xs transition-colors px-2">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-900/80 backdrop-blur-sm">
          <div className="bg-surface-800 border border-surface-700 rounded-lg w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-semibold text-surface-100">{modal === 'new' ? 'Add Testimonial' : 'Edit Testimonial'}</h2>
              <button onClick={() => setModal(null)} className="text-surface-500 hover:text-surface-300 text-xl">✕</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="Client name" required />
                </div>
                <div>
                  <label className="label">Rating</label>
                  <select name="rating" value={form.rating} onChange={handleChange} className="input">
                    {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} ★</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Position</label>
                  <input name="position" value={form.position} onChange={handleChange} className="input" placeholder="e.g. Homeowner" />
                </div>
                <div>
                  <label className="label">Company / City</label>
                  <input name="company" value={form.company} onChange={handleChange} className="input" placeholder="e.g. Ahmedabad" />
                </div>
              </div>
              <div>
                <label className="label">Testimonial Content *</label>
                <textarea name="content" value={form.content} onChange={handleChange} className="input resize-none" rows={4} placeholder="What did they say…" required />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="isPublished" checked={form.isPublished} onChange={handleChange} className="accent-brand-400 w-4 h-4" />
                  <span className="text-surface-300 text-sm">Published</span>
                </label>
                <div className="flex items-center gap-2">
                  <label className="label mb-0">Order</label>
                  <input type="number" name="order" value={form.order} onChange={handleChange} className="input w-20 py-1" min={0} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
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
