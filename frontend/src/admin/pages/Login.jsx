import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AuthLayout from '../components/AuthLayout';
import Field from '../components/Field';
import { useAuth } from '../AuthContext';
import { fadeUp } from '../../utils/animations';

export default function Login() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState('');
  const [shake, setShake] = useState({}); // animation target, replaced on each error
  const [busy, setBusy] = useState(false);

  // Already logged in? Go to the dashboard.
  if (!loading && admin) return <Navigate to="/admin" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.login, form.password);
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (err) {
      setError(err.message);
      setShake({ x: [0, -10, 10, -8, 8, 0], transition: { duration: 0.4 } });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to your admin panel to continue.">
      <motion.form variants={fadeUp} onSubmit={submit} className="auth-form">
        {/* Inner wrapper shakes when login fails */}
        <motion.div animate={shake} className="auth-form">
          <Field icon="user" label="Username or email" name="login" autoComplete="username" value={form.login} onChange={change} required />
          <Field icon="lock" label="Password" type="password" name="password" autoComplete="current-password" value={form.password} onChange={change} required />

          <div className="auth-row">
            <Link to="/admin/forgot-password" className="auth-link">Forgot password?</Link>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div className="auth-alert error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button className="auth-btn" type="submit" disabled={busy} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            {busy ? <span className="spinner" /> : 'Log in'}
          </motion.button>
        </motion.div>
      </motion.form>
    </AuthLayout>
  );
}
