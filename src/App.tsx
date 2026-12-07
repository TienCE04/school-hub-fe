import { lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import type { Role } from './types/auth';

const Layout = lazy(() => import('./components/Layout'));
const Login = lazy(() => import('./pages/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPassword = lazy(() => import('./pages/ResetPasswordPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Semesters = lazy(() => import('./pages/semesters/SemestersPage'));
const Users = lazy(() => import('./pages/users/UsersPage'));
const Classes = lazy(() => import('./pages/classes/ClassesPage'));
const ClassDetails = lazy(() => import('./pages/ClassDetails/ClassDetailsPage'));
const Schedule = lazy(() => import('./pages/schedule/SchedulePage'));
const AdminSchedule = lazy(() => import('./pages/admin-schedule/AdminSchedulePage'));
const Account = lazy(() => import('./pages/AccountPage'));

const RouteLoading = () => (
  <div className="page-loading" role="status" aria-live="polite">
    Đang tải...
  </div>
);

const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { token, user } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const RoleRoute = ({ children, roles }: { children: ReactNode, roles: Role[] }) => {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="account" element={<Account />} />
          <Route
            path="semesters"
            element={<RoleRoute roles={['ADMIN']}><Semesters /></RoleRoute>}
          />
          <Route
            path="users"
            element={<RoleRoute roles={['ADMIN']}><Users /></RoleRoute>}
          />
          <Route
            path="classes"
            element={<RoleRoute roles={['ADMIN', 'TEACHER']}><Classes /></RoleRoute>}
          />
          <Route
            path="admin/schedule"
            element={<RoleRoute roles={['ADMIN']}><AdminSchedule /></RoleRoute>}
          />
          <Route
            path="schedule"
            element={<RoleRoute roles={['TEACHER']}><Schedule /></RoleRoute>}
          />
          <Route
            path="classes/:classCode"
            element={<RoleRoute roles={['ADMIN', 'TEACHER']}><ClassDetails /></RoleRoute>}
          />
        </Route>
      </Routes>
    </Suspense>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
};

export default App;
