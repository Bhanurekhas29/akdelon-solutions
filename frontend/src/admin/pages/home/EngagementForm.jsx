// Home page > Business engagement model: heading plus numbered steps.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../../utils/api';
import { useAuth } from '../../AuthContext';
import FormField from '../../components/FormField';
import { useToast } from '../../components/Toast';
import Icon from '../../layout/topbar/icons';
import { ICONS } from '../../config/icons';
import IconUpload from '../../components/IconUpload';

const MAX_STEPS = 8;
let nextKey = 1; // keeps each step's text with it when steps are moved
const iconOptions = Object.entries(ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>);

export default function EngagementForm({ onSaved }) {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('home', 'edit');

  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const fill = (e) => setV({ ...e, steps: e.steps.map((s) => ({ ...s, key: nextKey++ })) });
  useEffect(() => {
    api('admin/home.php').then((res) => fill(res.data.engagement)).catch((err) => setLoadError(err.message));
  }, []);

  const clear = (k) => setErrors((s) => ({ ...s, [k]: '' }));
  const set = (e) => { setV((s) => ({ ...s, [e.target.name]: e.target.value })); clear(e.target.name); };
  const setStep = (i, field, value) => {
    setV((s) => ({ ...s, steps: s.steps.map((x, n) => (n === i ? { ...x, [field]: value } : x)) }));
    clear(`steps.${i}.${field}`);
  };
  const move = (i, d) => { setErrors({}); setV((s) => { const a = [...s.steps]; [a[i], a[i + d]] = [a[i + d], a[i]]; return { ...s, steps: a }; }); };
  const remove = (i) => { setErrors({}); setV((s) => ({ ...s, steps: s.steps.filter((_, n) => n !== i) })); };

  // Same rules as the server
  const validate = () => {
    const e = {};
    Object.entries({ eyebrow: 60, heading: 120, subtitle: 300 }).forEach(([k, m]) => { if (v[k].length > m) e[k] = `Keep this to ${m} characters or less`; });
    if (!v.heading.trim()) e.heading = 'Enter the heading';
    v.steps.forEach((s, i) => {
      if (!s.title.trim()) e[`steps.${i}.title`] = 'Enter the title';
      else if (s.title.length > 60) e[`steps.${i}.title`] = 'Keep this to 60 characters or less';
      if (!s.description.trim()) e[`steps.${i}.description`] = 'Enter the description';
      else if (s.description.length > 200) e[`steps.${i}.description`] = 'Keep this to 200 characters or less';
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!v.steps.length) { toast('Add at least one step', 'error'); return; }
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.engagement-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.append('data', JSON.stringify({ show: v.show, eyebrow: v.eyebrow, heading: v.heading, subtitle: v.subtitle, steps: v.steps.map(({ icon, title, description, icon_image, iconRemoved }) => ({ icon, title, description, icon_image: iconRemoved ? '' : icon_image || '' })) }));
      v.steps.forEach((s, i) => s.iconFile && body.append(`step_icon_${i}`, s.iconFile));
      const res = await api('admin/home_engagement.php', { method: 'POST', body });
      fill(res.data.engagement);
      toast('Our Business Engagement Model saved');
      onSaved?.();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loadError) return <p className="form-alert" role="alert">{loadError}</p>;
  if (!v) return <div className="loading-block"><span className="spinner dark" /> Loading...</div>;

  return (
    <motion.form className="engagement-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <fieldset className="panel" disabled={!canEdit || busy}>
        <h2 className="panel-title">Our Business Engagement Model</h2>
        <label className="check-row">
          <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
          <span>Show this section on the website</span>
        </label>
        <FormField label="Small title above the heading" name="eyebrow" value={v.eyebrow} onChange={set} error={errors.eyebrow} maxLength={60} autoComplete="off" hint="Optional, e.g. OUR BUSINESS ENGAGEMENT MODEL." />
        <FormField label="Heading" name="heading" as="textarea" rows={2} value={v.heading} onChange={set} error={errors.heading} required maxLength={120} hint="Press Enter to start a new line, as shown on the website." />
        <FormField label="Subtitle" name="subtitle" as="textarea" rows={3} value={v.subtitle} onChange={set} error={errors.subtitle} maxLength={300} hint="Optional." />

        <p className="f-hint" style={{ margin: 0 }}>Steps (1 to {MAX_STEPS}). The "STEP 1, STEP 2..." label is added automatically.</p>
        {v.steps.map((s, i) => (
          <div className="menu-row feat-row" key={s.key}>
            <span className="menu-no">{i + 1}</span>
            <FormField label="Icon" name={`si${s.key}`} as="select" value={s.icon} onChange={(e) => setStep(i, 'icon', e.target.value)}>{iconOptions}</FormField>
            <IconUpload saved={s.icon_image} file={s.iconFile} removed={s.iconRemoved} error={errors[`steps.${i}.icon_image`]}
              onPick={(f) => { setStep(i, 'iconFile', f); setStep(i, 'iconRemoved', false); }} onRemove={() => { setStep(i, 'iconFile', null); setStep(i, 'iconRemoved', true); }} />
            <FormField label="Title" name={`st${s.key}`} value={s.title} onChange={(e) => setStep(i, 'title', e.target.value)} error={errors[`steps.${i}.title`]} required maxLength={60} autoComplete="off" />
            <FormField label="Description" name={`sd${s.key}`} value={s.description} onChange={(e) => setStep(i, 'description', e.target.value)} error={errors[`steps.${i}.description`]} required maxLength={200} autoComplete="off" />
            <div className="menu-btns" style={{ marginTop: 0 }}>
              <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${s.title || 'step'} up`} title="Move up"><span aria-hidden="true">↑</span></button>
              <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === v.steps.length - 1} aria-label={`Move ${s.title || 'step'} down`} title="Move down"><span aria-hidden="true">↓</span></button>
              <button type="button" className="icon-btn danger" onClick={() => remove(i)} disabled={v.steps.length === 1} aria-label={`Remove ${s.title || 'step'}`} title="Remove"><Icon name="trash" size={18} /></button>
            </div>
          </div>
        ))}
        {v.steps.length < MAX_STEPS && (
          <button type="button" className="adm-btn ghost small" style={{ justifySelf: 'start' }} onClick={() => setV((s) => ({ ...s, steps: [...s.steps, { icon: 'briefcase', title: '', description: '', key: nextKey++ }] }))}><Icon name="plus" size={16} /> Add step</button>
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
  );
}
