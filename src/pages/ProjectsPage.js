import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, deleteProject } from '../utils/api';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleting, setDeleting] = useState(null);

  const fetch = useCallback(() => {
    setLoading(true);
    getProjects({ page, limit: 10, search: search || undefined, category: category === 'all' ? undefined : category })
      .then(r => { setProjects(r.data.data); setTotalPages(r.data.totalPages); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  }, [page, search, category]);

  useEffect(() => { fetch(); }, [fetch]);
  useEffect(() => { setPage(1); }, [search, category]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteProject(id);
      toast.success('Project deleted');
      fetch();
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(null); }
  };

  const getThumb = (project) => {
    const img = project.images?.find(i => i.isThumbnail) || project.images?.[0];
    if (!img?.url) return null;
    return img.url.startsWith('http') ? img.url : `${API_BASE}${img.url}`;
  };

  const CATS = ['all', '2BHK', '3BHK', '4BHK', 'Penthouse', 'Villa', 'Commercial', 'Office', 'Retail', 'Custom'];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-xl font-semibold text-surface-100">Projects</h1>
          <p className="text-surface-500 text-sm mt-0.5">{total} total projects</p>
        </div>
        <Link to="/projects/new" className="btn-primary flex items-center gap-2">
          <span>+</span> Add Project
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex overflow-x-auto gap-1.5">
          {CATS.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded text-xs font-medium transition-colors ${category === cat ? 'bg-brand-400 text-surface-900' : 'bg-surface-700 text-surface-400 hover:text-surface-200'}`}>
              {cat}
            </button>
          ))}
        </div>
        <form onSubmit={e => { e.preventDefault(); setSearch(searchInput); }} className="flex gap-2 ml-auto flex-shrink-0">
          <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search projects…"
            className="input w-48 py-1.5" />
          <button type="submit" className="btn-secondary py-1.5 px-3">Search</button>
          {search && <button type="button" onClick={() => { setSearch(''); setSearchInput(''); }} className="btn-secondary py-1.5 px-3">✕</button>}
        </form>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-700 text-left">
                <th className="px-4 py-3 text-surface-500 text-xs uppercase tracking-wide font-medium">Project</th>
                <th className="px-4 py-3 text-surface-500 text-xs uppercase tracking-wide font-medium hidden sm:table-cell">Category</th>
                <th className="px-4 py-3 text-surface-500 text-xs uppercase tracking-wide font-medium hidden md:table-cell">Location</th>
                <th className="px-4 py-3 text-surface-500 text-xs uppercase tracking-wide font-medium hidden lg:table-cell">Status</th>
                <th className="px-4 py-3 text-surface-500 text-xs uppercase tracking-wide font-medium">Published</th>
                <th className="px-4 py-3 text-surface-500 text-xs uppercase tracking-wide font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-surface-700 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : projects.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-surface-600 text-sm">No projects found</td></tr>
              ) : projects.map(project => (
                <tr key={project._id} className="hover:bg-surface-700/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-surface-700 flex-shrink-0 overflow-hidden">
                        {getThumb(project)
                          ? <img src={getThumb(project)} alt="" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none'; }} />
                          : <div className="w-full h-full flex items-center justify-center text-surface-600 text-xs">◻</div>
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="text-surface-200 text-sm font-medium truncate max-w-[180px]">{project.title}</p>
                        <p className="text-surface-500 text-xs">{project.images?.length || 0} images · {project.videos?.length || 0} videos</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="bg-brand-400/15 text-brand-400 text-xs px-2 py-0.5 rounded">{project.category}</span>
                  </td>
                  <td className="px-4 py-3 text-surface-400 text-sm hidden md:table-cell">{project.location}</td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      project.status === 'Completed' ? 'bg-green-500/15 text-green-400' :
                      project.status === 'Ongoing' ? 'bg-blue-500/15 text-blue-400' :
                      'bg-amber-500/15 text-amber-400'}`}>{project.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${project.isPublished ? 'bg-green-500/15 text-green-400' : 'bg-surface-700 text-surface-500'}`}>
                      {project.isPublished ? '● Live' : '○ Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/projects/edit/${project._id}`} className="text-surface-400 hover:text-brand-400 transition-colors text-xs px-2 py-1 hover:bg-surface-700 rounded">Edit</Link>
                      <button onClick={() => handleDelete(project._id, project.title)} disabled={deleting === project._id}
                        className="text-surface-500 hover:text-red-400 transition-colors text-xs px-2 py-1 hover:bg-surface-700 rounded disabled:opacity-50">
                        {deleting === project._id ? '…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-surface-700">
            <p className="text-surface-500 text-xs">Page {page} of {totalPages}</p>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">← Prev</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
