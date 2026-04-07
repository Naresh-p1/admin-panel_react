import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProject, createProject, updateProject, uploadImages, uploadVideo, deleteFile } from '../utils/api';
import toast from 'react-hot-toast';

const CATS = ['2BHK', '3BHK', '4BHK', 'Penthouse', 'Villa', 'Commercial', 'Office', 'Retail', 'Industrial', 'Custom'];
const STATUSES = ['Completed', 'Ongoing', 'Upcoming'];
const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const initForm = {
  title: '', shortDescription: '', description: '', category: '', location: '', area: '',
  budget: '', completionDate: '', status: 'Completed', client: '', isFeatured: false,
  isPublished: true, features: '', tags: '', metaTitle: '', metaDescription: '',
  images: [], videos: []
};

export default function ProjectFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(initForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [imgProgress, setImgProgress] = useState(0);
  const [vidUploading, setVidUploading] = useState(false);
  const [vidProgress, setVidProgress] = useState(0);
  const imgRef = useRef();
  const vidRef = useRef();

  useEffect(() => {
    if (isEdit) {
      getProject(id)
        .then(r => {
          const p = r.data.data;
          setForm({
            ...initForm, ...p,
            features: (p.features || []).join('\n'),
            tags: (p.tags || []).join(', '),
            completionDate: p.completionDate ? p.completionDate.slice(0, 10) : '',
            images: p.images || [],
            videos: p.videos || []
          });
        })
        .catch(() => toast.error('Failed to load project'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setImgUploading(true);
    setImgProgress(0);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('images', f));
      const res = await uploadImages(fd, setImgProgress);
      const newImgs = res.data.data.map(f => ({ url: f.url, caption: '', isThumbnail: false }));
      setForm(p => ({
        ...p,
        images: [...p.images, ...newImgs].map((img, i) => ({ ...img, isThumbnail: i === 0 && p.images.length === 0 ? true : img.isThumbnail }))
      }));
      toast.success(`${files.length} image(s) uploaded`);
    } catch { toast.error('Image upload failed'); }
    finally { setImgUploading(false); imgRef.current.value = ''; }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setVidUploading(true);
    setVidProgress(0);
    try {
      const fd = new FormData();
      fd.append('video', file);
      const res = await uploadVideo(fd, setVidProgress);
      setForm(p => ({ ...p, videos: [...p.videos, { url: res.data.data.url, title: file.name.replace(/\.[^.]+$/, '') }] }));
      toast.success('Video uploaded');
    } catch { toast.error('Video upload failed'); }
    finally { setVidUploading(false); vidRef.current.value = ''; }
  };

  const removeImage = async (idx) => {
    const img = form.images[idx];
    try { await deleteFile({ filePath: img.url }); } catch {}
    setForm(p => {
      const imgs = p.images.filter((_, i) => i !== idx);
      if (imgs.length > 0 && !imgs.some(i => i.isThumbnail)) imgs[0].isThumbnail = true;
      return { ...p, images: imgs };
    });
  };

  const removeVideo = async (idx) => {
    const vid = form.videos[idx];
    try { await deleteFile({ filePath: vid.url }); } catch {}
    setForm(p => ({ ...p, videos: p.videos.filter((_, i) => i !== idx) }));
  };

  const setThumbnail = (idx) => {
    setForm(p => ({ ...p, images: p.images.map((img, i) => ({ ...img, isThumbnail: i === idx })) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.category || !form.location) {
      toast.error('Fill in all required fields'); return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        features: form.features ? form.features.split('\n').map(s => s.trim()).filter(Boolean) : [],
        tags: form.tags ? form.tags.split(',').map(s => s.trim()).filter(Boolean) : [],
      };
      if (isEdit) await updateProject(id, payload);
      else await createProject(payload);
      toast.success(isEdit ? 'Project updated!' : 'Project created!');
      navigate('/projects');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const getImgUrl = (url) => url.startsWith('http') ? url : `${API_BASE}${url}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-semibold text-surface-100">{isEdit ? 'Edit Project' : 'Add New Project'}</h1>
          <p className="text-surface-500 text-sm mt-0.5">{isEdit ? 'Update project details and media' : 'Fill in the details for your new project'}</p>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/projects')} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : isEdit ? 'Update Project' : 'Create Project'}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main fields */}
        <div className="lg:col-span-2 space-y-5">
          {/* Basic info */}
          <div className="card p-5 space-y-4">
            <h2 className="text-surface-300 font-medium text-sm border-b border-surface-700 pb-3">Basic Information</h2>
            <div>
              <label className="label">Project Title *</label>
              <input name="title" value={form.title} onChange={handleChange} className="input" placeholder="e.g. Modern 3BHK – Prahlad Nagar" required />
            </div>
            <div>
              <label className="label">Short Description</label>
              <input name="shortDescription" value={form.shortDescription} onChange={handleChange} className="input" placeholder="One-line summary (shown in cards)" />
            </div>
            <div>
              <label className="label">Full Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange} className="input min-h-[120px] resize-y"
                placeholder="Detailed project description…" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Location *</label>
                <input name="location" value={form.location} onChange={handleChange} className="input" placeholder="Ahmedabad, Gujarat" required />
              </div>
              <div>
                <label className="label">Area / Size</label>
                <input name="area" value={form.area} onChange={handleChange} className="input" placeholder="e.g. 1200 sq.ft." />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Budget Range</label>
                <input name="budget" value={form.budget} onChange={handleChange} className="input" placeholder="e.g. ₹15-20 Lakhs" />
              </div>
              <div>
                <label className="label">Client Name</label>
                <input name="client" value={form.client} onChange={handleChange} className="input" placeholder="Optional" />
              </div>
            </div>
            <div>
              <label className="label">Key Features (one per line)</label>
              <textarea name="features" value={form.features} onChange={handleChange} className="input resize-y"
                rows={4} placeholder={"Custom wardrobe design\nItalian marble flooring\nSmart home integration"} />
            </div>
            <div>
              <label className="label">Tags (comma separated)</label>
              <input name="tags" value={form.tags} onChange={handleChange} className="input" placeholder="modern, minimal, luxury" />
            </div>
          </div>

          {/* SEO */}
          <div className="card p-5 space-y-4">
            <h2 className="text-surface-300 font-medium text-sm border-b border-surface-700 pb-3">SEO (optional)</h2>
            <div>
              <label className="label">Meta Title</label>
              <input name="metaTitle" value={form.metaTitle} onChange={handleChange} className="input" placeholder="Leave blank to use project title" />
            </div>
            <div>
              <label className="label">Meta Description</label>
              <textarea name="metaDescription" value={form.metaDescription} onChange={handleChange} className="input resize-none" rows={2} />
            </div>
          </div>

          {/* Images */}
          <div className="card p-5 space-y-4">
            <h2 className="text-surface-300 font-medium text-sm border-b border-surface-700 pb-3">Project Images</h2>
            <div>
              <input ref={imgRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
              <button type="button" onClick={() => imgRef.current.click()} disabled={imgUploading}
                className="btn-secondary w-full py-8 border-2 border-dashed border-surface-600 hover:border-brand-400 transition-colors text-sm disabled:opacity-60">
                {imgUploading ? `Uploading… ${imgProgress}%` : '+ Click to upload images (multiple allowed)'}
              </button>
              {imgUploading && (
                <div className="mt-2 h-1.5 bg-surface-700 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-400 transition-all duration-300" style={{ width: `${imgProgress}%` }} />
                </div>
              )}
            </div>
            {form.images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {form.images.map((img, i) => (
                  <div key={i} className={`relative group aspect-square rounded overflow-hidden border-2 cursor-pointer ${img.isThumbnail ? 'border-brand-400' : 'border-surface-700 hover:border-surface-500'}`}
                    onClick={() => setThumbnail(i)}>
                    <img src={getImgUrl(img.url)} alt="" className="w-full h-full object-cover"
                      onError={e => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%2321262d" width="100" height="100"/></svg>'; }} />
                    {img.isThumbnail && (
                      <div className="absolute top-1 left-1 bg-brand-400 text-surface-900 text-[9px] font-bold px-1.5 py-0.5 rounded">THUMB</div>
                    )}
                    <button type="button" onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                      className="absolute top-1 right-1 bg-red-600 text-white w-5 h-5 rounded flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-surface-600 text-xs">Click an image to set as thumbnail. Hover to delete.</p>
          </div>

          {/* Videos */}
          <div className="card p-5 space-y-4">
            <h2 className="text-surface-300 font-medium text-sm border-b border-surface-700 pb-3">Project Videos</h2>
            <div>
              <input ref={vidRef} type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
              <button type="button" onClick={() => vidRef.current.click()} disabled={vidUploading}
                className="btn-secondary w-full py-6 border-2 border-dashed border-surface-600 hover:border-brand-400 transition-colors text-sm disabled:opacity-60">
                {vidUploading ? `Uploading… ${vidProgress}%` : '+ Upload Video (MP4, MOV, etc.)'}
              </button>
              {vidUploading && (
                <div className="mt-2 h-1.5 bg-surface-700 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-400 transition-all duration-300" style={{ width: `${vidProgress}%` }} />
                </div>
              )}
            </div>
            {form.videos.map((vid, i) => (
              <div key={i} className="flex items-center gap-3 bg-surface-700/50 rounded p-3">
                <span className="text-2xl">▶</span>
                <input value={vid.title} onChange={e => setForm(p => ({ ...p, videos: p.videos.map((v, j) => j === i ? { ...v, title: e.target.value } : v) }))}
                  className="input flex-1 py-1.5 text-sm" placeholder="Video title" />
                <button type="button" onClick={() => removeVideo(i)} className="text-red-400 hover:text-red-300 text-sm transition-colors flex-shrink-0">✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* Publish settings */}
          <div className="card p-5 space-y-4">
            <h2 className="text-surface-300 font-medium text-sm border-b border-surface-700 pb-3">Settings</h2>
            <div>
              <label className="label">Category *</label>
              <select name="category" value={form.category} onChange={handleChange} className="input" required>
                <option value="">Select category</option>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input">
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Completion Date</label>
              <input type="date" name="completionDate" value={form.completionDate} onChange={handleChange} className="input" />
            </div>
            <div className="flex items-center gap-3 py-2">
              <input type="checkbox" id="isPublished" name="isPublished" checked={form.isPublished} onChange={handleChange} className="accent-brand-400 w-4 h-4" />
              <label htmlFor="isPublished" className="text-surface-300 text-sm cursor-pointer">Published (visible on website)</label>
            </div>
            <div className="flex items-center gap-3 py-2">
              <input type="checkbox" id="isFeatured" name="isFeatured" checked={form.isFeatured} onChange={handleChange} className="accent-brand-400 w-4 h-4" />
              <label htmlFor="isFeatured" className="text-surface-300 text-sm cursor-pointer">Featured (show on homepage)</label>
            </div>
          </div>

          {/* Submit */}
          <div className="card p-5 space-y-3">
            <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
              {saving ? 'Saving…' : isEdit ? '✓ Update Project' : '+ Create Project'}
            </button>
            <button type="button" onClick={() => navigate('/projects')} className="btn-secondary w-full py-2.5">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
