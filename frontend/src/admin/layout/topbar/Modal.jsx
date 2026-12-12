// Accessible popup: Esc closes, Tab stays inside, focus returns when closed.
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import Icon from './icons';

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

// side = true shows it as a panel sliding in from the right (drawer)
// locked = true: Esc and a click outside do NOT close it (used for forms)
export default function Modal({ title, onClose, busy = false, returnFocusRef, side = false, wide = false, locked = false, accent = false, children }) {
  const boxRef = useRef(null);
  const titleId = useId();
  const latest = useRef({ onClose, busy });
  latest.current = { onClose, busy };

  useEffect(() => {
    const previous = document.activeElement;
    const box = boxRef.current;

    // Focus the field marked data-autofocus, or the first control
    const first = box.querySelector('[data-autofocus]') || box.querySelector(FOCUSABLE) || box;
    first.focus();
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape' && locked) {
        e.preventDefault(); // keep the form open
        e.stopPropagation();
      } else if (e.key === 'Escape' && !latest.current.busy) {
        e.stopPropagation();
        latest.current.onClose();
      }
      if (e.key === 'Tab') {
        const items = [...box.querySelectorAll(FOCUSABLE)];
        if (!items.length) return;
        const firstEl = items[0];
        const lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      (returnFocusRef?.current || previous)?.focus?.();
    };
  }, [returnFocusRef, locked]);

  return createPortal(
    <motion.div
      className={`adm-modal-layer ${side ? 'side' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={(e) => {
        // Click on the dark area closes the popup
        if (e.target === e.currentTarget && !busy && !locked) onClose();
      }}
    >
      <motion.div
        ref={boxRef}
        className={`adm-modal ${side ? 'side' : ''} ${wide ? 'wide' : ''} ${accent ? 'accent' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={side ? { x: '100%' } : { opacity: 0, y: 24, scale: 0.97 }}
        animate={side ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
        exit={side ? { x: '100%' } : { opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="adm-modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} disabled={busy} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>,
    document.body
  );
}
