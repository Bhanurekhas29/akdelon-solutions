// Floating WhatsApp, call and email buttons on every page. Numbers and texts come from the admin panel.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import SiteIcon from './SiteIcons';

// WhatsApp logo (filled shape, so it is easy to recognise)
const WhatsAppLogo = () => (
  <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const digits = (v) => String(v).replace(/\D/g, '');

export default function FloatingIcons() {
  const [cfg, setCfg] = useState(null);
  const bounds = useRef(null); // the whole screen: buttons cannot be dragged outside it
  const moved = useRef(false); // true right after a drag, so the drop does not open the link
  const [phone, setPhone] = useState(false);

  // Dragging is for phones; a refresh puts the buttons back in their place (position is not saved)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 700px)');
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    api('public/floating.php').then((res) => setCfg(res.data.floating)).catch(() => {});
  }, []);

  if (!cfg || !cfg.show) return null;

  // Each button: the link, label and look. Only the switched-on ones are shown.
  const items = [];
  if (cfg.whatsapp.enabled && digits(cfg.whatsapp.number).length >= 10) {
    const text = cfg.whatsapp.intro ? `?text=${encodeURIComponent(cfg.whatsapp.intro)}` : '';
    items.push({ key: 'whatsapp', label: 'Chat on WhatsApp', href: `https://wa.me/${digits(cfg.whatsapp.number)}${text}`, icon: 'whatsapp', external: true });
  }
  if (cfg.email.enabled && cfg.email.address) {
    // Phones open their mail app; on a computer (often no mail app set up) Gmail opens in a new tab
    const to = encodeURIComponent(cfg.email.address);
    items.push(phone
      ? { key: 'email', label: 'Send an email', href: `mailto:${cfg.email.address}`, icon: 'mail' }
      : { key: 'email', label: 'Send an email', href: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`, icon: 'mail', external: true });
  }
  if (cfg.call.enabled && digits(cfg.call.number).length >= 10) {
    items.push({ key: 'call', label: 'Call us', href: `tel:+${digits(cfg.call.number)}`, icon: 'phone' });
  }
  if (!items.length) return null;

  return (
    <>
    <div className="fl-bounds" ref={bounds} aria-hidden="true" />
    <div className={`fl-wrap fl-${cfg.position}`}>
      {items.map((it, i) => (
        <motion.a
          key={it.key}
          className={`fl-btn fl-${it.key}`}
          href={it.href}
          aria-label={it.label}
          {...(it.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          initial={{ opacity: 0, scale: 0.3, x: cfg.position === 'left' ? -40 : 40 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.6 + i * 0.15 }}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.94 }}
          {...(phone ? {
            drag: true,
            dragConstraints: bounds,
            dragElastic: 0,
            dragMomentum: false,
            onDragStart: () => { moved.current = true; },
            onDragEnd: () => { setTimeout(() => { moved.current = false; }, 60); },
            onClick: (e) => { if (moved.current) e.preventDefault(); },
          } : {})}
        >
          <span className="fl-icon">{it.key === 'whatsapp' ? <WhatsAppLogo /> : <SiteIcon name={it.icon} size={26} />}</span>
          <span className="fl-tip" aria-hidden="true">{it.label}</span>
        </motion.a>
      ))}
    </div>
    </>
  );
}
