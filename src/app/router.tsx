import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth, RoleRoute } from './guards';

const Layout = lazy(() => import('../shared/components/Layout'));
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('../features/auth/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../features/auth/pages/ResetPasswordPage'));
const DashboardPage = lazy(() => import('../features/dashboard/pages/DashboardPage'));
const AccountPage = lazy(() => import('../features/account/pages/AccountPage'));
const SemestersPage = lazy(() => import('../features/semesters/pages/SemestersPage'));
const UsersPage = lazy(() => import('../features/users/pages/UsersPage'));
const ClassesPage = lazy(() => import('../features/classes/pages/ClassesPage'));
const ClassDetailsPage = lazy(() => import('../features/class-details/pages/ClassDetailsPage'));
const SchedulePage = lazy(() => import('../features/schedule/pages/SchedulePage'));
const AdminSchedulePage = lazy(() => import('../features/admin-schedule/pages/AdminSchedulePage'));
const AttendanceConfigPage = lazy(
  () => import('../features/attendance-config/pages/AttendanceConfigPage'),
);

const RouteLoading = () => (
  <div className="page-loading" role="status" aria-live="polite">
    Đang tải...
  </div>
);

export const AppRoutes = () => (
  <Suspense fallback={<RouteLoading />}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route
          path="semesters"
          element={
            <RoleRoute roles={['ADMIN']}>
              <SemestersPage />
            </RoleRoute>
          }
        />
        <Route
          path="users"
          element={
            <RoleRoute roles={['ADMIN']}>
              <UsersPage />
            </RoleRoute>
          }
        />
        <Route
          path="classes"
          element={
            <RoleRoute roles={['ADMIN', 'TEACHER']}>
              <ClassesPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/schedule"
          element={
            <RoleRoute roles={['ADMIN']}>
              <AdminSchedulePage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/attendance-config"
          element={
            <RoleRoute roles={['ADMIN']}>
              <AttendanceConfigPage />
            </RoleRoute>
          }
        />
        <Route
          path="schedule"
          element={
            <RoleRoute roles={['TEACHER']}>
              <SchedulePage />
            </RoleRoute>
          }
        />
        <Route
          path="classes/:classCode"
          element={
            <RoleRoute roles={['ADMIN', 'TEACHER']}>
              <ClassDetailsPage />
            </RoleRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
);
