// Public Home page. Each section reads its content from the admin panel.
import { Fragment, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { pageTransition } from '../utils/animations';
import HomeHero from '../components/HomeHero';
import ServicePortfolio from '../components/ServicePortfolio';
import AdvantageSection from '../components/AdvantageSection';
import EngagementSection from '../components/EngagementSection';
import ContactSection from '../components/ContactSection';

export default function Home() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api('public/home.php').then((res) => setData(res.data)).catch(() => {});
  }, []);

  // Sections by key; the admin panel decides the order
  const sections = {
    hero: <HomeHero hero={data?.hero} />,
    services: <ServicePortfolio data={data?.services} />,
    advantage: <AdvantageSection data={data?.advantage} />,
    engagement: <EngagementSection data={data?.engagement} />,
    contact: <ContactSection data={data?.contact} />,
  };

  return (
    <motion.main {...pageTransition}>
      {(data?.order || ['hero', 'services', 'advantage', 'engagement', 'contact']).map((key) => (
        <Fragment key={key}>{sections[key]}</Fragment>
      ))}

    </motion.main>
  );
}
