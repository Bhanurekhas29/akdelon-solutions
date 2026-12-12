// Services page hero banner. Content comes from Admin > Pages > Services.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SiteIcon, { ItemIcon } from './SiteIcons';

const isExternal = (l) => /^https?:\/\//i.test(l);

export default function ServicesHero({ hero }) {
  if (!hero?.show) return null;

  const btn = <><span>{hero.button_text}</span><SiteIcon name="arrow" size={18} /></>;

  return (
    <section className="sv-hero">
      {hero.image && <div className="hero-bg" aria-hidden="true" style={{ backgroundImage: `url(${hero.image})`, backgroundPosition: 'left center' }} />}
      <div className="sv-hero-inner">
        <motion.div className="sv-hero-text" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          {hero.eyebrow && <p className="sv-eyebrow">{hero.eyebrow}<span /></p>}
          <h1>
            {hero.heading}
            {hero.highlight && <em>{hero.highlight}</em>}
          </h1>
          <p className="sv-desc">{hero.description}</p>
          {hero.show_button && (
            isExternal(hero.button_link)
              ? <a className="hero-btn" href={hero.button_link} target="_blank" rel="noopener noreferrer">{btn}</a>
              : <Link className="hero-btn" to={hero.button_link}>{btn}</Link>
          )}
          {hero.show_stats && hero.stats.length > 0 && (
            <ul className="hero-stats sv-stats">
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
