import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Semesters from './pages/Semesters';
import Users from './pages/Users';
import Classes from './pages/Classes';
import ClassDetails from './pages/ClassDetails';
import Schedule from './pages/Schedule';
import AdminSchedule from './pages/AdminSchedule';

const PrivateRoute = ({ children, roles }: { children: React.ReactNode, roles?: string[] }) => {
  const { token, user } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route
          path="semesters"
          element={<PrivateRoute roles={['ADMIN']}><Semesters /></PrivateRoute>}
        />
        <Route
          path="users"
          element={<PrivateRoute roles={['ADMIN']}><Users /></PrivateRoute>}
        />
        <Route
          path="classes"
          element={<PrivateRoute roles={['ADMIN', 'TEACHER']}><Classes /></PrivateRoute>}
        />
        <Route
          path="admin/schedule"
          element={<PrivateRoute roles={['ADMIN']}><AdminSchedule /></PrivateRoute>}
        />
        <Route
          path="schedule"
          element={<PrivateRoute roles={['TEACHER']}><Schedule /></PrivateRoute>}
        />
        <Route
          path="classes/:classCode"
          element={<PrivateRoute roles={['ADMIN', 'TEACHER']}><ClassDetails /></PrivateRoute>}
        />
      </Route>
    </Routes>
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
