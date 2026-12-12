// Smooth line chart with a soft fill (no library). Hover or tap a dot to read the day.
// data = [{ date: '2026-12-11', count: 3 }, ...]
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const H = 210;
const PAD = { top: 18, right: 14, bottom: 30, left: 30 };

// Round the top value up to a clean number: 7 -> 8, 23 -> 25
function niceMax(n) {
  if (n <= 4) return 4;
  const step = n <= 10 ? 2 : n <= 30 ? 5 : n <= 100 ? 10 : 50;
  return Math.ceil(n / step) * step;
}

const dayLabel = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const tickLabel = (iso, count) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', count <= 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' });

// Soft curve through the points
function curve(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], mx = (a.x + b.x) / 2;
    d += ` C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
  }
  return d;
}

export default function AreaChart({ data }) {
  const [active, setActive] = useState(null);
  const small = useMediaQuery('(max-width: 599px)');
  const W = small ? 340 : 640;
  const max = niceMax(Math.max(0, ...data.map((d) => d.count)));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const step = data.length > 1 ? innerW / (data.length - 1) : 0;
  const pts = data.map((d, i) => ({ x: PAD.left + step * i, y: PAD.top + innerH - (d.count / max) * innerH, ...d }));
  const line = curve(pts);
  const base = PAD.top + innerH;
  const area = pts.length > 1 ? `${line} L${pts[pts.length - 1].x},${base} L${pts[0].x},${base}Z` : '';
  const ticks = [0, 1, 2, 3, 4].map((i) => (max / 4) * i);
  const labelEvery = data.length > 10 ? (small ? 6 : 3) : 1;
  const total = data.reduce((s, d) => s + d.count, 0);
  const shown = active !== null ? data[active] : null;
  const hi = active !== null ? active : pts.length - 1; // orange dot: hovered day, else the latest

  return (
    <figure className="chart">
      <figcaption className="chart-note" aria-live="polite">
        {shown ? <><strong>{dayLabel(shown.date)}</strong>: {shown.count} {shown.count === 1 ? 'enquiry' : 'enquiries'}</> : <>{total} {total === 1 ? 'enquiry' : 'enquiries'} in the last {data.length} days</>}
      </figcaption>

      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={`Line chart of enquiries for the last ${data.length} days. ${total} in total.`}>
        <defs>
          <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#002789" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#002789" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((t, i) => {
          const y = PAD.top + innerH - (t / max) * innerH;
          return (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} className="chart-grid" strokeDasharray={i === 0 ? undefined : '3 4'} />
              <text x={PAD.left - 8} y={y + 4} textAnchor="end" className="chart-text">{Math.round(t * 10) / 10}</text>
            </g>
          );
        })}

        {area && <motion.path d={area} fill="url(#area-fill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5 }} />}
        {line && <motion.path d={line} className="area-line" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />}

        {pts.map((p, i) => (
          <g
            key={p.date}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(active === i ? null : i)}
            tabIndex={0}
            role="img"
            aria-label={`${dayLabel(p.date)}: ${p.count} enquiries`}
            className="chart-col"
          >
            {/* Wide invisible area makes each day easy to hover */}
            <rect x={p.x - (step || innerW) / 2} y={PAD.top} width={step || innerW} height={innerH} fill="transparent" />
            {hi === i && <line x1={p.x} x2={p.x} y1={PAD.top} y2={base} className="chart-guide" />}
            <circle cx={p.x} cy={p.y} r={hi === i ? 5 : data.length > 10 ? 0 : 3} className={hi === i ? 'area-dot hot' : 'area-dot'} />
            {i % labelEvery === 0 && (
              <text x={p.x} y={H - 8} textAnchor="middle" className="chart-text">{tickLabel(p.date, data.length)}</text>
            )}
          </g>
        ))}
      </svg>
    </figure>
  );
}
