import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/context/authContext';
import type { Role } from '../shared/types/auth';

export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { token, user } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const RoleRoute = ({
  children,
  roles,
}: {
  children: ReactNode;
  roles: Role[];
}) => {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
