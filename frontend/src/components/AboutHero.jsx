// About Us page hero banner. Content comes from Admin > Pages > About Us.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SiteIcon from './SiteIcons';

const isExternal = (l) => /^https?:\/\//i.test(l);

export default function AboutHero({ hero }) {
  if (!hero?.show) return null;

  const btn = <><span>{hero.button_text}</span><SiteIcon name="arrow" size={18} /></>;

  return (
    <section className="ab-hero">
      {hero.image && <div className="hero-bg" aria-hidden="true" style={{ backgroundImage: `url(${hero.image})`, backgroundPosition: 'right center' }} />}
      <div className="ab-hero-inner">
        <motion.div className="ab-hero-text" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          {hero.eyebrow && <p className="ab-eyebrow"><span />{hero.eyebrow}</p>}
          <h1>
            {hero.heading}
            {hero.highlight && <em>{hero.highlight}</em>}
          </h1>
          <p className="ab-desc">{hero.description}</p>
          {hero.show_button && (
            isExternal(hero.button_link)
              ? <a className="hero-btn" href={hero.button_link} target="_blank" rel="noopener noreferrer">{btn}</a>
              : <Link className="hero-btn" to={hero.button_link}>{btn}</Link>
          )}
        </motion.div>
      </div>
    </section>
  );
}
