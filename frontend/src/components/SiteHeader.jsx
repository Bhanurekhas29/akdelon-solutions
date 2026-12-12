// Website header: logo, menu pill and call-to-action button.
// Everything comes from Admin > Pages > Header and Brand & Credit.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../utils/api';
import '../styles/site-header.css';

const isExternal = (link) => /^https?:\/\//i.test(link);

// One menu link: external addresses open in a new tab, the rest stay inside the website
function NavItem({ link, className, children, onClick }) {
  if (isExternal(link)) {
    return <a href={link} className={className} target="_blank" rel="noopener noreferrer" onClick={onClick}>{children}</a>;
  }
  return <Link to={link} className={className} onClick={onClick}>{children}</Link>;
}

export default function SiteHeader() {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    api('public/header.php').then((res) => setData(res.data.header)).catch(() => {});
  }, []);

  // Close the mobile menu when the page changes
  useEffect(() => setOpen(false), [pathname, hash]);

  // The link for the page we are on gets the blue underline
  const isActive = (link) => {
    if (isExternal(link)) return false;
    const [path, anchor = ''] = link.split('#');
    if (path !== pathname) return false;
    return anchor ? hash === `#${anchor}` : !hash || pathname !== '/';
  };

  const cta = data?.cta;

  return (
    <header className="site-header">
      <div className="site-header-bar">
        <Link to="/" className="site-logo" aria-label={`${data?.site_name || 'Akdelon Solutions'} home`}>
          {data?.logo ? <img src={data.logo} alt={data.site_name} /> : <span>{data?.site_name || 'Akdelon Solutions'}</span>}
        </Link>

        <nav className={`site-nav ${open ? 'open' : ''}`} id="site-menu" aria-label="Main menu">
          <ul>
            {data?.items.map((it, i) => (
              <li key={i}>
                <NavItem link={it.link} className={isActive(it.link) ? 'active' : ''}>{it.label}</NavItem>
              </li>
            ))}
          </ul>
          {cta?.show && (
            <NavItem link={cta.link} className="site-cta site-cta-m">{cta.label}</NavItem>
          )}
        </nav>

        {cta?.show && (
          <NavItem link={cta.link} className="site-cta site-cta-d">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" />
            </svg>
            <span>{cta.label}</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </NavItem>
        )}

        <button type="button" className="site-burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
