// Home page hero banner. Text, button, highlights and background come from Admin > Pages > Home.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SiteIcon, { ItemIcon } from './SiteIcons';
import '../styles/home.css';

const isExternal = (l) => /^https?:\/\//i.test(l);

export default function HomeHero({ hero }) {
  if (!hero?.show) return null;

  const btn = (
    <>
      <span>{hero.button_text}</span>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </>
  );

  return (
    <section className="hero">
      {hero.image && <div className="hero-bg" aria-hidden="true" style={{ backgroundImage: `url(${hero.image})`, backgroundPosition: 'center' }} />}
      <div className="hero-inner">
        <motion.div className="hero-text" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          {hero.badge && (
            <p className="hero-badge"><SiteIcon name="rocket" size={18} /> {hero.badge}</p>
          )}
          <h1>{hero.heading}</h1>
          <p className="hero-desc">{hero.description}</p>

          {hero.show_button && (
            isExternal(hero.button_link)
              ? <a className="hero-btn" href={hero.button_link} target="_blank" rel="noopener noreferrer">{btn}</a>
              : <Link className="hero-btn" to={hero.button_link}>{btn}</Link>
          )}

          {hero.show_stats && hero.stats.length > 0 && (
            <ul className="hero-stats">
              {hero.stats.map((s, i) => (
                <li key={i}>
                  <span className="hero-stat-top"><ItemIcon name={s.icon} image={s.icon_image} size={24} /><strong>{s.value}</strong></span>
                  <span className="hero-stat-label">{s.label}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>
    </section>
  );
}
