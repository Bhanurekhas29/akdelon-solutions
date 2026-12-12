// Home page "The Akdelon advantage": why choose us on the left, industry cards on the right.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ItemIcon } from './SiteIcons';

const isExternal = (l) => /^https?:\/\//i.test(l);

// Rows of three. A last row of two gets half-width cards, a single last card the full row.
const spanClass = (i, n) => {
  const rest = n % 3;
  if (rest === 1 && i === n - 1) return 'span-6';
  if (rest === 2 && i >= n - 2) return 'span-3';
  return 'span-2';
};

function Industry({ item, className }) {
  const inner = (
    <>
      <div className="ind-img">{item.image && <img src={item.image} alt="" loading="lazy" />}</div>
      <span className="ind-icon"><ItemIcon name={item.icon} image={item.icon_image} size={28} filled /></span>
      <h3>{item.title}</h3>
    </>
  );
  if (item.link && isExternal(item.link)) return <a className={`ind-card ${className}`} href={item.link} target="_blank" rel="noopener noreferrer">{inner}</a>;
  if (item.link) return <Link className={`ind-card ${className}`} to={item.link}>{inner}</Link>;
  return <article className={`ind-card ${className}`}>{inner}</article>;
}

export default function AdvantageSection({ data }) {
  if (!data?.show) return null;

  return (
    <section className="adv-section" style={data.bg_image ? { backgroundImage: `url(${data.bg_image})` } : undefined}>
      <div className="adv-inner">
        <motion.div className="adv-left" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55 }}>
          {data.eyebrow && <p className="adv-eyebrow"><span />{data.eyebrow}</p>}
          <h2>{data.heading}</h2>
          {data.intro && <p className="adv-intro">{data.intro}</p>}
          <motion.ul className="adv-list" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} variants={{ show: { transition: { staggerChildren: 0.5 } } }}>
            {data.features.map((f, i) => (
              <motion.li key={i} variants={{ hidden: { opacity: 0, x: -50 }, show: { opacity: 1, x: 0, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } } }}>
                <span className="adv-icon"><ItemIcon name={f.icon} image={f.icon_image} size={22} /></span>
                <div><h3>{f.title}</h3><p>{f.description}</p></div>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div className="adv-panel" id="industries" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, delay: 0.1 }}>
          <header className="adv-panel-head">
            {data.ind_eyebrow && <p className="svc-eyebrow"><span />{data.ind_eyebrow}<span /></p>}
            <h2>{data.ind_heading}</h2>
            {data.ind_subtitle && <p className="svc-sub">{data.ind_subtitle}</p>}
          </header>
          <div className="ind-grid">
            {data.industries.map((it, i) => <Industry key={i} item={it} className={spanClass(i, data.industries.length)} />)}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
