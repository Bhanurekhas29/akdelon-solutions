// Pages > Header: menu links and the button shown at the top of the website.
// The logo comes from Access Control > Brand & Credit.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import FormField from '../components/FormField';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';
import Icon from '../layout/topbar/icons';

const MAX_ITEMS = 6;
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+)$/i;

export default function Header() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('header', 'edit');

  const [v, setV] = useState(null); // { items, cta }
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('admin/header.php').then((res) => setV(res.data.header)).catch((err) => setLoadError(err.message));
  }, []);

  const clear = (k) => setErrors((s) => ({ ...s, [k]: '' }));
  const setItem = (i, field, value) => {
    setV((s) => ({ ...s, items: s.items.map((it, n) => (n === i ? { ...it, [field]: value } : it)) }));
    clear(`items.${i}.${field}`);
  };
  const setCta = (field, value) => {
    setV((s) => ({ ...s, cta: { ...s.cta, [field]: value } }));
    clear(`cta.${field}`);
  };
  const move = (i, d) => {
    setErrors({});
    setV((s) => {
      const items = [...s.items];
      [items[i], items[i + d]] = [items[i + d], items[i]];
      return { ...s, items };
    });
  };
  const removeItem = (i) => { setErrors({}); setV((s) => ({ ...s, items: s.items.filter((_, n) => n !== i) })); };
  const addItem = () => setV((s) => ({ ...s, items: [...s.items, { label: '', link: '' }] }));

  // Same rules as the server
  const validate = () => {
    const e = {};
    v.items.forEach((it, i) => {
      if (!it.label.trim()) e[`items.${i}.label`] = 'Enter the menu name';
      else if (it.label.trim().length > 30) e[`items.${i}.label`] = 'Keep this to 30 characters or less';
      if (!it.link.trim()) e[`items.${i}.link`] = 'Enter the link';
      else if (!LINK_RE.test(it.link.trim())) e[`items.${i}.link`] = 'Use a link like /about-us or https://example.com';
    });
    if (v.cta.show) {
      if (!v.cta.label.trim()) e['cta.label'] = 'Enter the button text';
      else if (v.cta.label.trim().length > 40) e['cta.label'] = 'Keep this to 40 characters or less';
      if (!v.cta.link.trim()) e['cta.link'] = 'Enter the link';
      else if (!LINK_RE.test(v.cta.link.trim())) e['cta.link'] = 'Use a link like /about-us or https://example.com';
    }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!v.items.length) { toast('Add at least one menu link', 'error'); return; }
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.header-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    setBusy(true);
    try {
      const res = await api('admin/header.php', { method: 'POST', body: v });
      setV(res.data.header);
      toast('Header saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead title="Header" subtitle="The menu and button at the top of every website page." />

      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!v && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}

      {v && (
        <motion.form className="header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Logo</h2>
            <p className="f-hint">The header logo is set in <Link to="/admin/access-control/brand">Brand &amp; Credit</Link>.</p>
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Menu links</h2>
            <p className="f-hint">Use <code>/#contact</code> to scroll to the contact section on the Home page. Up to {MAX_ITEMS} links.</p>
            {v.items.map((it, i) => (
              <div className="menu-row" key={i}>
                <span className="menu-no">{i + 1}</span>
                <FormField label="Menu name" name={`label${i}`} value={it.label} onChange={(e) => setItem(i, 'label', e.target.value)} error={errors[`items.${i}.label`]} required maxLength={30} autoComplete="off" />
                <FormField label="Link" name={`link${i}`} value={it.link} onChange={(e) => setItem(i, 'link', e.target.value)} error={errors[`items.${i}.link`]} required maxLength={255} autoComplete="off" placeholder="/about-us" />
                <div className="menu-btns">
                  <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${it.label || 'link'} up`} title="Move up"><span aria-hidden="true">↑</span></button>
                  <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === v.items.length - 1} aria-label={`Move ${it.label || 'link'} down`} title="Move down"><span aria-hidden="true">↓</span></button>
                  <button type="button" className="icon-btn danger" onClick={() => removeItem(i)} disabled={v.items.length === 1} aria-label={`Remove ${it.label || 'link'}`} title="Remove"><Icon name="trash" size={18} /></button>
                </div>
              </div>
            ))}
            {v.items.length < MAX_ITEMS && (
              <button type="button" className="adm-btn ghost small" onClick={addItem} style={{ justifySelf: 'start' }}><Icon name="plus" size={16} /> Add link</button>
            )}
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Button</h2>
            <label className="check-row">
              <input type="checkbox" checked={v.cta.show} onChange={(e) => { setCta('show', e.target.checked); setErrors({}); }} />
              <span>Show the button on the right of the header</span>
            </label>
            {v.cta.show && (
              <div className="email-grid">
                <FormField label="Button text" name="cta_label" value={v.cta.label} onChange={(e) => setCta('label', e.target.value)} error={errors['cta.label']} required maxLength={40} autoComplete="off" />
                <FormField label="Button link" name="cta_link" value={v.cta.link} onChange={(e) => setCta('link', e.target.value)} error={errors['cta.link']} required maxLength={255} autoComplete="off" placeholder="/#contact" />
              </div>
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
