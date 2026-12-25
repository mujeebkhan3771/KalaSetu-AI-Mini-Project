import {
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  Package,
  Palette,
  Search,
  ShieldCheck,
  ShieldOff,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useGetAdminArtisansQuery, useVerifyAccountMutation } from '@/store/api/adminApi';
import { getApiErrorMessage } from '@/utils/errors';

type RoleView = 'ARTISAN' | 'BUYER';
type VerifiedFilter = 'ALL' | 'UNVERIFIED' | 'VERIFIED';

interface AdminVerificationTabProps {
  initialVerified?: VerifiedFilter;
  filterNonce?: number;
}

export function AdminVerificationTab({
  initialVerified = 'ALL',
  filterNonce = 0,
}: AdminVerificationTabProps) {
  const [role, setRole] = useState<RoleView>('ARTISAN');
  const [verified, setVerified] = useState<VerifiedFilter>(initialVerified);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (filterNonce > 0) {
      setRole('ARTISAN');
      setVerified(initialVerified);
      setPage(1);
    }
  }, [initialVerified, filterNonce]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 220);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isFetching } = useGetAdminArtisansQuery({
    role,
    verified,
    search: debouncedSearch || undefined,
    page,
    limit: 12,
  });

  const [verifyAccount] = useVerifyAccountMutation();

  const accounts = data?.artisans ?? [];
  const pagination = data?.pagination;

  const handleToggleVerify = async (id: string, name: string, nextVerified: boolean) => {
    setBusyId(id);
    try {
      await verifyAccount({ id, isVerified: nextVerified }).unwrap();
      toast.success(
        nextVerified
          ? `${name} verified successfully`
          : `Verification revoked for ${name}`,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update verification status'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="glass-heritage overflow-hidden rounded-3xl">
      {/* Toolbar */}
      <div className="flex flex-col gap-3.5 border-b border-indigo-slate/8 bg-white/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Role toggle pills */}
          <div className="inline-flex rounded-full border border-indigo-slate/12 bg-warm-sand/80 p-1">
            <button
              type="button"
              onClick={() => {
                setRole('ARTISAN');
                setPage(1);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                role === 'ARTISAN'
                  ? 'bg-indigo-slate text-amber-200 shadow-2xs'
                  : 'text-indigo-slate/75 hover:text-indigo-slate'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Artisans
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('BUYER');
                setPage(1);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                role === 'BUYER'
                  ? 'bg-indigo-slate text-amber-200 shadow-2xs'
                  : 'text-indigo-slate/75 hover:text-indigo-slate'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              B2B Buyers
            </button>
          </div>

          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-slate/40" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={
                role === 'ARTISAN'
                  ? 'Search name, phone, cluster, state, MoSJE ID…'
                  : 'Search buyer name, phone, email, organization…'
              }
              className="w-full rounded-full border border-indigo-slate/15 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'UNVERIFIED', 'VERIFIED'] as VerifiedFilter[]).map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => {
                setVerified(pill);
                setPage(1);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold transition ${
                verified === pill
                  ? 'bg-royal-terracotta text-white'
                  : 'border border-indigo-slate/12 bg-white text-indigo-slate/75 hover:bg-warm-sand'
              }`}
            >
              {pill === 'ALL' ? 'All' : pill === 'UNVERIFIED' ? 'Pending Verification' : 'Verified'}
            </button>
          ))}
        </div>
      </div>

      {/* Loading / Empty */}
      {isLoading ? (
        <div className="py-16 text-center text-xs text-crisp-ink/60">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-royal-terracotta" />
          Loading verification queue…
        </div>
      ) : accounts.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <Users className="mx-auto h-10 w-10 text-royal-terracotta/50" />
          <p className="mt-3 font-display text-lg font-bold text-indigo-slate">
            No {role === 'ARTISAN' ? 'artisan' : 'buyer'} accounts match
          </p>
          <p className="mt-1 text-xs text-crisp-ink/60">
            Adjust the search term or verification filter to inspect other records.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className={`hidden overflow-x-auto md:block ${isFetching ? 'opacity-75' : ''}`}>
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-indigo-slate/8 bg-warm-sand/60 text-[11px] font-bold uppercase tracking-wider text-indigo-slate/65">
                <tr>
                  <th className="px-5 py-3.5">Account &amp; Contact</th>
                  <th className="px-4 py-3.5">
                    Region &amp; {role === 'ARTISAN' ? 'Cluster' : 'Organization'}
                  </th>
                  {role === 'ARTISAN' && <th className="px-4 py-3.5">MoSJE Beneficiary ID</th>}
                  <th className="px-4 py-3.5">Catalog</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-slate/8 bg-white/75">
                {accounts.map((acc) => {
                  const isBusy = busyId === acc.id;
                  const region = [acc.district, acc.state].filter(Boolean).join(', ');
                  return (
                    <tr key={acc.id} className="transition hover:bg-heritage-ivory/90">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-indigo-slate">{acc.name}</p>
                        <p className="text-[11px] text-crisp-ink/70">{acc.phone}</p>
                        {acc.email && (
                          <p className="text-[11px] text-crisp-ink/50">{acc.email}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-indigo-slate">{region || '—'}</p>
                        <p className="max-w-[220px] truncate text-[11px] text-crisp-ink/60">
                          {role === 'ARTISAN'
                            ? acc.craftCluster || 'Cluster unspecified'
                            : acc.organizationName || 'Independent buyer'}
                        </p>
                      </td>
                      {role === 'ARTISAN' && (
                        <td className="px-4 py-3.5">
                          {acc.mosjeBeneficiaryId ? (
                            <span className="inline-flex rounded-full border border-indigo-slate/12 bg-warm-sand px-2.5 py-0.5 font-mono text-[10px] font-bold text-indigo-slate">
                              {acc.mosjeBeneficiaryId}
                            </span>
                          ) : (
                            <span className="text-[11px] italic text-crisp-ink/45">Not Provided</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-indigo-slate">
                          <Package className="h-3.5 w-3.5 text-royal-terracotta" />
                          {acc.publishedCount} pub / {acc.productCount} total
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {acc.isVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-trust/25 bg-emerald-trust/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-trust">
                            <BadgeCheck className="h-3.5 w-3.5" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-ochre-gold/30 bg-ochre-gold/12 px-2.5 py-0.5 text-[11px] font-bold text-ochre-gold">
                            <Clock className="h-3.5 w-3.5" />
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleVerify(acc.id, acc.name, !acc.isVerified)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            acc.isVerified
                              ? 'border border-indigo-slate/15 bg-white text-indigo-slate hover:bg-rose-50 hover:text-rose-700'
                              : 'bg-emerald-trust text-white shadow-xs hover:bg-emerald-700'
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : acc.isVerified ? (
                            <ShieldOff className="h-3.5 w-3.5" />
                          ) : (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          )}
                          {acc.isVerified ? 'Revoke Verification' : 'Verify Account'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="space-y-3 p-4 md:hidden">
            {accounts.map((acc) => {
              const isBusy = busyId === acc.id;
              return (
                <article
                  key={acc.id}
                  className="rounded-2xl border border-indigo-slate/10 bg-white/90 p-4 text-xs shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-indigo-slate">{acc.name}</p>
                      <p className="text-crisp-ink/70">{acc.phone}</p>
                    </div>
                    {acc.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-trust/12 px-2.5 py-0.5 text-[10px] font-bold text-emerald-trust">
                        <BadgeCheck className="h-3 w-3" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ochre-gold/12 px-2.5 py-0.5 text-[10px] font-bold text-ochre-gold">
                        <Clock className="h-3 w-3" />
                        Pending
                      </span>
                    )}
                  </div>
                  <p className="mt-2 flex items-center gap-1 text-[11px] text-crisp-ink/65">
                    <MapPin className="h-3 w-3 text-royal-terracotta" />
                    {[acc.district, acc.state, acc.craftCluster || acc.organizationName]
                      .filter(Boolean)
                      .join(' · ') || 'Details not provided'}
                  </p>
                  {role === 'ARTISAN' && (
                    <p className="mt-1 text-[11px] text-crisp-ink/60">
                      MoSJE ID:{' '}
                      <span className="font-mono font-semibold text-indigo-slate">
                        {acc.mosjeBeneficiaryId || 'Not Provided'}
                      </span>
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between border-t border-indigo-slate/8 pt-3">
                    <span className="text-[11px] font-semibold text-indigo-slate/75">
                      {acc.publishedCount} pub / {acc.productCount} crafts
                    </span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleVerify(acc.id, acc.name, !acc.isVerified)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold ${
                        acc.isVerified
                          ? 'border border-indigo-slate/15 bg-white text-rose-700'
                          : 'bg-emerald-trust text-white'
                      }`}
                    >
                      {isBusy && <Loader2 className="h-3 w-3 animate-spin" />}
                      {acc.isVerified ? 'Revoke' : 'Verify'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-indigo-slate/8 bg-white/70 px-5 py-3.5 text-xs text-crisp-ink/65">
          <span>
            Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> (
            {pagination.total} total)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-3 py-1 font-bold text-indigo-slate disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-3 py-1 font-bold text-indigo-slate disabled:opacity-45"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
