// Friendly page for URLs this role is not allowed to use.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../AuthContext';
import { firstAllowedPath } from '../config/menu';
import Icon from '../layout/topbar/icons';

export default function AccessDenied() {
  const { can } = useAuth();
  const home = firstAllowedPath(can);

  return (
    <motion.div className="denied" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="denied-icon"><Icon name="ban" size={34} /></div>
      <h1>Access denied</h1>
      <p>You do not have permission to open this page. If you think this is a mistake, please ask a Super Admin to update your access.</p>
      {home ? <Link to={home} className="adm-btn primary">Go to an allowed page</Link> : <p className="denied-note">You have no pages yet.</p>}
    </motion.div>
  );
}
