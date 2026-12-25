import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Boxes,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Languages,
  Layers,
  Loader2,
  LogIn,
  MapPin,
  Ruler,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { RfqDrawer } from '@/components/marketplace/RfqDrawer';
import { VoiceStoryPlayer } from '@/components/marketplace/VoiceStoryPlayer';
import { MediaImage } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import { useGetProductByIdQuery } from '@/store/api/productsApi';
import { useAppSelector } from '@/store/hooks';
import { canSubmitRfq } from '@/types/auth';
import { formatInr } from '@/utils/format';

export default function ProductDetailPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const { lang, toggleLang } = useLanguage();
  const user = useAppSelector((state) => state.auth.user);

  const { data, isLoading, isError } = useGetProductByIdQuery(id, { skip: !id });
  const product = data?.product;

  const [photoView, setPhotoView] = useState<'studio' | 'raw'>('studio');
  const [detailLang, setDetailLang] = useState<'en' | 'hi'>(lang);
  const [rfqOpen, setRfqOpen] = useState(false);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success(lang === 'hi' ? 'लिंक कॉपी हो गया!' : 'Product link copied to clipboard');
    } catch {
      toast.info('Copy the URL from your browser address bar to share.');
    }
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="heritage-mesh flex min-h-[70vh] items-center justify-center px-6">
          <div className="glass-heritage flex flex-col items-center gap-3 rounded-3xl px-10 py-8">
            <Loader2 className="h-6 w-6 animate-spin text-royal-terracotta" />
            <p className="text-xs font-semibold text-crisp-ink/70">Loading heritage craft…</p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (isError || !product) {
    return (
      <PublicLayout>
        <div className="heritage-mesh flex min-h-[70vh] items-center justify-center px-6">
          <div className="glass-heritage max-w-md rounded-3xl p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-indigo-slate">Craft Not Found</h1>
            <p className="mt-2 text-xs leading-relaxed text-crisp-ink/65 sm:text-sm">
              This craft listing may have been moved to draft, archived, or removed by the artisan.
            </p>
            <Link
              to="/marketplace"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-slate px-6 py-2.5 text-xs font-bold text-heritage-ivory hover:bg-indigo-slate-soft"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Marketplace
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const hasBothPhotos =
    Boolean(product.studioImageUrl) &&
    Boolean(product.rawImageUrl) &&
    product.studioImageUrl !== product.rawImageUrl;
  const activePhotoSrc =
    photoView === 'raw' && product.rawImageUrl
      ? product.rawImageUrl
      : product.studioImageUrl || product.rawImageUrl;

  const isOwner = Boolean(user && user.id === product.artisanId);
  const eligibleForRfq = canSubmitRfq(user?.role) && !isOwner;
  const returnPath = location.pathname;

  const backdropLabel = (product.studioBackdrop || 'warm-stone')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <PublicLayout>
      <div className="heritage-mesh relative overflow-x-clip">
        <div className="bg-loom-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-8">
          {/* Breadcrumb & Top Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-crisp-ink/65"
            >
              <Link to="/marketplace" className="hover:text-royal-terracotta">
                {lang === 'hi' ? 'मार्केटप्लेस' : 'Marketplace'}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                to={`/marketplace?category=${encodeURIComponent(product.craftCategory)}`}
                className="hover:text-royal-terracotta"
              >
                {product.craftCategory}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="max-w-[220px] truncate text-indigo-slate">{product.titleEn}</span>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  toggleLang();
                  setDetailLang((prev) => (prev === 'en' ? 'hi' : 'en'));
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white/85 px-3 py-1.5 text-xs font-bold text-indigo-slate hover:bg-white"
              >
                <Languages className="h-3.5 w-3.5 text-royal-terracotta" />
                {lang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-indigo-slate hover:bg-white"
              >
                <Share2 className="h-3.5 w-3.5 text-royal-terracotta" />
                {lang === 'hi' ? 'शेयर करें' : 'Share'}
              </button>
            </div>
          </div>

          {/* Main 2-Column Showcase */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Visual Studio Showcase & Voice Story */}
            <div className="space-y-5 lg:col-span-6">
              <div className="glass-heritage overflow-hidden rounded-[2rem] p-3 shadow-xl">
                <div className="relative aspect-square w-full overflow-hidden rounded-[1.5rem] border border-indigo-slate/10 bg-warm-sand">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePhotoSrc || 'empty'}
                      initial={{ opacity: 0.2, scale: 1.01 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.2, scale: 0.99 }}
                      transition={{ duration: 0.26 }}
                      className="h-full w-full"
                    >
                      <MediaImage
                        src={activePhotoSrc}
                        alt={product.titleEn}
                        containerClassName="h-full w-full"
                        className="h-full w-full object-cover"
                        fallbackLabel={product.craftCategory}
                      />
                    </motion.div>
                  </AnimatePresence>

                  <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-indigo-slate/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-md">
                    {photoView === 'raw' && hasBothPhotos ? (
                      <>
                        <Camera className="h-3 w-3" />
                        Original Workshop Photo
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" />
                        AI Studio · {backdropLabel}
                      </>
                    )}
                  </span>
                </div>

                {hasBothPhotos && (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-warm-sand/80 p-2">
                    <button
                      type="button"
                      onClick={() => setPhotoView('studio')}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        photoView === 'studio'
                          ? 'bg-indigo-slate text-amber-200 shadow-xs'
                          : 'bg-white text-indigo-slate/75 hover:text-indigo-slate'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Studio Photo ({backdropLabel})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoView('raw')}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        photoView === 'raw'
                          ? 'bg-royal-terracotta text-white shadow-xs'
                          : 'bg-white text-indigo-slate/75 hover:text-indigo-slate'
                      }`}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Original Workshop Photo
                    </button>
                  </div>
                )}
              </div>

              <VoiceStoryPlayer
                voiceNoteUrl={product.voiceNoteUrl}
                voiceLanguage={product.voiceLanguage}
                rawTranscript={product.rawTranscript}
                craftStoryEn={product.craftStoryEn}
                craftStoryHi={product.craftStoryHi}
                artisanName={product.artisan?.name}
              />
            </div>

            {/* Right: Provenance, Fair-Wage Pricing & B2B CTA */}
            <div className="space-y-5 lg:col-span-6">
              <div className="glass-heritage rounded-[2rem] p-6 sm:p-8">
                {/* Meta pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-royal-terracotta/12 px-3 py-1 text-[11px] font-bold text-royal-terracotta">
                    {product.craftCategory}
                  </span>
                  <span className="rounded-full border border-indigo-slate/12 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-indigo-slate/75">
                    {product.sku}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-warm-sand px-3 py-1 text-[11px] font-semibold text-crisp-ink/75">
                    <Eye className="h-3 w-3" />
                    {product.viewsCount} views
                  </span>
                  {product.gemExportReady && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-trust/12 px-3 py-1 text-[11px] font-bold text-emerald-trust">
                      <CheckCircle2 className="h-3 w-3" />
                      GeM Export Ready
                    </span>
                  )}
                </div>

                {/* Titles */}
                <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-indigo-slate sm:text-[2.15rem]">
                  {product.titleEn}
                </h1>
                {product.titleHi && product.titleHi !== product.titleEn && (
                  <p className="mt-1.5 text-base font-semibold text-crisp-ink/75">
                    {product.titleHi}
                  </p>
                )}

                {/* Artisan Provenance Card */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-slate/10 bg-warm-sand/65 p-4">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-slate/50">
                      {lang === 'hi' ? 'कारीगर और मूल क्लस्टर' : 'Artisan Provenance'}
                    </p>
                    <p className="flex items-center gap-1.5 text-sm font-extrabold text-indigo-slate">
                      {product.artisan?.name || 'Verified Artisan'}
                      {product.artisan?.isVerified && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-trust px-2 py-0.5 text-[10px] font-bold text-white">
                          <BadgeCheck className="h-3 w-3" />
                        </span>
                      )}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-crisp-ink/70">
                      <MapPin className="h-3.5 w-3.5 text-royal-terracotta" />
                      {[product.artisan?.craftCluster, product.artisan?.district, product.stateOrigin]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Fair-Wage & B2B Pricing Panel */}
                <div className="mt-5 rounded-3xl border border-indigo-slate/12 bg-white p-5 shadow-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-slate/50">
                        {lang === 'hi' ? 'कारीगर विक्रय मूल्य (खुदरा)' : 'Artisan Selling Price'}
                      </p>
                      <p className="mt-1 font-display text-3xl font-bold text-indigo-slate">
                        {formatInr(product.finalArtisanPriceInr)}
                      </p>
                    </div>
                    <div className="border-l border-indigo-slate/10 pl-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-trust">
                        {lang === 'hi' ? 'B2B थोक गाइड (प्रति पीस)' : 'B2B Bulk Guide'}
                      </p>
                      <p className="mt-1 font-display text-3xl font-bold text-emerald-trust">
                        {formatInr(product.suggestedB2bInr || product.finalArtisanPriceInr)}
                      </p>
                    </div>
                  </div>

                  {product.minFairFloorInr > 0 && (
                    <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-trust/25 bg-emerald-trust/8 px-3.5 py-2.5 text-xs font-bold text-emerald-trust">
                      <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
                      <span>
                        Fair-Wage Floor Protected ({formatInr(product.minFairFloorInr)}) — covers
                        materials, skilled cluster labor &amp; 25% minimum margin.
                      </span>
                    </div>
                  )}

                  {/* Trade Specs Grid */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-indigo-slate/8 pt-4 text-xs sm:grid-cols-4">
                    <div className="rounded-xl bg-heritage-ivory p-2.5">
                      <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-indigo-slate/50">
                        <Layers className="h-3 w-3 text-royal-terracotta" />
                        MOQ
                      </p>
                      <p className="mt-0.5 font-extrabold text-indigo-slate">
                        {product.moq} units
                      </p>
                    </div>
                    <div className="rounded-xl bg-heritage-ivory p-2.5">
                      <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-indigo-slate/50">
                        <Boxes className="h-3 w-3 text-emerald-trust" />
                        Stock
                      </p>
                      <p className="mt-0.5 font-extrabold text-indigo-slate">
                        {product.stockQty} pcs
                      </p>
                    </div>
                    <div className="rounded-xl bg-heritage-ivory p-2.5">
                      <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-indigo-slate/50">
                        <Clock className="h-3 w-3 text-ochre-gold" />
                        Lead Time
                      </p>
                      <p className="mt-0.5 font-extrabold text-indigo-slate">
                        {product.leadTimeDays} days
                      </p>
                    </div>
                    <div className="rounded-xl bg-heritage-ivory p-2.5">
                      <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-indigo-slate/50">
                        <Ruler className="h-3 w-3 text-indigo-slate/65" />
                        Size
                      </p>
                      <p className="mt-0.5 truncate font-bold text-indigo-slate" title={product.dimensions}>
                        {product.dimensions || 'Standard'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Role-Aware Primary CTA */}
                <div className="mt-6 space-y-2.5">
                  {isOwner ? (
                    <Link
                      to="/artisan"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-slate px-6 py-4 text-sm font-bold text-amber-200 shadow-lg transition hover:bg-indigo-slate-soft"
                    >
                      <Wrench className="h-4 w-4" />
                      {lang === 'hi' ? 'स्टूडियो में प्रबंधित करें' : 'Manage This Craft in Studio'}
                    </Link>
                  ) : eligibleForRfq ? (
                    <button
                      type="button"
                      onClick={() => setRfqOpen(true)}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-4 text-sm font-bold text-white shadow-xl shadow-royal-terracotta/25 transition hover:brightness-110 active:scale-[0.99]"
                    >
                      <Send className="h-4 w-4" />
                      {lang === 'hi' ? 'थोक कोटेशन का अनुरोध करें (RFQ)' : 'Request Bulk Quote (RFQ)'}
                    </button>
                  ) : !user ? (
                    <>
                      <Link
                        to={`/login?redirect=${encodeURIComponent(returnPath)}`}
                        state={{ from: returnPath }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-4 text-sm font-bold text-white shadow-xl shadow-royal-terracotta/25 transition hover:brightness-110"
                      >
                        <LogIn className="h-4 w-4" />
                        {lang === 'hi'
                          ? 'कोटेशन के लिए B2B खरीदार साइन इन'
                          : 'Sign In as B2B Buyer to Request Quote'}
                      </Link>
                      <Link
                        to={`/register?role=BUYER&redirect=${encodeURIComponent(returnPath)}`}
                        state={{ from: returnPath }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-indigo-slate/15 bg-white px-6 py-3 text-xs font-bold text-indigo-slate transition hover:bg-warm-sand"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        {lang === 'hi' ? 'नए B2B खरीदार के रूप में जुड़ें' : 'Register as B2B Buyer'}
                      </Link>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-indigo-slate/12 bg-warm-sand/80 px-4 py-3 text-center text-xs font-semibold text-crisp-ink/80">
                      Bulk RFQ requests can only be submitted from a B2B Buyer account.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Below Fold: Bilingual Details & Specifications */}
          <section className="mt-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-indigo-slate">
                {detailLang === 'hi' ? 'विवरण और शिल्प कहानी' : 'Product Story & Specifications'}
              </h2>
              <div className="inline-flex rounded-full border border-indigo-slate/12 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setDetailLang('en')}
                  className={`cursor-pointer rounded-full px-4 py-1 text-xs font-bold transition ${
                    detailLang === 'en' ? 'bg-indigo-slate text-heritage-ivory' : 'text-indigo-slate/65'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setDetailLang('hi')}
                  className={`cursor-pointer rounded-full px-4 py-1 text-xs font-bold transition ${
                    detailLang === 'hi' ? 'bg-royal-terracotta text-white' : 'text-indigo-slate/65'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="glass-heritage space-y-4 rounded-3xl p-6 lg:col-span-6">
                <h3 className="font-display text-lg font-bold text-indigo-slate">
                  {detailLang === 'hi' ? 'उत्पाद विवरण' : 'Product Description'}
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-crisp-ink/80">
                  {detailLang === 'hi' && product.descriptionHi
                    ? product.descriptionHi
                    : product.descriptionEn}
                </p>
                {(product.careInstructionsEn || product.careInstructionsHi) && (
                  <div className="border-t border-indigo-slate/10 pt-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-royal-terracotta">
                      {detailLang === 'hi' ? 'देखभाल निर्देश' : 'Care Instructions'}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-crisp-ink/75 sm:text-sm">
                      {detailLang === 'hi' && product.careInstructionsHi
                        ? product.careInstructionsHi
                        : product.careInstructionsEn}
                    </p>
                  </div>
                )}
              </div>

              <div className="glass-heritage space-y-4 rounded-3xl p-6 lg:col-span-6">
                <h3 className="font-display text-lg font-bold text-indigo-slate">
                  {detailLang === 'hi' ? 'विरासत शिल्प कहानी' : 'Heritage Craft Story'}
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-crisp-ink/80">
                  {detailLang === 'hi' && product.craftStoryHi
                    ? product.craftStoryHi
                    : product.craftStoryEn ||
                      'Handcrafted using traditional regional skills passed down through artisan families.'}
                </p>

                {product.materials.length > 0 && (
                  <div className="border-t border-indigo-slate/10 pt-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-slate/60">
                      {detailLang === 'hi' ? 'सामग्री' : 'Materials Used'}
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {product.materials.map((mat) => (
                        <span
                          key={mat}
                          className="rounded-full border border-indigo-slate/10 bg-warm-sand px-3 py-1 text-xs font-semibold text-indigo-slate"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {product.seoTags.length > 0 && (
                  <div className="border-t border-indigo-slate/10 pt-4">
                    <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-slate/60">
                      <Tag className="h-3.5 w-3.5 text-ochre-gold" />
                      GeM / ONDC SEO Tags
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {product.seoTags.map((tag) => (
                        <Link
                          key={tag}
                          to={`/marketplace?q=${encodeURIComponent(tag)}`}
                          className="rounded-lg border border-indigo-slate/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-slate/80 transition hover:border-royal-terracotta/40 hover:text-royal-terracotta"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      <RfqDrawer product={rfqOpen ? product : null} onClose={() => setRfqOpen(false)} />
    </PublicLayout>
  );
}
