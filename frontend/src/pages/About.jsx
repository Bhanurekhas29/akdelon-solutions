// Public About Us page. Each section reads its content from the admin panel.
import { Fragment, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { pageTransition } from '../utils/animations';
import AboutHero from '../components/AboutHero';
import AboutWho from '../components/AboutWho';
import AboutVision from '../components/AboutVision';
import AboutValues from '../components/AboutValues';
import '../styles/home.css';

export default function About() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api('public/about.php').then((res) => setData(res.data)).catch(() => {});
  }, []);

  // Sections by key; the admin panel decides the order
  const sections = {
    hero: <AboutHero hero={data?.hero} />,
    who: <AboutWho data={data?.who} />,
    vision: <AboutVision data={data?.vision} />,
    values: <AboutValues data={data?.values} />,
  };

  return (
    <motion.main {...pageTransition}>
      {(data?.order || ['hero', 'who', 'vision', 'values']).map((key) => (
        <Fragment key={key}>{sections[key]}</Fragment>
      ))}
    </motion.main>
  );
}
