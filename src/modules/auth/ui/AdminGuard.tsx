import { Navigate } from 'react-router-dom';
import { useAuth } from '../application/AuthContext';
import { type ReactNode } from 'react';

export const AdminGuard = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
