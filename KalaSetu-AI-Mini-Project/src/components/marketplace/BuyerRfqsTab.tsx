import {
  ArrowRight,
  BadgeCheck,
  Clock,
  FileSpreadsheet,
  IndianRupee,
  Loader2,
  MapPin,
  MessageSquareReply,
  Phone,
  Send,
  Store,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MediaImage } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import { useGetOutgoingRfqsQuery } from '@/store/api/rfqApi';
import type { RfqStatus } from '@/types/commerce';
import { formatInr, formatShortDateTime } from '@/utils/format';

type StatusFilter = 'ALL' | RfqStatus;

const STATUS_BADGE: Record<RfqStatus, string> = {
  PENDING: 'bg-ochre-gold/15 text-ochre-gold border-ochre-gold/30',
  COUNTERED: 'bg-royal-terracotta/12 text-royal-terracotta border-royal-terracotta/25',
  ACCEPTED: 'bg-emerald-trust/12 text-emerald-trust border-emerald-trust/25',
  COMPLETED: 'bg-indigo-slate text-heritage-ivory border-indigo-slate',
  REJECTED: 'bg-rose-500/12 text-rose-700 border-rose-500/25',
};

const FILTER_PILLS: StatusFilter[] = [
  'ALL',
  'PENDING',
  'COUNTERED',
  'ACCEPTED',
  'COMPLETED',
  'REJECTED',
];

interface BuyerRfqsTabProps {
  onExploreCrafts: () => void;
}

export function BuyerRfqsTab({ onExploreCrafts }: BuyerRfqsTabProps) {
  const { lang } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const { data, isLoading } = useGetOutgoingRfqsQuery(
    { status: 'ALL', limit: 100 },
    { pollingInterval: 30_000 },
  );

  const allRfqs = data?.rfqs ?? [];

  const { counts, pipelineValue, filtered } = useMemo(() => {
    const nextCounts: Record<StatusFilter, number> = {
      ALL: allRfqs.length,
      PENDING: 0,
      COUNTERED: 0,
      ACCEPTED: 0,
      COMPLETED: 0,
      REJECTED: 0,
    };

    let pipeline = 0;
    for (const rfq of allRfqs) {
      nextCounts[rfq.status] = (nextCounts[rfq.status] ?? 0) + 1;
      if (rfq.status === 'ACCEPTED' || rfq.status === 'COMPLETED') {
        const unit =
          rfq.counterUnitPriceInr && rfq.counterUnitPriceInr > 0
            ? rfq.counterUnitPriceInr
            : rfq.offeredUnitPriceInr;
        pipeline += rfq.quantity * unit;
      }
    }

    const list =
      statusFilter === 'ALL' ? allRfqs : allRfqs.filter((rfq) => rfq.status === statusFilter);

    return { counts: nextCounts, pipelineValue: pipeline, filtered: list };
  }, [allRfqs, statusFilter]);

  const kpis = [
    {
      label: lang === 'hi' ? 'कुल पूछताछ' : 'Total Inquiries',
      value: String(counts.ALL),
      icon: FileSpreadsheet,
      tone: 'bg-indigo-slate text-heritage-ivory',
    },
    {
      label: lang === 'hi' ? 'प्रतीक्षारत उत्तर' : 'Pending Response',
      value: String(counts.PENDING),
      icon: Clock,
      tone: 'bg-ochre-gold/14 text-ochre-gold',
    },
    {
      label: lang === 'hi' ? 'काउंटर-ऑफ़र मिले' : 'Counter-Offers',
      value: String(counts.COUNTERED),
      icon: MessageSquareReply,
      tone: 'bg-royal-terracotta/12 text-royal-terracotta',
    },
    {
      label: lang === 'hi' ? 'स्वीकृत / पूर्ण मूल्य' : 'Accepted / Completed',
      value: formatInr(pipelineValue),
      icon: IndianRupee,
      tone: 'bg-emerald-trust/12 text-emerald-trust',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {kpis.map((item) => (
          <div key={item.label} className="glass-heritage flex items-start gap-3.5 rounded-3xl p-4.5">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${item.tone}`}>
              <item.icon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-bold text-indigo-slate sm:text-2xl">
                {item.value}
              </p>
              <p className="text-[11px] font-semibold text-crisp-ink/60">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Status Filter Pills */}
      <div className="glass-heritage flex flex-wrap items-center gap-1.5 rounded-3xl p-4">
        {FILTER_PILLS.map((pill) => {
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
                className={`rounded-full px-1.5 text-[10px] ${
                  active ? 'bg-white/20 text-amber-200' : 'bg-warm-sand text-indigo-slate/70'
                }`}
              >
                {counts[pill]}
              </span>
            </button>
          );
        })}
      </div>

      {/* RFQ Timeline Cards */}
      {isLoading ? (
        <div className="glass-heritage rounded-3xl py-16 text-center text-xs text-crisp-ink/60">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-royal-terracotta" />
          Loading your bulk RFQ inquiries…
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-heritage rounded-3xl px-6 py-16 text-center">
          <Send className="mx-auto h-10 w-10 text-royal-terracotta/55" />
          <h3 className="mt-3 font-display text-xl font-bold text-indigo-slate">
            {allRfqs.length === 0
              ? lang === 'hi'
                ? 'अभी तक कोई RFQ नहीं भेजा गया'
                : 'No bulk quote requests yet'
              : lang === 'hi'
                ? 'इस स्थिति में कोई RFQ नहीं'
                : 'No inquiries with this status'}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-crisp-ink/65">
            {lang === 'hi'
              ? 'सत्यापित विरासत शिल्प देखें और किसी भी उत्पाद पर सीधे कारीगर को थोक कोटेशन भेजें।'
              : 'Browse verified heritage crafts and submit a direct bulk quote request to start sourcing straight from artisan clusters.'}
          </p>
          <button
            type="button"
            onClick={onExploreCrafts}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
          >
            <Store className="h-4 w-4" />
            {lang === 'hi' ? 'विरासत शिल्प देखें' : 'Explore Heritage Crafts'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((rfq) => {
            const effectiveUnit =
              rfq.counterUnitPriceInr && rfq.counterUnitPriceInr > 0
                ? rfq.counterUnitPriceInr
                : rfq.offeredUnitPriceInr;
            const totalValue = rfq.quantity * effectiveUnit;
            const showPhone =
              (rfq.status === 'ACCEPTED' || rfq.status === 'COMPLETED') && rfq.artisan?.phone;

            return (
              <article key={rfq.id} className="glass-heritage rounded-3xl p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row">
                  <Link
                    to={rfq.product ? `/marketplace/${rfq.product.id}` : '/marketplace'}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-indigo-slate/10 bg-warm-sand"
                  >
                    <MediaImage
                      src={rfq.product?.studioImageUrl || rfq.product?.rawImageUrl}
                      alt={rfq.product?.titleEn || 'Craft'}
                      containerClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_BADGE[rfq.status]}`}
                          >
                            {rfq.status}
                          </span>
                          {rfq.product?.sku && (
                            <span className="font-mono text-[11px] text-indigo-slate/50">
                              {rfq.product.sku}
                            </span>
                          )}
                          {rfq.product?.craftCategory && (
                            <span className="rounded-full bg-warm-sand px-2.5 py-0.5 text-[10px] font-semibold text-indigo-slate/80">
                              {rfq.product.craftCategory}
                            </span>
                          )}
                        </div>

                        <Link
                          to={rfq.product ? `/marketplace/${rfq.product.id}` : '/marketplace'}
                          className="mt-1 inline-block font-display text-lg font-bold text-indigo-slate hover:text-royal-terracotta"
                        >
                          {rfq.product?.titleEn || 'Craft Listing'}
                        </Link>

                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-crisp-ink/70">
                          <span className="inline-flex items-center gap-1 font-semibold text-indigo-slate">
                            {rfq.artisan?.name || 'Artisan'}
                            {rfq.artisan?.isVerified && (
                              <BadgeCheck className="h-3.5 w-3.5 text-emerald-trust" />
                            )}
                          </span>
                          {(rfq.artisan?.craftCluster || rfq.artisan?.state) && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-royal-terracotta" />
                              {[rfq.artisan.craftCluster, rfq.artisan.state]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          )}
                          {showPhone && (
                            <a
                              href={`tel:${rfq.artisan?.phone}`}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-trust/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-trust hover:bg-emerald-trust/20"
                            >
                              <Phone className="h-3 w-3" />
                              {rfq.artisan?.phone}
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="text-right text-[11px] text-crisp-ink/55">
                        <p>Sent {formatShortDateTime(rfq.createdAt)}</p>
                        {rfq.updatedAt !== rfq.createdAt && (
                          <p>Updated {formatShortDateTime(rfq.updatedAt)}</p>
                        )}
                      </div>
                    </div>

                    {/* Commercial Breakdown */}
                    <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-warm-sand/65 p-3.5 text-xs sm:grid-cols-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-indigo-slate/50">Qty</p>
                        <p className="mt-0.5 text-sm font-extrabold text-indigo-slate">
                          {rfq.quantity} pcs
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-indigo-slate/50">
                          Your Offer
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-indigo-slate">
                          {formatInr(rfq.offeredUnitPriceInr)}
                          <span className="text-[10px] font-medium">/u</span>
                        </p>
                      </div>
                      <div
                        className={
                          rfq.counterUnitPriceInr
                            ? 'rounded-xl bg-amber-100/90 px-2.5 py-1 ring-1 ring-ochre-gold/30'
                            : ''
                        }
                      >
                        <p className="text-[10px] font-bold uppercase text-royal-terracotta">
                          Counter-Offer
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-royal-terracotta">
                          {rfq.counterUnitPriceInr ? `${formatInr(rfq.counterUnitPriceInr)}/u` : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-indigo-slate/50">
                          Total Value
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-emerald-trust">
                          {formatInr(totalValue)}
                        </p>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-[10px] font-bold uppercase text-indigo-slate/50">
                          Deliver To
                        </p>
                        <p className="mt-0.5 truncate text-xs font-bold text-indigo-slate">
                          {rfq.deliveryState}
                        </p>
                      </div>
                    </div>

                    {rfq.message && (
                      <p className="text-xs text-crisp-ink/75">
                        <strong className="text-indigo-slate">Your message:</strong> &ldquo;
                        {rfq.message}&rdquo;
                      </p>
                    )}

                    {rfq.artisanResponse && (
                      <div className="rounded-2xl border-l-4 border-emerald-trust bg-emerald-trust/8 px-4 py-3 text-xs text-indigo-slate">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-trust">
                          Artisan Response
                        </p>
                        <p className="mt-1 leading-relaxed">{rfq.artisanResponse}</p>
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
