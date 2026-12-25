import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ChangePasswordModal } from '@/components/common/ChangePasswordModal';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { BuyerRfqsTab } from '@/components/marketplace/BuyerRfqsTab';
import {
  DEFAULT_MARKETPLACE_FILTERS,
  MarketplaceFilters,
  type MarketplaceFilterState,
} from '@/components/marketplace/MarketplaceFilters';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { RfqDrawer } from '@/components/marketplace/RfqDrawer';
import { useLanguage } from '@/context/LanguageContext';
import { useGetMarketplaceProductsQuery } from '@/store/api/productsApi';
import { useGetOutgoingRfqsQuery } from '@/store/api/rfqApi';
import { useAppSelector } from '@/store/hooks';
import { canSubmitRfq } from '@/types/auth';
import type { MarketplaceSort, Product } from '@/types/commerce';

const VALID_SORTS = new Set<MarketplaceSort>(['newest', 'price_asc', 'price_desc', 'popular']);

function parseInitialFilters(params: URLSearchParams): MarketplaceFilterState {
  const rawSort = params.get('sort') as MarketplaceSort | null;
  const rawMoq = params.get('maxMoq');
  const parsedMoq = rawMoq ? Number(rawMoq) : NaN;
  return {
    craftCategory: params.get('category') || '',
    stateOrigin: params.get('state') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    maxMoq: Number.isFinite(parsedMoq) && parsedMoq > 0 ? parsedMoq : null,
    verifiedOnly: params.get('verified') === 'true',
    sort: rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'newest',
  };
}

export default function MarketplacePage() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAppSelector((state) => state.auth.user);
  const showBuyerTabs = canSubmitRfq(user?.role);

  const rawTab = searchParams.get('tab');
  const activeTab: 'discover' | 'rfqs' =
    showBuyerTabs && rawTab === 'rfqs' ? 'rfqs' : 'discover';

  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(() => (searchParams.get('q') || '').trim());
  const [filters, setFilters] = useState<MarketplaceFilterState>(() =>
    parseInitialFilters(searchParams),
  );
  const [debouncedMinPrice, setDebouncedMinPrice] = useState(filters.minPrice);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(filters.maxPrice);
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get('page'));
    return Number.isInteger(p) && p >= 1 ? p : 1;
  });

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [rfqProduct, setRfqProduct] = useState<Product | null>(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  // Sync external URL changes (e.g. clicking "Track in My Bulk RFQs" or SEO tag)
  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q !== searchInput) {
      setSearchInput(q);
      setDebouncedSearch(q.trim());
    }
    const nextCat = searchParams.get('category') || '';
    const nextState = searchParams.get('state') || '';
    if (nextCat !== filters.craftCategory || nextState !== filters.stateOrigin) {
      setFilters((prev) => ({
        ...prev,
        craftCategory: nextCat,
        stateOrigin: nextState,
      }));
    }
    // Only respond to explicit query-string changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 240);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedMinPrice(filters.minPrice.trim());
      setDebouncedMaxPrice(filters.maxPrice.trim());
      setPage(1);
    }, 280);
    return () => window.clearTimeout(t);
  }, [filters.minPrice, filters.maxPrice]);

  // Keep URL query params cleanly aligned with active state
  const updateUrl = (
    nextTab: 'discover' | 'rfqs',
    nextQ: string,
    nextFilters: MarketplaceFilterState,
    nextPage: number,
  ) => {
    const next = new URLSearchParams();
    if (nextTab === 'rfqs' && showBuyerTabs) next.set('tab', 'rfqs');
    if (nextQ) next.set('q', nextQ);
    if (nextFilters.craftCategory) next.set('category', nextFilters.craftCategory);
    if (nextFilters.stateOrigin) next.set('state', nextFilters.stateOrigin);
    if (nextFilters.minPrice) next.set('minPrice', nextFilters.minPrice);
    if (nextFilters.maxPrice) next.set('maxPrice', nextFilters.maxPrice);
    if (nextFilters.maxMoq !== null) next.set('maxMoq', String(nextFilters.maxMoq));
    if (nextFilters.verifiedOnly) next.set('verified', 'true');
    if (nextFilters.sort !== 'newest') next.set('sort', nextFilters.sort);
    if (nextPage > 1) next.set('page', String(nextPage));
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    updateUrl(
      activeTab,
      debouncedSearch,
      { ...filters, minPrice: debouncedMinPrice, maxPrice: debouncedMaxPrice },
      page,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    debouncedSearch,
    debouncedMinPrice,
    debouncedMaxPrice,
    filters.craftCategory,
    filters.stateOrigin,
    filters.maxMoq,
    filters.verifiedOnly,
    filters.sort,
    page,
  ]);

  const queryArgs = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      craftCategory: filters.craftCategory || undefined,
      stateOrigin: filters.stateOrigin || undefined,
      minPrice: debouncedMinPrice !== '' ? Number(debouncedMinPrice) : undefined,
      maxPrice: debouncedMaxPrice !== '' ? Number(debouncedMaxPrice) : undefined,
      maxMoq: filters.maxMoq ?? undefined,
      verifiedOnly: filters.verifiedOnly || undefined,
      sort: filters.sort,
      page,
      limit: 12,
    }),
    [
      debouncedSearch,
      filters.craftCategory,
      filters.stateOrigin,
      debouncedMinPrice,
      debouncedMaxPrice,
      filters.maxMoq,
      filters.verifiedOnly,
      filters.sort,
      page,
    ],
  );

  const { data, isLoading, isFetching } = useGetMarketplaceProductsQuery(queryArgs);
  const { data: outgoingMeta } = useGetOutgoingRfqsQuery(
    { status: 'ALL', limit: 1 },
    { skip: !showBuyerTabs, pollingInterval: 45_000 },
  );

  const products = data?.products ?? [];
  const pagination = data?.pagination;
  const facets = data?.facets ?? { categories: [], states: [] };
  const outgoingTotal = outgoingMeta?.pagination.total ?? 0;

  const activeFilterCount =
    (filters.craftCategory ? 1 : 0) +
    (filters.stateOrigin ? 1 : 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0) +
    (filters.maxMoq !== null ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0);

  const hasAnyFilterOrSearch = activeFilterCount > 0 || debouncedSearch.length > 0;

  const handleFilterChange = (patch: Partial<MarketplaceFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    if (!('minPrice' in patch) && !('maxPrice' in patch)) {
      setPage(1);
    }
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_MARKETPLACE_FILTERS);
    setSearchInput('');
    setDebouncedSearch('');
    setDebouncedMinPrice('');
    setDebouncedMaxPrice('');
    setPage(1);
  };

  const handleSwitchTab = (tab: 'discover' | 'rfqs') => {
    updateUrl(tab, debouncedSearch, filters, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequireBuyerAuth = (product: Product) => {
    if (!user) {
      toast.info(
        lang === 'hi'
          ? 'थोक कोटेशन भेजने के लिए कृपया साइन इन करें'
          : 'Sign in as a B2B Buyer to send a bulk quote request',
      );
      const returnPath = `/marketplace/${product.id}`;
      navigate(`/login?redirect=${encodeURIComponent(returnPath)}`, {
        state: { from: returnPath },
      });
      return;
    }
    toast.info('Bulk RFQ requests can only be sent from a B2B Buyer account.');
  };

  const pageNumbers = useMemo(() => {
    const totalPages = pagination?.totalPages ?? 1;
    const current = pagination?.page ?? 1;
    const items: number[] = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(totalPages, current + 2);
    for (let i = start; i <= end; i += 1) items.push(i);
    return items;
  }, [pagination]);

  return (
    <PublicLayout>
      <div className="heritage-mesh relative min-h-[calc(100vh-72px)] overflow-x-clip">
        <div className="bg-loom-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-8">
          {/* Buyer Account Ribbon */}
          {user?.role === 'BUYER' && (
            <div className="glass-heritage mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs sm:px-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-trust/12 text-emerald-trust">
                  <Building2 className="h-4 w-4" />
                </span>
                <span className="font-bold text-indigo-slate">
                  {user.organizationName || user.name}
                </span>
                {user.isVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-trust/12 px-2.5 py-0.5 text-[10px] font-bold text-emerald-trust">
                    <BadgeCheck className="h-3 w-3" />
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-ochre-gold/12 px-2.5 py-0.5 text-[10px] font-bold text-ochre-gold">
                    <Clock className="h-3 w-3" />
                    Verification Pending
                  </span>
                )}
                {user.mustChangePassword && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-ochre-gold/30 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                    <AlertTriangle className="h-3 w-3 text-ochre-gold" />
                    Password update recommended
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setPasswordModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-3.5 py-1.5 text-[11px] font-bold text-indigo-slate transition hover:bg-warm-sand"
              >
                <KeyRound className="h-3.5 w-3.5 text-royal-terracotta" />
                {lang === 'hi' ? 'पासवर्ड बदलें' : 'Change Password'}
              </button>
            </div>
          )}

          {/* Editorial Hero Banner */}
          <section className="heritage-mesh-dark relative overflow-hidden rounded-[2rem] p-6 text-heritage-ivory shadow-2xl shadow-indigo-slate/20 ring-1 ring-white/10 sm:p-10">
            <div
              className="bg-loom-pattern-dark pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/12 px-3.5 py-1 text-[11px] font-bold tracking-wide text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  {pagination
                    ? `${pagination.total.toLocaleString('en-IN')} ${
                        lang === 'hi' ? 'प्रकाशित शिल्प' : 'Published Crafts'
                      }`
                    : lang === 'hi'
                      ? 'B2B कैटलॉग'
                      : 'B2B Catalog'}
                </div>

                <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
                  {lang === 'hi' ? (
                    <>
                      भारतीय <span className="text-gradient-heritage-light italic">विरासत B2B मार्केटप्लेस</span>
                    </>
                  ) : (
                    <>
                      Indian{' '}
                      <span className="text-gradient-heritage-light italic">
                        Heritage B2B Marketplace
                      </span>
                    </>
                  )}
                </h1>
                <p className="text-xs leading-relaxed text-heritage-ivory/75 sm:text-sm">
                  {lang === 'hi'
                    ? 'सत्यापित कारीगर क्लस्टरों से सीधे खरीदें — पारदर्शी उचित-मूल्य फ़्लोर, मूल वॉइस कहानियाँ, और प्रत्यक्ष थोक कोटेशन।'
                    : 'Source directly from verified artisan clusters across India with AI-enhanced studio photography, artisan voice stories, and transparent fair-wage floors.'}
                </p>
              </div>

              {/* Instant Search Bar */}
              {activeTab === 'discover' && (
                <div className="w-full lg:max-w-md">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-indigo-slate/45" />
                    <input
                      type="search"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={
                        lang === 'hi'
                          ? 'शिल्प, राज्य, हिंदी/अंग्रेज़ी शीर्षक या टैग खोजें…'
                          : 'Search crafts, Hindi/English titles, states, tags…'
                      }
                      aria-label="Search heritage marketplace"
                      className="w-full rounded-full border border-white/25 bg-white/95 py-3.5 pl-11 pr-10 text-xs font-medium text-indigo-slate shadow-xl outline-none placeholder:text-indigo-slate/45 focus:ring-2 focus:ring-amber-400 sm:text-sm"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          setDebouncedSearch('');
                          setPage(1);
                        }}
                        aria-label="Clear search"
                        className="absolute right-3.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-warm-sand text-indigo-slate/70 hover:text-indigo-slate"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* View Switcher Tabs (eligible buyer/staff roles) */}
          {showBuyerTabs && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-2xl border border-indigo-slate/10 bg-white/80 p-1.5 shadow-xs backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => handleSwitchTab('discover')}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activeTab === 'discover'
                      ? 'bg-indigo-slate text-heritage-ivory shadow-sm'
                      : 'text-crisp-ink/75 hover:bg-warm-sand'
                  }`}
                >
                  <Store className="h-4 w-4 text-ochre-gold-soft" />
                  {lang === 'hi' ? 'शिल्प खोजें' : 'Discover Crafts'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTab('rfqs')}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    activeTab === 'rfqs'
                      ? 'bg-indigo-slate text-heritage-ivory shadow-sm'
                      : 'text-crisp-ink/75 hover:bg-warm-sand'
                  }`}
                >
                  <Send className="h-4 w-4 text-royal-terracotta" />
                  {lang === 'hi' ? 'मेरे थोक RFQ' : 'My Bulk RFQs'}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      activeTab === 'rfqs'
                        ? 'bg-white/20 text-amber-200'
                        : 'bg-warm-sand text-indigo-slate'
                    }`}
                  >
                    {outgoingTotal}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="mt-6">
            <AnimatePresence mode="wait">
              {activeTab === 'rfqs' && showBuyerTabs ? (
                <motion.div
                  key="mp-rfqs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <BuyerRfqsTab onExploreCrafts={() => handleSwitchTab('discover')} />
                </motion.div>
              ) : (
                <motion.div
                  key="mp-discover"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Mobile Filter Bar */}
                  <div className="mb-4 flex items-center justify-between gap-2 lg:hidden">
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-bold text-indigo-slate shadow-2xs"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-royal-terracotta" />
                      {lang === 'hi' ? 'फ़िल्टर' : 'Filters'}
                      {activeFilterCount > 0 && (
                        <span className="rounded-full bg-royal-terracotta px-1.5 py-0.5 text-[10px] text-white">
                          {activeFilterCount}
                        </span>
                      )}
                    </button>
                    {pagination && (
                      <span className="text-xs font-semibold text-crisp-ink/65">
                        {pagination.total} result{pagination.total === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-3">
                      <MarketplaceFilters
                        filters={filters}
                        facets={facets}
                        activeCount={activeFilterCount}
                        onChange={handleFilterChange}
                        onClear={handleClearFilters}
                        mobileOpen={mobileFiltersOpen}
                        onCloseMobile={() => setMobileFiltersOpen(false)}
                      />
                    </div>

                    <div className="lg:col-span-9">
                      {isLoading ? (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                          {Array.from({ length: 6 }).map((_, idx) => (
                            <div
                              key={idx}
                              className="glass-heritage overflow-hidden rounded-3xl p-0"
                            >
                              <div className="aspect-square w-full animate-pulse bg-warm-sand" />
                              <div className="space-y-2.5 p-4.5">
                                <div className="h-4 w-3/4 animate-pulse rounded bg-warm-sand" />
                                <div className="h-3 w-1/2 animate-pulse rounded bg-warm-sand" />
                                <div className="mt-4 h-8 w-full animate-pulse rounded-full bg-warm-sand" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : products.length === 0 ? (
                        <div className="glass-heritage rounded-[2rem] px-6 py-20 text-center">
                          <Store className="mx-auto h-11 w-11 text-royal-terracotta/55" />
                          <h2 className="mt-4 font-display text-2xl font-bold text-indigo-slate">
                            {hasAnyFilterOrSearch
                              ? lang === 'hi'
                                ? 'आपके फ़िल्टर से कोई शिल्प मेल नहीं खाया'
                                : 'No crafts match your filters'
                              : lang === 'hi'
                                ? 'मार्केटप्लेस अपने पहले शिल्प के लिए तैयार है'
                                : 'Marketplace is ready for its first craft'}
                          </h2>
                          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-crisp-ink/65 sm:text-sm">
                            {hasAnyFilterOrSearch
                              ? lang === 'hi'
                                ? 'अधिक सत्यापित हस्तशिल्प देखने के लिए फ़िल्टर हटाएँ या खोज शब्द बदलें।'
                                : 'Try widening your price range, clearing the search term, or viewing all craft categories.'
                              : lang === 'hi'
                                ? 'हमारे AI स्मार्ट स्टूडियो से अपनी पहली हस्तशिल्प कृति प्रकाशित करें।'
                                : 'Publish the first verified craft listing using our voice-first AI Smart Studio with automated photo backdrops and fair-wage pricing.'}
                          </p>
                          <div className="mt-6 flex flex-wrap justify-center gap-3">
                            {hasAnyFilterOrSearch ? (
                              <button
                                type="button"
                                onClick={handleClearFilters}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-slate px-6 py-2.5 text-xs font-bold text-heritage-ivory hover:bg-indigo-slate-soft"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reset Filters
                              </button>
                            ) : (
                              <Link
                                to={user?.role === 'ARTISAN' ? '/artisan' : '/register?role=ARTISAN'}
                                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
                              >
                                {lang === 'hi' ? 'पहला शिल्प प्रकाशित करें' : 'Publish First Craft'}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            )}
                          </div>
                        </div>
                      ) : (
                        <>
                          <div
                            className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
                              isFetching ? 'opacity-70' : ''
                            }`}
                          >
                            {products.map((product) => (
                              <ProductCard
                                key={product.id}
                                product={product}
                                currentUser={user}
                                onRequestRfq={(p) => setRfqProduct(p)}
                                onRequireBuyerAuth={handleRequireBuyerAuth}
                              />
                            ))}
                          </div>

                          {/* Pagination */}
                          {pagination && pagination.totalPages > 1 && (
                            <nav
                              aria-label="Catalog pagination"
                              className="mt-8 flex flex-wrap items-center justify-center gap-2"
                            >
                              <button
                                type="button"
                                disabled={pagination.page <= 1}
                                onClick={() => {
                                  setPage((p) => Math.max(1, p - 1));
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-bold text-indigo-slate hover:bg-warm-sand disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                Previous
                              </button>

                              {pageNumbers.map((num) => (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => {
                                    setPage(num);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className={`h-9 w-9 cursor-pointer rounded-full text-xs font-bold transition ${
                                    num === pagination.page
                                      ? 'bg-indigo-slate text-amber-200 shadow-sm'
                                      : 'border border-indigo-slate/12 bg-white text-indigo-slate hover:bg-warm-sand'
                                  }`}
                                >
                                  {num}
                                </button>
                              ))}

                              <button
                                type="button"
                                disabled={pagination.page >= pagination.totalPages}
                                onClick={() => {
                                  setPage((p) => Math.min(pagination.totalPages, p + 1));
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-bold text-indigo-slate hover:bg-warm-sand disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                Next
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </nav>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <RfqDrawer product={rfqProduct} onClose={() => setRfqProduct(null)} />
      <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />
    </PublicLayout>
  );
}
