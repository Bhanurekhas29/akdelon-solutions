// About Us page > Professional values (cards) + call-to-action banner.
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
const MAX_ITEMS = 8;
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+)$/i;
const iconOptions = Object.entries(ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>);
let nextKey = 1; // keeps each card's text with it when cards are moved

export default function AboutValuesForm({ onSaved }) {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('about', 'edit');

  const [savedImage, setSavedImage] = useState(null);
  const [v, setV] = useState(null);
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const fill = (x) => {
    setSavedImage(x.image);
    const { image, items, ...rest } = x;
    setV({ ...rest, items: items.map((it) => ({ ...it, key: nextKey++ })) });
    setFile(null);
    setRemoved(false);
  };
  useEffect(() => {
    api('admin/about.php').then((res) => fill(res.data.values)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => { setV((s) => ({ ...s, [e.target.name]: e.target.value })); setErrors((s) => ({ ...s, [e.target.name]: '' })); };
  const setItem = (i, field, value) => {
    setV((s) => ({ ...s, items: s.items.map((it, n) => (n === i ? { ...it, [field]: value } : it)) }));
    setErrors((s) => ({ ...s, [`items.${i}.${field}`]: '' }));
  };
  const move = (i, d) => { setErrors({}); setV((s) => { const a = [...s.items]; [a[i], a[i + d]] = [a[i + d], a[i]]; return { ...s, items: a }; }); };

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
    if (v.eyebrow.length > 40) e.eyebrow = 'Keep this to 40 characters or less';
    if (!v.heading.trim()) e.heading = 'Enter the heading';
    else if (v.heading.length > 80) e.heading = 'Keep this to 80 characters or less';
    v.items.forEach((it, i) => {
      if (!it.title.trim()) e[`items.${i}.title`] = 'Enter the title';
      else if (it.title.length > 40) e[`items.${i}.title`] = 'Keep this to 40 characters or less';
      if (!it.text.trim()) e[`items.${i}.text`] = 'Enter the text';
      else if (it.text.length > 200) e[`items.${i}.text`] = 'Keep this to 200 characters or less';
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!v.items.length) { toast('Add at least one value', 'error'); return; }
    const found = { ...validate(), ...(errors.image ? { image: errors.image } : {}) };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.values-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    const data = new FormData();
    data.append('data', JSON.stringify({ ...v, items: v.items.map(({ icon, title, text, icon_image, iconRemoved }) => ({ icon, title, text, icon_image: iconRemoved ? '' : icon_image || '' })) }));
    v.items.forEach((it, i) => it.iconFile && data.append(`item_icon_${i}`, it.iconFile));
    if (file) data.append('image', file);
    else if (removed) data.append('remove_image', '1');

    setBusy(true);
    try {
      const res = await api('admin/about_values.php', { method: 'POST', body: data });
      fill(res.data.values);
      toast('Professional Values saved');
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
    <motion.form className="values-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <fieldset className="panel" disabled={!canEdit || busy}>
        <h2 className="panel-title">Professional Values</h2>
        <label className="check-row">
          <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
          <span>Show this section on the website</span>
        </label>
        <FormField label="Small title above the heading" name="eyebrow" value={v.eyebrow} onChange={set} error={errors.eyebrow} maxLength={40} autoComplete="off" hint="Optional, e.g. WHAT GUIDES US." />
        <FormField label="Heading" name="heading" value={v.heading} onChange={set} error={errors.heading} required maxLength={80} autoComplete="off" />

        <p className="f-hint" style={{ margin: 0 }}>Value cards (1 to {MAX_ITEMS}). The numbers 01, 02... are added automatically.</p>
        {v.items.map((it, i) => (
          <div className="card-edit" key={it.key}>
            <div className="card-edit-head">
              <span className="menu-no">{i + 1}</span>
              <strong>{it.title || 'New value'}</strong>
              <div className="menu-btns" style={{ marginLeft: 'auto', marginTop: 0 }}>
                <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${it.title || 'value'} up`} title="Move up"><span aria-hidden="true">↑</span></button>
                <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === v.items.length - 1} aria-label={`Move ${it.title || 'value'} down`} title="Move down"><span aria-hidden="true">↓</span></button>
                <button type="button" className="icon-btn danger" onClick={() => { setErrors({}); setV((s) => ({ ...s, items: s.items.filter((_, n) => n !== i) })); }} disabled={v.items.length === 1} aria-label={`Remove ${it.title || 'value'}`} title="Remove"><Icon name="trash" size={18} /></button>
              </div>
            </div>
            <div className="card-edit-fields" style={{ padding: 16 }}>
              <div className="email-grid">
                <FormField label="Icon" name={`ai${it.key}`} as="select" value={it.icon} onChange={(e) => setItem(i, 'icon', e.target.value)}>{iconOptions}</FormField>
                <FormField label="Title" name={`at${it.key}`} value={it.title} onChange={(e) => setItem(i, 'title', e.target.value)} error={errors[`items.${i}.title`]} required maxLength={40} autoComplete="off" />
              </div>
              <IconUpload saved={it.icon_image} file={it.iconFile} removed={it.iconRemoved} error={errors[`items.${i}.icon_image`]}
              onPick={(f) => { setItem(i, 'iconFile', f); setItem(i, 'iconRemoved', false); }} onRemove={() => { setItem(i, 'iconFile', null); setItem(i, 'iconRemoved', true); }} />
              <FormField label="Text" name={`ax${it.key}`} as="textarea" rows={3} value={it.text} onChange={(e) => setItem(i, 'text', e.target.value)} error={errors[`items.${i}.text`]} required maxLength={200} hint={`${it.text.length} / 200`} />
            </div>
          </div>
        ))}
        {v.items.length < MAX_ITEMS && (
          <button type="button" className="adm-btn ghost small" style={{ justifySelf: 'start' }} onClick={() => setV((s) => ({ ...s, items: [...s.items, { icon: 'award', title: '', text: '', key: nextKey++ }] }))}><Icon name="plus" size={16} /> Add value</button>
        )}

        <ImageField label="Background image" hint={`Wide photo, best about 2048 x 768. A light layer is added on top so the cards stay clear. JPG, PNG, WEBP or GIF, up to ${MAX_MB} MB.`}
          current={savedImage} file={file} removed={removed} onPick={pickImage} onRemove={() => { setFile(null); setRemoved(true); }} error={errors.image} />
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
