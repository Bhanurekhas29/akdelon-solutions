// All /admin/* routes live here. Each page is guarded by its menu key.
import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './ProtectedRoute';
import RequirePermission from './RequirePermission';
import AdminLayout from './layout/AdminLayout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Enquiries from './pages/Enquiries';
import Users from './pages/Users';
import Brand from './pages/Brand';
import Seo from './pages/Seo';
import Header from './pages/Header';
import Footer from './pages/Footer';
import HomeAdmin from './pages/HomeAdmin';
import AboutAdmin from './pages/AboutAdmin';
import ServicesAdmin from './pages/ServicesAdmin';
import CtaAdmin from './pages/CtaAdmin';
import FloatingAdmin from './pages/FloatingAdmin';
import EmailSettings from './pages/EmailSettings';
import '../styles/admin.css';
import '../styles/admin-layout.css';
import '../styles/admin-pages.css';
import '../styles/admin-dashboard.css';

// One browser tab title for every admin page
function TabTitle() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Akdelon Solutions | Admin';
    return () => { document.title = previous; }; // restore when leaving admin
  }, []);

  return null;
}

// Wraps a page with its permission check
const guard = (menu, page, extra) => <RequirePermission menu={menu} {...extra}>{page}</RequirePermission>;

export default function AdminRoutes() {
  return (
    <AuthProvider>
      <ToastProvider>
        <TabTitle />
        <Routes>
          {/* Public admin pages */}
          <Route path="login" element={<Login />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />

          {/* Logged in pages share the sidebar + topbar */}
          <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={guard('dashboard', <Dashboard />, { goToAllowed: true })} />
            <Route path="enquiries" element={guard('enquiries', <Enquiries />)} />
            <Route path="pages/header" element={guard('header', <Header />)} />
            <Route path="pages/home" element={guard('home', <HomeAdmin />)} />
            <Route path="pages/about" element={guard('about', <AboutAdmin />)} />
            <Route path="pages/services" element={guard('services', <ServicesAdmin />)} />
            <Route path="pages/cta" element={guard('cta', <CtaAdmin />)} />
            <Route path="pages/floating" element={guard('floating', <FloatingAdmin />)} />
            <Route path="pages/footer" element={guard('footer', <Footer />)} />
            <Route path="access-control/users" element={guard('users', <Users />)} />
            <Route path="access-control/brand" element={guard('brand', <Brand />)} />
            <Route path="access-control/seo" element={guard('seo', <Seo />)} />
            <Route path="access-control/email" element={guard('email', <EmailSettings />)} />
          </Route>

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
