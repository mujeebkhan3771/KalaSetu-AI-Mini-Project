import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  IndianRupee,
  KeyRound,
  Loader2,
  LogOut,
  Palette,
  Pencil,
  Plus,
  Save,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ChangePasswordModal } from '@/components/common/ChangePasswordModal';
import { AccountFormModal } from '@/components/superadmin/AccountFormModal';
import { BenchmarkFormModal } from '@/components/superadmin/BenchmarkFormModal';
import { ConfirmDeleteModal } from '@/components/common/ConfirmDeleteModal';
import { ResetPasswordModal } from '@/components/superadmin/ResetPasswordModal';
import {
  useChangePasswordMutation,
  useLogoutMutation,
  useUpdateProfileMutation,
} from '@/store/api/authApi';
import {
  useDeleteSuperadminBenchmarkMutation,
  useDeleteSuperadminUserMutation,
  useGetSuperadminBenchmarksQuery,
  useGetSuperadminUsersQuery,
  useUpdateSuperadminUserMutation,
} from '@/store/api/superadminApi';
import { useAppSelector } from '@/store/hooks';
import { type AuthUser, type CraftBenchmark, getRoleLabel, type UserRole } from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';

type ActiveTab = 'accounts' | 'benchmarks' | 'security';
type RoleFilter = 'ALL' | UserRole;
type StatusFilter = 'ALL' | 'ACTIVE' | 'SUSPENDED';
type VerifiedFilter = 'ALL' | 'VERIFIED' | 'UNVERIFIED';

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  SUPERADMIN: 'bg-amber-500/15 text-amber-800 border-amber-500/35',
  ADMIN: 'bg-indigo-slate text-heritage-ivory border-indigo-slate',
  ARTISAN: 'bg-royal-terracotta/12 text-royal-terracotta-deep border-royal-terracotta/25',
  BUYER: 'bg-emerald-trust/12 text-emerald-trust border-emerald-trust/25',
};

function formatLastLogin(iso: string | null): string {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Never';
  return date.toLocaleDateString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatInr(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

export default function SuperadminDashboardPage() {
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.auth.user);

  const [activeTab, setActiveTab] = useState<ActiveTab>('accounts');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [verifiedFilter, setVerifiedFilter] = useState<VerifiedFilter>('ALL');
  const [page, setPage] = useState(1);

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AuthUser | null>(null);
  const [resetTarget, setResetTarget] = useState<AuthUser | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<AuthUser | null>(null);

  const [benchmarkModalOpen, setBenchmarkModalOpen] = useState(false);
  const [editingBenchmark, setEditingBenchmark] = useState<CraftBenchmark | null>(null);
  const [deleteBenchmarkTarget, setDeleteBenchmarkTarget] = useState<CraftBenchmark | null>(null);

  const [headerPasswordModalOpen, setHeaderPasswordModalOpen] = useState(false);

  // Owner Profile & Security tab state
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!currentUser) return;
    setOwnerName(currentUser.name);
    setOwnerPhone(currentUser.phone);
    setOwnerEmail(currentUser.email ?? '');
  }, [currentUser]);

  const {
    data: usersData,
    isLoading: isUsersLoading,
    isFetching: isUsersFetching,
  } = useGetSuperadminUsersQuery({
    search: debouncedSearch || undefined,
    role: roleFilter,
    status: statusFilter,
    verified: verifiedFilter,
    page,
    limit: 12,
  });

  const { data: benchmarksData, isLoading: isBenchmarksLoading } =
    useGetSuperadminBenchmarksQuery();

  const [updateUser] = useUpdateSuperadminUserMutation();
  const [deleteUser, { isLoading: isDeletingUser }] = useDeleteSuperadminUserMutation();
  const [deleteBenchmark, { isLoading: isDeletingBenchmark }] =
    useDeleteSuperadminBenchmarkMutation();
  const [updateProfile, { isLoading: isSavingProfile }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  if (!currentUser) return null;

  const stats = usersData?.stats;
  const users = usersData?.users ?? [];
  const pagination = usersData?.pagination;
  const benchmarks = benchmarksData?.benchmarks ?? [];

  const handleToggleVerified = async (user: AuthUser) => {
    try {
      await updateUser({ id: user.id, body: { isVerified: !user.isVerified } }).unwrap();
      toast.success(
        !user.isVerified ? `${user.name} marked verified` : `${user.name} marked unverified`,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update verification'));
    }
  };

  const handleToggleActive = async (user: AuthUser) => {
    try {
      await updateUser({ id: user.id, body: { isActive: !user.isActive } }).unwrap();
      toast.success(
        !user.isActive
          ? `${user.name} reactivated`
          : `${user.name} suspended (active sessions revoked)`,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update status'));
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    try {
      await deleteUser(deleteUserTarget.id).unwrap();
      toast.success(`Deleted ${deleteUserTarget.name}`);
      setDeleteUserTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete user'));
    }
  };

  const handleConfirmDeleteBenchmark = async () => {
    if (!deleteBenchmarkTarget) return;
    try {
      await deleteBenchmark(deleteBenchmarkTarget.id).unwrap();
      toast.success(`Deleted ${deleteBenchmarkTarget.craftCategory}`);
      setDeleteBenchmarkTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete benchmark'));
    }
  };

  const handleSaveOwnerProfile = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await updateProfile({
        name: ownerName.trim(),
        phone: ownerPhone.trim(),
        email: ownerEmail.trim(),
      }).unwrap();
      toast.success('Owner profile updated');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update profile'));
    }
  };

  const handleOwnerPasswordChange = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }
    try {
      await changePassword({ currentPassword, newPassword }).unwrap();
      toast.success('Owner password updated', {
        description: 'Refresh token rotated securely.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update password'));
    }
  };

  const handleLogout = async () => {
    await logout().unwrap().catch(() => undefined);
    toast.success('Signed out of Owner Console');
    navigate('/owner-portal', { replace: true });
  };

  const kpiCards = [
    {
      label: 'Total Accounts',
      value: stats?.total ?? 0,
      icon: Users,
      tone: 'bg-indigo-slate text-heritage-ivory',
    },
    {
      label: 'Artisans',
      value: stats?.artisans ?? 0,
      icon: Palette,
      tone: 'bg-royal-terracotta/12 text-royal-terracotta',
    },
    {
      label: 'B2B Buyers',
      value: stats?.buyers ?? 0,
      icon: Building2,
      tone: 'bg-emerald-trust/12 text-emerald-trust',
    },
    {
      label: 'MoSJE Admins',
      value: stats?.admins ?? 0,
      icon: Shield,
      tone: 'bg-indigo-slate/10 text-indigo-slate',
    },
    {
      label: 'Pending Verify',
      value: stats?.unverified ?? 0,
      icon: Clock,
      tone: 'bg-ochre-gold/14 text-ochre-gold',
    },
    {
      label: 'Craft Benchmarks',
      value: benchmarks.length,
      icon: IndianRupee,
      tone: 'bg-amber-500/15 text-amber-800',
    },
  ];

  const rolePills: Array<{ value: RoleFilter; label: string }> = [
    { value: 'ALL', label: 'All' },
    { value: 'ARTISAN', label: 'Artisan' },
    { value: 'BUYER', label: 'Buyer' },
    { value: 'ADMIN', label: 'Admin' },
    { value: 'SUPERADMIN', label: 'Superadmin' },
  ];

  return (
    <div className="heritage-mesh relative min-h-screen overflow-x-clip">
      <div className="loom-grid-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-7 lg:py-8">
        {/* Executive Header */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="heritage-mesh-dark flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-5 text-heritage-ivory shadow-xl shadow-indigo-slate/20 ring-1 ring-amber-400/20 sm:px-8"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/25 to-orange-600/25 text-amber-300 ring-1 ring-amber-400/45">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                  KalaSetu Owner CMS
                </h1>
                <span className="rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                  SUPERADMIN
                </span>
              </div>
              <p className="text-xs text-heritage-ivory/70">
                Signed in as <strong className="text-heritage-ivory">{currentUser.name}</strong> ·{' '}
                {currentUser.email || currentUser.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setHeaderPasswordModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-heritage-ivory backdrop-blur-md transition hover:bg-white/15"
            >
              <KeyRound className="h-3.5 w-3.5 text-amber-300" />
              Change Password
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-heritage-ivory backdrop-blur-md transition hover:bg-white/15"
            >
              <UserCog className="h-3.5 w-3.5 text-amber-300" />
              Owner Profile
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </motion.header>

        {/* KPI Cards */}
        <section className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {kpiCards.map((card, index) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              className="glass-card rounded-2xl p-4"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}>
                  <card.icon className="h-4 w-4" />
                </div>
                {card.label === 'Total Accounts' && (stats?.suspended ?? 0) > 0 && (
                  <span className="rounded-full bg-rose-500/12 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                    {stats?.suspended} suspended
                  </span>
                )}
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-indigo-slate">
                {card.value}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-indigo-slate/60">{card.label}</p>
            </motion.div>
          ))}
        </section>

        {/* Console Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-indigo-slate/10 bg-white/70 p-1.5 backdrop-blur-md">
          {[
            { id: 'accounts' as const, label: 'Account Management CMS', icon: Users },
            { id: 'benchmarks' as const, label: 'Craft Pricing Benchmarks', icon: IndianRupee },
            { id: 'security' as const, label: 'Owner Security & Profile', icon: ShieldCheck },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:flex-initial ${
                  active
                    ? 'bg-indigo-slate text-heritage-ivory shadow-sm'
                    : 'text-indigo-slate/70 hover:bg-indigo-slate/6 hover:text-indigo-slate'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="mt-5">
          <AnimatePresence mode="wait">
            {activeTab === 'accounts' && (
              <motion.section
                key="tab-accounts"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="glass-card overflow-hidden rounded-3xl"
              >
                {/* Filter Toolbar */}
                <div className="flex flex-col gap-3.5 border-b border-indigo-slate/8 bg-white/60 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative min-w-[240px] flex-1 max-w-md">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-slate/40" />
                      <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search name, phone, email, state, cluster, org…"
                        className="w-full rounded-full border border-indigo-slate/15 bg-white py-2 pl-10 pr-4 text-xs text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20 sm:text-sm"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingUser(null);
                        setAccountModalOpen(true);
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-royal-terracotta px-4 py-2 text-xs font-semibold text-white shadow-md shadow-royal-terracotta/20 transition hover:bg-royal-terracotta-deep"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add Account
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {rolePills.map((pill) => (
                        <button
                          key={pill.value}
                          type="button"
                          onClick={() => {
                            setRoleFilter(pill.value);
                            setPage(1);
                          }}
                          className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                            roleFilter === pill.value
                              ? 'bg-indigo-slate text-heritage-ivory'
                              : 'border border-indigo-slate/12 bg-white text-indigo-slate/70 hover:bg-indigo-slate/5'
                          }`}
                        >
                          {pill.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(e.target.value as StatusFilter);
                          setPage(1);
                        }}
                        className="rounded-full border border-indigo-slate/15 bg-white px-3 py-1 text-xs font-medium text-indigo-slate outline-none"
                      >
                        <option value="ALL">Status: All</option>
                        <option value="ACTIVE">Active</option>
                        <option value="SUSPENDED">Suspended</option>
                      </select>

                      <select
                        aria-label="Filter by verification"
                        value={verifiedFilter}
                        onChange={(e) => {
                          setVerifiedFilter(e.target.value as VerifiedFilter);
                          setPage(1);
                        }}
                        className="rounded-full border border-indigo-slate/15 bg-white px-3 py-1 text-xs font-medium text-indigo-slate outline-none"
                      >
                        <option value="ALL">Verified: All</option>
                        <option value="VERIFIED">Verified</option>
                        <option value="UNVERIFIED">Unverified</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-xs">
                    <thead className="border-b border-indigo-slate/8 bg-heritage-sand/55 text-[11px] font-bold uppercase tracking-wider text-indigo-slate/65">
                      <tr>
                        <th className="px-5 py-3.5">Account</th>
                        <th className="px-4 py-3.5">Contact</th>
                        <th className="px-4 py-3.5">Role</th>
                        <th className="px-4 py-3.5">Region / Org</th>
                        <th className="px-4 py-3.5">Verified</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Last Login</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-slate/8 bg-white/65">
                      {isUsersLoading ? (
                        <tr>
                          <td colSpan={8} className="py-14 text-center text-indigo-slate/55">
                            <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-royal-terracotta" />
                            Loading accounts…
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-14 text-center text-indigo-slate/55">
                            No accounts match the current filters.
                          </td>
                        </tr>
                      ) : (
                        users.map((user) => {
                          const isSelf = user.id === currentUser.id;
                          const isProtected = isSelf || user.role === 'SUPERADMIN';
                          const regionLabel = [user.district, user.state].filter(Boolean).join(', ');
                          const secondaryOrg = user.craftCluster || user.organizationName;

                          return (
                            <tr
                              key={user.id}
                              className={`transition hover:bg-heritage-ivory/90 ${
                                isUsersFetching ? 'opacity-75' : ''
                              }`}
                            >
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-indigo-slate">
                                    {user.name}
                                  </span>
                                  {isSelf && (
                                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                      You
                                    </span>
                                  )}
                                </div>
                                {user.mustChangePassword && (
                                  <p className="mt-0.5 text-[10px] font-medium text-ochre-gold">
                                    Password change required
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <p className="font-medium text-indigo-slate">{user.phone}</p>
                                <p className="text-[11px] text-indigo-slate/55">
                                  {user.email || '—'}
                                </p>
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${ROLE_BADGE_STYLES[user.role]}`}
                                >
                                  {getRoleLabel(user.role)}
                                </span>
                              </td>
                              <td className="px-4 py-3.5">
                                <p className="text-indigo-slate">{regionLabel || '—'}</p>
                                {secondaryOrg && (
                                  <p className="max-w-[200px] truncate text-[11px] text-indigo-slate/55">
                                    {secondaryOrg}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleVerified(user)}
                                  title="Toggle verification"
                                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                                    user.isVerified
                                      ? 'border-emerald-trust/25 bg-emerald-trust/10 text-emerald-trust hover:bg-emerald-trust/15'
                                      : 'border-ochre-gold/30 bg-ochre-gold/10 text-ochre-gold hover:bg-ochre-gold/20'
                                  }`}
                                >
                                  {user.isVerified ? (
                                    <BadgeCheck className="h-3 w-3" />
                                  ) : (
                                    <Clock className="h-3 w-3" />
                                  )}
                                  {user.isVerified ? 'Verified' : 'Pending'}
                                </button>
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  type="button"
                                  disabled={isProtected}
                                  onClick={() => handleToggleActive(user)}
                                  title={
                                    isProtected
                                      ? 'Protected owner account'
                                      : 'Toggle active / suspended'
                                  }
                                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                                    user.isActive
                                      ? 'border-emerald-trust/20 bg-white text-emerald-trust'
                                      : 'border-rose-600/25 bg-rose-500/10 text-rose-700'
                                  } ${
                                    isProtected
                                      ? 'cursor-not-allowed opacity-75'
                                      : 'cursor-pointer hover:bg-indigo-slate/5'
                                  }`}
                                >
                                  {user.isActive ? (
                                    <UserCheck className="h-3 w-3" />
                                  ) : (
                                    <UserX className="h-3 w-3" />
                                  )}
                                  {user.isActive ? 'Active' : 'Suspended'}
                                </button>
                              </td>
                              <td className="px-4 py-3.5 text-indigo-slate/65">
                                {formatLastLogin(user.lastLoginAt)}
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    title="Edit account"
                                    onClick={() => {
                                      setEditingUser(user);
                                      setAccountModalOpen(true);
                                    }}
                                    className="cursor-pointer rounded-lg border border-indigo-slate/12 bg-white p-1.5 text-indigo-slate/75 transition hover:border-indigo-slate/30 hover:text-indigo-slate"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>

                                  {!isSelf && user.role !== 'SUPERADMIN' && (
                                    <button
                                      type="button"
                                      title="Force reset password"
                                      onClick={() => setResetTarget(user)}
                                      className="cursor-pointer rounded-lg border border-indigo-slate/12 bg-white p-1.5 text-ochre-gold transition hover:border-ochre-gold/40 hover:bg-amber-50"
                                    >
                                      <KeyRound className="h-3.5 w-3.5" />
                                    </button>
                                  )}

                                  {!isProtected && (
                                    <button
                                      type="button"
                                      title="Delete account"
                                      onClick={() => setDeleteUserTarget(user)}
                                      className="cursor-pointer rounded-lg border border-indigo-slate/12 bg-white p-1.5 text-rose-600 transition hover:border-rose-500/40 hover:bg-rose-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.total > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-indigo-slate/8 bg-white/60 px-5 py-3.5 text-xs text-indigo-slate/65">
                    <span>
                      Showing page <strong className="text-indigo-slate">{pagination.page}</strong>{' '}
                      of <strong className="text-indigo-slate">{pagination.totalPages}</strong> (
                      {pagination.total} matching account{pagination.total === 1 ? '' : 's'})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={pagination.page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-3 py-1 font-semibold text-indigo-slate transition hover:bg-indigo-slate/5 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-3 py-1 font-semibold text-indigo-slate transition hover:bg-indigo-slate/5 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.section>
            )}

            {activeTab === 'benchmarks' && (
              <motion.section
                key="tab-benchmarks"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-indigo-slate">
                      Craft Pricing Benchmarks ({benchmarks.length})
                    </h2>
                    <p className="text-xs text-indigo-slate/65">
                      Reference retail, B2B, and skilled hourly wage rules protecting artisan fair
                      pricing floors.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBenchmark(null);
                      setBenchmarkModalOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-slate px-4 py-2 text-xs font-semibold text-heritage-ivory shadow-sm transition hover:bg-indigo-slate-soft"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Benchmark
                  </button>
                </div>

                {isBenchmarksLoading ? (
                  <div className="glass-card rounded-3xl py-16 text-center text-xs text-indigo-slate/55">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-royal-terracotta" />
                    Loading craft benchmarks…
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {benchmarks.map((bm) => (
                      <article
                        key={bm.id}
                        className="glass-card flex flex-col justify-between rounded-3xl p-5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-display text-lg font-bold text-indigo-slate">
                                {bm.craftCategory}
                              </h3>
                              <p className="mt-0.5 text-xs text-indigo-slate/60">
                                {bm.typicalRegion}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                title="Edit benchmark"
                                onClick={() => {
                                  setEditingBenchmark(bm);
                                  setBenchmarkModalOpen(true);
                                }}
                                className="cursor-pointer rounded-lg border border-indigo-slate/12 bg-white p-1.5 text-indigo-slate/75 transition hover:text-indigo-slate"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Delete benchmark"
                                onClick={() => setDeleteBenchmarkTarget(bm)}
                                className="cursor-pointer rounded-lg border border-indigo-slate/12 bg-white p-1.5 text-rose-600 transition hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-2xl bg-heritage-sand/65 p-3 text-xs">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-slate/55">
                                Retail Range
                              </p>
                              <p className="mt-0.5 font-bold text-indigo-slate">
                                {formatInr(bm.avgRetailMinInr)} – {formatInr(bm.avgRetailMaxInr)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-slate/55">
                                B2B Range
                              </p>
                              <p className="mt-0.5 font-bold text-emerald-trust">
                                {formatInr(bm.avgB2bMinInr)} – {formatInr(bm.avgB2bMaxInr)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-slate/55">
                                Hourly Wage
                              </p>
                              <p className="mt-0.5 font-bold text-royal-terracotta">
                                {formatInr(bm.skilledHourlyRateInr)}/hr
                              </p>
                            </div>
                          </div>
                        </div>

                        {bm.marketNotes && (
                          <p className="mt-3 text-xs leading-relaxed text-indigo-slate/65">
                            {bm.marketNotes}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </motion.section>
            )}

            {activeTab === 'security' && (
              <motion.section
                key="tab-security"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 gap-5 lg:grid-cols-2"
              >
                <div className="glass-card rounded-3xl p-6">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-slate text-amber-300">
                      <UserCog className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-indigo-slate">
                        Owner Profile Details
                      </h2>
                      <p className="text-xs text-indigo-slate/60">
                        Update your governance contact details used for sign-in.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSaveOwnerProfile} className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="owner-name"
                        className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                      >
                        Display Name
                      </label>
                      <input
                        id="owner-name"
                        type="text"
                        required
                        minLength={2}
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="owner-phone"
                        className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                      >
                        Phone Number
                      </label>
                      <input
                        id="owner-phone"
                        type="tel"
                        required
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="owner-email"
                        className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                      >
                        Email Address
                      </label>
                      <input
                        id="owner-email"
                        type="email"
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-slate px-5 py-2.5 text-xs font-semibold text-heritage-ivory transition hover:bg-indigo-slate-soft disabled:opacity-70"
                    >
                      {isSavingProfile ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      {isSavingProfile ? 'Saving…' : 'Save Owner Profile'}
                    </button>
                  </form>
                </div>

                <div className="glass-card rounded-3xl p-6">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal-terracotta/12 text-royal-terracotta">
                      <ShieldAlert className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-indigo-slate">
                        Change Owner Password
                      </h2>
                      <p className="text-xs text-indigo-slate/60">
                        Rotates your refresh token cookie and updates your bcrypt hash (12 rounds).
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleOwnerPasswordChange} className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="sec-cur"
                        className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                      >
                        Current Password
                      </label>
                      <input
                        id="sec-cur"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sec-new"
                        className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                      >
                        New Password (min 8 chars)
                      </label>
                      <input
                        id="sec-new"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sec-conf"
                        className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                      >
                        Confirm New Password
                      </label>
                      <input
                        id="sec-conf"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isChangingPassword}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-royal-terracotta px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-royal-terracotta-deep disabled:opacity-70"
                    >
                      {isChangingPassword ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <KeyRound className="h-3.5 w-3.5" />
                      )}
                      {isChangingPassword ? 'Updating…' : 'Update Owner Password'}
                    </button>
                  </form>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modals */}
      <AccountFormModal
        open={accountModalOpen}
        onClose={() => {
          setAccountModalOpen(false);
          setEditingUser(null);
        }}
        editingUser={editingUser}
        currentUserId={currentUser.id}
      />

      <ResetPasswordModal user={resetTarget} onClose={() => setResetTarget(null)} />

      <ConfirmDeleteModal
        open={Boolean(deleteUserTarget)}
        title="Delete User Account"
        description={
          deleteUserTarget
            ? `Permanently delete ${deleteUserTarget.name} (${deleteUserTarget.role}, ${deleteUserTarget.phone})? This action cannot be undone.`
            : ''
        }
        isLoading={isDeletingUser}
        onCancel={() => setDeleteUserTarget(null)}
        onConfirm={handleConfirmDeleteUser}
      />

      <BenchmarkFormModal
        open={benchmarkModalOpen}
        onClose={() => {
          setBenchmarkModalOpen(false);
          setEditingBenchmark(null);
        }}
        editingBenchmark={editingBenchmark}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteBenchmarkTarget)}
        title="Delete Craft Benchmark"
        description={
          deleteBenchmarkTarget
            ? `Remove the pricing benchmark for "${deleteBenchmarkTarget.craftCategory}"? This action cannot be undone.`
            : ''
        }
        isLoading={isDeletingBenchmark}
        onCancel={() => setDeleteBenchmarkTarget(null)}
        onConfirm={handleConfirmDeleteBenchmark}
      />

      <ChangePasswordModal
        open={headerPasswordModalOpen}
        onClose={() => setHeaderPasswordModalOpen(false)}
      />
    </div>
  );
}
