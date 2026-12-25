import {
  BadgeCheck,
  BellRing,
  Building2,
  Check,
  CheckCheck,
  Inbox,
  Loader2,
  MapPin,
  MessageSquareReply,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { MediaImage } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import {
  useGetIncomingRfqsQuery,
  useMarkRfqHeardMutation,
  useRespondRfqMutation,
} from '@/store/api/rfqApi';
import type { Rfq, RfqStatus } from '@/types/commerce';
import { getApiErrorMessage } from '@/utils/errors';
import { speakText, stopSpeaking } from '@/utils/speech';
import { formatInr } from './studio/types';

type RfqFilter = 'ALL' | RfqStatus;

const RFQ_BADGE: Record<RfqStatus, string> = {
  PENDING: 'bg-ochre-gold/15 text-ochre-gold border-ochre-gold/30',
  COUNTERED: 'bg-royal-terracotta/12 text-royal-terracotta border-royal-terracotta/25',
  ACCEPTED: 'bg-emerald-trust/12 text-emerald-trust border-emerald-trust/25',
  COMPLETED: 'bg-indigo-slate text-heritage-ivory border-indigo-slate',
  REJECTED: 'bg-rose-500/12 text-rose-700 border-rose-500/25',
};

const FILTER_PILLS: RfqFilter[] = ['ALL', 'PENDING', 'COUNTERED', 'ACCEPTED', 'COMPLETED', 'REJECTED'];

export function IncomingRfqsTab() {
  const { lang } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<RfqFilter>('ALL');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [counterOpenId, setCounterOpenId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState('');
  const [counterNote, setCounterNote] = useState('');

  const { data, isLoading } = useGetIncomingRfqsQuery(
    { status: statusFilter, limit: 30 },
    { pollingInterval: 30_000 },
  );

  const [markHeard] = useMarkRfqHeardMutation();
  const [respondRfq, { isLoading: isResponding }] = useRespondRfqMutation();

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const rfqs = data?.rfqs ?? [];
  const unreadAudioCount = data?.unreadAudioCount ?? 0;
  const statusCounts = data?.statusCounts;

  const handleListenRfq = (rfq: Rfq) => {
    if (speakingId === rfq.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }

    const buyerLabel = rfq.buyer?.organizationName || rfq.buyer?.name || 'a verified buyer';
    const productName =
      lang === 'hi'
        ? rfq.product?.titleHi || rfq.product?.titleEn || 'आपके शिल्प'
        : rfq.product?.titleEn || 'your craft';
    const total = rfq.quantity * rfq.offeredUnitPriceInr;

    const spoken =
      lang === 'hi'
        ? `नया थोक ऑर्डर संदेश। ${buyerLabel} ने ${productName} के ${rfq.quantity} पीस के लिए ${rfq.offeredUnitPriceInr} रुपये प्रति पीस का प्रस्ताव भेजा है। कुल राशि ${total} रुपये। डिलीवरी राज्य: ${rfq.deliveryState}।`
        : `New buyer quote request. ${buyerLabel} wants ${rfq.quantity} units of ${productName} at ${rfq.offeredUnitPriceInr} rupees per unit. Total order value is ${total} rupees. Delivery state: ${rfq.deliveryState}.`;

    const started = speakText(spoken, lang === 'hi' ? 'hi-IN' : 'en-IN', {
      onStart: () => setSpeakingId(rfq.id),
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });

    if (!started) {
      toast.info('Speech synthesis is not supported in this browser.');
    }

    if (!rfq.audioAlertRead) {
      void markHeard(rfq.id).unwrap().catch(() => undefined);
    }
  };

  const handleRespond = async (
    rfq: Rfq,
    status: 'ACCEPTED' | 'COUNTERED' | 'REJECTED' | 'COMPLETED',
  ) => {
    if (status === 'COUNTERED') {
      const priceNum = Number(counterPrice);
      if (!(priceNum > 0)) {
        toast.error('Please enter a valid counter-offer unit price');
        return;
      }
      try {
        await respondRfq({
          id: rfq.id,
          status: 'COUNTERED',
          counterUnitPriceInr: priceNum,
          artisanResponse: counterNote.trim() || undefined,
        }).unwrap();
        toast.success('Counter-offer sent to buyer');
        setCounterOpenId(null);
        setCounterPrice('');
        setCounterNote('');
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Failed to send counter-offer'));
      }
      return;
    }

    try {
      await respondRfq({ id: rfq.id, status }).unwrap();
      toast.success(`Order marked ${status}`);
      if (counterOpenId === rfq.id) setCounterOpenId(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update RFQ'));
    }
  };

  return (
    <div className="space-y-5">
      {/* Unread Voice Alert Banner */}
      {unreadAudioCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-royal-terracotta/30 bg-gradient-to-r from-royal-terracotta to-ochre-gold px-5 py-4 text-white shadow-lg shadow-royal-terracotta/25">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20">
              <BellRing className="h-5 w-5 animate-bounce" />
            </span>
            <div>
              <p className="text-sm font-extrabold">
                {lang === 'hi'
                  ? `आपके पास ${unreadAudioCount} नई खरीदार पूछताछ है`
                  : `You have ${unreadAudioCount} new buyer inquiry${unreadAudioCount === 1 ? '' : 's'}`}
              </p>
              <p className="text-xs text-white/90">
                {lang === 'hi'
                  ? 'ऑर्डर का विवरण सुनने के लिए किसी भी कार्ड पर "सुनें" दबाएं।'
                  : 'Tap Listen on any card below to hear the full quote aloud.'}
              </p>
            </div>
          </div>
          {statusFilter !== 'PENDING' && (
            <button
              type="button"
              onClick={() => setStatusFilter('PENDING')}
              className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-xs font-bold text-indigo-slate hover:bg-amber-50"
            >
              {lang === 'hi' ? 'लंबित देखें' : 'View Pending'}
            </button>
          )}
        </div>
      )}

      {/* Status Filter Pills */}
      <div className="glass-heritage flex flex-wrap items-center gap-1.5 rounded-3xl p-4">
        {FILTER_PILLS.map((pill) => {
          const count = statusCounts?.[pill] ?? 0;
          const active = statusFilter === pill;
          return (
            <button
              key={pill}
              type="button"
              onClick={() => setStatusFilter(pill)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-indigo-slate text-heritage-ivory'
                  : 'border border-indigo-slate/12 bg-white text-indigo-slate/75 hover:bg-warm-sand'
              }`}
            >
              <span>{pill === 'ALL' ? (lang === 'hi' ? 'सभी' : 'All') : pill}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  active ? 'bg-white/20 text-amber-200' : 'bg-warm-sand text-indigo-slate/70'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* RFQ Cards */}
      {isLoading ? (
        <div className="glass-heritage rounded-3xl py-16 text-center text-xs text-crisp-ink/60">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-royal-terracotta" />
          Loading incoming buyer orders…
        </div>
      ) : rfqs.length === 0 ? (
        <div className="glass-heritage rounded-3xl px-6 py-16 text-center">
          <Inbox className="mx-auto h-10 w-10 text-royal-terracotta/55" />
          <h3 className="mt-3 font-display text-xl font-bold text-indigo-slate">
            {lang === 'hi' ? 'कोई खरीदार ऑर्डर नहीं' : 'No incoming RFQs here'}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-crisp-ink/65">
            {lang === 'hi'
              ? 'जब B2B खरीदार आपके प्रकाशित शिल्पों पर कोटेशन भेजेंगे, तो वे यहाँ वॉइस अलर्ट के साथ दिखेंगे।'
              : 'When B2B buyers submit bulk quote requests on your published crafts, they will appear here with voice alerts.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rfqs.map((rfq) => {
            const totalValue = rfq.quantity * rfq.offeredUnitPriceInr;
            const isSpeakingThis = speakingId === rfq.id;
            const isCounterOpen = counterOpenId === rfq.id;

            return (
              <article
                key={rfq.id}
                className={`glass-heritage rounded-3xl p-5 transition ${
                  !rfq.audioAlertRead && rfq.status === 'PENDING'
                    ? 'ring-2 ring-royal-terracotta/35'
                    : ''
                }`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start">
                  {/* Product thumbnail */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-indigo-slate/10 bg-warm-sand">
                    <MediaImage
                      src={rfq.product?.studioImageUrl || rfq.product?.rawImageUrl}
                      alt={rfq.product?.titleEn || 'Craft'}
                      containerClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Core info */}
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${RFQ_BADGE[rfq.status]}`}
                          >
                            {rfq.status}
                          </span>
                          {!rfq.audioAlertRead && rfq.status === 'PENDING' && (
                            <span className="rounded-full bg-royal-terracotta px-2 py-0.5 text-[10px] font-bold text-white">
                              NEW
                            </span>
                          )}
                          <span className="font-mono text-[11px] text-indigo-slate/50">
                            {rfq.product?.sku}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-indigo-slate">
                          {lang === 'hi' && rfq.product?.titleHi
                            ? rfq.product.titleHi
                            : rfq.product?.titleEn || 'Craft Product'}
                        </h3>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-crisp-ink/70">
                          <span className="inline-flex items-center gap-1 font-semibold text-indigo-slate">
                            <Building2 className="h-3.5 w-3.5 text-royal-terracotta" />
                            {rfq.buyer?.name}
                            {rfq.buyer?.organizationName ? ` (${rfq.buyer.organizationName})` : ''}
                            {rfq.buyer?.isVerified && (
                              <BadgeCheck className="h-3.5 w-3.5 text-emerald-trust" />
                            )}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-ochre-gold" />
                            Deliver to {rfq.deliveryState}
                          </span>
                        </p>
                      </div>

                      {/* Voice Readback Button */}
                      <button
                        type="button"
                        onClick={() => handleListenRfq(rfq)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-sm transition ${
                          isSpeakingThis
                            ? 'bg-royal-terracotta text-white'
                            : 'bg-indigo-slate text-amber-200 hover:bg-indigo-slate-soft'
                        }`}
                      >
                        {isSpeakingThis ? (
                          <Square className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                        {isSpeakingThis
                          ? lang === 'hi'
                            ? 'रोकें'
                            : 'Stop'
                          : lang === 'hi'
                            ? 'ऑर्डर सुनें'
                            : 'Listen'}
                      </button>
                    </div>

                    {/* Financials */}
                    <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-warm-sand/65 p-3 text-xs sm:grid-cols-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-indigo-slate/50">Quantity</p>
                        <p className="mt-0.5 text-sm font-extrabold text-indigo-slate">
                          {rfq.quantity} pcs
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-indigo-slate/50">Offered Unit</p>
                        <p className="mt-0.5 text-sm font-extrabold text-emerald-trust">
                          {formatInr(rfq.offeredUnitPriceInr)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-indigo-slate/50">Total Value</p>
                        <p className="mt-0.5 text-sm font-extrabold text-indigo-slate">
                          {formatInr(totalValue)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-royal-terracotta">Counter Offer</p>
                        <p className="mt-0.5 text-sm font-extrabold text-royal-terracotta">
                          {rfq.counterUnitPriceInr ? formatInr(rfq.counterUnitPriceInr) : '—'}
                        </p>
                      </div>
                    </div>

                    {rfq.message && (
                      <p className="rounded-xl border-l-3 border-ochre-gold bg-white/85 px-3.5 py-2 text-xs text-crisp-ink/80">
                        <strong>Buyer note:</strong> &ldquo;{rfq.message}&rdquo;
                      </p>
                    )}

                    {rfq.artisanResponse && (
                      <p className="rounded-xl border-l-3 border-emerald-trust bg-emerald-trust/6 px-3.5 py-2 text-xs text-crisp-ink/80">
                        <strong>Your response:</strong> {rfq.artisanResponse}
                      </p>
                    )}

                    {/* Response Controls */}
                    {(rfq.status === 'PENDING' || rfq.status === 'COUNTERED') && (
                      <div className="space-y-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={isResponding}
                            onClick={() => void handleRespond(rfq, 'ACCEPTED')}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-trust px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {lang === 'hi' ? 'स्वीकार करें' : 'Accept Offer'}
                          </button>

                          <button
                            type="button"
                            disabled={isResponding}
                            onClick={() => {
                              if (isCounterOpen) {
                                setCounterOpenId(null);
                              } else {
                                setCounterOpenId(rfq.id);
                                setCounterPrice(
                                  String(
                                    rfq.counterUnitPriceInr ||
                                      rfq.product?.suggestedB2bInr ||
                                      rfq.offeredUnitPriceInr,
                                  ),
                                );
                                setCounterNote(rfq.artisanResponse || '');
                              }
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-royal-terracotta/30 bg-royal-terracotta/8 px-4 py-2 text-xs font-bold text-royal-terracotta hover:bg-royal-terracotta/15"
                          >
                            <MessageSquareReply className="h-3.5 w-3.5" />
                            {lang === 'hi' ? 'काउंटर ऑफ़र' : 'Counter Offer'}
                          </button>

                          <button
                            type="button"
                            disabled={isResponding}
                            onClick={() => void handleRespond(rfq, 'REJECTED')}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                          >
                            <X className="h-3.5 w-3.5" />
                            {lang === 'hi' ? 'अस्वीकार' : 'Decline'}
                          </button>
                        </div>

                        {isCounterOpen && (
                          <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-royal-terracotta/25 bg-white p-3.5 sm:grid-cols-12">
                            <div className="sm:col-span-4">
                              <label className="mb-1 block text-[10px] font-bold uppercase text-indigo-slate/65">
                                Counter Unit Price (₹)
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={counterPrice}
                                onChange={(e) => setCounterPrice(e.target.value)}
                                className="w-full rounded-xl border border-indigo-slate/15 px-3 py-2 text-xs font-bold outline-none"
                              />
                            </div>
                            <div className="sm:col-span-5">
                              <label className="mb-1 block text-[10px] font-bold uppercase text-indigo-slate/65">
                                Short Note (optional)
                              </label>
                              <input
                                type="text"
                                value={counterNote}
                                onChange={(e) => setCounterNote(e.target.value)}
                                placeholder="e.g. Includes protective packing"
                                className="w-full rounded-xl border border-indigo-slate/15 px-3 py-2 text-xs outline-none"
                              />
                            </div>
                            <div className="flex items-end sm:col-span-3">
                              <button
                                type="button"
                                disabled={isResponding}
                                onClick={() => void handleRespond(rfq, 'COUNTERED')}
                                className="w-full cursor-pointer rounded-full bg-royal-terracotta py-2 text-xs font-bold text-white hover:bg-royal-terracotta-deep disabled:opacity-60"
                              >
                                Send Counter
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {rfq.status === 'ACCEPTED' && (
                      <div className="pt-1">
                        <button
                          type="button"
                          disabled={isResponding}
                          onClick={() => void handleRespond(rfq, 'COMPLETED')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-indigo-slate px-5 py-2 text-xs font-bold text-amber-200 hover:bg-indigo-slate-soft disabled:opacity-60"
                        >
                          <CheckCheck className="h-4 w-4" />
                          {lang === 'hi' ? 'ऑर्डर पूर्ण चिह्नित करें' : 'Mark Order Completed'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
