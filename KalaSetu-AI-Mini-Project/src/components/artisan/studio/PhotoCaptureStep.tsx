import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Sparkles,
  Square,
  Volume2,
  Wand2,
} from 'lucide-react';
import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/context/LanguageContext';
import { useRestyleBackdropMutation, useStudioEnhanceMutation } from '@/store/api/aiApi';
import type { StudioBackdropId, StudioBackdropPreset } from '@/types/ai';
import { getApiErrorMessage } from '@/utils/errors';
import { formatAiEngineLabel } from '@/utils/format';
import { speakText, stopSpeaking } from '@/utils/speech';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import type { StudioWizardDraft } from './types';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const FALLBACK_BACKDROPS: StudioBackdropPreset[] = [
  {
    id: 'warm-stone',
    label: 'Warm Stone',
    description: 'Soft cream-stone gradient',
    idealFor: 'Handloom & Terracotta',
    innerColor: '#FBF8F3',
    outerColor: '#EDE6DA',
    isDark: false,
  },
  {
    id: 'pure-white',
    label: 'Pure White',
    description: 'Crisp marketplace white',
    idealFor: 'GeM / ONDC / Amazon',
    innerColor: '#FFFFFF',
    outerColor: '#F5F5F7',
    isDark: false,
  },
  {
    id: 'heritage-linen',
    label: 'Heritage Linen',
    description: 'Warm sand-linen gradient',
    idealFor: 'Brass, Bamboo & Wood',
    innerColor: '#F6EFE6',
    outerColor: '#E5D6C3',
    isDark: false,
  },
  {
    id: 'obsidian-gallery',
    label: 'Obsidian Gallery',
    description: 'Luxury dark spotlight',
    idealFor: 'Bidriware & Silver',
    innerColor: '#272D38',
    outerColor: '#111827',
    isDark: true,
  },
  {
    id: 'transparent',
    label: 'Transparent PNG',
    description: 'Pure RGBA cutout',
    idealFor: 'Lookbooks',
    innerColor: null,
    outerColor: null,
    isDark: false,
  },
];

const LOADING_STAGES = [
  { en: 'Isolating craft with AI...', hi: 'AI से शिल्प को पृष्ठभूमि से अलग किया जा रहा है...' },
  { en: 'Applying studio lighting & shadow...', hi: 'स्टूडियो रोशनी और छाया लगाई जा रही है...' },
  { en: 'Running AI Photo Coach...', hi: 'AI फ़ोटो कोच जाँच चल रही है...' },
];

interface PhotoCaptureStepProps {
  draft: StudioWizardDraft;
  backdrops?: readonly StudioBackdropPreset[];
  onUpdate: (patch: Partial<StudioWizardDraft>) => void;
  onSelectNewFile: (file: File) => void;
  onNext: () => void;
}

export function PhotoCaptureStep({
  draft,
  backdrops,
  onUpdate,
  onSelectNewFile,
  onNext,
}: PhotoCaptureStepProps) {
  const { lang } = useLanguage();
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [dragActive, setDragActive] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [speakingTips, setSpeakingTips] = useState(false);
  const [restylingBackdrop, setRestylingBackdrop] = useState<StudioBackdropId | null>(null);

  const [studioEnhance, { isLoading: isEnhancing }] = useStudioEnhanceMutation();
  const [restyleBackdrop, { isLoading: isRestyling }] = useRestyleBackdropMutation();

  const backdropList = backdrops?.length ? backdrops : FALLBACK_BACKDROPS;

  useEffect(() => {
    if (!isEnhancing) {
      setStageIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setStageIdx((prev) => (prev < LOADING_STAGES.length - 1 ? prev + 1 : prev));
    }, 3200);
    return () => clearInterval(timer);
  }, [isEnhancing]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const validateAndAcceptFile = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error(
        lang === 'hi'
          ? 'केवल JPEG, PNG या WebP फ़ोटो चुनें'
          : 'Please choose a JPEG, PNG, or WebP image',
      );
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(
        lang === 'hi' ? 'फ़ोटो का आकार 10 MB से कम होना चाहिए' : 'Image size must be 10 MB or less',
      );
      return;
    }
    onSelectNewFile(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    validateAndAcceptFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    validateAndAcceptFile(event.dataTransfer.files?.[0]);
  };

  const handleEnhance = async () => {
    if (!draft.rawFile) {
      toast.error(lang === 'hi' ? 'पहले एक फ़ोटो चुनें' : 'Please select a craft photo first');
      return;
    }

    const formData = new FormData();
    formData.append('image', draft.rawFile);
    formData.append('backdrop', draft.selectedBackdrop);
    formData.append('includeCoach', 'true');

    try {
      const result = await studioEnhance(formData).unwrap();
      onUpdate({
        studioResult: result.studio,
        coachReport: result.coach,
        savedRawImageUrl: result.studio.rawImageUrl,
        selectedBackdrop: result.studio.backdrop,
      });
      toast.success(
        lang === 'hi' ? 'AI स्टूडियो फ़ोटो तैयार है!' : 'AI Studio photo ready!',
        {
          description: result.coach
            ? `${formatAiEngineLabel(result.coach.modelUsed, 'vision')}: ${result.coach.overallScore}/100`
            : lang === 'hi'
              ? 'आपका स्टूडियो बैकड्रॉप तैयार है।'
              : 'Your studio backdrop is ready.',
        },
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Studio enhancement failed. You can retry or continue with the raw photo.'));
    }
  };

  const handleBackdropSelect = async (backdropId: StudioBackdropId) => {
    onUpdate({ selectedBackdrop: backdropId });

    if (!draft.studioResult?.cutoutUrl) return;
    if (draft.studioResult.backdrop === backdropId) return;

    setRestylingBackdrop(backdropId);
    try {
      const res = await restyleBackdrop({
        cutoutUrl: draft.studioResult.cutoutUrl,
        backdrop: backdropId,
      }).unwrap();
      onUpdate({
        studioResult: {
          ...res.studio,
          rawImageUrl: draft.studioResult.rawImageUrl,
          segmentationMode: draft.studioResult.segmentationMode,
        },
        selectedBackdrop: backdropId,
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not switch backdrop'));
    } finally {
      setRestylingBackdrop(null);
    }
  };

  const handleSpeakTips = () => {
    if (!draft.coachReport) return;
    if (speakingTips) {
      stopSpeaking();
      setSpeakingTips(false);
      return;
    }

    const tips = lang === 'hi' ? draft.coachReport.tipsHi : draft.coachReport.tipsEn;
    const intro =
      lang === 'hi'
        ? `आपकी फ़ोटो का स्कोर 100 में से ${draft.coachReport.overallScore} है। सुझाव: `
        : `Your photo scored ${draft.coachReport.overallScore} out of 100. Tips: `;
    const started = speakText(`${intro}${tips.join('. ')}`, lang === 'hi' ? 'hi-IN' : 'en-IN', {
      onStart: () => setSpeakingTips(true),
      onEnd: () => setSpeakingTips(false),
      onError: () => setSpeakingTips(false),
    });
    if (!started) {
      toast.info('Speech playback is not supported in this browser.');
    }
  };

  const coach = draft.coachReport;
  const verdictStyles = {
    STUDIO_READY: 'bg-emerald-trust/12 text-emerald-trust border-emerald-trust/25',
    GOOD_WITH_ENHANCEMENT: 'bg-ochre-gold/12 text-ochre-gold border-ochre-gold/30',
    RETAKE_SUGGESTED: 'bg-rose-500/12 text-rose-700 border-rose-500/25',
  } as const;

  const currentStage = LOADING_STAGES[stageIdx] ?? LOADING_STAGES[0]!;

  return (
    <div className="space-y-6">
      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {!draft.studioResult ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Capture & Dropzone */}
          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isEnhancing}
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-royal-terracotta to-ochre-gold px-5 py-4 text-sm font-bold text-white shadow-lg shadow-royal-terracotta/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
              >
                <Camera className="h-5 w-5" />
                {lang === 'hi' ? 'शिल्प की फ़ोटो लें' : 'Take Craft Photo'}
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={isEnhancing}
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-indigo-slate/15 bg-white px-5 py-4 text-sm font-bold text-indigo-slate shadow-xs transition hover:bg-warm-sand/60 disabled:opacity-60"
              >
                <ImagePlus className="h-5 w-5 text-royal-terracotta" />
                {lang === 'hi' ? 'गैलरी से चुनें' : 'Upload from Gallery'}
              </button>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => !draft.rawPreviewUrl && galleryInputRef.current?.click()}
              className={`relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed p-5 text-center transition ${
                dragActive
                  ? 'border-royal-terracotta bg-royal-terracotta/8'
                  : 'border-indigo-slate/18 bg-white/75'
              } ${!draft.rawPreviewUrl ? 'cursor-pointer hover:border-royal-terracotta/50' : ''}`}
            >
              {draft.rawPreviewUrl ? (
                <>
                  <img
                    src={draft.rawPreviewUrl}
                    alt="Selected craft preview"
                    className="h-full w-full rounded-2xl object-contain"
                  />
                  {!isEnhancing && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        galleryInputRef.current?.click();
                      }}
                      className="absolute bottom-4 right-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-indigo-slate/85 px-3.5 py-2 text-xs font-semibold text-heritage-ivory shadow-md backdrop-blur-md transition hover:bg-indigo-slate"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'फ़ोटो बदलें' : 'Change Photo'}
                    </button>
                  )}
                </>
              ) : (
                <div className="max-w-xs space-y-3">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-warm-sand text-royal-terracotta">
                    <ImagePlus className="h-8 w-8" />
                  </div>
                  <p className="font-display text-lg font-bold text-indigo-slate">
                    {lang === 'hi' ? 'यहाँ फ़ोटो छोड़ें या टैप करें' : 'Drop a craft photo here'}
                  </p>
                  <p className="text-xs leading-relaxed text-crisp-ink/60">
                    {lang === 'hi'
                      ? 'JPEG, PNG या WebP · अधिकतम 10 MB। साधारण दिन की रोशनी में लें।'
                      : 'JPEG, PNG, or WebP up to 10 MB. Plain daylight works best — AI removes the background automatically.'}
                  </p>
                </div>
              )}

              {isEnhancing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-indigo-slate/75 p-6 text-heritage-ivory backdrop-blur-md">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-royal-terracotta to-ochre-gold text-white shadow-xl">
                    <Loader2 className="h-7 w-7 animate-spin" />
                  </div>
                  <p className="text-sm font-bold text-amber-200">
                    {lang === 'hi' ? currentStage.hi : currentStage.en}
                  </p>
                  <div className="flex gap-1.5">
                    {LOADING_STAGES.map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx <= stageIdx ? 'w-7 bg-amber-300' : 'w-2 bg-white/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Backdrop Selector & Enhance CTA */}
          <div className="flex flex-col justify-between space-y-5 lg:col-span-6">
            <div className="space-y-3">
              <h3 className="font-display text-xl font-bold text-indigo-slate">
                {lang === 'hi' ? 'स्टूडियो बैकड्रॉप चुनें' : 'Choose Studio Backdrop'}
              </h3>
              <p className="text-xs text-crisp-ink/65">
                {lang === 'hi'
                  ? 'फ़ोटो बनने के बाद भी आप एक टैप में कोई भी बैकड्रॉप बदल सकते हैं।'
                  : 'You can also switch between any of these 5 backdrops instantly after AI background removal.'}
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {backdropList.map((preset) => {
                  const selected = draft.selectedBackdrop === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isEnhancing}
                      onClick={() => handleBackdropSelect(preset.id)}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-royal-terracotta bg-royal-terracotta/8 ring-2 ring-royal-terracotta/20'
                          : 'border-indigo-slate/12 bg-white/85 hover:border-indigo-slate/25'
                      }`}
                    >
                      <span
                        className="h-10 w-10 shrink-0 rounded-xl border border-indigo-slate/15 shadow-inner"
                        style={
                          preset.innerColor && preset.outerColor
                            ? {
                                background: `radial-gradient(circle at 40% 35%, ${preset.innerColor}, ${preset.outerColor})`,
                              }
                            : {
                                backgroundImage:
                                  'linear-gradient(45deg, #CBD5E1 25%, transparent 25%), linear-gradient(-45deg, #CBD5E1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #CBD5E1 75%), linear-gradient(-45deg, transparent 75%, #CBD5E1 75%)',
                                backgroundSize: '10px 10px',
                                backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px',
                                backgroundColor: '#FFFFFF',
                              }
                        }
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-indigo-slate">
                          {preset.label}
                        </p>
                        <p className="truncate text-[11px] text-crisp-ink/60">{preset.idealFor}</p>
                      </div>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-royal-terracotta" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 rounded-3xl border border-indigo-slate/10 bg-white/85 p-5">
              <button
                type="button"
                onClick={handleEnhance}
                disabled={!draft.rawFile || isEnhancing}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-slate via-indigo-slate-soft to-royal-terracotta-deep px-6 py-4 text-sm font-bold text-heritage-ivory shadow-xl transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isEnhancing ? (
                  <Loader2 className="h-5 w-5 animate-spin text-amber-300" />
                ) : (
                  <Wand2 className="h-5 w-5 text-amber-300" />
                )}
                {isEnhancing
                  ? lang === 'hi'
                    ? 'AI स्टूडियो चल रहा है…'
                    : 'Enhancing in AI Studio…'
                  : lang === 'hi'
                    ? 'AI स्टूडियो में संवारें'
                    : 'Enhance in AI Studio'}
              </button>

              {draft.rawFile && !isEnhancing && (
                <button
                  type="button"
                  onClick={onNext}
                  className="w-full cursor-pointer py-1.5 text-center text-xs font-semibold text-indigo-slate/65 underline-offset-2 transition hover:text-indigo-slate hover:underline"
                >
                  {lang === 'hi'
                    ? 'स्टूडियो छोड़ें और सीधे आवाज़ जोड़ें →'
                    : 'Skip AI studio enhancement (use raw photo) →'}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Interactive Before/After Comparison */}
          <div className="space-y-4 lg:col-span-6">
            <BeforeAfterSlider
              beforeSrc={draft.studioResult.rawImageUrl || draft.rawPreviewUrl || ''}
              afterSrc={draft.studioResult.studioImageUrl}
              beforeLabel={lang === 'hi' ? 'असली फ़ोटो' : 'Original Raw'}
              afterLabel={lang === 'hi' ? 'AI स्टूडियो' : 'AI Studio'}
              isRestyling={isRestyling}
              isTransparentAfter={draft.studioResult.backdrop === 'transparent'}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-crisp-ink/65">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 font-semibold text-indigo-slate">
                <Sparkles className="h-3.5 w-3.5 text-royal-terracotta" />
                {lang === 'hi' ? 'स्टूडियो फ़ोटो' : 'Studio Cutout'}
                {' · '}
                {draft.studioResult.dimensions.width}×{draft.studioResult.dimensions.height}
              </span>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-3 py-1 font-semibold text-indigo-slate hover:bg-warm-sand"
              >
                <RefreshCw className="h-3 w-3" />
                {lang === 'hi' ? 'नई फ़ोटो लें' : 'Retake / Replace'}
              </button>
            </div>
          </div>

          {/* Right: Instant Backdrop Switcher + Photo Coach */}
          <div className="space-y-5 lg:col-span-6">
            <div className="rounded-3xl border border-indigo-slate/10 bg-white/90 p-5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-slate/60">
                {lang === 'hi' ? 'तुरंत बैकड्रॉप बदलें' : 'Instant Backdrop Switcher'}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {backdropList.map((preset) => {
                  const active = draft.studioResult?.backdrop === preset.id;
                  const loadingThis = restylingBackdrop === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isRestyling}
                      onClick={() => handleBackdropSelect(preset.id)}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                        active
                          ? 'border-royal-terracotta bg-royal-terracotta/10 text-indigo-slate ring-2 ring-royal-terracotta/20'
                          : 'border-indigo-slate/10 bg-heritage-ivory/80 text-indigo-slate/80 hover:bg-white'
                      }`}
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-md border border-indigo-slate/20"
                        style={
                          preset.innerColor && preset.outerColor
                            ? {
                                background: `radial-gradient(circle, ${preset.innerColor}, ${preset.outerColor})`,
                              }
                            : {
                                backgroundImage:
                                  'linear-gradient(45deg, #CBD5E1 25%, transparent 25%), linear-gradient(-45deg, #CBD5E1 25%, transparent 25%)',
                                backgroundSize: '8px 8px',
                                backgroundColor: '#FFFFFF',
                              }
                        }
                      />
                      <span className="truncate">{preset.label}</span>
                      {loadingThis && <Loader2 className="ml-auto h-3 w-3 animate-spin" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {coach && (
              <div className="rounded-3xl border border-indigo-slate/10 bg-white/95 p-5 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-slate/55">
                      {lang === 'hi' ? 'AI फ़ोटो कोच' : 'AI Photo Coach'}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-indigo-slate">
                      {coach.detectedCraftType}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${verdictStyles[coach.verdict]}`}
                      >
                        {coach.verdict.replace(/_/g, ' ')}
                      </span>
                      <span className="inline-flex rounded-full bg-indigo-slate/8 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-slate/75">
                        {formatAiEngineLabel(coach.modelUsed, 'vision')}
                      </span>
                    </div>
                  </div>

                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-emerald-trust/30 bg-emerald-trust/10 text-emerald-trust">
                    <span className="text-xl font-extrabold leading-none">{coach.overallScore}</span>
                    <span className="text-[9px] font-bold uppercase">/ 100</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {[
                    { en: 'Lighting', hi: 'रोशनी', val: coach.scores.lighting },
                    { en: 'Framing', hi: 'फ़्रेमिंग', val: coach.scores.framing },
                    { en: 'Sharpness', hi: 'स्पष्टता', val: coach.scores.sharpness },
                    { en: 'Background', hi: 'पृष्ठभूमि', val: coach.scores.backgroundCleanliness },
                  ].map((m) => (
                    <div key={m.en}>
                      <div className="flex justify-between text-[11px] font-semibold text-crisp-ink/75">
                        <span>{lang === 'hi' ? m.hi : m.en}</span>
                        <span>{m.val}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-warm-sand">
                        <div
                          className={`h-full rounded-full ${
                            m.val >= 75
                              ? 'bg-emerald-trust'
                              : m.val >= 55
                                ? 'bg-ochre-gold'
                                : 'bg-rose-500'
                          }`}
                          style={{ width: `${m.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl bg-warm-sand/65 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold text-indigo-slate">
                      {lang === 'hi' ? 'फ़ोटो सुधार सुझाव' : 'Coach Tips'}
                    </p>
                    <button
                      type="button"
                      onClick={handleSpeakTips}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-indigo-slate px-2.5 py-1 text-[10px] font-bold text-amber-200 transition hover:bg-indigo-slate-soft"
                    >
                      {speakingTips ? (
                        <Square className="h-3 w-3" />
                      ) : (
                        <Volume2 className="h-3 w-3" />
                      )}
                      {speakingTips
                        ? lang === 'hi'
                          ? 'रोकें'
                          : 'Stop'
                        : lang === 'hi'
                          ? 'सुझाव सुनें'
                          : 'Hear Tips Aloud'}
                    </button>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-crisp-ink/80">
                    {(lang === 'hi' ? coach.tipsHi : coach.tipsEn).map((tip, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="font-bold text-royal-terracotta">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onNext();
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-4 text-sm font-bold text-white shadow-xl shadow-royal-terracotta/25 transition hover:brightness-110 active:scale-[0.99]"
            >
              {lang === 'hi' ? 'आगे बढ़ें: आवाज़ की कहानी' : 'Continue to Voice Story'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
