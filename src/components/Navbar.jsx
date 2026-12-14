import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import NotificationCenter from './NotificationCenter.jsx';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/flights', label: 'Flights' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/group', label: 'Group Trip' },
  { to: '/dashboard', label: 'Dashboard' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const mobileMenuRef = useRef(null);
  const mobileMenuButtonRef = useRef(null);
  const accountLinks = isAuthenticated
    ? [{ to: '/profile', label: 'Profile' }]
    : [{ to: '/login', label: 'Log in' }, { to: '/signup', label: 'Sign up' }];

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const onPointerDown = (event) => {
      if (
        !mobileMenuRef.current?.contains(event.target) &&
        !mobileMenuButtonRef.current?.contains(event.target)
      ) {
        setMobileOpen(false);
      }
    };
    const onEscape = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onEscape);
    };
  }, [mobileOpen]);

  function signOut() {
    logout();
    setMobileOpen(false);
    navigate('/login');
  }

  return (
    <header className="app-navbar">
      {/* Brand Logo */}
      <div className="navbar-left">
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <div className="brand-icon-box">
            <Compass size={20} strokeWidth={2.5} />
          </div>
          <span>Globe<span className="accent">Go</span></span>
        </Link>
      </div>

      {/* Center Nav Links */}
      <nav className="navbar-center" aria-label="Main Navigation">
        <ul className="app-nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-tab-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Right Action Links */}
      <div className="navbar-right-actions">
        <NotificationCenter />
        <nav className="nav-account-links" aria-label="Account">
          {accountLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} className="navbar-pill-link">{label}</NavLink>
          ))}
          {isAuthenticated && <button type="button" className="navbar-pill-link" onClick={signOut}>Log out</button>}
        </nav>

        {/* Mobile Menu Toggle Button */}
        <button
          ref={mobileMenuButtonRef}
          type="button"
          className="navbar-icon-btn mobile-menu-btn"
          onClick={() => setMobileOpen((isOpen) => !isOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation Dropdown */}
      <nav
        ref={mobileMenuRef}
        id="mobile-navigation"
        className="mobile-nav-panel"
        aria-label="Mobile navigation"
        hidden={!mobileOpen}
      >
          {[...NAV_ITEMS, ...accountLinks].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}
            >
              <span>{item.label}</span>
            </NavLink>
          ))}
          {isAuthenticated && <button type="button" className="mobile-nav-link" onClick={signOut}>Log out</button>}
      </nav>
    </header>
  );
}
