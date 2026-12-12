// Pages > Call to Action: the banner shown above the footer. One banner, shown on the pages you tick.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import PageHead from '../components/PageHead';
import FormField from '../components/FormField';
import { useToast } from '../components/Toast';
import { ICONS } from '../config/icons';
import IconUpload from '../components/IconUpload';

const PAGES = { home: 'Home', about: 'About Us', services: 'Services' };
const iconOptions = Object.entries(ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>);

export default function CtaAdmin() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('cta', 'edit');

  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [iconFile, setIconFile] = useState(null);

  useEffect(() => {
    api('admin/cta.php').then((res) => setV(res.data.cta)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => {
    setV((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    if (!v.heading.trim()) e.heading = 'This field is required';
    else if (v.heading.length > 80) e.heading = 'Keep this to 80 characters or less';
    if (v.text.length > 200) e.text = 'Keep this to 200 characters or less';
    if (!v.button.trim()) e.button = 'This field is required';
    else if (v.button.length > 30) e.button = 'Keep this to 30 characters or less';
    if (!v.link.trim()) e.link = 'This field is required';
    else if (!/^(\/\S*|https?:\/\/\S+)$/i.test(v.link.trim())) e.link = 'Enter a page like /#contact or a full address starting with https://';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.cta-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.append('data', JSON.stringify({ ...v, icon_image: v.iconRemoved ? '' : v.icon_image || '' }));
      if (iconFile) body.append('cta_icon_0', iconFile);
      const res = await api('admin/cta.php', { method: 'POST', body });
      setV(res.data.cta);
      setIconFile(null);
      toast("Call to Action Banner saved");
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead title="Call to Action Banner" subtitle="The blue banner above the footer. Edit it once and it changes on every page where it is switched on." />
      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!v && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}
      {v && (
        <motion.form className="cta-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Banner</h2>
            <FormField label="Icon" name="icon" as="select" value={v.icon} onChange={set} error={errors.icon}>{iconOptions}</FormField>
            <IconUpload saved={v.icon_image} file={iconFile} removed={v.iconRemoved} error={errors.icon_image}
              onPick={(f) => { setIconFile(f); setV((s) => ({ ...s, iconRemoved: false })); }} onRemove={() => { setIconFile(null); setV((s) => ({ ...s, iconRemoved: true })); }} />
            <FormField label="Heading" name="heading" value={v.heading} onChange={set} error={errors.heading} required maxLength={80} autoComplete="off" />
            <FormField label="Text" name="text" as="textarea" rows={3} value={v.text} onChange={set} error={errors.text} maxLength={200} hint="Optional." />
            <div className="email-grid">
              <FormField label="Button text" name="button" value={v.button} onChange={set} error={errors.button} required maxLength={30} autoComplete="off" />
              <FormField label="Button link" name="link" value={v.link} onChange={set} error={errors.link} required maxLength={250} autoComplete="off" hint="A page like /#contact or /services, or a full address (https://...)." />
            </div>
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Show on these pages</h2>
            {Object.entries(PAGES).map(([k, name]) => (
              <label className="check-row" key={k}>
                <input type="checkbox" checked={!!v.pages[k]} onChange={(e) => setV((s) => ({ ...s, pages: { ...s.pages, [k]: e.target.checked } }))} />
                <span>{name}</span>
              </label>
            ))}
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
