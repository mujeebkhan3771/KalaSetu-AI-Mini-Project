import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthBootstrapper } from '@/components/auth/AuthBootstrapper';
import { GuestOnlyRoute } from '@/components/auth/GuestOnlyRoute';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { LanguageProvider } from '@/context/LanguageContext';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';

const ArtisanWorkspacePage = lazy(() => import('@/pages/ArtisanWorkspacePage'));
const SuperadminDashboardPage = lazy(() => import('@/pages/SuperadminDashboardPage'));
const AdminDashboardPage = lazy(() => import('@/pages/AdminDashboardPage'));
const MarketplacePage = lazy(() => import('@/pages/MarketplacePage'));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
const OwnerPortalLoginPage = lazy(() => import('@/pages/OwnerPortalLoginPage'));

function WorkspaceLoader() {
  return (
    <div className="heritage-mesh flex min-h-screen items-center justify-center px-6">
      <div className="glass-heritage flex flex-col items-center gap-4 rounded-3xl px-10 py-9 text-center">
        <BrandLogo variant="dark" size="lg" />
        <p className="text-xs font-medium text-indigo-slate/65">Loading workspace…</p>
        <div className="h-1.5 w-36 overflow-hidden rounded-full bg-indigo-slate/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-royal-terracotta via-ochre-gold to-emerald-trust" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthBootstrapper>
        <Suspense fallback={<WorkspaceLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />

            <Route
              path="/login"
              element={
                <GuestOnlyRoute>
                  <LoginPage />
                </GuestOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestOnlyRoute>
                  <RegisterPage />
                </GuestOnlyRoute>
              }
            />
            <Route
              path="/owner-portal"
              element={
                <GuestOnlyRoute>
                  <OwnerPortalLoginPage />
                </GuestOnlyRoute>
              }
            />

            <Route
              path="/superadmin"
              element={
                <ProtectedRoute allowedRoles={['SUPERADMIN']}>
                  <SuperadminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'SUPERADMIN']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan"
              element={
                <ProtectedRoute allowedRoles={['ARTISAN', 'ADMIN', 'SUPERADMIN']}>
                  <ArtisanWorkspacePage />
                </ProtectedRoute>
              }
            />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/marketplace/:id" element={<ProductDetailPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AuthBootstrapper>
    </LanguageProvider>
  );
}
