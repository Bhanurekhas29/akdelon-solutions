// About Us "Professional Values": numbered value cards.
import { motion } from 'framer-motion';
import SiteIcon, { ItemIcon } from './SiteIcons';

export default function AboutValues({ data }) {
  if (!data?.show) return null;

  return (
    <section className="val-section" style={data.image ? { backgroundImage: `url(${data.image})` } : undefined}>
      <div className="val-inner">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55 }}>
          {data.eyebrow && <p className="ab-eyebrow"><span />{data.eyebrow}</p>}
          <h2>{data.heading}</h2>
        </motion.div>

        <ol className="val-grid">
          {data.items.map((it, i) => (
            <motion.li key={i} className="val-card" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.45, delay: i * 0.08 }}>
              <div className="val-top">
                <span className="val-icon"><ItemIcon name={it.icon} image={it.icon_image} size={26} /></span>
                <span className="val-no">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
