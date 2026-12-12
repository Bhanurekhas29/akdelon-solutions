// Home page > section 1: hero banner.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../../utils/api';
import { useAuth } from '../../AuthContext';
import FormField from '../../components/FormField';
import ImageField from '../../components/ImageField';
import { useToast } from '../../components/Toast';
import Icon from '../../layout/topbar/icons';
import { ICONS } from '../../config/icons';
import IconUpload from '../../components/IconUpload';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_MB = 4;
const MAX_STATS = 4;
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+)$/i;

const TEXT_FIELDS = ['show', 'badge', 'heading', 'description', 'show_button', 'button_text', 'button_link', 'show_stats', 'stats'];

export default function HeroForm({ onSaved }) {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('home', 'edit');

  const [savedImage, setSavedImage] = useState(null);
  const [v, setV] = useState(null);
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const fill = (hero) => {
    setSavedImage(hero.image);
    setV(Object.fromEntries(TEXT_FIELDS.map((k) => [k, hero[k]])));
    setFile(null);
    setRemoved(false);
  };

  useEffect(() => {
    api('admin/home.php').then((res) => fill(res.data.hero)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => {
    setV((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
  };
  const setStat = (i, field, value) => {
    setV((s) => ({ ...s, stats: s.stats.map((st, n) => (n === i ? { ...st, [field]: value } : st)) }));
    setErrors((s) => ({ ...s, [`stats.${i}.${field}`]: '' }));
  };
  const moveStat = (i, d) => {
    setErrors({});
    setV((s) => {
      const stats = [...s.stats];
      [stats[i], stats[i + d]] = [stats[i + d], stats[i]];
      return { ...s, stats };
    });
  };

  const pickImage = (f) => {
    let msg = '';
    if (!IMAGE_TYPES.includes(f.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (f.size > MAX_MB * 1024 * 1024) msg = `Image must be ${MAX_MB} MB or smaller`;
    setErrors((s) => ({ ...s, image: msg }));
    if (msg) return;
    setFile(f);
    setRemoved(false);
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    if (v.badge.length > 60) e.badge = 'Keep this to 60 characters or less';
    if (!v.heading.trim()) e.heading = 'Enter the heading';
    else if (v.heading.length > 160) e.heading = 'Keep this to 160 characters or less';
    if (!v.description.trim()) e.description = 'Enter the description';
    else if (v.description.length > 450) e.description = 'Keep this to 450 characters or less';
    if (v.show_button) {
      if (!v.button_text.trim()) e.button_text = 'Enter the button text';
      else if (v.button_text.length > 40) e.button_text = 'Keep this to 40 characters or less';
      if (!v.button_link.trim()) e.button_link = 'Enter the link';
      else if (!LINK_RE.test(v.button_link.trim())) e.button_link = 'Use a link like /#contact or https://example.com';
    }
    v.stats.forEach((s, i) => {
      if (!s.value.trim()) e[`stats.${i}.value`] = 'Enter the number';
      else if (s.value.length > 12) e[`stats.${i}.value`] = 'Keep this to 12 characters or less';
      if (!s.label.trim()) e[`stats.${i}.label`] = 'Enter the label';
      else if (s.label.length > 40) e[`stats.${i}.label`] = 'Keep this to 40 characters or less';
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = { ...validate(), ...(errors.image ? { image: errors.image } : {}) };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.home-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    const data = new FormData();
    data.append('data', JSON.stringify({ ...v, stats: v.stats.map(({ icon, value, label, icon_image, iconRemoved }) => ({ icon, value, label, icon_image: iconRemoved ? '' : icon_image || '' })) }));
    v.stats.forEach((st, i) => st.iconFile && data.append(`stat_icon_${i}`, st.iconFile));
    if (file) data.append('image', file);
    else if (removed) data.append('remove_image', '1');

    setBusy(true);
    try {
      const res = await api('admin/home.php', { method: 'POST', body: data });
      fill(res.data.hero);
      toast('Home page saved');
      onSaved?.();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!v && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}

      {v && (
        <motion.form className="home-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Hero banner</h2>
            <label className="check-row">
              <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
              <span>Show this section on the website</span>
            </label>

            <FormField label="Small badge above the heading" name="badge" value={v.badge} onChange={set} error={errors.badge} maxLength={60} autoComplete="off" hint="Optional, e.g. AMBITION · ACTION · ACCELERATION." />
            <FormField label="Heading" name="heading" as="textarea" rows={3} value={v.heading} onChange={set} error={errors.heading} required maxLength={160} hint="Press Enter to start a new line, as shown on the website." />
            <FormField label="Description" name="description" as="textarea" rows={5} value={v.description} onChange={set} error={errors.description} required maxLength={450} hint={`${v.description.length} / 450`} />

            <label className="check-row">
              <input type="checkbox" checked={v.show_button} onChange={(e) => { setV((s) => ({ ...s, show_button: e.target.checked })); setErrors({}); }} />
              <span>Show a button</span>
            </label>
            {v.show_button && (
              <div className="email-grid">
                <FormField label="Button text" name="button_text" value={v.button_text} onChange={set} error={errors.button_text} required maxLength={40} autoComplete="off" />
                <FormField label="Button link" name="button_link" value={v.button_link} onChange={set} error={errors.button_link} required maxLength={255} autoComplete="off" placeholder="/#contact" />
              </div>
            )}

            <ImageField label="Background image" hint={`Wide photo, best about 1920 x 800. Keep the left side light so the text stays easy to read. JPG, PNG, WEBP or GIF, up to ${MAX_MB} MB.`}
              current={savedImage} file={file} removed={removed} onPick={pickImage} onRemove={() => { setFile(null); setRemoved(true); }} error={errors.image} />

            <h3 className="seo-sub">Highlights under the button <span>(optional, up to {MAX_STATS})</span></h3>
            <label className="check-row">
              <input type="checkbox" checked={v.show_stats} onChange={(e) => setV((s) => ({ ...s, show_stats: e.target.checked }))} />
              <span>Show the highlights on the website</span>
            </label>
            {v.stats.map((s, i) => (
              <div className="menu-row stat-row" key={i}>
                <span className="menu-no">{i + 1}</span>
                <FormField label="Icon" name={`si${i}`} as="select" value={s.icon} onChange={(e) => setStat(i, 'icon', e.target.value)} error={errors[`stats.${i}.icon`]}>
                  {Object.entries(ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </FormField>
                <FormField label="Number" name={`sv${i}`} value={s.value} onChange={(e) => setStat(i, 'value', e.target.value)} error={errors[`stats.${i}.value`]} required maxLength={12} autoComplete="off" placeholder="5+" />
                <FormField label="Label" name={`sl${i}`} value={s.label} onChange={(e) => setStat(i, 'label', e.target.value)} error={errors[`stats.${i}.label`]} required maxLength={40} autoComplete="off" />
                <IconUpload saved={s.icon_image} file={s.iconFile} removed={s.iconRemoved} error={errors[`stats.${i}.icon_image`]}
              onPick={(f) => { setStat(i, 'iconFile', f); setStat(i, 'iconRemoved', false); }} onRemove={() => { setStat(i, 'iconFile', null); setStat(i, 'iconRemoved', true); }} />
                <div className="menu-btns">
                  <button type="button" className="icon-btn" onClick={() => moveStat(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up"><span aria-hidden="true">↑</span></button>
                  <button type="button" className="icon-btn" onClick={() => moveStat(i, 1)} disabled={i === v.stats.length - 1} aria-label="Move down" title="Move down"><span aria-hidden="true">↓</span></button>
                  <button type="button" className="icon-btn danger" onClick={() => { setErrors({}); setV((x) => ({ ...x, stats: x.stats.filter((_, n) => n !== i) })); }} aria-label="Remove highlight" title="Remove"><Icon name="trash" size={18} /></button>
                </div>
              </div>
            ))}
            {v.stats.length < MAX_STATS && (
              <button type="button" className="adm-btn ghost small" style={{ justifySelf: 'start' }} onClick={() => setV((s) => ({ ...s, stats: [...s.stats, { icon: 'award', value: '', label: '' }] }))}><Icon name="plus" size={16} /> Add highlight</button>
            )}
          </fieldset>

          {canEdit && (
            <div className="form-footer">
              <button type="submit" className="adm-btn primary" disabled={busy}>
                {busy ? <span className="spinner" aria-label="Saving" /> : 'Save changes'}
              </button>
            </div>
          )}
        </motion.form>
      )}
    </>
  );
}
