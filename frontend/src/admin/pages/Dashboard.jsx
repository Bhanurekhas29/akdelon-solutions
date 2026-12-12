// Dashboard: summary cards, 7 / 30 day chart, status ring and the latest 5 enquiries.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import { formatDate, today } from '../../utils/format';
import { useAuth } from '../AuthContext';
import AreaChart from '../components/AreaChart';
import StatusRing from '../components/StatusRing';
import CountUp from '../components/CountUp';
import PageHead from '../components/PageHead';
import StatusBadge from '../components/StatusBadge';
import Icon from '../layout/topbar/icons';

// Cards come in one after another
const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } } };

export default function Dashboard() {
  const { admin, can } = useAuth();
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [chartLoading, setChartLoading] = useState(false);

  // Load numbers (again when 7 / 30 days changes)
  useEffect(() => {
    let ignore = false;
    setChartLoading(true);
    api(`admin/dashboard.php?days=${days}`)
      .then((res) => !ignore && (setData(res.data), setError('')))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setChartLoading(false));
    return () => { ignore = true; };
  }, [days]);

  const canSee = can('enquiries', 'view');
  const monthStart = today().slice(0, 8) + '01';
  const st = data?.stats;
  const diff = (now, before, unit) => {
    const d = now - before;
    return d === 0 ? `Same as ${unit}` : `${d > 0 ? '+' : ''}${d} vs ${unit}`;
  };
  const cards = data && [
    { label: 'Total enquiries', value: st.total, icon: 'mail', tone: 'blue', to: '/admin/enquiries', note: diff(st.week, st.prev_week, 'last week'), up: st.week >= st.prev_week },
    { label: 'New', value: st.new, icon: 'bell', tone: 'orange', to: '/admin/enquiries?status=new', note: `${st.today} today`, up: true },
    { label: 'Read', value: st.read, icon: 'mailOpen', tone: 'green', to: '/admin/enquiries?status=read', note: `${st.total ? Math.round((st.read / st.total) * 100) : 0}% handled`, up: true },
    { label: 'This month', value: st.this_month, icon: 'calendar', tone: 'purple', to: `/admin/enquiries?from=${monthStart}`, note: diff(st.this_month, st.last_month, 'last month'), up: st.this_month >= st.last_month },
  ];
  const initials = (n = '') => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

  return (
    <div className="dash">
      <PageHead title={`Hello, ${admin.name}!`} subtitle="Here is what is happening with your enquiries." />

      {error && <p className="form-alert" role="alert">{error}</p>}

      {/* Summary cards */}
      <motion.div className="stat-grid" variants={list} initial="hidden" animate="show" aria-busy={!data}>
        {!data && !error && [0, 1, 2, 3].map((i) => <div key={i} className="stat-card skeleton" aria-hidden="true" />)}
        {cards?.map((c) => {
          const body = (
            <>
              <span className={`stat-icon ${c.tone}`}><Icon name={c.icon} size={22} /></span>
              <span className="stat-text">
                <span className="stat-label">{c.label}</span>
                <span className="stat-value"><CountUp value={c.value} /></span>
                <span className={`stat-note ${c.up ? 'up' : 'down'}`}>{c.note}</span>
              </span>
            </>
          );
          return (
            <motion.div key={c.label} variants={item} whileHover={{ y: -3 }}>
              {canSee ? <Link to={c.to} className="stat-card">{body}</Link> : <div className="stat-card static">{body}</div>}
            </motion.div>
          );
        })}
      </motion.div>

      {/* Chart and status ring */}
      {data && (
        <div className="dash-row">
          <motion.section className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }} aria-labelledby="chart-title">
            <div className="panel-head">
              <h2 id="chart-title">Enquiries</h2>
              <div className="seg" role="group" aria-label="Chart range">
                {[7, 30].map((n) => (
                  <button key={n} type="button" className={days === n ? 'on' : ''} aria-pressed={days === n} onClick={() => setDays(n)}>
                    {n} days
                  </button>
                ))}
              </div>
            </div>
            <div className={chartLoading ? 'chart-wrap busy' : 'chart-wrap'}>
              <AreaChart key={data.days} data={data.series} />
            </div>
          </motion.section>

          <motion.section className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }} aria-labelledby="status-title">
            <div className="panel-head"><h2 id="status-title">By status</h2></div>
            <StatusRing news={st.new} read={st.read} />
          </motion.section>
        </div>
      )}

      {/* Latest enquiries */}
      {data?.latest && (
        <motion.section className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }} aria-labelledby="latest-title">
          <div className="panel-head">
            <h2 id="latest-title">Latest Enquiries</h2>
            <Link to="/admin/enquiries" className="link-more">View all <Icon name="chevronRight" size={16} /></Link>
          </div>
          {data.latest.length === 0 ? (
            <p className="empty">No enquiries yet.</p>
          ) : (
            <ul className="dash-list">
              {data.latest.map((r) => (
                <li key={r.id}>
                  <Link to={`/admin/enquiries?open=${r.id}`} className="dash-item">
                    <span className="dash-avatar" aria-hidden="true">{initials(r.name)}</span>
                    <span className="dash-who">
                      <strong>{r.name}</strong>
                      <small>{r.subject || r.email}</small>
                    </span>
                    <span className="dash-when">{formatDate(r.created_at)}</span>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </motion.section>
      )}
    </div>
  );
}
