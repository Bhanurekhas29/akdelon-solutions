import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { api } from '../../utils/api';
import { fadeUp } from '../../utils/animations';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      const res = await api('admin/reset_password.php', { method: 'POST', body: { token, password: form.password } });
      setDone(res.data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password with at least 8 characters.">
      <motion.form variants={fadeUp} onSubmit={submit} className="auth-form">
        {!done && (
          <>
            <Field icon="lock" label="New password" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <Field icon="lock" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
          </>
        )}

        <AnimatePresence>
          {error && (
            <motion.div className="auth-alert error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              {error}
            </motion.div>
          )}
          {done && (
            <motion.div className="auth-alert success" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
              {done}
            </motion.div>
          )}
        </AnimatePresence>

        {!done && (
          <motion.button className="auth-btn" type="submit" disabled={busy} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            {busy ? <span className="spinner" /> : 'Update password'}
          </motion.button>
        )}
        <p className="auth-back"><Link to="/admin/login" className="auth-link">&larr; Back to login</Link></p>
      </motion.form>
    </AuthLayout>
  );
}
