// About Us page > Who we are: text, button, Managing Director card and background picture.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../../utils/api';
import { useAuth } from '../../AuthContext';
import FormField from '../../components/FormField';
import ImageField from '../../components/ImageField';
import { useToast } from '../../components/Toast';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_MB = 4;
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+)$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELDS = ['show', 'eyebrow', 'heading', 'text', 'show_button', 'button_text', 'button_link', 'md_title', 'md_name', 'md_description', 'md_address', 'md_phone', 'md_email'];
// field => [max length, required]
const RULES = { eyebrow: [40, false], heading: [120, true], text: [2000, true], md_title: [60, false], md_name: [100, false], md_description: [400, false], md_address: [250, false], md_phone: [30, false], md_email: [150, false] };

export default function AboutWhoForm({ onSaved }) {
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

  const fill = (who) => {
    setSavedImage(who.image);
    setV(Object.fromEntries(FIELDS.map((k) => [k, who[k]])));
    setFile(null);
    setRemoved(false);
  };
  useEffect(() => {
    api('admin/about.php').then((res) => fill(res.data.who)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => { setV((s) => ({ ...s, [e.target.name]: e.target.value })); setErrors((s) => ({ ...s, [e.target.name]: '' })); };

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
    Object.entries(RULES).forEach(([k, [max, req]]) => {
      const t = v[k].trim();
      if (req && !t) e[k] = 'This field is required';
      else if (t.length > max) e[k] = `Keep this to ${max} characters or less`;
    });
    if (!e.md_email && v.md_email.trim() && !EMAIL_RE.test(v.md_email.trim())) e.md_email = 'Enter a valid email address';
    if (v.show_button) {
      if (!v.button_text.trim()) e.button_text = 'Enter the button text';
      else if (v.button_text.length > 40) e.button_text = 'Keep this to 40 characters or less';
      if (!v.button_link.trim()) e.button_link = 'Enter the link';
      else if (!LINK_RE.test(v.button_link.trim())) e.button_link = 'Use a link like /#contact or https://example.com';
    }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = { ...validate(), ...(errors.image ? { image: errors.image } : {}) };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.who-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    const data = new FormData();
    data.append('data', JSON.stringify(v));
    if (file) data.append('image', file);
    else if (removed) data.append('remove_image', '1');

    setBusy(true);
    try {
      const res = await api('admin/about_who.php', { method: 'POST', body: data });
      fill(res.data.who);
      toast('Who We Are saved');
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

  // Shortcut for a text field
  const f = (name, label, extra = {}) => (
    <FormField label={label} name={name} value={v[name]} onChange={set} error={errors[name]} required={RULES[name][1]} maxLength={RULES[name][0]} autoComplete="off" {...extra} />
  );

  return (
    <motion.form className="who-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <fieldset className="panel" disabled={!canEdit || busy}>
        <h2 className="panel-title">Who We Are</h2>
        <label className="check-row">
          <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
          <span>Show this section on the website</span>
        </label>
        {f('eyebrow', 'Small title above the heading', { hint: 'Optional, e.g. WHO WE ARE.' })}
        {f('heading', 'Heading', { as: 'textarea', rows: 2, hint: 'Press Enter to start a new line.' })}
        {f('text', 'Text', { as: 'textarea', rows: 12, hint: `Leave an empty line between paragraphs. ${v.text.length} / 2000` })}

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

        <ImageField label="Background image" hint={`Wide photo, best about 2048 x 768. A white layer is added on top so the text stays easy to read. JPG, PNG, WEBP or GIF, up to ${MAX_MB} MB.`}
          current={savedImage} file={file} removed={removed} onPick={pickImage} onRemove={() => { setFile(null); setRemoved(true); }} error={errors.image} />
      </fieldset>

      <fieldset className="panel" disabled={!canEdit || busy}>
        <h3 className="seo-sub" style={{ marginTop: 0 }}>Person card (white box on the right)</h3>
        {f('md_title', 'Title', { hint: 'Optional, e.g. Managing Director. Leave the name empty to hide the card.' })}
        {f('md_name', 'Name')}
        {f('md_description', 'Short description', { as: 'textarea', rows: 4, hint: 'Optional. Shown on the dark side of the card when a visitor hovers or taps it.' })}
        {f('md_address', 'Address', { as: 'textarea', rows: 2 })}
        <div className="email-grid">
          {f('md_phone', 'Phone', { type: 'tel' })}
          {f('md_email', 'Email', { type: 'email' })}
        </div>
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
