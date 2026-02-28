import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyWorkPage from './pages/MyWorkPage';
import ProjectPage from './pages/ProjectPage';
import DashboardPage from './pages/DashboardPage';
import ProjectDocsPage from './pages/ProjectDocsPage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import DebugPage from './pages/DebugPage';
import AppShell from './components/layout/AppShell';
import { useWorkspace } from './hooks/useWorkspace';
import ToastContainer from './components/notifications/ToastContainer';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  // ensure workspace data is fetched whenever a protected route mounts
  useWorkspace();

  if (!token) return <Navigate to="/login" replace />;
  // wrap protected content in AppShell so sidebar + topbar always render
  return <AppShell>{children}</AppShell>;
}

function RootRoute() {
  const token = useAuthStore((s) => s.token);
  return token ? <Navigate to="/my-work" replace /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/debug" element={<DebugPage />} />
        <Route path="/" element={<RootRoute />} />
        <Route path="/my-work" element={<ProtectedRoute><MyWorkPage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/project/:projectId" element={<ProtectedRoute><ProjectPage /></ProtectedRoute>} />
        <Route path="/project/:projectId/docs" element={<ProtectedRoute><ProjectDocsPage /></ProtectedRoute>} />
        <Route path="/project/:projectId/docs/:docId" element={<ProtectedRoute><ProjectDocsPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
