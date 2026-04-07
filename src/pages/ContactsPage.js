import React, { useState, useEffect, useCallback } from 'react';
import { getContacts, markContactRead, deleteContact } from '../utils/api';
import toast from 'react-hot-toast';

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (filter === 'unread') params.isRead = false;
    if (filter === 'read') params.isRead = true;
    getContacts(params)
      .then(r => { setContacts(r.data.data); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [page, filter]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSelect = async (contact) => {
    setSelected(contact);
    if (!contact.isRead) {
      try {
        await markContactRead(contact._id);
        setContacts(p => p.map(c => c._id === contact._id ? { ...c, isRead: true } : c));
      } catch {}
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await deleteContact(id);
      toast.success('Message deleted');
      if (selected?._id === id) setSelected(null);
      fetch();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-xl font-semibold text-surface-100">Contact Messages</h1>
        <p className="text-surface-500 text-sm mt-0.5">{total} messages received</p>
      </div>

      <div className="flex gap-2">
        {['all', 'unread', 'read'].map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }}
            className={`px-3 py-1.5 rounded text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-brand-400 text-surface-900' : 'bg-surface-700 text-surface-400 hover:text-surface-200'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Messages list */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="divide-y divide-surface-700">
            {loading ? (
              [...Array(6)].map((_, i) => <div key={i} className="p-4 h-16 animate-pulse bg-surface-700/20" />)
            ) : contacts.length === 0 ? (
              <div className="p-12 text-center text-surface-600 text-sm">No messages found</div>
            ) : contacts.map(c => (
              <div key={c._id}
                className={`p-4 cursor-pointer hover:bg-surface-700/30 transition-colors ${selected?._id === c._id ? 'bg-surface-700/50 border-l-2 border-brand-400' : ''} ${!c.isRead ? 'bg-brand-400/5' : ''}`}
                onClick={() => handleSelect(c)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {!c.isRead && <span className="w-2 h-2 rounded-full bg-brand-400 flex-shrink-0" />}
                      <p className={`text-sm font-medium truncate ${c.isRead ? 'text-surface-300' : 'text-surface-100'}`}>{c.name}</p>
                    </div>
                    {c.subject && <p className="text-surface-500 text-xs mt-0.5 truncate">{c.subject}</p>}
                    <p className="text-surface-600 text-xs mt-0.5 truncate">{c.message?.slice(0, 60)}…</p>
                  </div>
                  <p className="text-surface-600 text-xs flex-shrink-0">{new Date(c.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Message detail */}
        <div className="card p-5">
          {selected ? (
            <div className="space-y-4">
              <div>
                <p className="text-surface-200 font-semibold">{selected.name}</p>
                <a href={`mailto:${selected.email}`} className="text-brand-400 text-sm hover:underline">{selected.email}</a>
                {selected.phone && <p className="text-surface-500 text-xs mt-0.5">{selected.phone}</p>}
              </div>
              {selected.subject && (
                <div>
                  <p className="text-surface-500 text-xs uppercase tracking-wide mb-1">Subject</p>
                  <p className="text-surface-300 text-sm font-medium">{selected.subject}</p>
                </div>
              )}
              <div>
                <p className="text-surface-500 text-xs uppercase tracking-wide mb-1">Message</p>
                <p className="text-surface-300 text-sm bg-surface-700/50 p-3 rounded leading-relaxed whitespace-pre-wrap">{selected.message}</p>
              </div>
              <p className="text-surface-600 text-xs">{new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              <div className="flex gap-2">
                <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject || 'Your Enquiry')}`}
                  className="btn-primary flex-1 text-center py-2 text-xs">Reply via Email</a>
                <button onClick={() => handleDelete(selected._id)} className="btn-danger py-2 px-3 text-xs">✕</button>
              </div>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-surface-600 text-sm">Select a message to read</div>
          )}
        </div>
      </div>
    </div>
  );
}
