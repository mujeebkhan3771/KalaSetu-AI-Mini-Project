import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { getRoleHomePath, type UserRole } from '@/types/auth';

interface ProtectedRouteProps {
  allowedRoles?: readonly UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const location = useLocation();
  const { user, accessToken } = useAppSelector((state) => state.auth);

  if (!user || !accessToken) {
    const isGovernanceRoute =
      location.pathname.startsWith('/superadmin') || location.pathname.startsWith('/admin');
    return (
      <Navigate
        to={isGovernanceRoute ? '/owner-portal' : '/login'}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <>{children}</>;
}
