import React, { useState, useEffect, useCallback } from 'react';
import { getQuotations, updateQuotation, deleteQuotation } from '../utils/api';
import toast from 'react-hot-toast';

const STATUSES = ['all', 'New', 'Contacted', 'In Progress', 'Closed'];
const BADGE = { New: 'badge-new', Contacted: 'badge-contacted', 'In Progress': 'badge-progress', Closed: 'badge-closed' };

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(null);

  const fetch = useCallback(() => {
    setLoading(true);
    getQuotations({ page, limit: 10, status: status === 'all' ? undefined : status, search: search || undefined })
      .then(r => { setQuotations(r.data.data); setTotalPages(r.data.totalPages); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [page, status, search]);

  useEffect(() => { fetch(); }, [fetch]);
  useEffect(() => { setPage(1); }, [status, search]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdating(id);
    try {
      await updateQuotation(id, { status: newStatus });
      toast.success('Status updated');
      fetch();
      if (selected?._id === id) setSelected(p => ({ ...p, status: newStatus }));
    } catch { toast.error('Update failed'); }
    finally { setUpdating(null); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quotation request?')) return;
    try {
      await deleteQuotation(id);
      toast.success('Deleted');
      if (selected?._id === id) setSelected(null);
      fetch();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-xl font-semibold text-surface-100">Quotation Requests</h1>
          <p className="text-surface-500 text-sm mt-0.5">{total} total requests</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${status === s ? 'bg-brand-400 text-surface-900' : 'bg-surface-700 text-surface-400 hover:text-surface-200'}`}>
              {s}
            </button>
          ))}
        </div>
        <form onSubmit={e => { e.preventDefault(); setSearch(searchInput); }} className="flex gap-2 ml-auto">
          <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search by name, phone…" className="input w-48 py-1.5" />
          <button type="submit" className="btn-secondary py-1.5 px-3">Search</button>
          {search && <button type="button" onClick={() => { setSearch(''); setSearchInput(''); }} className="btn-secondary py-1.5 px-2">✕</button>}
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* List */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="divide-y divide-surface-700">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="p-4 animate-pulse flex gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-surface-700 rounded w-1/3" />
                    <div className="h-3 bg-surface-700 rounded w-1/2" />
                  </div>
                </div>
              ))
            ) : quotations.length === 0 ? (
              <div className="p-12 text-center text-surface-600 text-sm">No quotations found</div>
            ) : quotations.map(q => (
              <div key={q._id}
                className={`p-4 cursor-pointer hover:bg-surface-700/30 transition-colors ${selected?._id === q._id ? 'bg-surface-700/50 border-l-2 border-brand-400' : ''}`}
                onClick={() => setSelected(q)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-surface-200 font-medium text-sm">{q.name}</p>
                      <span className={BADGE[q.status] || 'badge-closed'}>{q.status}</span>
                    </div>
                    <p className="text-surface-500 text-xs mt-1">{q.projectType} · {q.location}</p>
                    <p className="text-surface-600 text-xs mt-0.5">{q.phone} · {q.email}</p>
                  </div>
                  <p className="text-surface-600 text-xs flex-shrink-0">{new Date(q.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-surface-700">
              <p className="text-surface-500 text-xs">Page {page} of {totalPages}</p>
              <div className="flex gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">← Prev</button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary py-1 px-3 text-xs disabled:opacity-40">Next →</button>
              </div>
            </div>
          )}
        </div>

        {/* Detail panel */}
        <div className="card p-5">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <h3 className="text-surface-200 font-semibold">{selected.name}</h3>
                <span className={BADGE[selected.status] || 'badge-closed'}>{selected.status}</span>
              </div>
              <div className="space-y-2 text-sm">
                {[
                  ['Phone', selected.phone, `tel:${selected.phone}`],
                  ['Email', selected.email, `mailto:${selected.email}`],
                  ['Location', selected.location],
                  ['Project Type', selected.projectType],
                  ['Budget', selected.budget],
                  ['Submitted', new Date(selected.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })]
                ].filter(([, v]) => v).map(([label, value, href]) => (
                  <div key={label} className="flex gap-2">
                    <span className="text-surface-500 w-24 flex-shrink-0">{label}</span>
                    {href
                      ? <a href={href} className="text-brand-400 hover:underline truncate">{value}</a>
                      : <span className="text-surface-300">{value}</span>
                    }
                  </div>
                ))}
              </div>
              {selected.message && (
                <div>
                  <p className="text-surface-500 text-xs uppercase tracking-wide mb-1">Message</p>
                  <p className="text-surface-300 text-sm bg-surface-700/50 p-3 rounded leading-relaxed">{selected.message}</p>
                </div>
              )}
              <div>
                <p className="text-surface-500 text-xs uppercase tracking-wide mb-2">Update Status</p>
                <div className="grid grid-cols-2 gap-2">
                  {['New', 'Contacted', 'In Progress', 'Closed'].map(s => (
                    <button key={s} onClick={() => handleStatusChange(selected._id, s)} disabled={updating === selected._id || selected.status === s}
                      className={`py-1.5 text-xs rounded border transition-all disabled:opacity-50 ${selected.status === s ? 'border-brand-400 text-brand-400 bg-brand-400/10' : 'border-surface-600 text-surface-400 hover:border-surface-500 hover:text-surface-200'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => handleDelete(selected._id)} className="btn-danger w-full py-2 text-xs">Delete Request</button>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-surface-600 text-sm">
              Select a quotation to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
