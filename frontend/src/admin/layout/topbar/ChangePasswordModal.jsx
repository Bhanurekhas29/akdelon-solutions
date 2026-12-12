// Popup: Current, New and Confirm password.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Modal from './Modal';
import Icon from './icons';
import Field from '../../components/Field';
import { api } from '../../../utils/api';

// Same rules as the backend
function validate(v) {
  const e = {};
  if (!v.current_password) e.current_password = 'Enter your current password';

  if (!v.new_password) e.new_password = 'Enter a new password';
  else if (v.new_password.length < 8) e.new_password = 'Password must be at least 8 characters';
  else if (v.new_password.length > 72) e.new_password = 'Password must be 72 characters or less';
  else if (v.new_password === v.current_password) e.new_password = 'New password must be different from the current one';

  if (!v.confirm_password) e.confirm_password = 'Confirm your new password';
  else if (v.confirm_password !== v.new_password) e.confirm_password = 'Passwords do not match';
  return e;
}

const fields = [
  { name: 'current_password', label: 'Current password', auto: 'current-password' },
  { name: 'new_password', label: 'New password', auto: 'new-password' },
  { name: 'confirm_password', label: 'Confirm password', auto: 'new-password' },
];

export default function ChangePasswordModal({ onClose, returnFocusRef }) {
  const [values, setValues] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (name) => (e) => {
    setValues({ ...values, [name]: e.target.value });
    if (errors[name]) setErrors({ ...errors, [name]: '' }); // clear while typing
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      // Move focus to the first field with an error
      const firstBad = fields.find((f) => found[f.name]);
      document.getElementById(`cp-${firstBad.name}`)?.focus();
      return;
    }

    setBusy(true);
    try {
      await api('admin/change_password.php', { method: 'POST', body: values });
      setDone(true);
      timer.current = setTimeout(onClose, 1600);
    } catch (err) {
      if (err.errors) setErrors(err.errors); // errors from the server
      else setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Change password" onClose={onClose} busy={busy} returnFocusRef={returnFocusRef}>
      {done ? (
        <div className="adm-success" role="status">
          <motion.span className="adm-success-icon" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
            <Icon name="check" size={28} />
          </motion.span>
          <p>Your password has been changed.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="adm-form">
          {fields.map((f, i) => (
            <div key={f.name} className="adm-field">
              <Field
                icon="lock"
                label={f.label}
                type="password"
                id={`cp-${f.name}`}
                name={f.name}
                autoComplete={f.auto}
                value={values[f.name]}
                onChange={change(f.name)}
                aria-invalid={errors[f.name] ? 'true' : 'false'}
                aria-describedby={errors[f.name] ? `cp-err-${f.name}` : undefined}
                data-autofocus={i === 0 ? '' : undefined}
              />
              {errors[f.name] && (
                <p className="field-error" id={`cp-err-${f.name}`} role="alert">{errors[f.name]}</p>
              )}
            </div>
          ))}

          {formError && <div className="auth-alert error" role="alert">{formError}</div>}

          <div className="adm-actions">
            <button type="button" className="adm-btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="adm-btn primary" disabled={busy}>
              {busy ? <span className="spinner" aria-label="Saving" /> : 'Change password'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
