// About Us "Vision & Mission": icon + title + text blocks on a sky photo.
import { motion } from 'framer-motion';
import SiteIcon, { ItemIcon } from './SiteIcons';

export default function AboutVision({ data }) {
  if (!data?.show) return null;

  return (
    <section className="vm-section" style={data.image ? { backgroundImage: `url(${data.image})` } : undefined}>
      <div className="vm-inner">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55 }}>
          {data.eyebrow && <p className="ab-eyebrow"><span />{data.eyebrow}</p>}
          <h2>{data.heading}</h2>
        </motion.div>
        <div className="vm-items">
          {data.items.map((it, i) => (
            <motion.div key={i} className="vm-item" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: i * 0.1 }}>
              <span className="vm-icon"><ItemIcon name={it.icon} image={it.icon_image} size={34} /></span>
              <div>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
