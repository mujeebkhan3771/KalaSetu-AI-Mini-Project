import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Mic,
  Package,
  Pencil,
  Plus,
  Rocket,
  Save,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/common/Modal';
import { ConfirmDeleteModal } from '@/components/common/ConfirmDeleteModal';
import { MediaImage } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import {
  useDeleteProductMutation,
  useGetMyProductsQuery,
  useUpdateProductMutation,
} from '@/store/api/productsApi';
import type { Product, ProductStatus } from '@/types/commerce';
import { getApiErrorMessage } from '@/utils/errors';
import { formatInr } from './studio/types';

type StatusFilter = 'ALL' | ProductStatus;

const STATUS_BADGE: Record<ProductStatus, string> = {
  PUBLISHED: 'bg-emerald-trust/12 text-emerald-trust border-emerald-trust/25',
  DRAFT: 'bg-ochre-gold/12 text-ochre-gold border-ochre-gold/30',
  SOLD_OUT: 'bg-rose-500/12 text-rose-700 border-rose-500/25',
  ARCHIVED: 'bg-indigo-slate/10 text-indigo-slate/70 border-indigo-slate/15',
};

interface MyCatalogTabProps {
  onNewCraft: () => void;
}

export function MyCatalogTab({ onNewCraft }: MyCatalogTabProps) {
  const { lang } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // Edit modal fields
  const [editTitleEn, setEditTitleEn] = useState('');
  const [editTitleHi, setEditTitleHi] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editMoq, setEditMoq] = useState('');
  const [editLead, setEditLead] = useState('');
  const [editStatus, setEditStatus] = useState<ProductStatus>('DRAFT');
  const [editGemReady, setEditGemReady] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!editing) return;
    setEditTitleEn(editing.titleEn);
    setEditTitleHi(editing.titleHi);
    setEditPrice(String(editing.finalArtisanPriceInr));
    setEditStock(String(editing.stockQty));
    setEditMoq(String(editing.moq));
    setEditLead(String(editing.leadTimeDays));
    setEditStatus(editing.status);
    setEditGemReady(editing.gemExportReady);
  }, [editing]);

  const { data, isLoading, isFetching } = useGetMyProductsQuery({
    status: statusFilter,
    search: debouncedSearch || undefined,
    limit: 30,
  });

  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const products = data?.products ?? [];
  const summary = data?.summary;

  const handleQuickStatus = async (product: Product, nextStatus: ProductStatus) => {
    try {
      await updateProduct({ id: product.id, body: { status: nextStatus } }).unwrap();
      toast.success(`${product.titleEn} → ${nextStatus.replace('_', ' ')}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update status'));
    }
  };

  const handleSaveEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    const priceNum = Number(editPrice);
    if (!(priceNum > 0)) {
      toast.error('Please enter a valid selling price');
      return;
    }

    try {
      await updateProduct({
        id: editing.id,
        body: {
          titleEn: editTitleEn.trim(),
          titleHi: editTitleHi.trim() || editTitleEn.trim(),
          finalArtisanPriceInr: priceNum,
          stockQty: Math.max(0, Number(editStock) || 0),
          moq: Math.max(1, Number(editMoq) || 1),
          leadTimeDays: Math.max(1, Number(editLead) || 1),
          status: editStatus,
          gemExportReady: editGemReady,
        },
      }).unwrap();
      toast.success('Craft updated successfully');
      setEditing(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update craft'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct(deleteTarget.id).unwrap();
      toast.success(`Deleted "${deleteTarget.titleEn}"`);
      setDeleteTarget(null);
    } catch (error) {
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? (error as { status?: number }).status
          : undefined;
      if (status === 409) {
        toast.warning('Cannot delete while active RFQs exist', {
          description: 'Please move this product to Archived or complete/reject its active RFQs first.',
        });
      } else {
        toast.error(getApiErrorMessage(error, 'Failed to delete craft'));
      }
      setDeleteTarget(null);
    }
  };

  const kpis = [
    { label: lang === 'hi' ? 'कुल शिल्प' : 'Total Crafts', value: summary?.total ?? 0, icon: Package },
    { label: lang === 'hi' ? 'प्रकाशित' : 'Published', value: summary?.published ?? 0, icon: CheckCircle2 },
    { label: lang === 'hi' ? 'ड्राफ़्ट' : 'Drafts', value: summary?.draft ?? 0, icon: FileText },
    { label: lang === 'hi' ? 'कुल व्यूज़' : 'Total Views', value: summary?.totalViews ?? 0, icon: Eye },
    {
      label: lang === 'hi' ? 'औसत आय वृद्धि' : 'Avg Fair Uplift',
      value: `${summary?.avgUpliftPercent ?? 0}%`,
      icon: TrendingUp,
    },
  ];

  const filterPills: StatusFilter[] = ['ALL', 'PUBLISHED', 'DRAFT', 'SOLD_OUT', 'ARCHIVED'];

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((item) => (
          <div key={item.label} className="glass-heritage rounded-2xl p-4">
            <item.icon className="h-4 w-4 text-royal-terracotta" />
            <p className="mt-2 font-display text-2xl font-bold text-indigo-slate">{item.value}</p>
            <p className="text-[11px] font-semibold text-crisp-ink/60">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="glass-heritage flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-slate/40" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={lang === 'hi' ? 'नाम, SKU या श्रेणी खोजें…' : 'Search title, SKU, category…'}
            className="w-full rounded-full border border-indigo-slate/15 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterPills.map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => setStatusFilter(pill)}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                statusFilter === pill
                  ? 'bg-indigo-slate text-heritage-ivory'
                  : 'border border-indigo-slate/12 bg-white text-indigo-slate/70 hover:bg-warm-sand'
              }`}
            >
              {pill === 'ALL' ? (lang === 'hi' ? 'सभी' : 'All') : pill.replace('_', ' ')}
            </button>
          ))}

          <button
            type="button"
            onClick={onNewCraft}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'नया शिल्प' : 'New Craft'}
          </button>
        </div>
      </div>

      {/* Craft Cards Grid */}
      {isLoading ? (
        <div className="glass-heritage rounded-3xl py-16 text-center text-xs text-crisp-ink/60">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-royal-terracotta" />
          Loading your crafts…
        </div>
      ) : products.length === 0 ? (
        <div className="glass-heritage rounded-3xl px-6 py-16 text-center">
          <Package className="mx-auto h-10 w-10 text-royal-terracotta/60" />
          <h3 className="mt-3 font-display text-xl font-bold text-indigo-slate">
            {lang === 'hi' ? 'अभी कोई शिल्प नहीं है' : 'No crafts listed yet'}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-crisp-ink/65">
            {lang === 'hi'
              ? 'AI स्मार्ट स्टूडियो में फ़ोटो लें और अपनी आवाज़ में बोलकर पहला उत्पाद बनाएं।'
              : 'Snap a craft photo and speak in your language in the AI Smart Studio to publish your first listing.'}
          </p>
          <button
            type="button"
            onClick={onNewCraft}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-slate px-6 py-2.5 text-xs font-bold text-heritage-ivory hover:bg-indigo-slate-soft"
          >
            <Plus className="h-4 w-4" />
            {lang === 'hi' ? 'पहला शिल्प बनाएं' : 'Create First Craft'}
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 ${
            isFetching ? 'opacity-80' : ''
          }`}
        >
          {products.map((product) => (
            <article
              key={product.id}
              className="glass-heritage flex flex-col overflow-hidden rounded-3xl transition hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <MediaImage
                  src={product.studioImageUrl || product.rawImageUrl}
                  alt={product.titleEn}
                  containerClassName="h-full w-full"
                  className="h-full w-full object-cover"
                  fallbackLabel={product.craftCategory}
                />
                <span
                  className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide backdrop-blur-md ${STATUS_BADGE[product.status]}`}
                >
                  {product.status.replace('_', ' ')}
                </span>
                {product.voiceNoteUrl && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-indigo-slate/85 px-2.5 py-1 text-[10px] font-bold text-amber-200 backdrop-blur-md">
                    <Mic className="h-3 w-3" />
                    Voice
                  </span>
                )}
                <span className="absolute bottom-2.5 right-3 rounded-full bg-black/60 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                  {product.sku}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="line-clamp-1 font-display text-lg font-bold text-indigo-slate">
                    {product.titleEn}
                  </h3>
                  {product.titleHi && (
                    <p className="line-clamp-1 text-xs font-medium text-crisp-ink/65">
                      {product.titleHi}
                    </p>
                  )}

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-warm-sand/65 p-2.5 text-center text-[11px]">
                    <div>
                      <p className="text-[9px] font-bold uppercase text-indigo-slate/50">Retail</p>
                      <p className="font-extrabold text-indigo-slate">
                        {formatInr(product.finalArtisanPriceInr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase text-emerald-trust">B2B</p>
                      <p className="font-extrabold text-emerald-trust">
                        {formatInr(product.suggestedB2bInr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase text-indigo-slate/50">Stock/MOQ</p>
                      <p className="font-bold text-indigo-slate">
                        {product.stockQty} / {product.moq}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 border-t border-indigo-slate/8 pt-3.5">
                  <div className="flex items-center justify-between text-[11px] text-crisp-ink/60">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Eye className="h-3.5 w-3.5" />
                      {product.viewsCount} views
                    </span>
                    <span>{product.craftCategory}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {product.status !== 'PUBLISHED' ? (
                      <button
                        type="button"
                        onClick={() => void handleQuickStatus(product, 'PUBLISHED')}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-emerald-trust px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <Rocket className="h-3 w-3" />
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleQuickStatus(product, 'DRAFT')}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-3 py-1.5 text-[11px] font-bold text-indigo-slate hover:bg-warm-sand"
                      >
                        <Archive className="h-3 w-3" />
                        Draft
                      </button>
                    )}

                    {product.status === 'PUBLISHED' && (
                      <button
                        type="button"
                        onClick={() => void handleQuickStatus(product, 'SOLD_OUT')}
                        className="cursor-pointer rounded-full border border-rose-500/25 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Sold Out
                      </button>
                    )}

                    <button
                      type="button"
                      title="Edit craft"
                      onClick={() => setEditing(product)}
                      className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white p-2 text-indigo-slate hover:bg-warm-sand"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Delete craft"
                      onClick={() => setDeleteTarget(product)}
                      className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Edit Craft Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => !isUpdating && setEditing(null)}
        title="Edit Craft Listing"
        subtitle={editing ? `SKU: ${editing.sku} · Fair Floor: ${formatInr(editing.minFairFloorInr)}` : undefined}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label htmlFor="ed-ten" className="mb-1 block text-xs font-bold text-indigo-slate/80">
              English Title *
            </label>
            <input
              id="ed-ten"
              type="text"
              required
              minLength={3}
              value={editTitleEn}
              onChange={(e) => setEditTitleEn(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label htmlFor="ed-thi" className="mb-1 block text-xs font-bold text-indigo-slate/80">
              Hindi Title
            </label>
            <input
              id="ed-thi"
              type="text"
              value={editTitleHi}
              onChange={(e) => setEditTitleHi(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ed-price" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                Final Price (₹) *
              </label>
              <input
                id="ed-price"
                type="number"
                min={1}
                required
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm font-bold outline-none"
              />
            </div>
            <div>
              <label htmlFor="ed-status" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                Status
              </label>
              <select
                id="ed-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ProductStatus)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="SOLD_OUT">SOLD OUT</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
          </div>

          {editing && editing.minFairFloorInr > 0 && Number(editPrice) < editing.minFairFloorInr && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-50 px-3 py-2 text-xs text-amber-950">
              <AlertTriangle className="h-4 w-4 shrink-0 text-ochre-gold" />
              Price is below your fair-wage floor ({formatInr(editing.minFairFloorInr)}).
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="ed-stock" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                Stock Qty
              </label>
              <input
                id="ed-stock"
                type="number"
                min={0}
                value={editStock}
                onChange={(e) => setEditStock(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label htmlFor="ed-moq" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                MOQ
              </label>
              <input
                id="ed-moq"
                type="number"
                min={1}
                value={editMoq}
                onChange={(e) => setEditMoq(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label htmlFor="ed-lead" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                Lead Days
              </label>
              <input
                id="ed-lead"
                type="number"
                min={1}
                value={editLead}
                onChange={(e) => setEditLead(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-indigo-slate">
            <input
              type="checkbox"
              checked={editGemReady}
              onChange={(e) => setEditGemReady(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-trust"
            />
            GeM &amp; ONDC Export Ready
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              disabled={isUpdating}
              className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-bold text-indigo-slate"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-indigo-slate px-5 py-2 text-xs font-bold text-heritage-ivory disabled:opacity-60"
            >
              {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Craft Listing"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.titleEn}" (${deleteTarget.sku})? Products with active B2B RFQs cannot be deleted and should be archived instead.`
            : ''
        }
        isLoading={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
