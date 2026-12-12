// Services page: one block per service (heading, picture) with its process steps.
// Point at (or focus) a step card to read its description.
import { motion } from 'framer-motion';
import SiteIcon, { ItemIcon } from './SiteIcons';

export const FIRST_SHOWN = 5; // more services than this go behind "View more"

// Rows of three. A last row of two gets half-width cards, a single last card the full row.
const spanClass = (i, n) => {
  const rest = n % 3;
  if (rest === 1 && i === n - 1) return 'span-6';
  if (rest === 2 && i >= n - 2) return 'span-3';
  return 'span-2';
};

export default function ServiceDetails({ data, all, setAll }) {
  if (!data?.show) return null;
  const extra = data.services.length - FIRST_SHOWN;
  const list = all ? data.services : data.services.slice(0, FIRST_SHOWN);

  return (
    <section className="sd-section">
      {list.map((s, si) => (
        <div className="sd-block" id={`service-${si + 1}`} key={si}>
          <div className="sd-top">
            <motion.div className="sd-info" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5 }}>
              <p className="sd-tag">
                <span className="sd-badge"><ItemIcon name={s.icon} image={s.icon_image} size={22} /></span>
                SERVICE {String(si + 1).padStart(2, '0')}{s.tag && ` · ${s.tag}`}
              </p>
              <h2>{si + 1}. {s.title}</h2>
              <p className="sd-desc">{s.description}</p>
            </motion.div>
            {s.image && (
              <motion.div className="sd-photo" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay: 0.1 }}>
                <img src={s.image} alt="" loading="lazy" />
              </motion.div>
            )}
          </div>

          <div className="sd-process-head">
            <h3>{s.steps_title}</h3>
            <span>{s.steps.length} STEPS</span>
          </div>
          <ol className="sd-steps">
            {s.steps.map((t, ti) => (
              <motion.li key={ti} className={`sd-step ${spanClass(ti, s.steps.length)}`} tabIndex={0} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.45, delay: (ti % 3) * 0.08 }}>
                {t.image && <img className="sd-step-bg" src={t.image} alt="" loading="lazy" />}
                <div className="sd-step-front">
                  <ItemIcon name={t.icon} image={t.icon_image} size={24} />
                  <span className="sd-step-no">STEP {ti + 1}</span>
                  <strong>{t.title}</strong>
                </div>
                <div className="sd-step-back">
                  <span className="sd-step-no">STEP {ti + 1}</span>
                  <strong>{t.title}</strong>
                  <p>{t.description}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      ))}
      {extra > 0 && (
        <div className="sd-more">
          <button type="button" className="sd-more-btn" onClick={() => setAll((v) => !v)} aria-expanded={all}>
            {all ? 'View less' : `View more services (${extra})`}
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: all ? 'rotate(180deg)' : 'none' }}><path d="m6 9 6 6 6-6" /></svg>
          </button>
        </div>
      )}
    </section>
  );
}
