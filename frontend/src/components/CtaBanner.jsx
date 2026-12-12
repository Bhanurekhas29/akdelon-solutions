// Call to Action banner above the footer. Content and the pages it shows on come from the admin panel.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import SiteIcon, { ItemIcon } from './SiteIcons';

// Route -> key used in the admin "Show on pages" list
const PAGE_KEYS = { '/': 'home', '/about-us': 'about', '/services': 'services' };

export default function CtaBanner() {
  const { pathname } = useLocation();
  const [cta, setCta] = useState(null);

  useEffect(() => {
    api('public/cta.php').then((res) => setCta(res.data.cta)).catch(() => {});
  }, []);

  const key = PAGE_KEYS[pathname];
  if (!cta || !key || !cta.pages[key]) return null;

  const external = /^https?:\/\//i.test(cta.link);

  return (
    <section className="cta-wrap">
      <motion.div className="cta-banner" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5 }}>
        <span className="cta-icon"><ItemIcon name={cta.icon} image={cta.icon_image} size={30} /></span>
        <div className="cta-text">
          <h2>{cta.heading}</h2>
          {cta.text && <p>{cta.text}</p>}
        </div>
        {external
          ? <a className="cta-btn" href={cta.link} target="_blank" rel="noopener noreferrer">{cta.button} <SiteIcon name="arrow" size={18} /></a>
          : <Link className="cta-btn" to={cta.link}>{cta.button} <SiteIcon name="arrow" size={18} /></Link>}
      </motion.div>
    </section>
  );
}
