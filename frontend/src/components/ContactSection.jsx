// Home page "Get in Touch": enquiry form, contact details and map. The menu's Contact link scrolls here (#contact).
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import SiteIcon from './SiteIcons';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const MOBILE_RE = /^\+?[0-9][0-9 -]*$/; // numbers only, any length

// Styled drop-down list (keyboard: arrows, Enter, Escape)
function Select({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);

  const choose = (o) => { onChange(o); setOpen(false); };
  const key = (e) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) { setHi(options.indexOf(value)); setOpen(true); } else setHi((i) => Math.min(i + 1, options.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((i) => Math.max(i - 1, 0)); }
    else if ((e.key === 'Enter' || e.key === ' ') && open) { e.preventDefault(); choose(options[hi]); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div className="ct-select" ref={box}>
      <button type="button" className="ct-select-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => { setHi(options.indexOf(value)); setOpen((o) => !o); }} onKeyDown={key}>
        <span>{value}</span>
        <svg className={open ? 'up' : ''} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <ul className="ct-select-list" role="listbox" aria-label={label}>
          {options.map((o, i) => (
            <li key={o} role="option" aria-selected={o === value} className={`${o === value ? 'sel' : ''} ${i === hi ? 'hi' : ''}`} onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); choose(o); }}>
              {o}
              {o === value && <SiteIcon name="check" size={18} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
const empty = { name: '', email: '', mobile: '', company: '', service: '', comments: '', website: '' };

export default function ContactSection({ data }) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState('');

  if (!data?.show) return null;

  const set = (e) => {
    let { name, value } = e.target;
    if (name === 'mobile') value = value.replace(/[^0-9+\- ]/g, '').replace(/(?!^)\+/g, ''); // letters cannot be typed; + only at the start
    setV((s) => ({ ...s, [name]: value }));
    setErrors((s) => ({ ...s, [name]: '' }));
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!v.name.trim()) e.name = 'Enter your name';
    if (!v.mobile.trim()) e.mobile = 'Enter your mobile number';
    else if (!MOBILE_RE.test(v.mobile.trim())) e.mobile = 'Use numbers only';
    if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
    setErrors(e);
    if (Object.keys(e).length) { document.querySelector('.ct-form .ct-error')?.closest('label')?.querySelector('input')?.focus(); return; }

    setBusy(true); setFailed('');
    try {
      await api('public/enquiry.php', { method: 'POST', body: { ...v, service: v.service || data.services[0] } });
      setDone(true);
    } catch (err) {
      if (err.errors) setErrors(err.errors); else setFailed(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className="ct-field">
      <span>{label}{props.required && <b aria-hidden="true"> *</b>}</span>
      <input name={name} value={v[name]} onChange={set} aria-invalid={!!errors[name]} {...props} />
      {errors[name] && <small className="ct-error" role="alert">{errors[name]}</small>}
    </label>
  );

  const lines = (t) => t.split('\n').map((l, i) => <span key={i}>{l}</span>);
  const mapSrc = data.map_query ? `https://maps.google.com/maps?q=${encodeURIComponent(data.map_query)}&z=14&output=embed` : '';

  return (
    <section id="contact" className="ct-section" style={data.image ? { backgroundImage: `url(${data.image})` } : undefined}>
      <div className="ct-inner">
        <motion.header className="ct-head" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5 }}>
          {data.eyebrow && <p className="ct-eyebrow">{data.eyebrow}</p>}
          <h2>{data.heading}</h2>
          {data.subtitle && <p className="ct-sub">{lines(data.subtitle)}</p>}
        </motion.header>

        <motion.div className="ct-card" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55 }}>
          <aside className="ct-side">
            <h3>{data.form_heading}</h3>
            {data.form_text && <p>{data.form_text}</p>}
            <ul>{data.services.map((s) => <li key={s}><SiteIcon name="check" size={22} />{s}</li>)}</ul>
            {data.badge_title && (
              <div className="ct-badge">
                <span><SiteIcon name="clock" size={22} /></span>
                <div><strong>{data.badge_title}</strong><em>{data.badge_text}</em></div>
              </div>
            )}
          </aside>

          {done ? (
            <div className="ct-form ct-thanks" role="status">
              <span className="ct-thanks-icon"><SiteIcon name="check" size={44} /></span>
              <h3>Thank you!</h3>
              <p>We have received your request and will contact you soon.</p>
              <button type="button" className="ct-again" onClick={() => { setV(empty); setDone(false); }}>Send another response</button>
            </div>
          ) : (
          <form className="ct-form" onSubmit={submit} noValidate>
            <div className="ct-grid">
              {field('name', 'Name', { required: true, placeholder: 'Your full name', maxLength: 100, autoComplete: 'name' })}
              {field('email', 'Email', { type: 'email', placeholder: 'name@company.com', maxLength: 150, autoComplete: 'email' })}
              {field('mobile', 'Mobile Number', { required: true, type: 'tel', placeholder: '+91 98765 43210', inputMode: 'tel', autoComplete: 'tel' })}
              {field('company', 'Company Name', { placeholder: 'Your organisation', maxLength: 150, autoComplete: 'organization' })}
            </div>
            <div className="ct-field">
              <span>Services Type</span>
              <Select label="Services Type" value={v.service || data.services[0]} options={data.services} onChange={(o) => setV((s) => ({ ...s, service: o }))} />
            </div>
            <label className="ct-field">
              <span>Comments</span>
              <textarea name="comments" rows={5} value={v.comments} onChange={set} placeholder={data.comment_hint} maxLength={2000} />
            </label>
            {/* Hidden field for bots */}
            <input className="ct-trap" name="website" value={v.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" />

            {failed && <p className="ct-alert ct-alert-err" role="alert">{failed}</p>}
            <button type="submit" className="ct-submit" disabled={busy}>
              {busy ? 'Sending...' : <>Submit Request <SiteIcon name="arrow" size={20} /></>}
            </button>
          </form>
          )}
        </motion.div>

        <div className="ct-lower">
          <motion.div className="ct-info" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5 }}>
            {data.info_heading && <h3 className="ct-info-title"><SiteIcon name="building" size={20} /> {data.info_heading}</h3>}
            <ul>
              <li><span><SiteIcon name="pin" size={22} /></span><div><strong>Our Location</strong><p>{data.address}</p></div></li>
              <li><span><SiteIcon name="phone" size={22} /></span><div><strong>Direct Line</strong><p><a href={`tel:${data.phone.replace(/[^\d+]/g, '')}`}>{data.phone}</a></p></div></li>
              <li><span><SiteIcon name="mail" size={22} /></span><div><strong>Email Correspondence</strong><p><a href={`mailto:${data.email}`}>{data.email}</a></p></div></li>
              {data.hours && <li><span><SiteIcon name="clock" size={22} /></span><div><strong>Business Hours</strong><p>{lines(data.hours)}</p></div></li>}
            </ul>
            {data.md_name && (
              <div className="ct-md">
                <h4><SiteIcon name="user" size={20} /> {data.md_title}</h4>
                <strong>{data.md_name}</strong>
                {data.md_email && <p><SiteIcon name="mail" size={18} /> <a href={`mailto:${data.md_email}`}>{data.md_email}</a></p>}
              </div>
            )}
          </motion.div>

          {mapSrc && (
            <motion.div className="ct-map" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay: 0.1 }}>
              <iframe title="Our location on the map" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
