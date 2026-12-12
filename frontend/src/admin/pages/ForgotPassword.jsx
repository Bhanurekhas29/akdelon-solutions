import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { api } from '../../utils/api';
import { fadeUp } from '../../utils/animations';

export default function ForgotPassword() {
  const [login, setLogin] = useState('');
  const [result, setResult] = useState(null); // server reply after sending
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api('admin/forgot_password.php', { method: 'POST', body: { login } });
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your username or email and we will send you a reset link.">
      <motion.form variants={fadeUp} onSubmit={submit} className="auth-form">
        <Field icon="user" label="Username or email" name="login" value={login} onChange={(e) => setLogin(e.target.value)} required />

        <AnimatePresence>
          {error && (
            <motion.div className="auth-alert error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              {error}
            </motion.div>
          )}
          {result && (
            <motion.div className="auth-alert success" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
              {result.message}
              {/* Only shown while developing locally (no mail server) */}
              {result.dev_reset_link && (
                <p className="dev-link">
                  Dev mode: <a href={result.dev_reset_link}>open reset link</a>
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button className="auth-btn" type="submit" disabled={busy} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          {busy ? <span className="spinner" /> : 'Send reset link'}
        </motion.button>

        <p className="auth-back"><Link to="/admin/login" className="auth-link">&larr; Back to login</Link></p>
      </motion.form>
    </AuthLayout>
  );
}
