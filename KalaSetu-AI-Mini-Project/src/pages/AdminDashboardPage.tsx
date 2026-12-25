import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Crown,
  Download,
  KeyRound,
  LogOut,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AdminExportsTab } from '@/components/admin/AdminExportsTab';
import { AdminOverviewTab } from '@/components/admin/AdminOverviewTab';
import { AdminVerificationTab } from '@/components/admin/AdminVerificationTab';
import { ChangePasswordModal } from '@/components/common/ChangePasswordModal';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useGetAdminOverviewQuery } from '@/store/api/adminApi';
import { useLogoutMutation } from '@/store/api/authApi';
import { useAppSelector } from '@/store/hooks';
import { getRoleLabel } from '@/types/auth';

type AdminTab = 'overview' | 'verification' | 'exports';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAppSelector((state) => state.auth.user);

  const rawTab = searchParams.get('tab');
  const activeTab: AdminTab =
    rawTab === 'verification' || rawTab === 'exports' ? rawTab : 'overview';

  const [pendingJumpNonce, setPendingJumpNonce] = useState(0);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const { data: overview, isLoading: isOverviewLoading } = useGetAdminOverviewQuery(undefined, {
    pollingInterval: 60_000,
  });
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  if (!user) return null;

  const pendingCount = overview?.kpis.pendingVerificationArtisans ?? 0;

  const switchTab = (tab: AdminTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'overview') next.delete('tab');
    else next.set('tab', tab);
    setSearchParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToPending = () => {
    setPendingJumpNonce((n) => n + 1);
    switchTab('verification');
  };

  const handleLogout = async () => {
    await logout().unwrap().catch(() => undefined);
    toast.success('Signed out safely');
    navigate('/owner-portal', { replace: true });
  };

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: typeof BarChart3;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Impact Analytics & Overview', icon: BarChart3 },
    {
      id: 'verification',
      label: 'Verification Queue',
      icon: ShieldCheck,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    { id: 'exports', label: 'GeM / ONDC / PDF Exports', icon: Download },
  ];

  return (
    <div className="heritage-mesh relative min-h-screen overflow-x-clip">
      <div className="bg-loom-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-7 lg:py-8">
        {/* Executive Header Bar */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="heritage-mesh-dark flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-5 text-heritage-ivory shadow-xl shadow-indigo-slate/20 ring-1 ring-white/12 sm:px-8"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" aria-label="KalaSetu AI Home">
              <BrandLogo
                variant="light"
                showSubtitle
                subtitle="MoSJE Governance & Impact Portal"
              />
            </Link>
            <div className="hidden border-l border-white/15 pl-4 text-xs sm:block">
              <p className="font-bold text-heritage-ivory">{user.name}</p>
              <span className="mt-0.5 inline-flex rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                {getRoleLabel(user.role)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-heritage-ivory/90 transition hover:bg-white/15"
            >
              <Store className="h-3.5 w-3.5 text-amber-300" />
              Marketplace
            </Link>
            <Link
              to="/artisan"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-heritage-ivory/90 transition hover:bg-white/15"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Studio
            </Link>
            {user.role === 'SUPERADMIN' && (
              <Link
                to="/superadmin"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400/25"
              >
                <Crown className="h-3.5 w-3.5" />
                Owner CMS
              </Link>
            )}
            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-heritage-ivory transition hover:bg-white/15"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Password</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </motion.header>

        {/* Must-change-password notice */}
        {user.mustChangePassword && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ochre-gold/35 bg-amber-50/95 px-5 py-3 text-xs text-amber-950 shadow-xs">
            <span className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0 text-ochre-gold" />
              Security notice: Please update your temporary password before continuing.
            </span>
            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="cursor-pointer rounded-full bg-ochre-gold px-3.5 py-1 font-bold text-white hover:bg-amber-700"
            >
              Update Now
            </button>
          </div>
        )}

        {/* Executive Tabs */}
        <nav
          aria-label="MoSJE Admin tabs"
          className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-slate/10 bg-white/75 p-1.5 shadow-xs backdrop-blur-md"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:flex-initial ${
                  active
                    ? 'bg-indigo-slate text-heritage-ivory shadow-sm'
                    : 'text-crisp-ink/75 hover:bg-warm-sand hover:text-indigo-slate'
                }`}
              >
                <tab.icon className={`h-4 w-4 ${active ? 'text-amber-300' : 'text-royal-terracotta'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      active ? 'bg-royal-terracotta text-white' : 'bg-ochre-gold/15 text-ochre-gold'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Panel */}
        <main className="mt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`admin-${activeTab}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {activeTab === 'overview' && (
                <AdminOverviewTab
                  overview={overview}
                  isLoading={isOverviewLoading}
                  onJumpToPending={handleJumpToPending}
                />
              )}
              {activeTab === 'verification' && (
                <AdminVerificationTab
                  initialVerified={pendingJumpNonce > 0 ? 'UNVERIFIED' : 'ALL'}
                  filterNonce={pendingJumpNonce}
                />
              )}
              {activeTab === 'exports' && <AdminExportsTab overview={overview} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="mt-12 text-center text-xs text-crisp-ink/55">
          KalaSetu AI · Ministry of Social Justice &amp; Empowerment (PS-26090) · Governance Console
        </footer>
      </div>

      <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />
    </div>
  );
}
