import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { getRoleHomePath } from '@/types/auth';
import { getSafeRedirectPath } from '@/utils/format';

export function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const { user, accessToken } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (user && accessToken) {
    const stateFrom = (location.state as { from?: string } | null)?.from;
    const queryRedirect = new URLSearchParams(location.search).get('redirect');
    const candidate = getSafeRedirectPath(stateFrom || queryRedirect);
    const target =
      candidate && candidate !== location.pathname ? candidate : getRoleHomePath(user.role);
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
