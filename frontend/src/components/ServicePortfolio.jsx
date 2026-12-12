// Home page "Service portfolio": a grid of picture cards. Content comes from Admin > Pages > Home.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ItemIcon } from './SiteIcons';

const isExternal = (l) => /^https?:\/\//i.test(l);

// Rows of three. A last row of two gets half-width cards, a single last card gets the full row.
const spanClass = (i, n) => {
  const rest = n % 3;
  if (rest === 1 && i === n - 1) return 'span-6';
  if (rest === 2 && i >= n - 2) return 'span-3';
  return 'span-2';
};

function Card({ item, className, index }) {
  const inner = (
    <>
      <div className="svc-img">{item.image && <img src={item.image} alt="" loading="lazy" />}</div>
      <span className="svc-icon"><ItemIcon name={item.icon} image={item.icon_image} size={32} filled /></span>
      <div className="svc-body">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </>
  );
  const motionProps = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5, delay: (index % 3) * 0.08 } };

  if (item.link && isExternal(item.link)) return <motion.a className={`svc-card ${className}`} href={item.link} target="_blank" rel="noopener noreferrer" {...motionProps}>{inner}</motion.a>;
  if (item.link) return <motion.div className={className} {...motionProps}><Link className="svc-card" to={item.link}>{inner}</Link></motion.div>;
  return <motion.article className={`svc-card ${className}`} tabIndex={0} {...motionProps}>{inner}</motion.article>;
}

export default function ServicePortfolio({ data }) {
  if (!data?.show || !data.items?.length) return null;

  return (
    <section className="svc-section" id="services">
      <div className="svc-inner">
        <header className="svc-head">
          {data.eyebrow && <p className="svc-eyebrow"><span />{data.eyebrow}<span /></p>}
          <h2>{data.heading}</h2>
          {data.subtitle && <p className="svc-sub">{data.subtitle}</p>}
        </header>

        <div className="svc-grid">
          {data.items.map((it, i) => (
            <Card key={i} item={it} index={i} className={spanClass(i, data.items.length)} />
          ))}
        </div>
      </div>
    </section>
  );
}
