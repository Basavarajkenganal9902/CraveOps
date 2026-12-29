import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { UtensilsCrossed, LogOut, Menu, X, ExternalLink, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar({ roleLabel, links, children }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
    navigate('/login');
  };

  return (
    <div className="dashboard-shell">
      <div className="mobile-sidebar-bar">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>
          <UtensilsCrossed size={18} aria-hidden="true" />
          <span>CraveOps</span>
        </Link>
        <button
          type="button"
          className="icon-btn"
          style={{ background: 'transparent', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.22)' }}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={open}
        >
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label={`${roleLabel} navigation`}>
        <div className="sidebar-brand">
          <span className="brand-icon-wrap" aria-hidden="true" style={{ background: 'var(--brand-sage)', color: '#232821' }}>
            <UtensilsCrossed size={18} />
          </span>
          <div>
            <span>CraveOps</span>
            <span className="sidebar-role-tag">{roleLabel}</span>
          </div>
        </div>

        <nav aria-label="Dashboard sections" style={{ flex: 1 }}>
          <ul className="sidebar-nav">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={() => setOpen(false)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link"
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left' }}
            onClick={toggleTheme}
            aria-pressed={isDark}
          >
            {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
          </button>
          <Link to="/" className="sidebar-link" onClick={() => setOpen(false)}>
            <ExternalLink size={16} aria-hidden="true" />
            <span>View storefront</span>
          </Link>
          <div className="sidebar-user">
            <strong>{user?.fullName}</strong>
            <span>{user?.email}</span>
          </div>
          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main id="main-content" className="dashboard-content page-enter">
        {children}
      </main>
    </div>
  );
}
