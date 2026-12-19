import { useMemo } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { findMatchesFor } from '../lib/matcher.js';
import UserSwitcher from './UserSwitcher.jsx';

export default function Navbar() {
  const { items, currentUser, isMatchSeen } = useApp();

  const unseenMatchCount = useMemo(() => {
    if (!currentUser) return 0;
    const myActive = items.filter(
      (i) => i.ownerName === currentUser && i.status === 'active'
    );
    let count = 0;
    for (const item of myActive) {
      const matches = findMatchesFor(item, items);
      for (const m of matches) {
        if (!isMatchSeen(currentUser, item.id, m.item.id)) {
          count += 1;
        }
      }
    }
    return count;
  }, [items, currentUser, isMatchSeen]);

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand-link" aria-label="Lost & Found home">
            <span className="brand-text-accent">Lost &amp; Found</span>
          </Link>

          <nav className="nav-links-desktop" aria-label="Primary navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Browse
            </NavLink>
            <NavLink to="/report" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Report Item
            </NavLink>
            <NavLink
              to="/my-reports"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              My Reports
              {unseenMatchCount > 0 ? (
                <span className="nav-badge-count" aria-label={`${unseenMatchCount} new matches`}>
                  {unseenMatchCount}
                </span>
              ) : null}
            </NavLink>
          </nav>

          <div className="navbar-actions">
            <UserSwitcher />
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav className="mobile-tabbar" aria-label="Mobile navigation">
        <NavLink to="/" end className={({ isActive }) => `mobile-tab ${isActive ? 'active' : ''}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span>Browse</span>
        </NavLink>
        <NavLink to="/report" className={({ isActive }) => `mobile-tab ${isActive ? 'active' : ''}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Report</span>
        </NavLink>
        <NavLink
          to="/my-reports"
          className={({ isActive }) => `mobile-tab ${isActive ? 'active' : ''}`}
        >
          {unseenMatchCount > 0 ? <span className="mobile-tab-dot" aria-hidden="true" /> : null}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
          </svg>
          <span>My Reports</span>
        </NavLink>
      </nav>
    </>
  );
}
