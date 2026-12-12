// Shows the page only if the role can View this menu, else the "Access denied" page.
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { firstAllowedPath } from './config/menu';
import AccessDenied from './pages/AccessDenied';

// goToAllowed: on the home page, send the user to the first page they may open
export default function RequirePermission({ menu, goToAllowed = false, children }) {
  const { can } = useAuth();
  if (can(menu, 'view')) return children;

  const next = goToAllowed ? firstAllowedPath(can) : null;
  return next ? <Navigate to={next} replace /> : <AccessDenied />;
}
