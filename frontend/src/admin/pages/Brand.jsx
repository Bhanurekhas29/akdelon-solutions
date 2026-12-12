// Settings > Brand & Credit: logos, favicon, website name and the footer credit.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import FormField from '../components/FormField';
import ImageField from '../components/ImageField';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';
import { setFavicon } from '../../hooks/useFavicon';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_MB = 2;
const IMAGES = ['header_logo', 'footer_logo', 'favicon'];

export default function Brand() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('brand', 'edit');

  const [saved, setSaved] = useState(null); // values from the server
  const [v, setV] = useState({ site_name: '', show_credit: true, credit_url: '' });
  const [files, setFiles] = useState({}); // new files picked
  const [removed, setRemoved] = useState({}); // images to remove
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const fill = (brand) => {
    setSaved(brand);
    setV({ site_name: brand.site_name || '', show_credit: brand.show_credit, credit_url: brand.credit_url || '' });
    setFiles({});
    setRemoved({});
  };

  useEffect(() => {
    api('admin/brand.php').then((res) => fill(res.data.brand)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => {
    setV((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
  };

  const pick = (field, file) => {
    let msg = '';
    if (!IMAGE_TYPES.includes(file.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (file.size > MAX_MB * 1024 * 1024) msg = `Image must be ${MAX_MB} MB or smaller`;
    setErrors((s) => ({ ...s, [field]: msg }));
    if (msg) return;
    setFiles((s) => ({ ...s, [field]: file }));
    setRemoved((s) => ({ ...s, [field]: false }));
  };

  const remove = (field) => {
    setFiles((s) => ({ ...s, [field]: null }));
    setRemoved((s) => ({ ...s, [field]: true }));
    setErrors((s) => ({ ...s, [field]: '' }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    const name = v.site_name.trim();
    if (!name) e.site_name = 'Enter the website name';
    else if (name.length < 2 || name.length > 100) e.site_name = 'Website name must be 2 to 100 characters';

    const url = v.credit_url.trim();
    if (url && !/^https?:\/\/[^\s/$.?#][^\s]*$/i.test(url)) e.credit_url = 'Enter a valid link starting with http:// or https://';
    else if (v.show_credit && !url) e.credit_url = 'Enter the link for Vetri IT Systems';
    if (url.length > 255) e.credit_url = 'Link must be 255 characters or less';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = { ...validate(), ...Object.fromEntries(IMAGES.filter((f) => errors[f]).map((f) => [f, errors[f]])) };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.brand-form [aria-invalid="true"], .brand-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }

    const data = new FormData();
    data.append('site_name', v.site_name.trim());
    data.append('credit_url', v.credit_url.trim());
    if (v.show_credit) data.append('show_credit', '1');
    IMAGES.forEach((f) => {
      if (files[f]) data.append(f, files[f]);
      else if (removed[f]) data.append(`remove_${f}`, '1');
    });

    setBusy(true);
    try {
      const res = await api('admin/brand.php', { method: 'POST', body: data });
      fill(res.data.brand);
      setFavicon(res.data.brand.favicon);
      toast('Brand settings saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const validUrl = /^https?:\/\//i.test(v.credit_url.trim());

  return (
    <>
      <PageHead title="Brand & Credit" subtitle="Logos, favicon and name used across your website." />

      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!saved && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}

      {saved && (
        <motion.form className="brand-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Brand</h2>
            <FormField label="Website name" name="site_name" value={v.site_name} onChange={set} error={errors.site_name} required maxLength={100} autoComplete="off" />

            <div className="img-grid">
              <ImageField label="Header logo" hint="Shown at the top of the website. JPG, PNG, WEBP or GIF, up to 2 MB."
                current={saved.header_logo} file={files.header_logo} removed={removed.header_logo}
                onPick={(f) => pick('header_logo', f)} onRemove={() => remove('header_logo')} error={errors.header_logo} />
              <ImageField label="Footer logo" hint="Shown in the website footer (a light logo works best)." dark
                current={saved.footer_logo} file={files.footer_logo} removed={removed.footer_logo}
                onPick={(f) => pick('footer_logo', f)} onRemove={() => remove('footer_logo')} error={errors.footer_logo} />
              <ImageField label="Logo (favicon)" hint="Square logo shown in the browser tab, e.g. 64 x 64."
                current={saved.favicon} file={files.favicon} removed={removed.favicon}
                onPick={(f) => pick('favicon', f)} onRemove={() => remove('favicon')} error={errors.favicon} />
            </div>
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Credit</h2>
            <label className="check-row">
              <input type="checkbox" checked={v.show_credit} onChange={(e) => { setV((s) => ({ ...s, show_credit: e.target.checked })); setErrors((s) => ({ ...s, credit_url: '' })); }} />
              <span>
                Designed & Developed by{' '}
                {validUrl ? <a href={v.credit_url.trim()} target="_blank" rel="noopener noreferrer">Vetri IT Systems</a> : <strong>Vetri IT Systems</strong>}
              </span>
            </label>
            <p className="f-hint">When ticked, this line appears in a separate row at the bottom of the website footer. "Vetri IT Systems" links to the address below.</p>
            <FormField label="Vetri IT Systems link" name="credit_url" type="url" value={v.credit_url} onChange={set} error={errors.credit_url} placeholder="https://" maxLength={255} autoComplete="off" required={v.show_credit} />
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
