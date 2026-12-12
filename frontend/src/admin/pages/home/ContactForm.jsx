// Home page > Get in Touch: heading, enquiry form text, contact details and map.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../../utils/api';
import { useAuth } from '../../AuthContext';
import FormField from '../../components/FormField';
import ImageField from '../../components/ImageField';
import { useToast } from '../../components/Toast';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// field => [max length, required]
const RULES = {
  eyebrow: [40, false], heading: [100, true], subtitle: [400, false], form_heading: [120, true], form_text: [250, false],
  badge_title: [40, false], badge_text: [60, false], comment_hint: [120, false], info_heading: [40, false],
  address: [250, true], phone: [30, true], email: [150, true], hours: [150, false],
  md_title: [60, false], md_name: [100, false], md_email: [150, false], map_query: [250, false],
};

export default function ContactForm({ onSaved }) {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('home', 'edit');

  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const [savedImage, setSavedImage] = useState(null);
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);

  const fill = (c) => { setV({ ...c, services: c.services.join('\n') }); setSavedImage(c.image); setFile(null); setRemoved(false); };

  const pickImage = (f) => {
    let msg = '';
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (f.size > 4 * 1024 * 1024) msg = 'Image must be 4 MB or smaller';
    setErrors((s) => ({ ...s, image: msg }));
    if (msg) return;
    setFile(f);
    setRemoved(false);
  };
  useEffect(() => {
    api('admin/home.php').then((res) => fill(res.data.contact)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => { setV((s) => ({ ...s, [e.target.name]: e.target.value })); setErrors((s) => ({ ...s, [e.target.name]: '' })); };
  const list = () => v.services.split('\n').map((s) => s.trim()).filter(Boolean);

  // Same rules as the server
  const validate = () => {
    const e = {};
    Object.entries(RULES).forEach(([k, [max, req]]) => {
      const t = v[k].trim();
      if (req && !t) e[k] = 'This field is required';
      else if (t.length > max) e[k] = `Keep this to ${max} characters or less`;
    });
    ['email', 'md_email'].forEach((k) => { if (!e[k] && v[k].trim() && !EMAIL_RE.test(v[k].trim())) e[k] = 'Enter a valid email address'; });
    const s = list();
    if (s.length < 1 || s.length > 12) e.services = 'Add 1 to 12 services';
    else if (s.some((x) => x.length > 60)) e.services = 'Keep each service to 60 characters or less';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = { ...validate(), ...(errors.image ? { image: errors.image } : {}) };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.contact-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    setBusy(true);
    try {
      let res = await api('admin/home_contact.php', { method: 'POST', body: { ...v, services: list() } });
      if (file || removed) {
        const data = new FormData();
        if (file) data.append('image', file); else data.append('remove_image', '1');
        res = await api('admin/home_contact_image.php', { method: 'POST', body: data });
      }
      fill(res.data.contact);
      toast('Get in Touch saved');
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
    <motion.form className="contact-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <fieldset className="panel" disabled={!canEdit || busy}>
        <h2 className="panel-title">Get in Touch</h2>
        <label className="check-row">
          <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
          <span>Show this section on the website</span>
        </label>
        {f('eyebrow', 'Small title above the heading', { hint: 'Optional, e.g. GET IN TOUCH.' })}
        {f('heading', 'Heading')}
        {f('subtitle', 'Subtitle', { as: 'textarea', rows: 3, hint: 'Optional. Press Enter to start a new line.' })}
        <ImageField label="Background image" hint="Wide photo, best about 1920 x 1100. JPG, PNG, WEBP or GIF, up to 4 MB. If there is none, the blue and purple gradient is used."
          current={savedImage} file={file} removed={removed} onPick={pickImage} onRemove={() => { setFile(null); setRemoved(true); }} error={errors.image} />
      </fieldset>

      <fieldset className="panel" disabled={!canEdit || busy}>
        <h3 className="seo-sub" style={{ marginTop: 0 }}>Enquiry form (blue box)</h3>
        {f('form_heading', 'Box heading')}
        {f('form_text', 'Box text', { as: 'textarea', rows: 2, hint: 'Optional.' })}
        <FormField label="Services" name="services" as="textarea" rows={6} value={v.services} onChange={set} error={errors.services} required
          hint="One per line. They are shown with ticks in the blue box and as the choices in the Services Type list." />
        {f('badge_title', 'Badge title', { hint: 'Optional, e.g. Fast Response.' })}
        {f('badge_text', 'Badge text', { hint: 'Optional, e.g. Within 1 business day.' })}
        {f('comment_hint', 'Comments box hint', { hint: 'Grey text inside the empty Comments box.' })}
      </fieldset>

      <fieldset className="panel" disabled={!canEdit || busy}>
        <h3 className="seo-sub" style={{ marginTop: 0 }}>Contact details card</h3>
        {f('info_heading', 'Card heading', { hint: 'Optional, e.g. CONTACT.' })}
        {f('address', 'Our Location', { as: 'textarea', rows: 2 })}
        <div className="email-grid">
          {f('phone', 'Direct Line', { type: 'tel' })}
          {f('email', 'Email Correspondence', { type: 'email' })}
        </div>
        {f('hours', 'Business Hours', { as: 'textarea', rows: 2, hint: 'Press Enter to start a new line.' })}
        {f('md_title', 'Person section title', { hint: 'Optional, e.g. Managing Director. Leave the name empty to hide this part.' })}
        <div className="email-grid">
          {f('md_name', 'Name')}
          {f('md_email', 'Email', { type: 'email' })}
        </div>
        {f('map_query', 'Map location', { hint: 'Type an address. The map on the website shows this place. Leave empty to hide the map.' })}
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
