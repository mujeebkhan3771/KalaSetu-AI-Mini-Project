import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { MediaImage } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import { useCreateRfqMutation } from '@/store/api/rfqApi';
import { useAppSelector } from '@/store/hooks';
import { INDIAN_STATES } from '@/types/auth';
import type { Product } from '@/types/commerce';
import { getApiErrorMessage } from '@/utils/errors';
import { formatInr } from '@/utils/format';

interface RfqDrawerProps {
  product: Product | null;
  onClose: () => void;
  onSubmittedSuccess?: () => void;
}

export function RfqDrawer({ product, onClose, onSubmittedSuccess }: RfqDrawerProps) {
  const { lang } = useLanguage();
  const user = useAppSelector((state) => state.auth.user);

  const [quantity, setQuantity] = useState(5);
  const [offeredUnitPrice, setOfferedUnitPrice] = useState(0);
  const [deliveryState, setDeliveryState] = useState('');
  const [message, setMessage] = useState('');
  const [submittedRfqId, setSubmittedRfqId] = useState<string | null>(null);

  const [createRfq, { isLoading }] = useCreateRfqMutation();

  useEffect(() => {
    if (!product) return;
    setQuantity(Math.max(1, product.moq || 1));
    setOfferedUnitPrice(product.suggestedB2bInr || product.finalArtisanPriceInr || 100);
    setDeliveryState(user?.state || '');
    setMessage('');
    setSubmittedRfqId(null);
  }, [product, user?.state]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [product, isLoading, onClose]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!product) return;

    if (!(quantity >= 1)) {
      toast.error('Order quantity must be at least 1');
      return;
    }
    if (!(offeredUnitPrice > 0)) {
      toast.error('Offered unit price must be greater than 0');
      return;
    }
    if (!deliveryState.trim()) {
      toast.error('Please select a delivery state');
      return;
    }
    if (message.trim().length < 10) {
      toast.error('Please include at least 10 characters about your requirements or packaging');
      return;
    }

    try {
      const res = await createRfq({
        productId: product.id,
        quantity: Math.round(quantity),
        offeredUnitPriceInr: Math.round(offeredUnitPrice),
        deliveryState: deliveryState.trim(),
        message: message.trim(),
      }).unwrap();

      setSubmittedRfqId(res.rfq.id);
      toast.success(
        lang === 'hi' ? 'थोक कोटेशन अनुरोध भेजा गया!' : 'Bulk RFQ submitted to artisan!',
        {
          description: `${res.rfq.quantity} units at ${formatInr(res.rfq.offeredUnitPriceInr)}/unit`,
        },
      );
      onSubmittedSuccess?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to submit RFQ'));
    }
  };

  const totalDealValue = Math.max(0, Math.round(quantity * offeredUnitPrice));
  const floor = product?.minFairFloorInr ?? 0;
  const supportsFairWage = floor <= 0 || offeredUnitPrice >= floor;
  const belowMoq = product ? quantity < Math.max(1, product.moq) : false;

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end sm:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rfq-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isLoading && onClose()}
            className="absolute inset-0 bg-indigo-slate/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%', opacity: 0.9 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.9 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-heritage-ivory shadow-2xl sm:h-full sm:max-w-lg sm:rounded-l-3xl sm:rounded-tr-none"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-indigo-slate/10 bg-white/90 px-6 py-4 backdrop-blur-md">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-royal-terracotta">
                  {lang === 'hi' ? 'प्रत्यक्ष B2B कोटेशन' : 'Direct B2B Sourcing'}
                </p>
                <h2
                  id="rfq-drawer-title"
                  className="font-display text-xl font-bold text-indigo-slate"
                >
                  {lang === 'hi' ? 'थोक कोटेशन भेजें (RFQ)' : 'Request Bulk Quote (RFQ)'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => !isLoading && onClose()}
                aria-label="Close RFQ drawer"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-warm-sand text-indigo-slate hover:bg-indigo-slate/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Product Summary */}
            <div className="flex items-center gap-3.5 border-b border-indigo-slate/8 bg-warm-sand/60 px-6 py-3.5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-indigo-slate/10 bg-white">
                <MediaImage
                  src={product.studioImageUrl || product.rawImageUrl}
                  alt={product.titleEn}
                  containerClassName="h-full w-full"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] font-semibold text-indigo-slate/55">
                  {product.sku} · {product.craftCategory}
                </p>
                <p className="truncate font-display text-sm font-bold text-indigo-slate">
                  {product.titleEn}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-crisp-ink/75">
                  B2B Guide:{' '}
                  <span className="text-emerald-trust">
                    {formatInr(product.suggestedB2bInr || product.finalArtisanPriceInr)}
                  </span>{' '}
                  · MOQ {product.moq} units
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {submittedRfqId ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex h-full flex-col items-center justify-center py-8 text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-trust text-white shadow-xl">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold text-indigo-slate">
                    {lang === 'hi' ? 'अनुरोध सफलतापूर्वक भेजा गया!' : 'Quote Request Sent!'}
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-crisp-ink/70 sm:text-sm">
                    {product.artisan?.name || 'The artisan'} has been notified with a voice order
                    alert for <strong>{quantity} units</strong> ({formatInr(totalDealValue)} total).
                  </p>

                  <div className="mt-7 flex w-full max-w-xs flex-col gap-2.5">
                    <Link
                      to="/marketplace?tab=rfqs"
                      onClick={onClose}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-slate px-5 py-3 text-xs font-bold text-heritage-ivory shadow-md hover:bg-indigo-slate-soft"
                    >
                      {lang === 'hi' ? 'मेरे RFQ ट्रैक करें' : 'Track in My Bulk RFQs'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={onClose}
                      className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white px-5 py-2.5 text-xs font-bold text-indigo-slate hover:bg-warm-sand"
                    >
                      {lang === 'hi' ? 'ब्राउज़ करना जारी रखें' : 'Continue Browsing'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form id="rfq-drawer-form" onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="rfq-qty"
                        className="mb-1 block text-xs font-bold text-indigo-slate/80"
                      >
                        Order Quantity *
                      </label>
                      <input
                        id="rfq-qty"
                        type="number"
                        min={1}
                        required
                        value={quantity || ''}
                        onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm font-bold text-indigo-slate outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="rfq-price"
                        className="mb-1 block text-xs font-bold text-indigo-slate/80"
                      >
                        Offered Unit Price (₹) *
                      </label>
                      <input
                        id="rfq-price"
                        type="number"
                        min={1}
                        required
                        value={offeredUnitPrice || ''}
                        onChange={(e) => setOfferedUnitPrice(Math.max(0, Number(e.target.value)))}
                        className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm font-bold text-indigo-slate outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                      />
                    </div>
                  </div>

                  {belowMoq && (
                    <div className="flex items-start gap-2 rounded-xl border border-ochre-gold/30 bg-amber-50/90 px-3 py-2 text-[11px] text-amber-950">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ochre-gold" />
                      <span>
                        Below standard MOQ ({product.moq} units). You can still submit this as a
                        custom sample inquiry—please note it in your message.
                      </span>
                    </div>
                  )}

                  {/* Live Deal & Ethical Wage Meter */}
                  <div className="rounded-2xl border border-indigo-slate/10 bg-white p-4 shadow-2xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-slate/55">
                        Estimated Total Deal
                      </span>
                      <span className="font-display text-2xl font-bold text-indigo-slate">
                        {formatInr(totalDealValue)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-slate/8 pt-3">
                      {supportsFairWage ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-trust/12 px-3 py-1 text-[11px] font-bold text-emerald-trust">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Supports Fair Artisan Wage
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-ochre-gold/14 px-3 py-1 text-[11px] font-bold text-amber-900">
                          <AlertTriangle className="h-3.5 w-3.5 text-ochre-gold" />
                          Below Fair Floor ({formatInr(floor)})
                        </span>
                      )}

                      {!supportsFairWage && floor > 0 && (
                        <button
                          type="button"
                          onClick={() => setOfferedUnitPrice(floor)}
                          className="cursor-pointer text-[11px] font-bold text-royal-terracotta hover:underline"
                        >
                          Match {formatInr(floor)}
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-state"
                      className="mb-1 block text-xs font-bold text-indigo-slate/80"
                    >
                      Delivery State *
                    </label>
                    <select
                      id="rfq-state"
                      required
                      value={deliveryState}
                      onChange={(e) => setDeliveryState(e.target.value)}
                      className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm text-indigo-slate outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                    >
                      <option value="">Select delivery state</option>
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-msg"
                      className="mb-1 block text-xs font-bold text-indigo-slate/80"
                    >
                      Requirements / Packaging Message * (min 10 chars)
                    </label>
                    <textarea
                      id="rfq-msg"
                      rows={4}
                      required
                      minLength={10}
                      maxLength={1200}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Specify expected dispatch timeline, gift/export packaging preferences, color assortments, or custom tagging…"
                      className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm text-indigo-slate outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                    />
                    <p className="mt-1 text-right text-[10px] text-indigo-slate/45">
                      {message.trim().length} / 1200
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Footer Submit */}
            {!submittedRfqId && (
              <div className="border-t border-indigo-slate/10 bg-white/95 px-6 py-4 backdrop-blur-md">
                <button
                  type="submit"
                  form="rfq-drawer-form"
                  disabled={isLoading}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-royal-terracotta/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {isLoading
                    ? lang === 'hi'
                      ? 'भेजा जा रहा है…'
                      : 'Submitting RFQ…'
                    : lang === 'hi'
                      ? 'कारीगर को कोटेशन भेजें'
                      : 'Submit Quote Request'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
