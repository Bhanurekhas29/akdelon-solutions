// Access Control > Email Settings: SMTP details for Gmail, Hostinger or another mail server.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import FormField from '../components/FormField';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';

// Ready-made server details; picking one fills the fields
const PROVIDERS = {
  gmail: {
    label: 'Gmail',
    host: 'smtp.gmail.com', port: 587, encryption: 'tls',
    help: 'Use your full Gmail address as the email ID. For the password use a Google App Password (Google Account > Security > 2-Step Verification > App passwords), not your normal password.',
  },
  hostinger: {
    label: 'Hostinger',
    host: 'smtp.hostinger.com', port: 465, encryption: 'ssl',
    help: 'Use the full email address created in Hostinger (e.g. info@yourdomain.com) as the email ID, with that mailbox password.',
  },
  custom: { label: 'Other', host: '', port: 587, encryption: 'tls', help: 'Enter the SMTP details given by your mail provider.' },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export default function EmailSettings() {
  const { can, admin } = useAuth();
  const toast = useToast();
  const canEdit = can('email', 'edit');

  const [v, setV] = useState(null);
  const [hasPassword, setHasPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [testTo, setTestTo] = useState(admin?.email || '');
  const [testErr, setTestErr] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { ok, text }

  const fill = (e) => {
    setHasPassword(e.has_password);
    setV({ ...e, password: '' }); // the saved password is never sent back
  };

  useEffect(() => {
    api('admin/email_settings.php').then((res) => fill(res.data.email)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (e) => {
    setV((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
  };

  const chooseProvider = (e) => {
    const key = e.target.value;
    const p = PROVIDERS[key];
    setV((s) => (key === 'custom' ? { ...s, provider: key } : { ...s, provider: key, host: p.host, port: p.port, encryption: p.encryption }));
    setErrors({});
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    const host = v.host.trim();
    const port = Number(v.port);
    if (host && !/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/i.test(host)) e.host = 'Enter a valid server name, e.g. smtp.gmail.com';
    if (v.port !== '' && (!Number.isInteger(port) || port < 1 || port > 65535)) e.port = 'Enter a port between 1 and 65535';
    ['from_email', 'reply_to', 'notify_to'].forEach((f) => {
      if (v[f].trim() && !EMAIL_RE.test(v[f].trim())) e[f] = 'Enter a valid email address';
    });
    if (v.username.trim() && v.provider !== 'custom' && !EMAIL_RE.test(v.username.trim())) e.username = 'Enter a valid email ID';
    if (v.from_name.length > 100) e.from_name = 'Keep this to 100 characters or less';
    if (v.enabled) {
      if (!host) e.host ||= 'Enter the mail server';
      if (!v.port) e.port ||= 'Enter the port';
      if (!v.username.trim()) e.username = 'Enter the email ID';
      if (!v.password && !hasPassword) e.password = 'Enter the password';
      if (!v.from_email.trim()) e.from_email ||= 'Enter the from email';
      if (!v.from_name.trim()) e.from_name ||= 'Enter the from name';
    }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.email-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    setBusy(true);
    try {
      const res = await api('admin/email_settings.php', { method: 'POST', body: { ...v, port: Number(v.port) } });
      fill(res.data.email);
      toast('Email settings saved');
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  // Sends a test email with the SAVED settings
  const sendTest = async () => {
    setTestResult(null);
    const to = testTo.trim();
    const msg = !to ? 'Enter the email address to send the test to' : !EMAIL_RE.test(to) ? 'Enter a valid email address' : '';
    setTestErr(msg);
    if (msg) return;
    setTesting(true);
    try {
      await api('admin/email_test.php', { method: 'POST', body: { to } });
      setTestResult({ ok: true, text: `Test email sent to ${to}. Check the inbox (and spam folder).` });
      toast('Test email sent');
    } catch (err) {
      setTestResult({ ok: false, text: err.errors?.to || err.message });
    } finally {
      setTesting(false);
    }
  };

  const provider = v && PROVIDERS[v.provider];

  return (
    <>
      <PageHead title="Email Settings" subtitle="The mail account your website uses to send emails." />

      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!v && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}

      {v && (
        <motion.form className="email-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Mail server</h2>
            <label className="check-row">
              <input type="checkbox" checked={v.enabled} onChange={(e) => { setV((s) => ({ ...s, enabled: e.target.checked })); setErrors({}); }} />
              <span>Send emails from the website</span>
            </label>
            <p className="f-hint">For future enhancement. The admin panel does not send any emails yet.</p>

            <FormField label="Provider" name="provider" as="select" value={v.provider} onChange={chooseProvider} error={errors.provider}>
              {Object.entries(PROVIDERS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
            </FormField>
            <p className="notice info">{provider.help}</p>

            <div className="email-grid">
              <FormField label="SMTP host" name="host" value={v.host} onChange={set} error={errors.host} required={v.enabled} autoComplete="off" />
              <FormField label="Port" name="port" type="number" value={v.port} onChange={set} error={errors.port} required={v.enabled} min={1} max={65535} />
              <FormField label="Encryption" name="encryption" as="select" value={v.encryption} onChange={set} error={errors.encryption}>
                <option value="tls">TLS (STARTTLS, usually port 587)</option>
                <option value="ssl">SSL (usually port 465)</option>
                <option value="none">None</option>
              </FormField>
              <FormField label="Email ID" name="username" value={v.username} onChange={set} error={errors.username} required={v.enabled} autoComplete="off" maxLength={150} />
              <FormField label="Password" name="password" type="password" value={v.password} onChange={set} error={errors.password} required={v.enabled && !hasPassword}
                autoComplete="new-password" placeholder={hasPassword ? 'Saved. Leave empty to keep it' : ''} maxLength={200}
                hint={hasPassword ? 'A password is saved (stored encrypted). Type a new one only to change it.' : 'Stored encrypted.'} />
            </div>
          </fieldset>

          <fieldset className="panel" disabled={!canEdit || busy}>
            <h2 className="panel-title">Sender</h2>
            <div className="email-grid">
              <FormField label="From name" name="from_name" value={v.from_name} onChange={set} error={errors.from_name} required={v.enabled} maxLength={100} autoComplete="off" hint="Shown as the sender, e.g. Akdelon Solutions." />
              <FormField label="From email" name="from_email" type="email" value={v.from_email} onChange={set} error={errors.from_email} required={v.enabled} maxLength={150} autoComplete="off" hint="Usually the same as the email ID." />
              <FormField label="Reply-to email (optional)" name="reply_to" type="email" value={v.reply_to} onChange={set} error={errors.reply_to} maxLength={150} autoComplete="off" />
              <FormField label="Send new enquiries to (optional)" name="notify_to" type="email" value={v.notify_to} onChange={set} error={errors.notify_to} maxLength={150} autoComplete="off" hint="Who gets an email when someone fills the contact form." />
            </div>
          </fieldset>

          {canEdit && (
            <fieldset className="panel" disabled={busy}>
              <h2 className="panel-title">Test email</h2>
              <p className="f-hint">Use this to check that your email ID and password work. It sends one sample message using the settings you have <strong>saved</strong>, so save your changes first. Nothing else is sent.</p>
              <div className="test-row">
                <FormField label="Send test to" name="test_to" type="email" value={testTo} onChange={(e) => { setTestTo(e.target.value); setTestErr(''); setTestResult(null); }} error={testErr} maxLength={150} autoComplete="off" hint="The sample message goes to this address. Check the spam folder if it does not arrive." />
                <button type="button" className="adm-btn ghost" onClick={sendTest} disabled={testing}>
                  {testing ? <span className="spinner dark" aria-label="Sending" /> : 'Send test email'}
                </button>
              </div>
              {testResult && <p className={testResult.ok ? 'notice info' : 'form-alert'} role="status">{testResult.text}</p>}
            </fieldset>
          )}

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
