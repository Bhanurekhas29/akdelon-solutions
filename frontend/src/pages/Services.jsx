// Public Services page. Each section reads its content from the admin panel.
import { Fragment, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { pageTransition } from '../utils/animations';
import ServicesHero from '../components/ServicesHero';
import ServiceDetails, { FIRST_SHOWN } from '../components/ServiceDetails';
import ServiceJumpBar from '../components/ServiceJumpBar';
import '../styles/home.css';

export default function Services() {
  const [data, setData] = useState(null);
  const [all, setAll] = useState(false); // "View more" opened
  const [target, setTarget] = useState(null); // service to scroll to

  // Scrolls once the service is on the page (a hidden one is opened first)
  useEffect(() => {
    if (target === null) return;
    document.getElementById(`service-${target + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTarget(null);
  }, [target, all]);

  useEffect(() => {
    api('public/services_page.php').then((res) => setData(res.data)).catch(() => {});
  }, []);

  // Sections by key; the admin panel decides the order
  const sections = {
    hero: <ServicesHero hero={data?.hero} />,
    details: <ServiceDetails data={data?.details} all={all} setAll={setAll} />,
  };

  return (
    <motion.main {...pageTransition}>
      {data?.details?.show && (
        <ServiceJumpBar services={data.details.services} onJump={(i) => { if (i >= FIRST_SHOWN) setAll(true); setTarget(i); }} />
      )}
      {(data?.order || ['hero', 'details']).map((key) => (
        <Fragment key={key}>{sections[key]}</Fragment>
      ))}
    </motion.main>
  );
}
