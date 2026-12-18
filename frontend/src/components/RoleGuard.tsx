import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Props {
  allowedRoles?: string[];
  children: React.ReactNode;
}

export const RoleGuard: React.FC<Props> = ({ allowedRoles, children }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  if (allowedRoles && allowedRoles.length > 0) {
    const ok = user?.roles?.some((r) => allowedRoles.includes(r));
    if (!ok) {
      return (
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-6 font-bold text-red-900">
            Access restricted for your current role ({user?.roles?.join(', ')}).
          </div>
        </div>
      );
    }
  }
  return <>{children}</>;
};
