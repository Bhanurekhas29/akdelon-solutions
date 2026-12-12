// Shared animated shell for login, forgot and reset pages.
// Design: angled blue shapes (from the logo), thin orange line, form on the right.
import { motion } from 'framer-motion';
import { stagger, fadeUp } from '../../utils/animations';

const ease = [0.22, 1, 0.36, 1];
const headline = ['Building Strong Teams.', 'Simplifying HR.'];
// Akdelon's services (shown on desktop)
const points = ['Recruitment and Manpower Solutions', 'HR Consulting and Statutory Compliance', 'Training and Development for growing teams'];
// Desktop layout starts at 900px (same as the CSS)
const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 900px)').matches;

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="admin auth-page">
      {/* Background shapes (decoration only) */}
      <div className="geo" aria-hidden="true">
        {/* Dark main shape slides in, then the lighter one */}
        <motion.div className="geo-layer" initial={{ x: '-45%' }} animate={{ x: 0 }} transition={{ duration: 1, ease }}>
          <div className="geo-dark" />
        </motion.div>
        <motion.div className="geo-layer" initial={{ x: '-70%' }} animate={{ x: 0 }} transition={{ duration: 1.2, ease, delay: 0.1 }}>
          {/* Slow side-to-side drift */}
          <motion.div className="geo-light" animate={{ x: [0, 18, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1.4 }} />
        </motion.div>
        {/* Orange line is drawn (not slid): revealed bottom to top on desktop, left to right on mobile */}
        <motion.div
          className="geo-layer"
          initial={{ clipPath: isDesktop ? 'inset(100% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.2 }}
        >
          <div className="geo-line" />
          {/* Streak of light that keeps passing along the line */}
          <div className="geo-streak" />
        </motion.div>
      </div>

      {/* Headline on the shapes */}
      <div className="geo-text">
        <motion.span className="auth-badge" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          Admin panel
        </motion.span>
        <h1 className="auth-headline">
          {headline.map((w, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.25, duration: 0.6, ease }}
              style={{ display: 'block', whiteSpace: 'nowrap' }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <ul className="auth-points">
          {points.map((t, i) => (
            <motion.li key={t} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.5 + i * 0.2, duration: 0.6, ease }}>
              <span aria-hidden="true">✓</span>{t}
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Form side */}
      <main className="auth-form-side">
        <motion.div className="auth-card" variants={stagger} initial="hidden" animate="show">
          <motion.img variants={fadeUp} src="/images/logo.jpg" alt="Akdelon Solutions" className="auth-logo" />
          <motion.h2 variants={fadeUp}>{title}</motion.h2>
          <motion.p variants={fadeUp} className="auth-sub">{subtitle}</motion.p>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
