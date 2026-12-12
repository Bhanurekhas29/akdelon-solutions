// Home page "Business engagement model": heading and numbered step cards.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ItemIcon } from './SiteIcons';

// One step card. On hover the icon and the STEP badge glide to the opposite sides.
function Step({ s, i }) {
  const [on, setOn] = useState(false);
  const glide = { duration: 1, ease: 'easeInOut' };
  const icon = <motion.span key="icon" layout="position" transition={glide} className="eng-icon"><ItemIcon name={s.icon} image={s.icon_image} size={24} /></motion.span>;
  const badge = <motion.span key="badge" layout="position" transition={glide} className="eng-step">STEP {i + 1}</motion.span>;
  return (
    <motion.li className={`eng-card ${on ? 'is-on' : ''}`} onHoverStart={() => setOn(true)} onHoverEnd={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)}
      variants={{ hidden: { opacity: 0, y: 80 }, show: { opacity: [0, 1, 1], y: [80, -22, 0], transition: { duration: 1.3, ease: 'easeInOut' } } }}>
      <div className="eng-top">{on ? <>{badge}{icon}</> : <>{icon}{badge}</>}</div>
      <h3>{s.title}</h3>
      <p>{s.description}</p>
    </motion.li>
  );
}

export default function EngagementSection({ data }) {
  if (!data?.show) return null;

  return (
    <section className="eng-section">
      <div className="eng-inner">
        <motion.header className="eng-head" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5 }}>
          {data.eyebrow && <p className="eng-pill">{data.eyebrow}</p>}
          <h2>{data.heading}</h2>
          {data.subtitle && <p className="svc-sub">{data.subtitle}</p>}
        </motion.header>

        <motion.ol className="eng-steps" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} variants={{ show: { transition: { staggerChildren: 0.45 } } }}>
          {data.steps.map((s, i) => (
            <Step key={i} s={s} i={i} />
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
