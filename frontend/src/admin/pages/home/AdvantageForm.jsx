// Home page > The Akdelon advantage: "why choose us" points on the left, industry cards on the right.
import { useEffect, useRef, useState } from 'react';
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
const MAX_MB = 3;
const MAX_FEATURES = 8;
const MAX_INDUSTRIES = 12;
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+)$/i;
let nextKey = 1; // keeps each card's picture with it when cards are moved

const withKeys = (items) => items.map((it) => ({ ...it, key: nextKey++, file: null, preview: it.image || '' }));
const iconOptions = Object.entries(ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>);

export default function AdvantageForm({ onSaved }) {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('home', 'edit');

  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInputs = useRef({});

  const [bgFile, setBgFile] = useState(null);
  const [bgRemoved, setBgRemoved] = useState(false);
  const pickBg = (f) => {
    let msg = '';
    if (!IMAGE_TYPES.includes(f.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (f.size > 4 * 1024 * 1024) msg = 'Image must be 4 MB or smaller';
    setErrors((s) => ({ ...s, bg_image: msg }));
    if (msg) return;
    setBgFile(f);
    setBgRemoved(false);
  };

  const fill = (a) => setV({ ...a, features: a.features.map((f) => ({ ...f, key: nextKey++ })), industries: withKeys(a.industries) });

  useEffect(() => {
    api('admin/home.php').then((res) => fill(res.data.advantage)).catch((err) => setLoadError(err.message));
  }, []);

  const clear = (k) => setErrors((s) => ({ ...s, [k]: '' }));
  const set = (e) => { setV((s) => ({ ...s, [e.target.name]: e.target.value })); clear(e.target.name); };
  const setRow = (list, i, field, value) => {
    setV((s) => ({ ...s, [list]: s[list].map((it, n) => (n === i ? { ...it, [field]: value } : it)) }));
    clear(`${list}.${i}.${field}`);
  };
  const move = (list, i, d) => {
    setErrors({});
    setV((s) => { const a = [...s[list]]; [a[i], a[i + d]] = [a[i + d], a[i]]; return { ...s, [list]: a }; });
  };
  const remove = (list, i) => { setErrors({}); setV((s) => ({ ...s, [list]: s[list].filter((_, n) => n !== i) })); };

  const pickImage = (i, f) => {
    let msg = '';
    if (!IMAGE_TYPES.includes(f.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (f.size > MAX_MB * 1024 * 1024) msg = `Image must be ${MAX_MB} MB or smaller`;
    setErrors((s) => ({ ...s, [`industries.${i}.image`]: msg }));
    if (msg) return;
    setV((s) => ({ ...s, industries: s.industries.map((it, n) => (n === i ? { ...it, file: f, preview: URL.createObjectURL(f) } : it)) }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    const limits = { eyebrow: 40, heading: 100, intro: 300, ind_eyebrow: 40, ind_heading: 100, ind_subtitle: 250 };
    Object.entries(limits).forEach(([k, m]) => { if (v[k].length > m) e[k] = `Keep this to ${m} characters or less`; });
    if (!v.heading.trim()) e.heading = 'Enter the heading';
    if (!v.ind_heading.trim()) e.ind_heading = 'Enter the heading';
    v.features.forEach((f, i) => {
      if (!f.title.trim()) e[`features.${i}.title`] = 'Enter the title';
      else if (f.title.length > 60) e[`features.${i}.title`] = 'Keep this to 60 characters or less';
      if (!f.description.trim()) e[`features.${i}.description`] = 'Enter the description';
      else if (f.description.length > 120) e[`features.${i}.description`] = 'Keep this to 120 characters or less';
    });
    v.industries.forEach((it, i) => {
      if (!it.title.trim()) e[`industries.${i}.title`] = 'Enter the industry name';
      else if (it.title.length > 60) e[`industries.${i}.title`] = 'Keep this to 60 characters or less';
      if (it.link.trim() && !LINK_RE.test(it.link.trim())) e[`industries.${i}.link`] = 'Use a link like /services or https://example.com';
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!v.features.length || !v.industries.length) { toast('Add at least one point and one industry', 'error'); return; }
    const imageErrors = Object.fromEntries(Object.entries(errors).filter(([k, m]) => m && k.endsWith('.image')));
    const found = { ...validate(), ...imageErrors };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.advantage-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    const data = new FormData();
    data.append('data', JSON.stringify({
      show: v.show, eyebrow: v.eyebrow, heading: v.heading, intro: v.intro,
      ind_eyebrow: v.ind_eyebrow, ind_heading: v.ind_heading, ind_subtitle: v.ind_subtitle,
      features: v.features.map(({ icon, title, description, icon_image, iconRemoved }) => ({ icon, title, description, icon_image: iconRemoved ? '' : icon_image || '' })),
      industries: v.industries.map(({ title, icon, link, image, icon_image, iconRemoved }) => ({ title, icon, link, image: image || '', icon_image: iconRemoved ? '' : icon_image || '' })),
    }));
    v.industries.forEach((it, i) => it.file && data.append(`image_${i}`, it.file));
    v.features.forEach((it, i) => it.iconFile && data.append(`feat_icon_${i}`, it.iconFile));
    v.industries.forEach((it, i) => it.iconFile && data.append(`ind_icon_${i}`, it.iconFile));

    setBusy(true);
    try {
      let res = await api('admin/home_advantage.php', { method: 'POST', body: data });
      if (bgFile || bgRemoved) {
        const img = new FormData();
        if (bgFile) img.append('image', bgFile); else img.append('remove_image', '1');
        res = await api('admin/home_advantage_image.php', { method: 'POST', body: img });
      }
      setBgFile(null); setBgRemoved(false);
      fill(res.data.advantage);
      toast('The Akdelon Advantage saved');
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

  const rowBtns = (list, i, name) => (
    <div className="menu-btns" style={{ marginTop: 0 }}>
      <button type="button" className="icon-btn" onClick={() => move(list, i, -1)} disabled={i === 0} aria-label={`Move ${name || 'item'} up`} title="Move up"><span aria-hidden="true">↑</span></button>
      <button type="button" className="icon-btn" onClick={() => move(list, i, 1)} disabled={i === v[list].length - 1} aria-label={`Move ${name || 'item'} down`} title="Move down"><span aria-hidden="true">↓</span></button>
      <button type="button" className="icon-btn danger" onClick={() => remove(list, i)} disabled={v[list].length === 1} aria-label={`Remove ${name || 'item'}`} title="Remove"><Icon name="trash" size={18} /></button>
    </div>
  );

  return (
    <motion.form className="advantage-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <fieldset className="panel" disabled={!canEdit || busy}>
        <h2 className="panel-title">The Akdelon Advantage</h2>
        <label className="check-row">
          <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
          <span>Show this section on the website</span>
        </label>

        <ImageField label="Section background image" hint="Wide picture behind the whole section, best about 1920 x 1100 (light sky blue works best so text stays readable). JPG, PNG, WEBP or GIF, up to 4 MB. If there is none, a light blue gradient is used."
          current={v.bg_image} file={bgFile} removed={bgRemoved} onPick={pickBg} onRemove={() => { setBgFile(null); setBgRemoved(true); }} error={errors.bg_image} />
        <h3 className="seo-sub">Left side: why choose us</h3>
        <FormField label="Small title above the heading" name="eyebrow" value={v.eyebrow} onChange={set} error={errors.eyebrow} maxLength={40} autoComplete="off" hint="Optional, e.g. THE AKDELON ADVANTAGE." />
        <FormField label="Heading" name="heading" as="textarea" rows={2} value={v.heading} onChange={set} error={errors.heading} required maxLength={100} hint="Press Enter to start a new line." />
        <FormField label="Introduction" name="intro" as="textarea" rows={3} value={v.intro} onChange={set} error={errors.intro} maxLength={300} hint="Optional." />

        <p className="f-hint" style={{ margin: 0 }}>Points (1 to {MAX_FEATURES}):</p>
        {v.features.map((f, i) => (
          <div className="menu-row feat-row" key={f.key}>
            <span className="menu-no">{i + 1}</span>
            <FormField label="Icon" name={`fi${f.key}`} as="select" value={f.icon} onChange={(e) => setRow('features', i, 'icon', e.target.value)}>{iconOptions}</FormField>
            <IconUpload saved={f.icon_image} file={f.iconFile} removed={f.iconRemoved} error={errors[`features.${i}.icon_image`]}
              onPick={(file) => { setRow('features', i, 'iconFile', file); setRow('features', i, 'iconRemoved', false); }} onRemove={() => { setRow('features', i, 'iconFile', null); setRow('features', i, 'iconRemoved', true); }} />
            <FormField label="Title" name={`ft${f.key}`} value={f.title} onChange={(e) => setRow('features', i, 'title', e.target.value)} error={errors[`features.${i}.title`]} required maxLength={60} autoComplete="off" />
            <FormField label="Description" name={`fd${f.key}`} value={f.description} onChange={(e) => setRow('features', i, 'description', e.target.value)} error={errors[`features.${i}.description`]} required maxLength={120} autoComplete="off" />
            {rowBtns('features', i, f.title)}
          </div>
        ))}
        {v.features.length < MAX_FEATURES && (
          <button type="button" className="adm-btn ghost small" style={{ justifySelf: 'start' }} onClick={() => setV((s) => ({ ...s, features: [...s.features, { icon: 'award', title: '', description: '', key: nextKey++ }] }))}><Icon name="plus" size={16} /> Add point</button>
        )}
      </fieldset>

      <fieldset className="panel" disabled={!canEdit || busy}>
        <h3 className="seo-sub" style={{ marginTop: 0 }}>Right side: industries we serve</h3>
        <FormField label="Small title above the heading" name="ind_eyebrow" value={v.ind_eyebrow} onChange={set} error={errors.ind_eyebrow} maxLength={40} autoComplete="off" hint="Optional, e.g. SECTOR EXPERTISE." />
        <FormField label="Heading" name="ind_heading" value={v.ind_heading} onChange={set} error={errors.ind_heading} required maxLength={100} autoComplete="off" />
        <FormField label="Subtitle" name="ind_subtitle" as="textarea" rows={2} value={v.ind_subtitle} onChange={set} error={errors.ind_subtitle} maxLength={250} hint="Optional." />

        <p className="f-hint" style={{ margin: 0 }}>Industry cards (1 to {MAX_INDUSTRIES}, three per row):</p>
        {v.industries.map((it, i) => (
          <div className="card-edit" key={it.key}>
            <div className="card-edit-head">
              <span className="menu-no">{i + 1}</span>
              <strong>{it.title || 'New industry'}</strong>
              <div style={{ marginLeft: 'auto' }}>{rowBtns('industries', i, it.title)}</div>
            </div>
            <div className="card-edit-body">
              <div className="card-edit-pic">
                <div className="img-box">{it.preview ? <img src={it.preview} alt="" /> : <span className="img-empty"><Icon name="image" size={26} /> No image</span>}</div>
                <button type="button" className="adm-btn ghost small" onClick={() => fileInputs.current[it.key]?.click()}><Icon name="camera" size={16} /> {it.preview ? 'Change image' : 'Upload image'}</button>
                <input ref={(el) => { fileInputs.current[it.key] = el; }} type="file" accept={IMAGE_TYPES.join(',')} hidden aria-label={`Image for ${it.title || 'industry'}`} onChange={(e) => { if (e.target.files[0]) pickImage(i, e.target.files[0]); e.target.value = ''; }} />
                {errors[`industries.${i}.image`] ? <p className="field-error" role="alert">{errors[`industries.${i}.image`]}</p> : <p className="f-hint">Up to {MAX_MB} MB.</p>}
              </div>
              <div className="card-edit-fields">
                <FormField label="Industry name" name={`it${it.key}`} value={it.title} onChange={(e) => setRow('industries', i, 'title', e.target.value)} error={errors[`industries.${i}.title`]} required maxLength={60} autoComplete="off" />
                <div className="email-grid">
                  <FormField label="Icon" name={`ii${it.key}`} as="select" value={it.icon} onChange={(e) => setRow('industries', i, 'icon', e.target.value)}>{iconOptions}</FormField>
                  <IconUpload saved={it.icon_image} file={it.iconFile} removed={it.iconRemoved} error={errors[`industries.${i}.icon_image`]}
                    onPick={(file) => { setRow('industries', i, 'iconFile', file); setRow('industries', i, 'iconRemoved', false); }} onRemove={() => { setRow('industries', i, 'iconFile', null); setRow('industries', i, 'iconRemoved', true); }} />
                  <FormField label="Link (optional)" name={`il${it.key}`} value={it.link} onChange={(e) => setRow('industries', i, 'link', e.target.value)} error={errors[`industries.${i}.link`]} maxLength={255} autoComplete="off" placeholder="/services" />
                </div>
              </div>
            </div>
          </div>
        ))}
        {v.industries.length < MAX_INDUSTRIES && (
          <button type="button" className="adm-btn ghost small" style={{ justifySelf: 'start' }} onClick={() => setV((s) => ({ ...s, industries: [...s.industries, ...withKeys([{ title: '', icon: 'briefcase', link: '', image: null }])] }))}><Icon name="plus" size={16} /> Add industry</button>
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
