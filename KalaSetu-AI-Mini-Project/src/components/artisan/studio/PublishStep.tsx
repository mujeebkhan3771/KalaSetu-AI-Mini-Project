import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  MapPin,
  Mic,
  Package,
  Plus,
  Rocket,
  Save,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { MediaImage, resolveMediaUrl } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import { useCreateProductMutation } from '@/store/api/productsApi';
import { useAppSelector } from '@/store/hooks';
import { getApiErrorMessage } from '@/utils/errors';
import { formatInr, type StudioWizardDraft } from './types';

interface PublishStepProps {
  draft: StudioWizardDraft;
  onUpdate: (patch: Partial<StudioWizardDraft>) => void;
  onBack: () => void;
  onResetWizard: () => void;
  onGoToMyCrafts: () => void;
}

export function PublishStep({
  draft,
  onUpdate,
  onBack,
  onResetWizard,
  onGoToMyCrafts,
}: PublishStepProps) {
  const { lang } = useLanguage();
  const user = useAppSelector((state) => state.auth.user);
  const [submittingMode, setSubmittingMode] = useState<'DRAFT' | 'PUBLISHED' | null>(null);
  const [createProduct, { isLoading }] = useCreateProductMutation();

  const handleSave = async (status: 'DRAFT' | 'PUBLISHED') => {
    const rawImageUrl = draft.studioResult?.rawImageUrl || draft.savedRawImageUrl;
    if (!rawImageUrl) {
      toast.error('Missing uploaded craft photo. Please run Step 1 or Step 2 again.');
      return;
    }

    setSubmittingMode(status);
    try {
      const res = await createProduct({
        craftCategory: draft.craftCategory.trim() || 'Indian Handicraft',
        stateOrigin: draft.stateOrigin.trim() || user?.state || 'India',
        rawImageUrl,
        studioImageUrl: draft.studioResult?.studioImageUrl || undefined,
        studioBackdrop: draft.studioResult?.backdrop || draft.selectedBackdrop || 'warm-stone',
        voiceNoteUrl: draft.voiceNoteUrl || undefined,
        voiceLanguage: draft.voiceLanguage || 'hi-IN',
        rawTranscript: draft.rawTranscript || undefined,
        titleEn: draft.titleEn.trim(),
        titleHi: draft.titleHi.trim() || draft.titleEn.trim(),
        descriptionEn: draft.descriptionEn.trim(),
        descriptionHi: draft.descriptionHi.trim() || draft.descriptionEn.trim(),
        craftStoryEn: draft.craftStoryEn.trim() || undefined,
        craftStoryHi: draft.craftStoryHi.trim() || undefined,
        materials: draft.materials,
        dimensions: draft.dimensions.trim() || undefined,
        careInstructionsEn: draft.careInstructionsEn.trim() || undefined,
        careInstructionsHi: draft.careInstructionsHi.trim() || undefined,
        seoTags: draft.seoTags,
        materialCostInr: Math.max(0, Number(draft.materialCostInr) || 0),
        laborHours: Math.max(0, Number(draft.laborHours) || 0),
        suggestedRetailInr:
          draft.pricing?.suggestedRetailInr || Math.max(1, draft.finalArtisanPriceInr),
        suggestedB2bInr:
          draft.pricing?.suggestedB2bInr || Math.round(Math.max(1, draft.finalArtisanPriceInr) * 0.8),
        minFairFloorInr: draft.pricing?.minFairFloorInr,
        finalArtisanPriceInr: Math.max(1, Number(draft.finalArtisanPriceInr)),
        pricingReasonEn: draft.pricingReasonEn.trim() || undefined,
        pricingReasonHi: draft.pricingReasonHi.trim() || undefined,
        stockQty: Math.max(0, Math.round(draft.stockQty)),
        moq: Math.max(1, Math.round(draft.moq)),
        leadTimeDays: Math.max(1, Math.round(draft.leadTimeDays)),
        status,
        gemExportReady: draft.gemExportReady,
      }).unwrap();

      onUpdate({ publishedProduct: res.product });
      toast.success(
        status === 'PUBLISHED'
          ? lang === 'hi'
            ? 'आपका शिल्प मार्केटप्लेस पर प्रकाशित हो गया!'
            : 'Craft published to marketplace!'
          : lang === 'hi'
            ? 'ड्राफ़्ट के रूप में सुरक्षित किया गया!'
            : 'Saved as draft!',
        { description: `SKU: ${res.product.sku}` },
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save craft listing'));
    } finally {
      setSubmittingMode(null);
    }
  };

  if (draft.publishedProduct) {
    const prod = draft.publishedProduct;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="heritage-mesh-dark mx-auto max-w-2xl rounded-[2rem] p-8 text-center text-heritage-ivory shadow-2xl ring-1 ring-amber-400/25 sm:p-11"
      >
        <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-3xl bg-emerald-trust text-white shadow-xl shadow-emerald-900/40">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <span className="mt-5 inline-flex rounded-full border border-amber-300/35 bg-amber-400/15 px-3.5 py-1 text-xs font-bold tracking-wider text-amber-200">
          SKU: {prod.sku} · {prod.status}
        </span>

        <h3 className="mt-4 font-display text-3xl font-bold tracking-tight">
          {prod.status === 'PUBLISHED'
            ? lang === 'hi'
              ? 'बधाई हो! आपका शिल्प लाइव है'
              : 'Congratulations! Your Craft Is Live'
            : lang === 'hi'
              ? 'आपका ड्राफ़्ट सुरक्षित है'
              : 'Your Craft Draft Is Saved'}
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm text-heritage-ivory/75">
          {prod.titleEn}
          {prod.titleHi ? ` (${prod.titleHi})` : ''}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onResetWizard}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            {lang === 'hi' ? 'एक और शिल्प जोड़ें' : 'Catalog Another Craft'}
          </button>

          <button
            type="button"
            onClick={onGoToMyCrafts}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold text-heritage-ivory transition hover:bg-white/20"
          >
            <Package className="h-4 w-4" />
            {lang === 'hi' ? 'मेरे शिल्प देखें' : 'View in My Crafts'}
          </button>

          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-bold text-amber-200 transition hover:bg-white/15"
          >
            <Store className="h-4 w-4" />
            {lang === 'hi' ? 'मार्केटप्लेस खोलें' : 'Open Marketplace'}
          </Link>
        </div>
      </motion.div>
    );
  }

  const previewImg =
    draft.studioResult?.studioImageUrl || draft.savedRawImageUrl || draft.rawPreviewUrl;
  const audioSrc = draft.voiceNoteUrl
    ? resolveMediaUrl(draft.voiceNoteUrl)
    : draft.audioPreviewUrl;
  const b2bPrice =
    draft.pricing?.suggestedB2bInr || Math.round(draft.finalArtisanPriceInr * 0.8);

  return (
    <div className="space-y-6">
      <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-[2rem] border border-indigo-slate/12 bg-white shadow-xl md:grid-cols-12">
        {/* Image side */}
        <div className="relative bg-warm-sand md:col-span-5">
          <MediaImage
            src={previewImg}
            alt={draft.titleEn}
            containerClassName="aspect-square h-full w-full md:aspect-auto"
            className="h-full w-full object-cover"
            fallbackLabel={draft.craftCategory}
          />
          <span className="absolute left-3.5 top-3.5 rounded-full bg-indigo-slate/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-md">
            {draft.craftCategory}
          </span>
          {user?.isVerified && (
            <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-emerald-trust px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
              <BadgeCheck className="h-3 w-3" />
              Verified
            </span>
          )}
        </div>

        {/* Details side */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-royal-terracotta">
              {lang === 'hi' ? 'B2B मार्केटप्लेस पूर्वावलोकन' : 'B2B Marketplace Preview Card'}
            </p>
            <h3 className="font-display text-2xl font-bold leading-snug text-indigo-slate">
              {draft.titleEn}
            </h3>
            {draft.titleHi && (
              <p className="text-sm font-semibold text-crisp-ink/80">{draft.titleHi}</p>
            )}

            <p className="flex items-center gap-1.5 text-xs text-crisp-ink/65">
              <MapPin className="h-3.5 w-3.5 text-royal-terracotta" />
              {user?.name || 'Artisan'}
              {user?.craftCluster ? ` · ${user.craftCluster}` : ''} · {draft.stateOrigin}
            </p>

            <p className="line-clamp-3 text-xs leading-relaxed text-crisp-ink/75">
              {lang === 'hi' && draft.descriptionHi ? draft.descriptionHi : draft.descriptionEn}
            </p>

            <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-heritage-ivory p-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase text-indigo-slate/50">Retail</p>
                <p className="mt-0.5 text-base font-extrabold text-indigo-slate">
                  {formatInr(draft.finalArtisanPriceInr)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-emerald-trust">B2B Est.</p>
                <p className="mt-0.5 text-base font-extrabold text-emerald-trust">
                  {formatInr(b2bPrice)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-indigo-slate/50">MOQ / Lead</p>
                <p className="mt-0.5 text-sm font-bold text-indigo-slate">
                  {draft.moq} pcs · {draft.leadTimeDays}d
                </p>
              </div>
            </div>

            {draft.seoTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {draft.seoTags.slice(0, 8).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-warm-sand px-2 py-0.5 text-[10px] font-semibold text-indigo-slate/80"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {audioSrc && (
              <div className="flex flex-col gap-2 rounded-2xl border border-royal-terracotta/20 bg-royal-terracotta/5 p-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-royal-terracotta">
                  <Mic className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'वॉइस कहानी संलग्न' : 'Voice Story Attached'} ({draft.voiceLanguage})
                </span>
                <audio controls src={audioSrc} className="h-8 w-full" />
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-indigo-slate/10 pt-4 text-[11px] font-semibold text-emerald-trust">
            <ShieldCheck className="h-4 w-4" />
            <span>
              Stock: {draft.stockQty} units · Fair Floor{' '}
              {formatInr(draft.pricing?.minFairFloorInr || 0)}
              {draft.gemExportReady ? ' · GeM & ONDC Ready' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-5 py-3 text-xs font-bold text-indigo-slate hover:bg-warm-sand disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'संपादित करने के लिए वापस' : 'Back to Edit'}
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleSave('DRAFT')}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-indigo-slate/20 bg-white px-5 py-3.5 text-xs font-bold text-indigo-slate shadow-xs transition hover:bg-warm-sand disabled:opacity-60"
          >
            {submittingMode === 'DRAFT' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {lang === 'hi' ? 'ड्राफ़्ट सहेजें' : 'Save as Draft'}
          </button>

          <button
            type="button"
            onClick={() => void handleSave('PUBLISHED')}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-royal-terracotta/25 transition hover:brightness-110 disabled:opacity-60"
          >
            {submittingMode === 'PUBLISHED' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Rocket className="h-4 w-4" />
            )}
            {lang === 'hi' ? 'मार्केटप्लेस पर प्रकाशित करें' : 'Publish to Marketplace'}
          </button>
        </div>
      </div>
    </div>
  );
}
