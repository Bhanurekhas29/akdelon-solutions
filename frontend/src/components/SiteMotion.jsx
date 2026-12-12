// Website-wide motion: top scroll-progress bar, header shadow after scrolling, and soft reveal-on-scroll for cards and lists.
import { useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

// Elements that fade up one after another when they scroll into view (the ones that already animate are not listed)
const REVEAL = '.ind-card, .hero-stats li, .sf-brand, .sf-col, .sf-bottom, .ct-info li, .vm-item, .who-text > p, .who-text > .hero-btn, .sd-photo, .ct-form-card, .ct-map';

export default function SiteMotion() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  // Shadow under the header once the page is scrolled
  useEffect(() => {
    const header = () => document.querySelector('.site-header');
    const onScroll = () => header()?.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Reveal on scroll (skipped for people who prefer reduced motion)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        io.unobserve(el);
        const idx = [...(el.parentElement?.children || [])].indexOf(el);
        el.style.transitionDelay = `${(idx % 6) * 70}ms`;
        el.classList.add('rv-in');
        // Hand the element back to its own hover styles once the reveal is done
        setTimeout(() => { el.classList.remove('rv', 'rv-in'); el.style.transitionDelay = ''; }, 1400);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    const scan = () => {
      document.querySelectorAll(REVEAL).forEach((el) => {
        if (el.dataset.rv) return;
        el.dataset.rv = '1';
        el.classList.add('rv');
        io.observe(el);
      });
    };
    scan();
    let t;
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 80); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); clearTimeout(t); };
  }, []);

  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}
