/* ===== Navbar — Main navigation ===== */
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../store';
import NotificationBadge from './NotificationBadge';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useStore();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/map', label: 'Campus Map' },
    { path: '/outlets', label: 'Outlets' },
  ];

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin': return '/dashboard/admin';
      case 'vendor': return '/dashboard/vendor';
      default: return '/dashboard';
    }
  };

  return (
    <nav className="navbar glass">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🍽️</span>
          <span className="brand-text">
            LPU <span className="brand-accent">Bites</span>
          </span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated && (
            <Link
              to={getDashboardPath()}
              className={`nav-link ${location.pathname.startsWith('/dashboard') ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <NotificationBadge />
              <div className="nav-user">
                <div className="nav-avatar">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="nav-user-info hide-mobile">
                  <span className="nav-user-name">{user?.name}</span>
                  <span className="nav-user-role">{user?.role}</span>
                </div>
                <button className="btn btn-sm btn-secondary" onClick={logout}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Login
            </Link>
          )}
          <button className="mobile-menu-btn hide-desktop" onClick={() => setMenuOpen(!menuOpen)}>
            <span className={`hamburger ${menuOpen ? 'open' : ''}`}>
              <span /><span /><span />
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
