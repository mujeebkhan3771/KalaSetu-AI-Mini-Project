import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, FileEdit, Mic, Rocket, Square, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/context/LanguageContext';
import { useAutoCatalogMutation, useGetAiMetaQuery } from '@/store/api/aiApi';
import { useAppSelector } from '@/store/hooks';
import { getApiErrorMessage } from '@/utils/errors';
import { formatAiEngineLabel } from '@/utils/format';
import { speakText, stopSpeaking } from '@/utils/speech';
import { CatalogReviewStep } from './CatalogReviewStep';
import { PhotoCaptureStep } from './PhotoCaptureStep';
import { PublishStep } from './PublishStep';
import {
  createInitialStudioDraft,
  mapAutoCatalogResponseToDraft,
  mimeToAudioExt,
  type StudioWizardDraft,
} from './types';
import { VoiceRecorderStep } from './VoiceRecorderStep';

const STEPS = [
  {
    id: 1,
    icon: Camera,
    en: 'Photo Studio',
    hi: 'फ़ोटो स्टूडियो',
    guideEn:
      'Step 1: Take or upload a photo of your craft. Choose a studio backdrop and tap Enhance in AI Studio for a clean marketplace photo and Photo Coach tips.',
    guideHi:
      'पहला चरण: अपने शिल्प की फ़ोटो लें या गैलरी से चुनें। बैकड्रॉप चुनें और AI स्टूडियो में संवारें बटन दबाएं।',
  },
  {
    id: 2,
    icon: Mic,
    en: 'Voice Story',
    hi: 'आवाज़ की कहानी',
    guideEn:
      'Step 2: Choose your language, tap the microphone button, and describe your craft, raw material cost, and labor hours. Then tap Generate Bilingual Catalog.',
    guideHi:
      'दूसरा चरण: अपनी भाषा चुनें, माइक बटन दबाएं, और अपने शिल्प, सामग्री की लागत और लगे घंटों के बारे में बताएं। फिर कैटलॉग बनाएं बटन दबाएं।',
  },
  {
    id: 3,
    icon: FileEdit,
    en: 'Review & Price',
    hi: 'समीक्षा व मूल्य',
    guideEn:
      'Step 3: Listen to your listing aloud, edit any English or Hindi details if needed, check your fair-wage floor, and confirm your selling price and stock.',
    guideHi:
      'तीसरा चरण: अपनी लिस्टिंग को आवाज़ में सुनें, ज़रूरत हो तो बदलाव करें, उचित मूल्य फ्लोर जाँचें और अपनी कीमत तय करें।',
  },
  {
    id: 4,
    icon: Rocket,
    en: 'Publish',
    hi: 'प्रकाशित करें',
    guideEn:
      'Step 4: Review how buyers will see your craft card, then tap Publish to Marketplace or Save as Draft.',
    guideHi:
      'चौथा चरण: देखें कि खरीदारों को आपका शिल्प कैसा दिखेगा, फिर मार्केटप्लेस पर प्रकाशित करें या ड्राफ़्ट सहेजें।',
  },
] as const;

interface SmartStudioWizardProps {
  onGoToMyCrafts: () => void;
}

export function SmartStudioWizard({ onGoToMyCrafts }: SmartStudioWizardProps) {
  const { lang } = useLanguage();
  const user = useAppSelector((state) => state.auth.user);
  const { data: aiMeta } = useGetAiMetaQuery();
  const [retryAutoCatalog, { isLoading: isRetryingAi }] = useAutoCatalogMutation();

  const [step, setStep] = useState(1);
  const [speakingGuide, setSpeakingGuide] = useState(false);
  const [draft, setDraft] = useState<StudioWizardDraft>(() =>
    createInitialStudioDraft(user?.preferredLanguage || 'hi-IN', user?.state || ''),
  );

  const rawUrlRef = useRef<string | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (rawUrlRef.current) URL.revokeObjectURL(rawUrlRef.current);
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      stopSpeaking();
    };
  }, []);

  const updateDraft = useCallback((patch: Partial<StudioWizardDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectNewFile = useCallback((file: File) => {
    if (rawUrlRef.current) URL.revokeObjectURL(rawUrlRef.current);
    const previewUrl = URL.createObjectURL(file);
    rawUrlRef.current = previewUrl;
    setDraft((prev) => ({
      ...prev,
      rawFile: file,
      rawPreviewUrl: previewUrl,
      studioResult: null,
      coachReport: null,
      savedRawImageUrl: null,
      publishedProduct: null,
    }));
  }, []);

  const handleSetAudio = useCallback((blob: Blob | null, mimeType: string) => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (blob) {
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      setDraft((prev) => ({
        ...prev,
        audioBlob: blob,
        audioMimeType: mimeType,
        audioPreviewUrl: url,
        voiceNoteUrl: null,
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        audioBlob: null,
        audioMimeType: '',
        audioPreviewUrl: null,
        voiceNoteUrl: null,
      }));
    }
  }, []);

  const handleResetWizard = useCallback(() => {
    stopSpeaking();
    setSpeakingGuide(false);
    if (rawUrlRef.current) {
      URL.revokeObjectURL(rawUrlRef.current);
      rawUrlRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setDraft(createInitialStudioDraft(user?.preferredLanguage || 'hi-IN', user?.state || ''));
    setStep(1);
  }, [user?.preferredLanguage, user?.state]);

  const goToStep = (target: number) => {
    stopSpeaking();
    setSpeakingGuide(false);
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryAiAnalysis = useCallback(async () => {
    const rawUrl = draft.studioResult?.rawImageUrl || draft.savedRawImageUrl;
    if (!rawUrl && !draft.rawFile) {
      toast.error(lang === 'hi' ? 'फ़ोटो उपलब्ध नहीं है, कृपया चरण 1 पर जाएँ।' : 'No craft photo found. Please return to Step 1.');
      return;
    }

    stopSpeaking();
    const formData = new FormData();
    if (rawUrl) {
      formData.append('rawImageUrl', rawUrl);
    } else if (draft.rawFile) {
      formData.append('image', draft.rawFile);
    }

    if (draft.voiceNoteUrl) {
      formData.append('voiceNoteUrl', draft.voiceNoteUrl);
    } else if (draft.audioBlob) {
      const ext = mimeToAudioExt(draft.audioMimeType);
      formData.append('audio', draft.audioBlob, `voice-note.${ext}`);
    }

    formData.append('voiceLanguage', draft.voiceLanguage || 'hi-IN');
    if (draft.notesText.trim()) formData.append('notesText', draft.notesText.trim());
    if (draft.craftCategoryHint.trim()) formData.append('craftCategoryHint', draft.craftCategoryHint.trim());
    const parsedCost = Number(draft.costHintInput.trim());
    if (draft.costHintInput.trim() !== '' && Number.isFinite(parsedCost) && parsedCost > 0) {
      formData.append('materialCostInr', draft.costHintInput.trim());
    }
    const parsedHours = Number(draft.hoursHintInput.trim());
    if (draft.hoursHintInput.trim() !== '' && Number.isFinite(parsedHours) && parsedHours > 0) {
      formData.append('laborHours', draft.hoursHintInput.trim());
    }

    try {
      const res = await retryAutoCatalog(formData).unwrap();
      updateDraft(mapAutoCatalogResponseToDraft(res, draft.stateOrigin));
      if (res.meta.modelUsed === 'offline-benchmark-draft') {
        toast.info(
          lang === 'hi' ? 'मल्टीलिंगुअल NLP इंजन अभी व्यस्त है' : 'Multilingual NLP Engine is still busy',
          {
            description:
              lang === 'hi'
                ? 'स्मार्ट बेंचमार्क ड्राफ्ट सुरक्षित रखा गया है — आप थोड़ी देर बाद फिर प्रयास कर सकते हैं या सीधे संपादित करें।'
                : 'Multilingual NLP Engine was temporarily busy — pre-filled using craft benchmarks. You can edit freely or retry AI analysis.',
          },
        );
      } else {
        toast.success(
          lang === 'hi' ? 'विवरण सफलतापूर्वक अपडेट हो गए!' : 'AI analysis completed!',
          { description: `Generated via ${formatAiEngineLabel(res.meta.modelUsed, 'nlp')}` },
        );
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not retry AI analysis. Please try again.'));
    }
  }, [draft, lang, retryAutoCatalog, updateDraft]);

  const activeStepMeta = STEPS[step - 1] ?? STEPS[0]!;

  const handleToggleGuide = () => {
    if (speakingGuide) {
      stopSpeaking();
      setSpeakingGuide(false);
      return;
    }
    const text = lang === 'hi' ? activeStepMeta.guideHi : activeStepMeta.guideEn;
    speakText(text, lang === 'hi' ? 'hi-IN' : 'en-IN', {
      onStart: () => setSpeakingGuide(true),
      onEnd: () => setSpeakingGuide(false),
      onError: () => setSpeakingGuide(false),
    });
  };

  const progressPct = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="space-y-6">
      {/* 4-step progress bar + Listen to Step Guide */}
      <div className="glass-heritage rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-royal-terracotta">
              {lang === 'hi' ? `चरण ${step} / 4` : `Step ${step} of 4`}
            </p>
            <h2 className="font-display text-xl font-bold text-indigo-slate sm:text-2xl">
              {lang === 'hi' ? activeStepMeta.hi : activeStepMeta.en}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggleGuide}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              speakingGuide
                ? 'border-royal-terracotta bg-royal-terracotta text-white'
                : 'border-indigo-slate/15 bg-white text-indigo-slate hover:bg-warm-sand'
            }`}
          >
            {speakingGuide ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5 text-royal-terracotta" />}
            {speakingGuide
              ? lang === 'hi'
                ? 'गाइड रोकें'
                : 'Stop Guide'
              : lang === 'hi'
                ? 'चरण निर्देश सुनें'
                : 'Listen to Step Guide'}
          </button>
        </div>

        {/* Stepper track */}
        <div className="relative mt-5">
          <div className="absolute left-4 right-4 top-5 h-1 rounded-full bg-indigo-slate/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <ol className="relative grid grid-cols-4 gap-2">
            {STEPS.map((item) => {
              const completed = step > item.id || (item.id === 4 && Boolean(draft.publishedProduct));
              const current = step === item.id;
              return (
                <li key={item.id} className="flex flex-col items-center text-center">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                      completed
                        ? 'border-emerald-trust bg-emerald-trust text-white shadow-sm'
                        : current
                          ? 'border-royal-terracotta bg-indigo-slate text-amber-200 shadow-md ring-4 ring-royal-terracotta/15'
                          : 'border-indigo-slate/15 bg-white text-indigo-slate/45'
                    }`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : <item.icon className="h-4 w-4" />}
                  </span>
                  <span
                    className={`mt-1.5 text-[10px] font-bold sm:text-xs ${
                      current ? 'text-indigo-slate' : completed ? 'text-emerald-trust' : 'text-indigo-slate/45'
                    }`}
                  >
                    {lang === 'hi' ? item.hi : item.en}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`wizard-step-${step}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.24 }}
        >
          {step === 1 && (
            <PhotoCaptureStep
              draft={draft}
              backdrops={aiMeta?.backdrops}
              onUpdate={updateDraft}
              onSelectNewFile={handleSelectNewFile}
              onNext={() => goToStep(2)}
            />
          )}
          {step === 2 && (
            <VoiceRecorderStep
              draft={draft}
              languages={aiMeta?.languages}
              benchmarks={aiMeta?.benchmarks}
              onUpdate={updateDraft}
              onSetAudio={handleSetAudio}
              onBack={() => goToStep(1)}
              onNext={() => goToStep(3)}
            />
          )}
          {step === 3 && (
            <CatalogReviewStep
              draft={draft}
              benchmarks={aiMeta?.benchmarks}
              onUpdate={updateDraft}
              onRetryAi={handleRetryAiAnalysis}
              isRetryingAi={isRetryingAi}
              onBack={() => goToStep(2)}
              onNext={() => goToStep(4)}
            />
          )}
          {step === 4 && (
            <PublishStep
              draft={draft}
              onUpdate={updateDraft}
              onBack={() => goToStep(3)}
              onResetWizard={handleResetWizard}
              onGoToMyCrafts={() => {
                handleResetWizard();
                onGoToMyCrafts();
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
