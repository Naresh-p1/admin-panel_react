import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getDashboardStats } from '../utils/api';

const StatCard = ({ label, value, sub, icon, color, to }) => (
  <Link to={to} className="card p-5 flex items-start gap-4 hover:border-surface-600 transition-colors group">
    <div className={`w-11 h-11 rounded-lg flex items-center justify-center text-xl flex-shrink-0 ${color}`}>{icon}</div>
    <div className="flex-1 min-w-0">
      <p className="text-surface-500 text-xs uppercase tracking-wide mb-1">{label}</p>
      <p className="text-2xl font-display font-semibold text-surface-100">{value}</p>
      {sub && <p className="text-surface-500 text-xs mt-0.5">{sub}</p>}
    </div>
    <span className="text-surface-600 group-hover:text-brand-400 transition-colors text-sm">→</span>
  </Link>
);

const STATUS_COLORS = { New: '#3b82f6', Contacted: '#22c55e', 'In Progress': '#f59e0b', Closed: '#6b7280' };
const PIE_COLORS = ['#f5c518', '#d4a017', '#a07810', '#7a5c0c', '#5c4309', '#3d2d06', '#ffd11a', '#ffe066'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(r => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface-700 rounded w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="card h-28" />)}
      </div>
    </div>
  );

  const monthlyData = (stats?.monthlyQuotations || []).reverse().map(m => ({
    name: new Date(m._id.year, m._id.month - 1).toLocaleDateString('en', { month: 'short' }),
    quotations: m.count
  }));

  const statusCounts = {};
  // Use hardcoded mock if no data
  ['New', 'Contacted', 'In Progress', 'Closed'].forEach(s => statusCounts[s] = 0);
  if (stats?.quotations) {
    statusCounts['New'] = stats.quotations.new || 0;
    statusCounts['Contacted'] = stats.quotations.contacted || 0;
  }

  const getBadgeClass = (status) => {
    const map = { New: 'badge-new', Contacted: 'badge-contacted', 'In Progress': 'badge-progress', Closed: 'badge-closed' };
    return map[status] || 'badge-closed';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-xl font-semibold text-surface-100">Dashboard</h1>
        <p className="text-surface-500 text-sm mt-0.5">Overview of your portfolio and enquiries</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard to="/projects" icon="◻" label="Total Projects" value={stats?.projects?.total || 0}
          sub={`${stats?.projects?.published || 0} published`} color="bg-brand-400/15 text-brand-400" />
        <StatCard to="/quotations" icon="◎" label="Quotation Requests" value={stats?.quotations?.total || 0}
          sub={`${stats?.quotations?.new || 0} new`} color="bg-blue-500/15 text-blue-400" />
        <StatCard to="/contacts" icon="◉" label="Messages" value={stats?.contacts?.total || 0}
          sub={`${stats?.contacts?.unread || 0} unread`} color="bg-purple-500/15 text-purple-400" />
        <StatCard to="/projects" icon="★" label="Featured" value={stats?.projects?.featured || 0}
          sub="featured projects" color="bg-amber-500/15 text-amber-400" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly quotations bar chart */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="text-surface-300 font-medium text-sm mb-4">Quotations – Last 6 Months</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyData} barSize={28}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#8b949e', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b949e', fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '6px', color: '#c9d1d9' }} cursor={{ fill: '#30363d' }} />
                <Bar dataKey="quotations" fill="#f5c518" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-surface-600 text-sm">No data yet</div>
          )}
        </div>

        {/* Category pie chart */}
        <div className="card p-5">
          <h3 className="text-surface-300 font-medium text-sm mb-4">Projects by Category</h3>
          {stats?.categoryStats?.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={stats.categoryStats} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={60} innerRadius={30}>
                    {stats.categoryStats.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '6px', color: '#c9d1d9', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-2">
                {stats.categoryStats.slice(0, 4).map((cat, i) => (
                  <div key={cat._id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-surface-400">{cat._id}</span>
                    </div>
                    <span className="text-surface-300 font-medium">{cat.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-44 flex items-center justify-center text-surface-600 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Recent tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Quotations */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-700">
            <h3 className="text-surface-300 font-medium text-sm">Recent Quotations</h3>
            <Link to="/quotations" className="text-brand-400 hover:text-brand-300 text-xs transition-colors">View all →</Link>
          </div>
          <div className="divide-y divide-surface-700">
            {stats?.recentQuotations?.length > 0 ? stats.recentQuotations.map(q => (
              <div key={q._id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-surface-200 text-sm font-medium truncate">{q.name}</p>
                  <p className="text-surface-500 text-xs">{q.projectType} · {q.phone}</p>
                </div>
                <span className={getBadgeClass(q.status)}>{q.status}</span>
              </div>
            )) : (
              <div className="px-5 py-8 text-center text-surface-600 text-sm">No quotations yet</div>
            )}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-700">
            <h3 className="text-surface-300 font-medium text-sm">Recent Projects</h3>
            <Link to="/projects" className="text-brand-400 hover:text-brand-300 text-xs transition-colors">View all →</Link>
          </div>
          <div className="divide-y divide-surface-700">
            {stats?.recentProjects?.length > 0 ? stats.recentProjects.map(p => (
              <div key={p._id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-surface-200 text-sm font-medium truncate">{p.title}</p>
                  <p className="text-surface-500 text-xs">{p.category} · {p.location}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${p.isPublished ? 'bg-green-500/15 text-green-400' : 'bg-surface-700 text-surface-500'}`}>
                  {p.isPublished ? 'Live' : 'Draft'}
                </span>
              </div>
            )) : (
              <div className="px-5 py-8 text-center text-surface-600 text-sm">No projects yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
