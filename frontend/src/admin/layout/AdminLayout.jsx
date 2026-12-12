// Page frame for all logged in admin pages: sidebar + topbar + content.
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the drawer after going to another page
  useEffect(() => setDrawerOpen(false), [pathname]);

  // Stop the page behind from scrolling while the drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  return (
    <div className="admin adm-shell">
      <a href="#admin-content" className="skip-link">Skip to content</a>
      <Sidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <Topbar onMenuClick={() => setDrawerOpen(true)} menuOpen={drawerOpen} />
      <main id="admin-content" className="adm-main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
