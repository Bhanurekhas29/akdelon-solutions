// Home page > section 2: service portfolio (title, subtitle and the cards).
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../../utils/api';
import { useAuth } from '../../AuthContext';
import FormField from '../../components/FormField';
import { useToast } from '../../components/Toast';
import Icon from '../../layout/topbar/icons';
import { ICONS } from '../../config/icons';
import IconUpload from '../../components/IconUpload';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_MB = 3;
const MAX_CARDS = 8;
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+)$/i;
let nextKey = 1; // keeps each card's picture with it when cards are moved

const withKeys = (items) => items.map((it) => ({ ...it, key: nextKey++, file: null, preview: it.image || '' }));

export default function ServicesForm({ onSaved }) {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('home', 'edit');

  const [v, setV] = useState(null); // { show, eyebrow, heading, subtitle, items }
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInputs = useRef({});

  const fill = (s) => setV({ show: s.show, eyebrow: s.eyebrow, heading: s.heading, subtitle: s.subtitle, items: withKeys(s.items) });

  useEffect(() => {
    api('admin/home.php').then((res) => fill(res.data.services)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => {
    setV((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
  };
  const setItem = (i, field, value) => {
    setV((s) => ({ ...s, items: s.items.map((it, n) => (n === i ? { ...it, [field]: value } : it)) }));
    setErrors((s) => ({ ...s, [`items.${i}.${field}`]: '' }));
  };
  const move = (i, d) => {
    setErrors({});
    setV((s) => {
      const items = [...s.items];
      [items[i], items[i + d]] = [items[i + d], items[i]];
      return { ...s, items };
    });
  };

  const pickImage = (i, f) => {
    let msg = '';
    if (!IMAGE_TYPES.includes(f.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (f.size > MAX_MB * 1024 * 1024) msg = `Image must be ${MAX_MB} MB or smaller`;
    setErrors((s) => ({ ...s, [`items.${i}.image`]: msg }));
    if (msg) return;
    setV((s) => ({ ...s, items: s.items.map((it, n) => (n === i ? { ...it, file: f, preview: URL.createObjectURL(f) } : it)) }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    if (v.eyebrow.length > 40) e.eyebrow = 'Keep this to 40 characters or less';
    if (!v.heading.trim()) e.heading = 'Enter the heading';
    else if (v.heading.length > 100) e.heading = 'Keep this to 100 characters or less';
    if (v.subtitle.length > 200) e.subtitle = 'Keep this to 200 characters or less';
    v.items.forEach((it, i) => {
      if (!it.title.trim()) e[`items.${i}.title`] = 'Enter the card title';
      else if (it.title.length > 60) e[`items.${i}.title`] = 'Keep this to 60 characters or less';
      if (!it.description.trim()) e[`items.${i}.description`] = 'Enter the short description';
      else if (it.description.length > 120) e[`items.${i}.description`] = 'Keep this to 120 characters or less';
      if (it.link.trim() && !LINK_RE.test(it.link.trim())) e[`items.${i}.link`] = 'Use a link like /services or https://example.com';
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!v.items.length) { toast('Add at least one card', 'error'); return; }
    const imageErrors = Object.fromEntries(Object.entries(errors).filter(([k, m]) => m && k.endsWith('.image')));
    const found = { ...validate(), ...imageErrors };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.services-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    const data = new FormData();
    data.append('data', JSON.stringify({
      show: v.show, eyebrow: v.eyebrow, heading: v.heading, subtitle: v.subtitle,
      items: v.items.map(({ title, description, icon, link, image, icon_image, iconRemoved }) => ({ title, description, icon, link, image: image || '', icon_image: iconRemoved ? '' : icon_image || '' })),
    }));
    v.items.forEach((it, i) => it.file && data.append(`image_${i}`, it.file));
    v.items.forEach((it, i) => it.iconFile && data.append(`icon_${i}`, it.iconFile));

    setBusy(true);
    try {
      const res = await api('admin/home_services.php', { method: 'POST', body: data });
      fill(res.data.services);
      toast('Service Portfolio saved');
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
    <motion.form className="services-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <fieldset className="panel" disabled={!canEdit || busy}>
        <h2 className="panel-title">Service Portfolio</h2>
        <label className="check-row">
          <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
          <span>Show this section on the website</span>
        </label>

        <FormField label="Small title above the heading" name="eyebrow" value={v.eyebrow} onChange={set} error={errors.eyebrow} maxLength={40} autoComplete="off" hint="Optional, e.g. SERVICE PORTFOLIO." />
        <FormField label="Heading" name="heading" value={v.heading} onChange={set} error={errors.heading} required maxLength={100} autoComplete="off" />
        <FormField label="Subtitle" name="subtitle" value={v.subtitle} onChange={set} error={errors.subtitle} maxLength={200} autoComplete="off" hint="Optional line under the heading." />

        <h3 className="seo-sub">Cards <span>(1 to {MAX_CARDS}. The first three show in the top row.)</span></h3>
        {v.items.map((it, i) => (
          <div className="card-edit" key={it.key}>
            <div className="card-edit-head">
              <span className="menu-no">{i + 1}</span>
              <strong>{it.title || 'New card'}</strong>
              <div className="menu-btns" style={{ marginLeft: 'auto', marginTop: 0 }}>
                <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${it.title || 'card'} up`} title="Move up"><span aria-hidden="true">↑</span></button>
                <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === v.items.length - 1} aria-label={`Move ${it.title || 'card'} down`} title="Move down"><span aria-hidden="true">↓</span></button>
                <button type="button" className="icon-btn danger" onClick={() => { setErrors({}); setV((s) => ({ ...s, items: s.items.filter((_, n) => n !== i) })); }} disabled={v.items.length === 1} aria-label={`Remove ${it.title || 'card'}`} title="Remove"><Icon name="trash" size={18} /></button>
              </div>
            </div>

            <div className="card-edit-body">
              <div className="card-edit-pic">
                <div className="img-box">{it.preview ? <img src={it.preview} alt="" /> : <span className="img-empty"><Icon name="image" size={26} /> No image</span>}</div>
                <button type="button" className="adm-btn ghost small" onClick={() => fileInputs.current[it.key]?.click()}><Icon name="camera" size={16} /> {it.preview ? 'Change image' : 'Upload image'}</button>
                <input ref={(el) => { fileInputs.current[it.key] = el; }} type="file" accept={IMAGE_TYPES.join(',')} hidden aria-label={`Image for ${it.title || 'card'}`} onChange={(e) => { if (e.target.files[0]) pickImage(i, e.target.files[0]); e.target.value = ''; }} />
                {errors[`items.${i}.image`] ? <p className="field-error" role="alert">{errors[`items.${i}.image`]}</p> : <p className="f-hint">About 1376 x 768. Up to {MAX_MB} MB.</p>}
              </div>
              <div className="card-edit-fields">
                <FormField label="Card title" name={`t${it.key}`} value={it.title} onChange={(e) => setItem(i, 'title', e.target.value)} error={errors[`items.${i}.title`]} required maxLength={60} autoComplete="off" />
                <FormField label="Short description" name={`d${it.key}`} value={it.description} onChange={(e) => setItem(i, 'description', e.target.value)} error={errors[`items.${i}.description`]} required maxLength={120} autoComplete="off" hint="Shown when a visitor points at the card." />
                <div className="email-grid">
                  <FormField label="Icon" name={`i${it.key}`} as="select" value={it.icon} onChange={(e) => setItem(i, 'icon', e.target.value)}>
                    {Object.entries(ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </FormField>
                  <FormField label="Link (optional)" name={`l${it.key}`} value={it.link} onChange={(e) => setItem(i, 'link', e.target.value)} error={errors[`items.${i}.link`]} maxLength={255} autoComplete="off" placeholder="/services" />
                </div>
                <IconUpload saved={it.icon_image} file={it.iconFile} removed={it.iconRemoved} error={errors[`items.${i}.icon_image`]}
                  onPick={(f) => { setItem(i, 'iconFile', f); setItem(i, 'iconRemoved', false); }} onRemove={() => { setItem(i, 'iconFile', null); setItem(i, 'iconRemoved', true); }} />
              </div>
            </div>
          </div>
        ))}
        {v.items.length < MAX_CARDS && (
          <button type="button" className="adm-btn ghost small" style={{ justifySelf: 'start' }} onClick={() => setV((s) => ({ ...s, items: [...s.items, ...withKeys([{ title: '', description: '', icon: 'award', link: '', image: null }])] }))}><Icon name="plus" size={16} /> Add card</button>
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
