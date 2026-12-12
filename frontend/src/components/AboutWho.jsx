// About Us "Who we are": text on a soft photo background plus a person card.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SiteIcon from './SiteIcons';

const isExternal = (l) => /^https?:\/\//i.test(l);

// Person card: white front; on hover (or tap) it flips to a dark back with the details
function PersonCard({ data }) {
  const [open, setOpen] = useState(false);
  const head = (
    <div className="who-card-top">
      <span className="who-avatar"><SiteIcon name="user" size={30} /></span>
      <div>
        {data.md_title && <span className="who-role">{data.md_title}</span>}
        <strong>{data.md_name}</strong>
      </div>
    </div>
  );
  const contact = (filled) => (
    <ul>
      {data.md_address && <li><SiteIcon name="pin" size={20} filled={filled} /><span>{data.md_address}</span></li>}
      {data.md_phone && <li><SiteIcon name="phone" size={20} filled={filled} /><a href={`tel:${data.md_phone.replace(/[^\d+]/g, '')}`}>{data.md_phone}</a></li>}
      {data.md_email && <li><SiteIcon name="mail" size={20} filled={filled} /><a href={`mailto:${data.md_email}`}>{data.md_email}</a></li>}
    </ul>
  );
  return (
    <motion.aside className={`who-card ${open ? 'is-flipped' : ''}`} tabIndex={0} onClick={() => setOpen((o) => !o)} onBlur={() => setOpen(false)}
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, delay: 0.1 }}>
      <div className="who-flip">
        <div className="who-face who-front">
          {head}
          {contact(true)}
        </div>
        <div className="who-face who-back">
          {head}
          <hr />
          {data.md_description && <p className="who-desc">{data.md_description}</p>}
          {contact(false)}
        </div>
      </div>
    </motion.aside>
  );
}

export default function AboutWho({ data }) {
  if (!data?.show) return null;

  const btn = <><span>{data.button_text}</span><SiteIcon name="arrow" size={18} /></>;
  const paragraphs = data.text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <section className="who-section" style={data.image ? { backgroundImage: `url(${data.image})` } : undefined}>
      <div className="who-inner">
        <motion.div className="who-text" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55 }}>
          {data.eyebrow && <p className="ab-eyebrow"><span />{data.eyebrow}</p>}
          <h2>{data.heading}</h2>
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          {data.show_button && (
            isExternal(data.button_link)
              ? <a className="hero-btn" href={data.button_link} target="_blank" rel="noopener noreferrer">{btn}</a>
              : <Link className="hero-btn" to={data.button_link}>{btn}</Link>
          )}
        </motion.div>

        {data.md_name && <PersonCard data={data} />}
      </div>
    </section>
  );
}
