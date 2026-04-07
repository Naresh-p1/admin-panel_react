import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/', icon: '◈', label: 'Dashboard', exact: true },
  { to: '/projects', icon: '◻', label: 'Projects' },
  { to: '/quotations', icon: '◎', label: 'Quotations' },
  { to: '/contacts', icon: '◉', label: 'Messages' },
  { to: '/testimonials', icon: '❝', label: 'Testimonials' },
  { to: '/services', icon: '◆', label: 'Services' },
  { to: '/settings', icon: '⚙', label: 'Settings' },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    toast.success('Logged out');
    navigate('/login');
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-surface-700">
        <div className="font-display font-semibold text-surface-100 text-lg leading-tight">DesignCraft</div>
        <div className="text-brand-400 text-xs mt-0.5">Admin Panel</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.exact}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all ${
                isActive
                  ? 'bg-brand-400/15 text-brand-400 font-medium border border-brand-400/20'
                  : 'text-surface-400 hover:text-surface-200 hover:bg-surface-700'
              }`
            }
          >
            <span className="text-base w-5 text-center">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-4 py-4 border-t border-surface-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-brand-400/20 border border-brand-400/30 rounded-full flex items-center justify-center text-brand-400 font-semibold text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-surface-200 text-sm font-medium truncate">{user?.name}</p>
            <p className="text-surface-500 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full text-left text-surface-500 hover:text-red-400 text-xs flex items-center gap-2 transition-colors py-1">
          <span>⎋</span> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-surface-900 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-surface-800 border-r border-surface-700 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-surface-900/80" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-56 bg-surface-800 border-r border-surface-700 z-10">
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-surface-800 border-b border-surface-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-surface-400 hover:text-surface-200 p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-2 text-surface-400 text-sm">
            <a href="http://localhost:3000" target="_blank" rel="noreferrer" className="hover:text-brand-400 transition-colors flex items-center gap-1.5">
              <span>↗</span> View Website
            </a>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
