import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { MarketplaceSort } from '@/types/commerce';

export interface MarketplaceFilterState {
  craftCategory: string;
  stateOrigin: string;
  minPrice: string;
  maxPrice: string;
  maxMoq: number | null;
  verifiedOnly: boolean;
  sort: MarketplaceSort;
}

export const DEFAULT_MARKETPLACE_FILTERS: MarketplaceFilterState = {
  craftCategory: '',
  stateOrigin: '',
  minPrice: '',
  maxPrice: '',
  maxMoq: null,
  verifiedOnly: false,
  sort: 'newest',
};

const MOQ_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Any', value: null },
  { label: '≤ 5', value: 5 },
  { label: '≤ 10', value: 10 },
  { label: '≤ 25', value: 25 },
  { label: '≤ 50', value: 50 },
];

interface MarketplaceFiltersProps {
  filters: MarketplaceFilterState;
  facets: { categories: string[]; states: string[] };
  activeCount: number;
  onChange: (patch: Partial<MarketplaceFilterState>) => void;
  onClear: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function FilterBody({
  filters,
  facets,
  activeCount,
  onChange,
  onClear,
}: Omit<MarketplaceFiltersProps, 'mobileOpen' | 'onCloseMobile'>) {
  const { lang } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-slate">
          <SlidersHorizontal className="h-4 w-4 text-royal-terracotta" />
          {lang === 'hi' ? 'फ़िल्टर और क्रम' : 'Filters & Sort'}
          {activeCount > 0 && (
            <span className="rounded-full bg-royal-terracotta px-2 py-0.5 text-[10px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </span>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-royal-terracotta hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            {lang === 'hi' ? 'साफ़ करें' : 'Clear All'}
          </button>
        )}
      </div>

      {/* Sort By */}
      <div>
        <label htmlFor="mf-sort" className="mb-1.5 block text-xs font-bold text-indigo-slate/80">
          {lang === 'hi' ? 'क्रमबद्ध करें' : 'Sort By'}
        </label>
        <select
          id="mf-sort"
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value as MarketplaceSort })}
          className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-xs font-semibold text-indigo-slate outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
        >
          <option value="newest">{lang === 'hi' ? 'नवीनतम पहले' : 'Newest Arrivals'}</option>
          <option value="popular">{lang === 'hi' ? 'सबसे लोकप्रिय' : 'Most Popular'}</option>
          <option value="price_asc">{lang === 'hi' ? 'कीमत: कम से अधिक' : 'Price: Low to High'}</option>
          <option value="price_desc">{lang === 'hi' ? 'कीमत: अधिक से कम' : 'Price: High to Low'}</option>
        </select>
      </div>

      {/* Verified Only */}
      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-emerald-trust/20 bg-emerald-trust/6 px-3.5 py-2.5">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-indigo-slate">
          <BadgeCheck className="h-4 w-4 text-emerald-trust" />
          {lang === 'hi' ? 'केवल सत्यापित कारीगर' : 'Verified Artisans Only'}
        </span>
        <input
          type="checkbox"
          checked={filters.verifiedOnly}
          onChange={(e) => onChange({ verifiedOnly: e.target.checked })}
          className="h-4 w-4 rounded accent-emerald-trust"
        />
      </label>

      {/* Craft Category */}
      <div>
        <p className="mb-2 text-xs font-bold text-indigo-slate/80">
          {lang === 'hi' ? 'शिल्प श्रेणी' : 'Craft Category'}
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onChange({ craftCategory: '' })}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
              !filters.craftCategory
                ? 'bg-indigo-slate text-amber-200 shadow-2xs'
                : 'text-crisp-ink/80 hover:bg-warm-sand'
            }`}
          >
            <span>{lang === 'hi' ? 'सभी शिल्प' : 'All Crafts'}</span>
          </button>

          {facets.categories.map((category) => {
            const active = filters.craftCategory.toLowerCase() === category.toLowerCase();
            return (
              <button
                key={category}
                type="button"
                onClick={() => onChange({ craftCategory: active ? '' : category })}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? 'bg-royal-terracotta text-white shadow-2xs'
                    : 'text-crisp-ink/80 hover:bg-warm-sand'
                }`}
              >
                <span className="truncate">{category}</span>
              </button>
            );
          })}
          {facets.categories.length === 0 && (
            <p className="px-2 py-1 text-[11px] text-crisp-ink/50">
              {lang === 'hi' ? 'कोई प्रकाशित श्रेणी नहीं' : 'Categories populate as crafts publish'}
            </p>
          )}
        </div>
      </div>

      {/* Origin State */}
      <div>
        <label htmlFor="mf-state" className="mb-1.5 block text-xs font-bold text-indigo-slate/80">
          {lang === 'hi' ? 'मूल राज्य' : 'Origin State'}
        </label>
        <select
          id="mf-state"
          value={filters.stateOrigin}
          onChange={(e) => onChange({ stateOrigin: e.target.value })}
          className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-xs font-semibold text-indigo-slate outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
        >
          <option value="">{lang === 'hi' ? 'सभी राज्य' : 'All States'}</option>
          {facets.states.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <p className="mb-1.5 text-xs font-bold text-indigo-slate/80">
          {lang === 'hi' ? 'मूल्य सीमा (₹)' : 'Price Range (₹)'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min ₹"
            aria-label="Minimum price in INR"
            value={filters.minPrice}
            onChange={(e) => onChange({ minPrice: e.target.value })}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-royal-terracotta"
          />
          <input
            type="number"
            min={0}
            placeholder="Max ₹"
            aria-label="Maximum price in INR"
            value={filters.maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-royal-terracotta"
          />
        </div>
      </div>

      {/* Max MOQ */}
      <div>
        <p className="mb-1.5 text-xs font-bold text-indigo-slate/80">
          {lang === 'hi' ? 'अधिकतम MOQ (पीस)' : 'Max MOQ (units)'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MOQ_OPTIONS.map((opt) => {
            const active = filters.maxMoq === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onChange({ maxMoq: opt.value })}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'bg-indigo-slate text-amber-200'
                    : 'border border-indigo-slate/12 bg-white text-indigo-slate/75 hover:bg-warm-sand'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MarketplaceFilters(props: MarketplaceFiltersProps) {
  const { mobileOpen, onCloseMobile, ...bodyProps } = props;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
        <div className="glass-heritage rounded-3xl p-5">
          <FilterBody {...bodyProps} />
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-indigo-slate/55 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-full max-w-xs flex-col bg-heritage-ivory shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-indigo-slate/10 bg-white/85 px-5 py-4">
                <span className="font-display text-lg font-bold text-indigo-slate">Filters</span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close filters"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-warm-sand text-indigo-slate"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <FilterBody {...bodyProps} />
              </div>
              <div className="border-t border-indigo-slate/10 bg-white/90 p-4">
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="w-full cursor-pointer rounded-full bg-indigo-slate py-2.5 text-xs font-bold text-heritage-ivory"
                >
                  Apply Filters
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
