import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  ShoppingBag,
  Menu,
  X,
  LogOut,
  User,
  LayoutDashboard,
  ClipboardList,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials, getRoleHomePath } from '../utils/format';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    toast.info('You have been signed out.');
    navigate('/');
  };

  const dashboardPath = user?.role === 'ADMIN' || user?.role === 'RESTAURANT_OWNER'
    ? getRoleHomePath(user.role)
    : null;

  return (
    <header className="navbar">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>
      <div className="container navbar-inner">
        <Link to="/" className="brand-mark" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon-wrap" aria-hidden="true">
            <UtensilsCrossed size={18} />
          </span>
          <span>CraveOps</span>
        </Link>

        <nav aria-label="Primary">
          <ul className="nav-links">
            <li>
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/restaurants" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Restaurants
              </NavLink>
            </li>
            {isAuthenticated && (
              <li>
                <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  My Orders
                </NavLink>
              </li>
            )}
            {dashboardPath && (
              <li>
                <NavLink to={dashboardPath} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <LayoutDashboard size={15} aria-hidden="true" />
                  <span>{user.role === 'ADMIN' ? 'Admin Panel' : 'Kitchen Portal'}</span>
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>

          <Link to="/cart" className="cart-nav-btn" aria-label={`Shopping cart with ${itemCount} items`}>
            <ShoppingBag size={18} aria-hidden="true" />
            <span className="desktop-only">Cart</span>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/profile" className="user-menu-btn desktop-only">
                <span className="user-avatar" aria-hidden="true">{getInitials(user.fullName)}</span>
                <span>{user.fullName?.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm desktop-only"
                onClick={handleLogout}
                aria-label="Sign out"
              >
                <LogOut size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="desktop-only" style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Create account</Link>
            </div>
          )}

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-nav-drawer" className={`mobile-nav-drawer ${menuOpen ? 'open' : ''}`}>
        <nav aria-label="Mobile">
          <ul className="mobile-nav-list">
            <li>
              <NavLink to="/" end className="nav-link" onClick={() => setMenuOpen(false)}>Home</NavLink>
            </li>
            <li>
              <NavLink to="/restaurants" className="nav-link" onClick={() => setMenuOpen(false)}>Restaurants</NavLink>
            </li>
            {isAuthenticated && (
              <>
                <li>
                  <NavLink to="/orders" className="nav-link" onClick={() => setMenuOpen(false)}>
                    <ClipboardList size={16} aria-hidden="true" />
                    <span>My Orders</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/profile" className="nav-link" onClick={() => setMenuOpen(false)}>
                    <User size={16} aria-hidden="true" />
                    <span>Profile & Addresses</span>
                  </NavLink>
                </li>
              </>
            )}
            {dashboardPath && (
              <li>
                <NavLink to={dashboardPath} className="nav-link" onClick={() => setMenuOpen(false)}>
                  <LayoutDashboard size={16} aria-hidden="true" />
                  <span>{user.role === 'ADMIN' ? 'Admin Panel' : 'Kitchen Portal'}</span>
                </NavLink>
              </li>
            )}
            <li style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.65rem', marginTop: '0.35rem' }}>
              {isAuthenticated ? (
                <button type="button" className="btn btn-secondary btn-full" onClick={handleLogout}>
                  <LogOut size={16} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <Link to="/login" className="btn btn-secondary btn-full" onClick={() => setMenuOpen(false)}>
                    Sign in
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-full" onClick={() => setMenuOpen(false)}>
                    Create account
                  </Link>
                </div>
              )}
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
