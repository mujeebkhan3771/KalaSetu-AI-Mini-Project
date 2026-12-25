import { motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck, MapPin, Mic, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MediaImage } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import { canSubmitRfq, type AuthUser } from '@/types/auth';
import type { Product } from '@/types/commerce';
import { formatInr } from '@/utils/format';

interface ProductCardProps {
  product: Product;
  currentUser: AuthUser | null;
  onRequestRfq: (product: Product) => void;
  onRequireBuyerAuth: (product: Product) => void;
}

export function ProductCard({
  product,
  currentUser,
  onRequestRfq,
  onRequireBuyerAuth,
}: ProductCardProps) {
  const { lang } = useLanguage();
  const isOwner = Boolean(currentUser && currentUser.id === product.artisanId);
  const eligibleForRfq = canSubmitRfq(currentUser?.role) && !isOwner;

  const primaryTitle = lang === 'hi' && product.titleHi ? product.titleHi : product.titleEn;
  const secondaryTitle =
    lang === 'hi' ? product.titleEn : product.titleHi && product.titleHi !== product.titleEn ? product.titleHi : null;

  const originLine = [
    product.artisan?.craftCluster,
    product.artisan?.district,
    product.stateOrigin,
  ]
    .filter(Boolean)
    .slice(0, 2)
    .join(' · ');

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="glass-heritage group flex h-full flex-col overflow-hidden rounded-3xl transition-shadow hover:shadow-2xl"
    >
      {/* Square Media */}
      <Link
        to={`/marketplace/${product.id}`}
        className="relative block aspect-square w-full overflow-hidden bg-warm-sand"
      >
        <MediaImage
          src={product.studioImageUrl || product.rawImageUrl}
          alt={product.titleEn}
          containerClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          fallbackLabel={product.craftCategory}
        />

        {/* Top-left badges */}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.artisan?.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-trust px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
              <BadgeCheck className="h-3 w-3" />
            </span>
          )}
          {product.voiceNoteUrl && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ochre-gold px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
              <Mic className="h-3 w-3" />
              {lang === 'hi' ? 'वॉइस कहानी' : 'Voice Story'}
            </span>
          )}
        </div>

        {/* Top-right category pill */}
        <span className="absolute right-3 top-3 max-w-[140px] truncate rounded-full border border-white/25 bg-indigo-slate/80 px-2.5 py-1 text-[10px] font-bold text-amber-200 backdrop-blur-md">
          {product.craftCategory}
        </span>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4.5">
        <div>
          <Link to={`/marketplace/${product.id}`}>
            <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-indigo-slate transition group-hover:text-royal-terracotta sm:text-[17px]">
              {primaryTitle}
            </h3>
          </Link>
          {secondaryTitle && (
            <p className="mt-0.5 line-clamp-1 text-xs font-medium text-crisp-ink/55">
              {secondaryTitle}
            </p>
          )}
          <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-crisp-ink/65">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-royal-terracotta" />
            <span className="truncate">{originLine || product.stateOrigin}</span>
          </p>
        </div>

        {/* Pricing Footer + Actions */}
        <div className="mt-4 space-y-3 border-t border-indigo-slate/8 pt-3.5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-slate/45">
                {lang === 'hi' ? 'खुदरा / B2B गाइड' : 'Retail / B2B Guide'}
              </p>
              <p className="mt-0.5 text-base font-extrabold text-indigo-slate">
                {formatInr(product.finalArtisanPriceInr)}{' '}
                <span className="text-xs font-bold text-emerald-trust">
                  / {formatInr(product.suggestedB2bInr)}
                </span>
              </p>
            </div>
            <div className="text-right text-[10px] font-bold">
              <span className="inline-block rounded-full bg-warm-sand px-2.5 py-0.5 text-indigo-slate">
                MOQ {product.moq}
              </span>
              <p
                className={`mt-1 ${
                  product.stockQty > 0 ? 'text-emerald-trust' : 'text-rose-600'
                }`}
              >
                {product.stockQty > 0 ? `${product.stockQty} in stock` : 'Out of stock'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/marketplace/${product.id}`}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-3 py-2 text-xs font-bold text-indigo-slate transition hover:bg-warm-sand"
            >
              {lang === 'hi' ? 'विवरण देखें' : 'Explore Craft'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            {isOwner ? (
              <Link
                to="/artisan"
                className="inline-flex items-center justify-center rounded-full bg-indigo-slate px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-indigo-slate-soft"
              >
                {lang === 'hi' ? 'प्रबंधित करें' : 'Manage'}
              </Link>
            ) : eligibleForRfq ? (
              <button
                type="button"
                onClick={() => onRequestRfq(product)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
              >
                <Send className="h-3 w-3" />
                {lang === 'hi' ? 'थोक RFQ' : 'Bulk RFQ'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onRequireBuyerAuth(product)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-indigo-slate px-3.5 py-2 text-xs font-bold text-heritage-ivory transition hover:bg-indigo-slate-soft"
              >
                <Send className="h-3 w-3" />
                {lang === 'hi' ? 'थोक RFQ' : 'Bulk RFQ'}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
