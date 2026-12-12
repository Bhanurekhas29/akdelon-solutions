// Simple bar chart (no library). Bars grow up when they appear.
// data = [{ date: '2026-12-11', count: 3 }, ...]
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const H = 220;
const PAD = { top: 16, right: 12, bottom: 30, left: 30 };

// Round the top value up to a clean number: 7 -> 8, 23 -> 25
function niceMax(n) {
  if (n <= 4) return 4;
  const step = n <= 10 ? 2 : n <= 30 ? 5 : n <= 100 ? 10 : 50;
  return Math.ceil(n / step) * step;
}

// "Thu, 11 Dec" for text, "Thu" (7 days) or "11 Dec" (30 days) under the bars
const dayLabel = (iso, long) => {
  const d = new Date(iso + 'T00:00:00');
  return long
    ? d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
const tickLabel = (iso, count) =>
  count <= 7 ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short' }) : dayLabel(iso, false);

export default function BarChart({ data }) {
  const [active, setActive] = useState(null);
  // Narrower drawing on phones so the numbers stay readable
  const small = useMediaQuery('(max-width: 599px)');
  const W = small ? 340 : 640;
  const max = niceMax(Math.max(0, ...data.map((d) => d.count)));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / data.length;
  const barW = Math.min(34, slot * 0.62);
  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);
  const labelEvery = data.length > 10 ? (small ? 6 : 3) : 1; // fewer labels for 30 days
  const total = data.reduce((s, d) => s + d.count, 0);
  const shown = active !== null ? data[active] : null;

  return (
    <figure className="chart">
      {/* Text under the title, also read by screen readers */}
      <figcaption className="chart-note" aria-live="polite">
        {shown ? <><strong>{dayLabel(shown.date, true)}</strong>: {shown.count} {shown.count === 1 ? 'enquiry' : 'enquiries'}</> : <>{total} {total === 1 ? 'enquiry' : 'enquiries'} in the last {data.length} days</>}
      </figcaption>

      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={`Bar chart of enquiries for the last ${data.length} days. ${total} in total.`}>
        {/* Grid lines and numbers on the left */}
        {ticks.map((t) => {
          const y = PAD.top + innerH - (t / max) * innerH;
          return (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} className="chart-grid" />
              <text x={PAD.left - 8} y={y + 4} textAnchor="end" className="chart-text">{Math.round(t * 10) / 10}</text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const h = (d.count / max) * innerH;
          const x = PAD.left + slot * i + (slot - barW) / 2;
          const y = PAD.top + innerH - h;
          const isActive = active === i;
          return (
            <g
              key={d.date}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(isActive ? null : i)}
              tabIndex={0}
              role="img"
              aria-label={`${dayLabel(d.date, true)}: ${d.count} enquiries`}
              className="chart-col"
            >
              {/* Wide invisible area makes small bars easy to hover */}
              <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} fill="transparent" />
              <motion.rect
                x={x}
                width={barW}
                rx={Math.min(5, barW / 2)}
                className={`chart-bar ${isActive ? 'active' : ''}`}
                initial={{ y: PAD.top + innerH, height: 0 }}
                animate={{ y: d.count ? y : PAD.top + innerH - 2, height: d.count ? h : 2 }}
                transition={{ duration: 0.6, delay: i * (data.length > 10 ? 0.015 : 0.05), ease: [0.22, 1, 0.36, 1] }}
              />
              {i % labelEvery === 0 && (
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="chart-text">
                  {tickLabel(d.date, data.length)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
