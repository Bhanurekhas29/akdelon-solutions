// Bell in the top bar: shows the number of new enquiries, plays a sound when a new one arrives and lists the latest few.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../utils/api';
import { formatDateTime } from '../../../utils/format';
import { useAuth } from '../../AuthContext';
import Icon from './icons';

const POLL_MS = 20000; // how often to look for new enquiries
const MUTE_KEY = 'akdelon_bell_muted';

let audioCtx = null;
// Two soft notes. Browsers only allow sound after the person has clicked or typed on the page once.
function playChime() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    [[880, 0], [1318.5, 0.18]].forEach(([freq, at]) => {
      const t = audioCtx.currentTime + at;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  } catch { /* no sound available */ }
}

export default function NotificationBell() {
  const { can } = useAuth();
  const canEdit = can('enquiries', 'edit');
  const navigate = useNavigate();
  const allowed = can('enquiries', 'view');
  const [data, setData] = useState({ count: 0, items: [] });
  const [open, setOpen] = useState(false);
  const [ring, setRing] = useState(false);
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1');
  const lastId = useRef(null); // newest enquiry id seen so far (null until the first check, so no sound on page load)
  const box = useRef(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const check = useCallback(async () => {
    try {
      const res = await api('admin/enquiries_new.php');
      const d = res.data;
      if (lastId.current !== null && d.latest_id > lastId.current) {
        if (!mutedRef.current) playChime();
        setRing(true);
        setTimeout(() => setRing(false), 1800);
      }
      lastId.current = d.latest_id;
      setData(d);
    } catch { /* try again at the next check */ }
  }, []);

  useEffect(() => {
    if (!allowed) return undefined;
    check();
    const timer = setInterval(check, POLL_MS);
    const onFocus = () => check();
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(timer); window.removeEventListener('focus', onFocus); };
  }, [allowed, check]);

  // Unlock sound on the first click or key press
  useEffect(() => {
    const unlock = () => { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch { /* ignore */ } };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  }, []);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !box.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  if (!allowed) return null;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    if (!next) playChime(); // preview
  };
  // Mark every new enquiry as read, then refresh the bell
  const [marking, setMarking] = useState(false);
  const markAll = async () => {
    setMarking(true);
    try {
      await api('admin/enquiries_read_all.php', { method: 'POST', body: {} });
      await check();
    } catch { /* the count stays as it was */ }
    setMarking(false);
  };
  const go = (url) => { setOpen(false); navigate(url); };

  return (
    <div className="bell" ref={box}>
      <button type="button" className={`icon-btn bell-btn ${ring ? 'is-ringing' : ''}`} onClick={() => { setOpen(!open); check(); }}
        aria-label={data.count ? `${data.count} new enquiries` : 'No new enquiries'} aria-expanded={open} aria-haspopup="true">
        <Icon name="bell" size={22} />
        {data.count > 0 && <span className="bell-badge" aria-hidden="true">{data.count > 99 ? '99+' : data.count}</span>}
      </button>
      <span className="sr-only" role="status" aria-live="polite">{ring ? 'New enquiry received' : ''}</span>

      {open && (
        <div className="dropdown bell-panel" role="menu">
          <div className="bell-head">
            <strong>New enquiries</strong>
            <span className="bell-tools">
              {canEdit && data.count > 0 && (
                <button type="button" className="bell-mute" onClick={markAll} disabled={marking}>{marking ? 'Marking...' : 'Mark all as read'}</button>
              )}
              <button type="button" className="bell-mute" onClick={toggleMute} aria-pressed={muted} title={muted ? 'Sound is off' : 'Sound is on'}>
              {muted ? 'Sound off' : 'Sound on'}
              </button>
            </span>
          </div>
          {data.items.length === 0 ? (
            <p className="bell-empty">You're all caught up. No new enquiries.</p>
          ) : (
            <ul className="bell-list">
              {data.items.map((n) => (
                <li key={n.id}>
                  <button type="button" role="menuitem" onClick={() => go(`/admin/enquiries?open=${n.id}`)}>
                    <strong>{n.name}</strong>
                    <span>{n.subject || 'Website enquiry'}</span>
                    <small>{formatDateTime(n.created_at)}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" role="menuitem" className="bell-all" onClick={() => go('/admin/enquiries?status=new')}>
            View all enquiries{data.count > data.items.length ? ` (${data.count} new)` : ''}
          </button>
        </div>
      )}
    </div>
  );
}
