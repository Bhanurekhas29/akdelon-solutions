// Sidebar: always visible on desktop, a drawer on mobile and tablet.
// Menus come from config/menu.js and only the ones this role can View.
import { useEffect, useMemo, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { filterMenu, menu } from '../config/menu';
import Icon from './topbar/icons';

export default function Sidebar({ open, onClose }) {
  const { can } = useAuth();
  const closeRef = useRef(null);
  const wasOpen = useRef(false);

  const items = useMemo(() => filterMenu(menu, can), [can]);

  // Move focus into the drawer when it opens, back to the menu button when it closes
  useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (wasOpen.current) document.getElementById('admin-menu-btn')?.focus();
    wasOpen.current = open;
  }, [open]);

  // Esc closes the drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`;

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'show' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside id="admin-sidebar" className={`sidebar ${open ? 'open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-head">
          <div className="sidebar-brand">
            <img src="/images/logo.jpg" alt="Akdelon Solutions" />
            <span className="sidebar-title">Admin Panel</span>
          </div>
          <button ref={closeRef} type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <Icon name="close" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main menu">
          <ul className="nav-list">
            {items.map((entry) => {
              // A single page
              if (!entry.group) {
                return (
                  <li key={entry.key}>
                    <NavLink to={entry.path} end={entry.path === '/admin'} className={linkClass}>
                      <Icon name={entry.icon} size={20} />
                      <span>{entry.label}</span>
                    </NavLink>
                  </li>
                );
              }

              // A menu group: a heading with its pages always shown below
              return (
                <li key={entry.group} role="group" aria-label={entry.group}>
                  <p className="nav-group-title">{entry.group}</p>
                  <ul className="nav-sub">
                    {entry.items.map((sub) => (
                      <li key={sub.key}>
                        <NavLink to={sub.path} className={linkClass}>
                          <Icon name={sub.icon} size={20} />
                          <span>{sub.label}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
          {items.length === 0 && <p className="nav-empty">No pages are available for you.</p>}
        </nav>
      </aside>
    </>
  );
}
