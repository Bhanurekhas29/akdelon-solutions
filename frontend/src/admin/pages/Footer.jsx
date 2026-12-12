// Pages > Footer: tagline, link columns, office details and the bottom line.
// The logo and the "Designed & Developed by" line come from Brand & Credit.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import FormField from '../components/FormField';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';
import Icon from '../layout/topbar/icons';
import SocialIcon, { NETWORKS } from '../../components/SocialIcons';

const MAX_SERVICES = 8;
const MAX_SOCIAL = 10;
const URL_RE = /^https?:\/\/\S+$/i;
const LINK_RE = /^(\/(?!\/)\S*|https?:\/\/\S+)$/i;
const PHONE_RE = /^\+?[0-9][0-9 ()-]{6,28}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const LIMITS = { tagline: 80, nav_title: 40, services_title: 40, office_title: 40, leader: 100, phone: 30, email: 150, address: 250, copyright: 150, bottom_tagline: 100 };
const REQUIRED = { nav_title: 'Enter the heading', services_title: 'Enter the heading', office_title: 'Enter the heading', copyright: 'Enter the copyright text' };

export default function Footer() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('footer', 'edit');

  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('admin/footer.php').then((res) => setV(res.data.footer)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => {
    setV((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
  };
  const setService = (i, field, value) => {
    setV((s) => ({ ...s, services: s.services.map((it, n) => (n === i ? { ...it, [field]: value } : it)) }));
    setErrors((s) => ({ ...s, [`services.${i}.${field}`]: '' }));
  };
  const move = (i, d) => {
    setErrors({});
    setV((s) => {
      const services = [...s.services];
      [services[i], services[i + d]] = [services[i + d], services[i]];
      return { ...s, services };
    });
  };
  const removeService = (i) => { setErrors({}); setV((s) => ({ ...s, services: s.services.filter((_, n) => n !== i) })); };
  const addService = () => setV((s) => ({ ...s, services: [...s.services, { label: '', link: '' }] }));

  const setSocial = (i, field, value) => {
    setV((s) => ({ ...s, social: s.social.map((it, n) => (n === i ? { ...it, [field]: value } : it)) }));
    setErrors((s) => ({ ...s, [`social.${i}.${field}`]: '' }));
  };
  const moveSocial = (i, d) => {
    setErrors({});
    setV((s) => {
      const social = [...s.social];
      [social[i], social[i + d]] = [social[i + d], social[i]];
      return { ...s, social };
    });
  };
  const removeSocial = (i) => { setErrors({}); setV((s) => ({ ...s, social: s.social.filter((_, n) => n !== i) })); };
  const addSocial = () => {
    // Suggest the first network that is not in the list yet
    const next = NETWORKS.find((n) => !v.social.some((x) => x.network === n.key)) || NETWORKS[0];
    setV((s) => ({ ...s, social: [...s.social, { network: next.key, url: '', enabled: true }] }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    Object.entries(LIMITS).forEach(([k, m]) => { if (v[k].length > m) e[k] = `Keep this to ${m} characters or less`; });
    Object.entries(REQUIRED).forEach(([k, msg]) => { if (!v[k].trim()) e[k] = msg; });
    if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = 'Enter a valid phone number, e.g. +91 98765 43210';
    if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
    v.services.forEach((s, i) => {
      if (!s.label.trim()) e[`services.${i}.label`] = 'Enter the service name';
      else if (s.label.trim().length > 60) e[`services.${i}.label`] = 'Keep this to 60 characters or less';
      if (s.link.trim() && !LINK_RE.test(s.link.trim())) e[`services.${i}.link`] = 'Use a link like /services or https://example.com';
    });
    v.social.forEach((x, i) => {
      if (x.url.trim() && !URL_RE.test(x.url.trim())) e[`social.${i}.url`] = 'Use a full link like https://instagram.com/yourpage';
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.footer-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    setBusy(true);
    try {
      const res = await api('admin/footer.php', { method: 'POST', body: v });
      setV(res.data.footer);
      toast('Footer saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const text = (name, label, extra = {}) => (
    <FormField label={label} name={name} value={v[name]} onChange={set} error={errors[name]} maxLength={LIMITS[name]} autoComplete="off" required={name in REQUIRED} {...extra} />
  );

  return (
    <>
      <PageHead title="Footer" subtitle="The dark section at the bottom of every website page." />

      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!v && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}

      {v && (
        <motion.form className="footer-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Logo and tagline</h2>
            <p className="f-hint">The footer logo and the "Designed &amp; Developed by" line are set in <Link to="/admin/access-control/brand">Brand &amp; Credit</Link>.</p>
            {text('tagline', 'Tagline under the logo', { hint: 'Shown in orange, e.g. AMBITION | ACTION | ACCELERATION. Optional.' })}
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Navigation column</h2>
            {text('nav_title', 'Heading')}
            <p className="f-hint">The links in this column are the same as the header menu. Change them in <Link to="/admin/pages/header">Header</Link>.</p>
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Core services column</h2>
            {text('services_title', 'Heading')}
            <p className="f-hint">Up to {MAX_SERVICES} services. A link is optional; without one the name is shown as plain text.</p>
            {v.services.map((s, i) => (
              <div className="menu-row" key={i}>
                <span className="menu-no">{i + 1}</span>
                <FormField label="Service name" name={`sl${i}`} value={s.label} onChange={(e) => setService(i, 'label', e.target.value)} error={errors[`services.${i}.label`]} required maxLength={60} autoComplete="off" />
                <FormField label="Link (optional)" name={`sk${i}`} value={s.link} onChange={(e) => setService(i, 'link', e.target.value)} error={errors[`services.${i}.link`]} maxLength={255} autoComplete="off" placeholder="/services" />
                <div className="menu-btns">
                  <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${s.label || 'service'} up`} title="Move up"><span aria-hidden="true">↑</span></button>
                  <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === v.services.length - 1} aria-label={`Move ${s.label || 'service'} down`} title="Move down"><span aria-hidden="true">↓</span></button>
                  <button type="button" className="icon-btn danger" onClick={() => removeService(i)} aria-label={`Remove ${s.label || 'service'}`} title="Remove"><Icon name="trash" size={18} /></button>
                </div>
              </div>
            ))}
            {v.services.length < MAX_SERVICES && (
              <button type="button" className="adm-btn ghost small" onClick={addService} style={{ justifySelf: 'start' }}><Icon name="plus" size={16} /> Add service</button>
            )}
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Office and leadership column</h2>
            {text('office_title', 'Heading')}
            <div className="email-grid">
              {text('leader', 'Leader name and title', { hint: 'e.g. MD: Name, qualification. Optional.' })}
              {text('phone', 'Phone number', { type: 'tel', placeholder: '+91 98765 43210', hint: 'Optional. Visitors can tap it to call.' })}
              {text('email', 'Email address', { type: 'email', hint: 'Optional. Visitors can tap it to write.' })}
            </div>
            <FormField label="Address" name="address" as="textarea" rows={3} value={v.address} onChange={set} error={errors.address} maxLength={250} hint="Optional. Each line you type shows on a new line." />
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Social media</h2>
            <p className="f-hint">Shown as small icons in the footer. A row with no link, or switched off, is hidden on the website. Up to {MAX_SOCIAL} links.</p>
            {v.social.map((x, i) => (
              <div className="menu-row social-row" key={i}>
                <span className="menu-no"><SocialIcon name={x.network} size={18} /></span>
                <FormField label="Network" name={`sn${i}`} as="select" value={x.network} onChange={(e) => setSocial(i, 'network', e.target.value)}>
                  {NETWORKS.map((n) => <option key={n.key} value={n.key}>{n.label}</option>)}
                </FormField>
                <FormField label="Profile link" name={`su${i}`} value={x.url} onChange={(e) => setSocial(i, 'url', e.target.value)} error={errors[`social.${i}.url`]} maxLength={255} autoComplete="off" type="url" placeholder={`https://${{ x: 'x.com', instagram: 'instagram.com', youtube: 'youtube.com', facebook: 'facebook.com', linkedin: 'linkedin.com' }[x.network]}/yourpage`} />
                <label className="social-on">
                  <input type="checkbox" checked={x.enabled} onChange={(e) => setSocial(i, 'enabled', e.target.checked)} /> Show
                </label>
                <div className="menu-btns">
                  <button type="button" className="icon-btn" onClick={() => moveSocial(i, -1)} disabled={i === 0} aria-label="Move up" title="Move up"><span aria-hidden="true">↑</span></button>
                  <button type="button" className="icon-btn" onClick={() => moveSocial(i, 1)} disabled={i === v.social.length - 1} aria-label="Move down" title="Move down"><span aria-hidden="true">↓</span></button>
                  <button type="button" className="icon-btn danger" onClick={() => removeSocial(i)} aria-label="Remove" title="Remove"><Icon name="trash" size={18} /></button>
                </div>
              </div>
            ))}
            {v.social.length < MAX_SOCIAL && (
              <button type="button" className="adm-btn ghost small" onClick={addSocial} style={{ justifySelf: 'start' }}><Icon name="plus" size={16} /> Add social link</button>
            )}
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Bottom line</h2>
            <div className="email-grid">
              {text('copyright', 'Copyright text', { hint: 'Shown after "© and the year", e.g. AKDELON SOLUTIONS. All rights reserved.' })}
              {text('bottom_tagline', 'Right side text', { hint: 'Optional, e.g. Building Stronger Teams. Growing Together.' })}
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
      )}
    </>
  );
}
