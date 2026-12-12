// Main routes. Public pages are added here in the next steps.
import { useEffect } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import AdminRoutes from './admin/AdminRoutes';
import About from './pages/About';
import Services from './pages/Services';
import { pageTransition } from './utils/animations';
import useFavicon from './hooks/useFavicon';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import CtaBanner from './components/CtaBanner';
import FloatingIcons from './components/FloatingIcons';
import Home from './pages/Home';
import SiteMotion from './components/SiteMotion';
import './styles/motion.css';

// Temporary pages. The real sections are added in the next steps.
const Soon = ({ title }) => (
  <motion.main className="container" {...pageTransition} style={{ padding: '4rem var(--gutter)' }}>
    <h1>{title}</h1>
    <p>This page is coming soon.</p>
  </motion.main>
);

// Header on top of every public page; scrolls to #contact style links
function SiteLayout() {
  const { pathname, hash } = useLocation();
  // Public pages use a smaller base text size (admin keeps its own)
  useEffect(() => {
    document.documentElement.classList.add('site-public');
    return () => document.documentElement.classList.remove('site-public');
  }, []);
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    // The page content may still be loading: wait for the target, then scroll. #contact goes to the enquiry form itself.
    const find = () => (hash === '#contact' ? document.querySelector('#contact .ct-card') : document.getElementById(hash.slice(1)));
    const offset = hash === '#contact' ? 96 : 0;
    const to = (el, behavior) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior });
    let tries = 0;
    let fix;
    const timer = setInterval(() => {
      const el = find();
      if (el) {
        clearInterval(timer);
        to(el, 'smooth');
        // Pictures loading above can shift the page: correct once the scroll has settled
        fix = setTimeout(() => { const t = find(); if (t && Math.abs(t.getBoundingClientRect().top - offset) > 30) to(t, 'auto'); }, 1200);
      } else if (++tries > 50) clearInterval(timer);
    }, 100);
    return () => { clearInterval(timer); clearTimeout(fix); };
  }, [pathname, hash]);

  return (
    <>
      <SiteMotion />
      <SiteHeader />
      <Outlet />
      <CtaBanner />
      <SiteFooter />
      <FloatingIcons />
    </>
  );
}

export default function App() {
  useFavicon(); // tab icon from Brand & Credit
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about-us" element={<About />} />
        <Route path="/services" element={<Services />} />
      </Route>
      <Route path="/admin/*" element={<AdminRoutes />} />
    </Routes>
  );
}
