import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { type KeyboardEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/context/LanguageContext';
import { useRecalculatePriceMutation } from '@/store/api/aiApi';
import type { CraftBenchmarkPublic, CraftsmanshipComplexity } from '@/types/ai';
import { INDIAN_STATES } from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';
import { formatAiEngineLabel } from '@/utils/format';
import { speakText, stopSpeaking } from '@/utils/speech';
import { formatInr, type StudioWizardDraft } from './types';

function TagPillEditor({
  id,
  label,
  values,
  placeholder,
  onChange,
  prefix = '',
}: {
  id: string;
  label: string;
  values: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
  prefix?: string;
}) {
  const [input, setInput] = useState('');

  const addTag = () => {
    const cleaned = input.trim().replace(/^#/, '');
    if (!cleaned) return;
    if (values.some((v) => v.toLowerCase() === cleaned.toLowerCase())) {
      setInput('');
      return;
    }
    onChange([...values, cleaned]);
    setInput('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag();
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-indigo-slate/80">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-indigo-slate/15 bg-white p-2.5">
        {values.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-warm-sand px-2.5 py-1 text-xs font-semibold text-indigo-slate"
          >
            {prefix}
            {tag}
            <button
              type="button"
              onClick={() => onChange(values.filter((v) => v !== tag))}
              aria-label={`Remove ${tag}`}
              className="cursor-pointer rounded-full p-0.5 text-indigo-slate/50 hover:bg-indigo-slate/10 hover:text-rose-700"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <div className="flex min-w-[140px] flex-1 items-center gap-1">
          <input
            id={id}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full min-w-0 bg-transparent px-1.5 py-1 text-xs text-indigo-slate outline-none"
          />
          <button
            type="button"
            onClick={addTag}
            aria-label={`Add to ${label}`}
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-indigo-slate text-heritage-ivory hover:bg-indigo-slate-soft"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface CatalogReviewStepProps {
  draft: StudioWizardDraft;
  benchmarks?: readonly CraftBenchmarkPublic[];
  onUpdate: (patch: Partial<StudioWizardDraft>) => void;
  onRetryAi?: () => void;
  isRetryingAi?: boolean;
  onBack: () => void;
  onNext: () => void;
}

export function CatalogReviewStep({
  draft,
  benchmarks,
  onUpdate,
  onRetryAi,
  isRetryingAi = false,
  onBack,
  onNext,
}: CatalogReviewStepProps) {
  const { lang } = useLanguage();
  const [editLang, setEditLang] = useState<'en' | 'hi'>(lang === 'hi' ? 'hi' : 'en');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [recalculatePrice, { isLoading: isRecalculating }] = useRecalculatePriceMutation();

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleToggleSummarySpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const fallbackSummary =
      lang === 'hi'
        ? `आपका उत्पाद ${draft.titleHi || draft.titleEn} तैयार है। सुझावित कीमत ${draft.finalArtisanPriceInr} रुपये है।`
        : `Your listing ${draft.titleEn} is ready. Suggested price is ${draft.finalArtisanPriceInr} rupees.`;
    const text = draft.spokenSummary.trim() || fallbackSummary;

    const started = speakText(text, draft.voiceLanguage || 'hi-IN', {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    if (!started) {
      toast.info('Speech synthesis is not supported in this browser.');
    }
  };

  const handleRecalculate = async (override?: {
    craftCategory?: string;
    materialCostInr?: number;
    laborHours?: number;
    craftsmanshipComplexity?: CraftsmanshipComplexity;
  }) => {
    const craftCategory = override?.craftCategory ?? draft.craftCategory;
    const materialCostInr = override?.materialCostInr ?? draft.materialCostInr;
    const laborHours = override?.laborHours ?? draft.laborHours;
    const craftsmanshipComplexity =
      override?.craftsmanshipComplexity ?? draft.craftsmanshipComplexity;

    try {
      const res = await recalculatePrice({
        craftCategory,
        materialCostInr: Math.max(0, Number(materialCostInr) || 0),
        laborHours: Math.max(0, Number(laborHours) || 0),
        craftsmanshipComplexity,
        currentAiRetailInr: draft.pricing?.suggestedRetailInr,
        currentAiB2bInr: draft.pricing?.suggestedB2bInr,
      }).unwrap();

      onUpdate({
        pricing: res.pricing,
        moq: draft.moq || res.pricing.recommendedMoq,
        finalArtisanPriceInr:
          draft.finalArtisanPriceInr < res.pricing.minFairFloorInr
            ? res.pricing.suggestedRetailInr
            : draft.finalArtisanPriceInr,
      });
      toast.success('Fair-wage price recalculated', {
        description: `Floor ${formatInr(res.pricing.minFairFloorInr)} · Retail ${formatInr(res.pricing.suggestedRetailInr)}`,
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to recalculate fair price'));
    }
  };

  const handleProceed = () => {
    if (draft.titleEn.trim().length < 3) {
      toast.error('Please enter an English title (at least 3 characters).');
      setEditLang('en');
      return;
    }
    if (draft.descriptionEn.trim().length < 10) {
      toast.error('Please enter an English description (at least 10 characters).');
      setEditLang('en');
      return;
    }
    if (!draft.stateOrigin.trim()) {
      toast.error('Please select the state of origin.');
      return;
    }
    if (!(draft.finalArtisanPriceInr > 0)) {
      toast.error('Please set a valid selling price.');
      return;
    }
    stopSpeaking();
    onNext();
  };

  const pricing = draft.pricing;
  const floor = pricing?.minFairFloorInr ?? 0;
  const belowFloor = floor > 0 && draft.finalArtisanPriceInr > 0 && draft.finalArtisanPriceInr < floor;

  const complexityOptions: Array<{ value: CraftsmanshipComplexity; label: string; mult: string }> = [
    { value: 'STANDARD', label: 'Standard', mult: '1.0×' },
    { value: 'INTRICATE', label: 'Intricate', mult: '1.18×' },
    { value: 'MASTERWORK', label: 'Masterwork', mult: '1.38×' },
  ];

  return (
    <div className="space-y-6">
      {/* Low-literacy Audio Summary Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-trust/25 bg-gradient-to-r from-emerald-trust via-[#047857] to-royal-terracotta-deep p-5 text-white shadow-lg sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
            {lang === 'hi' ? 'वॉइस सारांश सुनें' : 'Audio Readback Summary'} ({draft.voiceLanguage})
          </p>
          <p className="text-sm font-medium leading-relaxed text-white/95">
            {draft.spokenSummary ||
              (lang === 'hi'
                ? 'अपनी लिस्टिंग और उचित मूल्य की जानकारी आवाज़ में सुनने के लिए बटन दबाएं।'
                : 'Tap the button to hear your generated listing and fair-wage pricing read aloud.')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleSummarySpeech}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-extrabold text-indigo-slate shadow-md transition hover:bg-amber-50"
        >
          {isSpeaking ? (
            <>
              <Square className="h-4 w-4 fill-royal-terracotta text-royal-terracotta" />
              <span>{lang === 'hi' ? 'रोकें' : 'Stop Reading'}</span>
              <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                {[50, 90, 65, 95].map((h, i) => (
                  <span
                    key={i}
                    className="voice-wave-bar w-[2px] rounded-full bg-emerald-trust"
                    style={{ height: `${Math.round((h / 100) * 14)}px`, animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-royal-terracotta" />
              {lang === 'hi' ? 'लिस्टिंग व कीमत सुनें' : 'Listen to Listing & Price'}
            </>
          )}
        </button>
      </div>

      {/* Voice Transcript & Engine Status */}
      {(draft.rawTranscript || draft.modelUsed) && (
        <div className="space-y-2 rounded-2xl border border-indigo-slate/10 bg-white/80 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {draft.rawTranscript ? (
              <p className="flex-1 text-crisp-ink/80">
                <strong className="text-indigo-slate">
                  {lang === 'hi' ? 'आवाज़ का पाठ:' : 'Transcript:'}
                </strong>{' '}
                &ldquo;{draft.rawTranscript}&rdquo;
              </p>
            ) : (
              <span />
            )}
            {draft.modelUsed && (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold ${
                    draft.modelUsed === 'offline-benchmark-draft'
                      ? 'border border-ochre-gold/35 bg-ochre-gold/12 text-amber-900'
                      : 'bg-indigo-slate text-amber-200'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {draft.modelUsed === 'offline-benchmark-draft'
                    ? formatAiEngineLabel(draft.modelUsed, 'nlp')
                    : `Generated via ${formatAiEngineLabel(draft.modelUsed, 'nlp')}`}
                </span>
                {draft.modelUsed === 'offline-benchmark-draft' && onRetryAi && (
                  <button
                    type="button"
                    onClick={onRetryAi}
                    disabled={isRetryingAi}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-royal-terracotta/30 bg-royal-terracotta px-3 py-1 text-[10px] font-bold text-white shadow-xs transition hover:bg-royal-terracotta-deep disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {isRetryingAi ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3 w-3" />
                    )}
                    {isRetryingAi
                      ? lang === 'hi'
                        ? 'पुनः प्रयास जारी...'
                        : 'Retrying AI...'
                      : lang === 'hi'
                        ? 'AI विश्लेषण फिर करें'
                        : 'Retry AI Analysis'}
                  </button>
                )}
              </div>
            )}
          </div>
          {draft.modelUsed === 'offline-benchmark-draft' && (
            <p className="text-[11px] font-medium text-amber-900/80">
              {lang === 'hi'
                ? 'मल्टीलिंगुअल NLP इंजन अस्थायी रूप से व्यस्त था — शिल्प बेंचमार्क के आधार पर विवरण भरा गया है। आप स्वतंत्र रूप से संपादित कर सकते हैं या AI विश्लेषण फिर से चला सकते हैं।'
                : 'Multilingual NLP Engine was temporarily busy — pre-filled using craft benchmarks. You can edit freely or retry AI analysis.'}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Bilingual Catalog Editor */}
        <div className="space-y-5 rounded-3xl border border-indigo-slate/10 bg-white/90 p-5 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-indigo-slate">
              {lang === 'hi' ? 'द्विभाषी उत्पाद विवरण' : 'Bilingual Catalog Details'}
            </h3>
            <div className="inline-flex rounded-full bg-warm-sand p-1">
              <button
                type="button"
                onClick={() => setEditLang('en')}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  editLang === 'en' ? 'bg-indigo-slate text-heritage-ivory' : 'text-indigo-slate/65'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setEditLang('hi')}
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  editLang === 'hi' ? 'bg-royal-terracotta text-white' : 'text-indigo-slate/65'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          {editLang === 'en' ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="cat-title-en" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  Product Title (English) *
                </label>
                <input
                  id="cat-title-en"
                  type="text"
                  value={draft.titleEn}
                  onChange={(e) => onUpdate({ titleEn: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
              <div>
                <label htmlFor="cat-desc-en" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  Description (English) *
                </label>
                <textarea
                  id="cat-desc-en"
                  rows={3}
                  value={draft.descriptionEn}
                  onChange={(e) => onUpdate({ descriptionEn: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
              <div>
                <label htmlFor="cat-story-en" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  Heritage Craft Story (English)
                </label>
                <textarea
                  id="cat-story-en"
                  rows={3}
                  value={draft.craftStoryEn}
                  onChange={(e) => onUpdate({ craftStoryEn: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
              <div>
                <label htmlFor="cat-care-en" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  Care Instructions (English)
                </label>
                <input
                  id="cat-care-en"
                  type="text"
                  value={draft.careInstructionsEn}
                  onChange={(e) => onUpdate({ careInstructionsEn: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label htmlFor="cat-title-hi" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  उत्पाद शीर्षक (हिंदी)
                </label>
                <input
                  id="cat-title-hi"
                  type="text"
                  value={draft.titleHi}
                  onChange={(e) => onUpdate({ titleHi: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
              <div>
                <label htmlFor="cat-desc-hi" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  विवरण (हिंदी)
                </label>
                <textarea
                  id="cat-desc-hi"
                  rows={3}
                  value={draft.descriptionHi}
                  onChange={(e) => onUpdate({ descriptionHi: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
              <div>
                <label htmlFor="cat-story-hi" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  शिल्प की कहानी (हिंदी)
                </label>
                <textarea
                  id="cat-story-hi"
                  rows={3}
                  value={draft.craftStoryHi}
                  onChange={(e) => onUpdate({ craftStoryHi: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
              <div>
                <label htmlFor="cat-care-hi" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  देखभाल निर्देश (हिंदी)
                </label>
                <input
                  id="cat-care-hi"
                  type="text"
                  value={draft.careInstructionsHi}
                  onChange={(e) => onUpdate({ careInstructionsHi: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 border-t border-indigo-slate/8 pt-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cat-category" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                Craft Category *
              </label>
              <select
                id="cat-category"
                value={draft.craftCategory}
                onChange={(e) => onUpdate({ craftCategory: e.target.value })}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-xs font-medium outline-none sm:text-sm"
              >
                {(benchmarks ?? []).map((bm) => (
                  <option key={bm.id} value={bm.craftCategory}>
                    {bm.craftCategory}
                  </option>
                ))}
                {!benchmarks?.some((b) => b.craftCategory === draft.craftCategory) && (
                  <option value={draft.craftCategory}>{draft.craftCategory}</option>
                )}
              </select>
            </div>

            <div>
              <label htmlFor="cat-state" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                Origin State *
              </label>
              <select
                id="cat-state"
                value={draft.stateOrigin}
                onChange={(e) => onUpdate({ stateOrigin: e.target.value })}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-xs font-medium outline-none sm:text-sm"
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
                {draft.stateOrigin &&
                  !(INDIAN_STATES as readonly string[]).includes(draft.stateOrigin) && (
                    <option value={draft.stateOrigin}>{draft.stateOrigin}</option>
                  )}
              </select>
            </div>

            <div>
              <label htmlFor="cat-dims" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                Dimensions
              </label>
              <input
                id="cat-dims"
                type="text"
                value={draft.dimensions}
                onChange={(e) => onUpdate({ dimensions: e.target.value })}
                placeholder="e.g. 2.25m × 0.9m"
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-xs outline-none sm:text-sm"
              />
            </div>
          </div>

          <TagPillEditor
            id="cat-materials"
            label={lang === 'hi' ? 'सामग्री (Materials)' : 'Materials'}
            values={draft.materials}
            placeholder="Add material & press Enter"
            onChange={(materials) => onUpdate({ materials })}
          />

          <TagPillEditor
            id="cat-seo"
            label="GeM / ONDC SEO Tags"
            values={draft.seoTags}
            placeholder="Add SEO tag & press Enter"
            onChange={(seoTags) => onUpdate({ seoTags })}
            prefix="#"
          />
        </div>

        {/* Right: Dynamic Fair-Wage Pricing Panel */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-indigo-slate/10 bg-white/95 p-5 shadow-xs sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-bold text-indigo-slate">
                  {lang === 'hi' ? 'उचित मूल्य सुरक्षा' : 'Fair-Wage Pricing'}
                </h3>
                <p className="text-[11px] text-crisp-ink/60">
                  {pricing
                    ? `Benchmark: ${pricing.benchmarkUsed.craftCategory} (₹${pricing.marginBreakdown.skilledHourlyRateInr}/hr)`
                    : 'Backed by live regional craft benchmarks'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {draft.costSource && (
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      draft.costSource === 'voice-ai'
                        ? 'border-royal-terracotta/25 bg-royal-terracotta/10 text-royal-terracotta-deep'
                        : draft.costSource === 'manual'
                          ? 'border-indigo-slate/20 bg-indigo-slate/8 text-indigo-slate'
                          : 'border-ochre-gold/30 bg-ochre-gold/10 text-amber-900'
                    }`}
                  >
                    {draft.costSource === 'voice-ai'
                      ? lang === 'hi'
                        ? 'आवाज़ से लिया गया'
                        : 'From Voice Note'
                      : draft.costSource === 'manual'
                        ? lang === 'hi'
                          ? 'मैनुअल दर्ज'
                          : 'Manual Input'
                        : lang === 'hi'
                          ? 'अनुमानित डिफ़ॉल्ट'
                          : 'Estimated Default'}
                  </span>
                )}
                {pricing?.floorEnforced && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-trust/12 px-2.5 py-1 text-[10px] font-bold text-emerald-trust">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Floor Protected
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pr-mat" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  Material Cost (₹)
                </label>
                <input
                  id="pr-mat"
                  type="number"
                  min={0}
                  step={10}
                  value={draft.materialCostInr}
                  onChange={(e) =>
                    onUpdate({ materialCostInr: Math.max(0, Number(e.target.value)), costSource: 'manual' })
                  }
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm font-semibold outline-none"
                />
              </div>
              <div>
                <label htmlFor="pr-hrs" className="mb-1 block text-xs font-bold text-indigo-slate/80">
                  Labor Hours
                </label>
                <input
                  id="pr-hrs"
                  type="number"
                  min={0}
                  step={0.5}
                  value={draft.laborHours}
                  onChange={(e) =>
                    onUpdate({ laborHours: Math.max(0, Number(e.target.value)), costSource: 'manual' })
                  }
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm font-semibold outline-none"
                />
              </div>
            </div>

            <div className="mt-3.5">
              <p className="mb-1.5 text-xs font-bold text-indigo-slate/80">Craftsmanship Complexity</p>
              <div className="grid grid-cols-3 gap-1.5">
                {complexityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdate({ craftsmanshipComplexity: opt.value })}
                    className={`cursor-pointer rounded-xl border px-2 py-2 text-center text-[11px] font-bold transition ${
                      draft.craftsmanshipComplexity === opt.value
                        ? 'border-indigo-slate bg-indigo-slate text-amber-200'
                        : 'border-indigo-slate/12 bg-heritage-ivory/75 text-indigo-slate hover:bg-warm-sand'
                    }`}
                  >
                    {opt.label} <span className="block text-[9px] opacity-75">{opt.mult}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleRecalculate()}
              disabled={isRecalculating}
              className="mt-3.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-indigo-slate/20 bg-warm-sand/80 py-2.5 text-xs font-bold text-indigo-slate transition hover:bg-warm-sand disabled:opacity-60"
            >
              {isRecalculating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Calculator className="h-3.5 w-3.5 text-royal-terracotta" />
              )}
              {isRecalculating ? 'Recalculating…' : 'Recalculate Fair Price'}
            </button>

            {pricing && (
              <div className="mt-4 space-y-3 rounded-2xl bg-heritage-ivory p-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white p-2.5 shadow-2xs">
                    <p className="text-[9px] font-bold uppercase text-royal-terracotta">Fair Floor</p>
                    <p className="mt-0.5 text-sm font-extrabold text-indigo-slate">
                      {formatInr(pricing.minFairFloorInr)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-indigo-slate p-2.5 text-heritage-ivory shadow-2xs">
                    <p className="text-[9px] font-bold uppercase text-amber-200">Retail</p>
                    <p className="mt-0.5 text-sm font-extrabold">
                      {formatInr(pricing.suggestedRetailInr)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 shadow-2xs">
                    <p className="text-[9px] font-bold uppercase text-emerald-trust">B2B Bulk</p>
                    <p className="mt-0.5 text-sm font-extrabold text-emerald-trust">
                      {formatInr(pricing.suggestedB2bInr)}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-indigo-slate/10 pt-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-crisp-ink/70">Raw Materials</span>
                    <span className="font-semibold text-indigo-slate">
                      {formatInr(pricing.marginBreakdown.materialCostInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-crisp-ink/70">
                      Skilled Labor ({pricing.marginBreakdown.laborHours}h × ₹
                      {pricing.marginBreakdown.skilledHourlyRateInr}/hr)
                    </span>
                    <span className="font-semibold text-indigo-slate">
                      {formatInr(pricing.marginBreakdown.fairLaborValueInr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-crisp-ink/70">Packaging &amp; Overhead (8%)</span>
                    <span className="font-semibold text-indigo-slate">
                      {formatInr(pricing.marginBreakdown.packagingAndOverheadInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-indigo-slate/10 pt-1.5 font-bold">
                    <span className="text-emerald-trust">
                      Est. Net Profit ({pricing.marginBreakdown.retailMarginPercent}%)
                    </span>
                    <span className="text-emerald-trust">
                      {formatInr(pricing.marginBreakdown.artisanNetProfitRetailInr)}
                    </span>
                  </div>
                </div>

                {(draft.pricingReasonEn || draft.pricingReasonHi) && (
                  <p className="text-[11px] leading-relaxed text-crisp-ink/70">
                    {lang === 'hi' && draft.pricingReasonHi
                      ? draft.pricingReasonHi
                      : draft.pricingReasonEn}
                  </p>
                )}
              </div>
            )}

            {/* Final Artisan Selling Price + Inventory */}
            <div className="mt-4 space-y-3 border-t border-indigo-slate/10 pt-4">
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="pr-final"
                    className="text-xs font-extrabold text-indigo-slate"
                  >
                    Final Artisan Selling Price (₹) *
                  </label>
                  {pricing && (
                    <button
                      type="button"
                      onClick={() => onUpdate({ finalArtisanPriceInr: pricing.suggestedRetailInr })}
                      className="cursor-pointer text-[11px] font-bold text-royal-terracotta hover:underline"
                    >
                      Set to Fair Price ({formatInr(pricing.suggestedRetailInr)})
                    </button>
                  )}
                </div>
                <input
                  id="pr-final"
                  type="number"
                  min={1}
                  step={10}
                  value={draft.finalArtisanPriceInr || ''}
                  onChange={(e) => onUpdate({ finalArtisanPriceInr: Number(e.target.value) })}
                  className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-base font-extrabold outline-none ${
                    belowFloor
                      ? 'border-ochre-gold bg-amber-50 text-amber-950 ring-2 ring-ochre-gold/25'
                      : 'border-indigo-slate/20 bg-white text-indigo-slate'
                  }`}
                />
                {belowFloor && (
                  <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ochre-gold" />
                    <span>
                      Below your fair-wage floor ({formatInr(floor)}). You may underpay your skilled
                      labor.
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="pr-stock" className="mb-1 block text-[11px] font-bold text-indigo-slate/75">
                    Stock Qty
                  </label>
                  <input
                    id="pr-stock"
                    type="number"
                    min={0}
                    value={draft.stockQty}
                    onChange={(e) => onUpdate({ stockQty: Math.max(0, Number(e.target.value)) })}
                    className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm font-semibold outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pr-moq" className="mb-1 block text-[11px] font-bold text-indigo-slate/75">
                    MOQ
                  </label>
                  <input
                    id="pr-moq"
                    type="number"
                    min={1}
                    value={draft.moq}
                    onChange={(e) => onUpdate({ moq: Math.max(1, Number(e.target.value)) })}
                    className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm font-semibold outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pr-lead" className="mb-1 block text-[11px] font-bold text-indigo-slate/75">
                    Lead Days
                  </label>
                  <input
                    id="pr-lead"
                    type="number"
                    min={1}
                    value={draft.leadTimeDays}
                    onChange={(e) => onUpdate({ leadTimeDays: Math.max(1, Number(e.target.value)) })}
                    className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm font-semibold outline-none"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-slate/10 bg-heritage-ivory/80 px-3 py-2 text-xs font-semibold text-indigo-slate">
                <input
                  type="checkbox"
                  checked={draft.gemExportReady}
                  onChange={(e) => onUpdate({ gemExportReady: e.target.checked })}
                  className="h-4 w-4 rounded accent-emerald-trust"
                />
                Include in GeM &amp; ONDC institutional exports
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onBack();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-5 py-3 text-xs font-bold text-indigo-slate hover:bg-warm-sand"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'पीछे: आवाज़' : 'Back to Voice'}
        </button>

        <button
          type="button"
          onClick={handleProceed}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-7 py-3.5 text-sm font-bold text-white shadow-xl transition hover:brightness-110 sm:flex-initial"
        >
          {lang === 'hi' ? 'आगे बढ़ें: पूर्वावलोकन और प्रकाशन' : 'Preview & Publish'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
