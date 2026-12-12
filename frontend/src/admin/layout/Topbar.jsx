// Fixed top bar: menu button, breadcrumbs, search and profile menu.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import Breadcrumbs from './topbar/Breadcrumbs';
import ProfileMenu from './topbar/ProfileMenu';
import ViewSite from './topbar/ViewSite';
import NotificationBell from './topbar/NotificationBell';
import { SearchForm, useSearch } from './topbar/SearchBox';
import Icon from './topbar/icons';

export default function Topbar({ onMenuClick, menuOpen }) {
  const isMobile = useMediaQuery('(max-width: 639px)');
  const [searchOpen, setSearchOpen] = useState(false);
  const toggleRef = useRef(null);
  const search = useSearch(() => setSearchOpen(false)); // close the mobile box after searching

  // Back on a wide screen: the mobile box is not needed
  useEffect(() => {
    if (!isMobile) setSearchOpen(false);
  }, [isMobile]);

  const closeSearch = () => {
    setSearchOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <header className="topbar">
      <div className="topbar-bar">
       {/* Left: menu button + breadcrumbs */}
       <div className="tb-left">
        {/* 1. Menu button (mobile and tablet) */}
        <button
          id="admin-menu-btn"
          type="button"
          className="icon-btn menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
        >
          <Icon name="menu" size={22} />
        </button>

        {/* 2. Breadcrumbs */}
        <Breadcrumbs />
       </div>

       {/* Center: search box (desktop and tablet) */}
       {!isMobile && (
        <div className="tb-center">
          <SearchForm search={search} className="search-desktop" />
        </div>
       )}

       {/* Right: search icon (mobile), view website, profile */}
       <div className="tb-right">
        {/* 3. Search icon on mobile */}
        {isMobile && (
          <button
            ref={toggleRef}
            type="button"
            className="icon-btn"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search enquiries"
            aria-expanded={searchOpen}
            aria-controls="mobile-search"
          >
            <Icon name="search" size={20} />
          </button>
        )}

        <ViewSite />

        <NotificationBell />

        {/* 4. Profile */}
        <ProfileMenu />
       </div>
      </div>

      {/* Mobile search box slides down under the bar */}
      <AnimatePresence>
        {isMobile && searchOpen && (
          <motion.div
            id="mobile-search"
            className="search-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={(e) => e.key === 'Escape' && closeSearch()}
          >
            <div className="search-panel-inner">
              <SearchForm search={search} autoFocus />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
