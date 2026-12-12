// Pages > Floating Icons: WhatsApp, call and email buttons that float on every page of the website.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import PageHead from '../components/PageHead';
import FormField from '../components/FormField';
import { useToast } from '../components/Toast';

const PHONE_HINT = 'Include the country code, e.g. +91 95140 82675.';

export default function FloatingAdmin() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('floating', 'edit');

  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('admin/floating.php').then((res) => setV(res.data.floating)).catch((err) => setLoadError(err.message));
  }, []);

  // group = whatsapp | call | email
  const setIn = (group, field, value) => {
    setV((s) => ({ ...s, [group]: { ...s[group], [field]: value } }));
    setErrors((s) => ({ ...s, [`${group}.${field}`]: '' }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    const phone = (key, val, on) => {
      const d = val.replace(/\D/g, '');
      if (!val.trim()) { if (on) e[key] = 'Enter the number'; return; }
      if (!/^\+?[0-9][0-9 -]*$/.test(val.trim()) || d.length < 10 || d.length > 15) e[key] = 'Enter a valid number with the country code, e.g. +91 95140 82675';
    };
    phone('whatsapp.number', v.whatsapp.number, v.whatsapp.enabled);
    phone('call.number', v.call.number, v.call.enabled);
    if (v.whatsapp.intro.length > 300) e['whatsapp.intro'] = 'Keep this to 300 characters or less';
    const m = v.email.address.trim();
    if (!m) { if (v.email.enabled) e['email.address'] = 'Enter the email address'; }
    else if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(m) || m.length > 150) e['email.address'] = 'Enter a valid email address';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.floating-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    setBusy(true);
    try {
      const res = await api('admin/floating.php', { method: 'POST', body: v });
      setV(res.data.floating);
      toast('Floating Icons saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const check = (checked, onChange, text) => (
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{text}</span>
    </label>
  );

  return (
    <>
      <PageHead title="Floating Icons" subtitle="Round WhatsApp, call and email buttons that stay on the corner of every page of the website." />
      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!v && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}
      {v && (
        <motion.form className="floating-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">General</h2>
            {check(v.show, (c) => setV((s) => ({ ...s, show: c })), 'Show the floating icons on the website')}
            <FormField label="Side of the screen" name="position" as="select" value={v.position} onChange={(e) => setV((s) => ({ ...s, position: e.target.value }))}>
              <option value="right">Right</option>
              <option value="left">Left</option>
            </FormField>
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">WhatsApp</h2>
            {check(v.whatsapp.enabled, (c) => setIn('whatsapp', 'enabled', c), 'Show the WhatsApp button')}
            <FormField label="WhatsApp number" name="wa_number" value={v.whatsapp.number} onChange={(e) => setIn('whatsapp', 'number', e.target.value)} error={errors['whatsapp.number']} maxLength={30} autoComplete="off" hint={PHONE_HINT} />
            <FormField label="Intro message" name="wa_intro" as="textarea" rows={3} value={v.whatsapp.intro} onChange={(e) => setIn('whatsapp', 'intro', e.target.value)} error={errors['whatsapp.intro']} maxLength={300} hint={`Already typed in the visitor's WhatsApp message box when they click the button; they can edit it before sending. ${v.whatsapp.intro.length} / 300`} />
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Call</h2>
            {check(v.call.enabled, (c) => setIn('call', 'enabled', c), 'Show the call button (with the ringing effect)')}
            <FormField label="Phone number" name="call_number" value={v.call.number} onChange={(e) => setIn('call', 'number', e.target.value)} error={errors['call.number']} maxLength={30} autoComplete="off" hint={PHONE_HINT} />
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Email</h2>
            {check(v.email.enabled, (c) => setIn('email', 'enabled', c), 'Show the email button')}
            <FormField label="Email address" name="mail_address" type="email" value={v.email.address} onChange={(e) => setIn('email', 'address', e.target.value)} error={errors['email.address']} maxLength={150} autoComplete="off" />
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
