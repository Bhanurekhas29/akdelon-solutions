// Avatar button + dropdown (Change password, Log out).
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../AuthContext';
import Icon from './icons';
import Avatar from '../../components/Avatar';
import ChangePasswordModal from './ChangePasswordModal';
import LogoutModal from './LogoutModal';

export default function ProfileMenu() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(null); // 'password' | 'logout' | null
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Move focus to the first item when the menu opens
  useEffect(() => {
    if (open) menuRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [open]);

  if (!admin) return null;
  const name = admin.username || admin.name || 'Admin';
  const email = admin.email || 'No email set';

  // Arrow keys move between items
  const onMenuKey = (e) => {
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]')];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
    if (e.key === 'Tab') setOpen(false);
  };

  const openModal = (type) => {
    setOpen(false);
    setModal(type);
  };

  const doLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="profile" ref={wrapRef}>
      <button
        ref={btnRef}
        type="button"
        className="profile-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); }
        }}
      >
        <Avatar name={name} />
        <span className="profile-name">{name}</span>
        <span className={`profile-arrow ${open ? 'open' : ''}`}><Icon name="chevron" size={16} /></span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="profile-menu"
            ref={menuRef}
            className="dropdown"
            role="menu"
            aria-label="Account"
            onKeyDown={onMenuKey}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="dropdown-head">
              <Avatar name={name} size="big" />
              <div>
                <strong>{name}</strong>
                <span>{email}</span>
                {admin.is_super && <span className="role-chip">Super Admin</span>}
              </div>
            </div>
            <button type="button" role="menuitem" className="dropdown-item" onClick={() => openModal('password')}>
              <Icon name="lock" size={18} /> Change password
            </button>
            <button type="button" role="menuitem" className="dropdown-item danger" onClick={() => openModal('logout')}>
              <Icon name="logout" size={18} /> Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modal === 'password' && <ChangePasswordModal key="password" onClose={() => setModal(null)} returnFocusRef={btnRef} />}
        {modal === 'logout' && <LogoutModal key="logout" onClose={() => setModal(null)} onConfirm={doLogout} returnFocusRef={btnRef} />}
      </AnimatePresence>
    </div>
  );
}
