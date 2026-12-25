import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/context/LanguageContext';
import { useAutoCatalogMutation } from '@/store/api/aiApi';
import type { CraftBenchmarkPublic, SupportedAiLanguage } from '@/types/ai';
import { getApiErrorMessage } from '@/utils/errors';
import { formatAiEngineLabel } from '@/utils/format';
import { speakText, stopSpeaking } from '@/utils/speech';
import type { StudioWizardDraft } from './types';

const FALLBACK_LANGUAGES: SupportedAiLanguage[] = [
  { code: 'hi-IN', label: 'हिन्दी (hi-IN)', nativeName: 'हिन्दी' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ (kn-IN)', nativeName: 'ಕನ್ನಡ' },
  { code: 'ta-IN', label: 'தமிழ் (ta-IN)', nativeName: 'தமிழ்' },
  { code: 'te-IN', label: 'తెలుగు (te-IN)', nativeName: 'తెలుగు' },
  { code: 'mr-IN', label: 'मराठी (mr-IN)', nativeName: 'मराठी' },
  { code: 'bn-IN', label: 'বাংলা (bn-IN)', nativeName: 'বাংলা' },
  { code: 'gu-IN', label: 'ગુજરાતી (gu-IN)', nativeName: 'ગુજરાતી' },
  { code: 'en-IN', label: 'English (en-IN)', nativeName: 'English' },
];

const MAX_RECORDING_SECONDS = 90;
const BAR_COUNT = 18;

const CATALOG_STAGES = [
  { en: 'Listening to regional voice note...', hi: 'आपका वॉइस नोट सुना जा रहा है...' },
  { en: 'Writing English & Hindi SEO catalog...', hi: 'अंग्रेज़ी और हिन्दी कैटलॉग लिखा जा रहा है...' },
  { en: 'Calculating fair-wage floor...', hi: 'उचित मूल्य सुरक्षा फ़्लोर गिना जा रहा है...' },
];

function detectSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((mime) => MediaRecorder.isTypeSupported(mime)) ?? '';
}

function mimeToExt(mime: string): string {
  const base = mime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'audio/mp4' || base === 'audio/x-m4a') return 'm4a';
  if (base === 'audio/ogg') return 'ogg';
  if (base === 'audio/mpeg' || base === 'audio/mp3') return 'mp3';
  if (base === 'audio/wav') return 'wav';
  return 'webm';
}

function formatTimer(seconds: number): string {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

interface VoiceRecorderStepProps {
  draft: StudioWizardDraft;
  languages?: readonly SupportedAiLanguage[];
  benchmarks?: readonly CraftBenchmarkPublic[];
  onUpdate: (patch: Partial<StudioWizardDraft>) => void;
  onSetAudio: (blob: Blob | null, mimeType: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function VoiceRecorderStep({
  draft,
  languages,
  benchmarks,
  onUpdate,
  onSetAudio,
  onBack,
  onNext,
}: VoiceRecorderStepProps) {
  const { lang } = useLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [hasLiveAnalyser, setHasLiveAnalyser] = useState(false);
  const [showExtras, setShowExtras] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [autoCatalog, { isLoading: isGenerating }] = useAutoCatalogMutation();

  const languageList = languages?.length ? languages : FALLBACK_LANGUAGES;

  const cleanupAudioHardware = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setHasLiveAnalyser(false);
  };

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      cleanupAudioHardware();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!isGenerating) {
      setStageIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev < CATALOG_STAGES.length - 1 ? prev + 1 : prev));
    }, 3500);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
    cleanupAudioHardware();
  };

  const startRecording = async () => {
    stopSpeaking();
    setMicError(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      const msg =
        lang === 'hi'
          ? 'इस ब्राउज़र में माइक्रोफ़ोन रिकॉर्डिंग उपलब्ध नहीं है। कृपया नीचे टेक्स्ट नोट लिखें।'
          : 'Microphone recording is not supported in this browser. Please use the optional text notes below.';
      setMicError(msg);
      setShowExtras(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = detectSupportedAudioMime();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        if (blob.size > 0) {
          onSetAudio(blob, finalMime);
        }
        cleanupAudioHardware();
      };

      // Live Web Audio AnalyserNode frequency bars
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          setHasLiveAnalyser(true);

          const tick = () => {
            analyser.getByteFrequencyData(dataArray);
            for (let i = 0; i < BAR_COUNT; i += 1) {
              const el = barRefs.current[i];
              if (!el) continue;
              const bin = dataArray[i % dataArray.length] ?? 0;
              const heightPx = Math.max(8, Math.round((bin / 255) * 48));
              el.style.height = `${heightPx}px`;
            }
            rafRef.current = requestAnimationFrame(tick);
          };
          rafRef.current = requestAnimationFrame(tick);
        }
      } catch {
        setHasLiveAnalyser(false);
      }

      onSetAudio(null, '');
      setElapsedSec(0);
      recorder.start(250);
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => {
          if (prev + 1 >= MAX_RECORDING_SECONDS) {
            stopRecording();
            toast.info('Reached 90-second limit; recording saved.');
            return MAX_RECORDING_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (error) {
      cleanupAudioHardware();
      const name = error instanceof DOMException ? error.name : '';
      const msg =
        name === 'NotAllowedError'
          ? lang === 'hi'
            ? 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में अनुमति दें या नीचे टेक्स्ट नोट लिखें।'
            : 'Microphone permission denied. Allow access in browser settings or enter optional text notes below.'
          : lang === 'hi'
            ? 'माइक्रोफ़ोन शुरू नहीं हो सका। आप नीचे टेक्स्ट नोट का उपयोग कर सकते हैं।'
            : 'Could not start microphone. You can enter optional text notes below instead.';
      setMicError(msg);
      setShowExtras(true);
    }
  };

  const handleSpeakPrompt = () => {
    const promptText =
      lang === 'hi'
        ? 'माइक बटन दबाएं और बताएं: पहला, यह कौन सा शिल्प और सामग्री है? दूसरा, कच्चे माल में कितने रुपये लगे? तीसरा, इसे बनाने में कितने घंटे या दिन लगे?'
        : 'Tap the microphone and tell us: 1. What is the craft and material? 2. How much did raw materials cost? 3. How many hours or days did it take?';
    speakText(promptText, lang === 'hi' ? 'hi-IN' : 'en-IN');
  };

  const handleGenerate = async () => {
    if (isRecording) {
      stopRecording();
      toast.info('Stopped recording. Tap generate again once preview appears.');
      return;
    }

    const rawUrl = draft.studioResult?.rawImageUrl || draft.savedRawImageUrl;
    if (!rawUrl && !draft.rawFile) {
      toast.error('Please upload a craft photo in Step 1 first.');
      onBack();
      return;
    }

    const formData = new FormData();
    if (rawUrl) {
      formData.append('rawImageUrl', rawUrl);
    } else if (draft.rawFile) {
      formData.append('image', draft.rawFile);
    }

    if (draft.audioBlob) {
      const ext = mimeToExt(draft.audioMimeType);
      formData.append('audio', draft.audioBlob, `voice-note.${ext}`);
    }

    formData.append('voiceLanguage', draft.voiceLanguage);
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
      const res = await autoCatalog(formData).unwrap();
      onUpdate({
        savedRawImageUrl: res.media.rawImageUrl,
        voiceNoteUrl: res.media.voiceNoteUrl,
        rawTranscript: res.catalog.rawTranscript,
        modelUsed: res.meta.modelUsed,
        craftCategory: res.catalog.craftCategory,
        stateOrigin: res.catalog.stateOrigin || draft.stateOrigin,
        titleEn: res.catalog.titleEn,
        titleHi: res.catalog.titleHi,
        descriptionEn: res.catalog.descriptionEn,
        descriptionHi: res.catalog.descriptionHi,
        craftStoryEn: res.catalog.craftStoryEn,
        craftStoryHi: res.catalog.craftStoryHi,
        materials: res.catalog.materials,
        dimensions: res.catalog.dimensions,
        careInstructionsEn: res.catalog.careInstructionsEn,
        careInstructionsHi: res.catalog.careInstructionsHi,
        seoTags: res.catalog.seoTags,
        pricingReasonEn: res.catalog.pricingReasonEn,
        pricingReasonHi: res.catalog.pricingReasonHi,
        spokenSummary: res.catalog.spokenSummary,
        materialCostInr: res.catalog.materialCostInr,
        laborHours: res.catalog.laborHours,
        costSource: res.meta.costSource ?? res.catalog.costSource ?? null,
        craftsmanshipComplexity: res.catalog.craftsmanshipComplexity,
        pricing: res.pricing,
        finalArtisanPriceInr: res.pricing.suggestedRetailInr,
        moq: res.pricing.recommendedMoq,
      });
      if (res.meta.modelUsed === 'offline-benchmark-draft') {
        toast.info(
          lang === 'hi'
            ? 'स्मार्ट बेंचमार्क ड्राफ्ट तैयार है!'
            : 'Smart benchmark draft ready!',
          {
            description:
              lang === 'hi'
                ? 'मल्टीलिंगुअल NLP इंजन अभी व्यस्त है — कृपया नीचे विवरण की जाँच करें या पुनः प्रयास करें।'
                : 'Multilingual NLP Engine is temporarily busy — review or refine the pre-filled details below.',
          },
        );
      } else {
        toast.success(
          lang === 'hi' ? 'द्विभाषी कैटलॉग और उचित मूल्य तैयार!' : 'Bilingual catalog & fair price ready!',
          { description: `Generated via ${formatAiEngineLabel(res.meta.modelUsed, 'nlp')}` },
        );
      }
      onNext();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to generate catalog. Please try again.'));
    }
  };

  const currentStage = CATALOG_STAGES[stageIdx] ?? CATALOG_STAGES[0]!;

  return (
    <div className="space-y-6">
      {/* Language Selector Pills */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-slate/60">
          {lang === 'hi' ? 'बोलने की भाषा चुनें' : 'Select Spoken Language'}
        </p>
        <div className="flex flex-wrap gap-2">
          {languageList.map((item) => {
            const active = draft.voiceLanguage === item.code;
            return (
              <button
                key={item.code}
                type="button"
                disabled={isRecording || isGenerating}
                onClick={() => onUpdate({ voiceLanguage: item.code })}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-indigo-slate text-amber-200 shadow-md'
                    : 'border border-indigo-slate/12 bg-white text-indigo-slate/80 hover:bg-warm-sand'
                }`}
              >
                {item.nativeName} <span className="opacity-65">({item.code})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Voice Recorder Card */}
      <div className="heritage-mesh-dark relative overflow-hidden rounded-[2rem] p-6 text-center text-heritage-ivory shadow-xl sm:p-10">
        {isGenerating && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-indigo-slate/85 p-6 backdrop-blur-md">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-royal-terracotta to-ochre-gold text-white shadow-xl">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
            <p className="text-base font-bold text-amber-200">
              {lang === 'hi' ? currentStage.hi : currentStage.en}
            </p>
            <div className="flex gap-1.5">
              {CATALOG_STAGES.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx <= stageIdx ? 'w-8 bg-amber-300' : 'w-2 bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto flex max-w-xl flex-col items-center gap-5">
          {/* Mic Button */}
          <div className="relative flex items-center justify-center">
            {isRecording && (
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.45, 1], opacity: [0.55, 0, 0.55] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute h-28 w-28 rounded-full bg-rose-500/45"
              />
            )}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isGenerating}
              aria-label={isRecording ? 'Stop recording' : 'Start recording voice note'}
              className={`relative z-10 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full shadow-2xl ring-4 transition active:scale-95 ${
                isRecording
                  ? 'bg-rose-600 text-white ring-rose-300/60 hover:bg-rose-700'
                  : 'bg-gradient-to-br from-royal-terracotta to-ochre-gold text-white ring-amber-300/40 hover:brightness-110'
              }`}
            >
              {isRecording ? <Square className="h-9 w-9 fill-current" /> : <Mic className="h-10 w-10" />}
            </button>
          </div>

          <div>
            <p className="font-display text-2xl font-bold tracking-tight">
              {isRecording
                ? `${lang === 'hi' ? 'रिकॉर्डिंग चालू है…' : 'Recording…'} ${formatTimer(elapsedSec)} / 01:30`
                : draft.audioPreviewUrl
                  ? lang === 'hi'
                    ? 'वॉइस नोट सुरक्षित!'
                    : 'Voice Note Saved!'
                  : lang === 'hi'
                    ? 'बोलने के लिए माइक दबाएं'
                    : 'Tap Mic & Describe Your Craft'}
            </p>
            <p className="mt-1 text-xs text-heritage-ivory/70">
              {isRecording
                ? lang === 'hi'
                  ? 'बोलना पूरा होने पर लाल बटन दबाएं'
                  : 'Tap the red square button when finished speaking'
                : lang === 'hi'
                  ? 'अधिकतम 90 सेकंड · बिना टाइप किए अपने उत्पाद के बारे में बताएं'
                  : 'Up to 90 seconds · Speak naturally about your handmade piece'}
            </p>
          </div>

          {/* Live frequency bars */}
          {isRecording && (
            <div className="flex h-14 items-center justify-center gap-1.5" aria-hidden="true">
              {Array.from({ length: BAR_COUNT }).map((_, idx) => (
                <span
                  key={idx}
                  ref={(el) => {
                    barRefs.current[idx] = el;
                  }}
                  className={`w-1.5 rounded-full bg-gradient-to-t from-royal-terracotta to-amber-300 transition-[height] duration-75 ${
                    !hasLiveAnalyser ? 'voice-wave-bar' : ''
                  }`}
                  style={{
                    height: '12px',
                    ...(!hasLiveAnalyser ? { animationDelay: `${idx * 0.08}s`, height: '32px' } : {}),
                  }}
                />
              ))}
            </div>
          )}

          {/* Recorded audio player */}
          {draft.audioPreviewUrl && !isRecording && (
            <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md sm:flex-row">
              <audio controls src={draft.audioPreviewUrl} className="w-full flex-1" />
              <button
                type="button"
                onClick={() => onSetAudio(null, '')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-heritage-ivory hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'फिर से रिकॉर्ड करें' : 'Re-record'}
              </button>
            </div>
          )}

          {micError && (
            <p className="rounded-xl border border-amber-400/35 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-100">
              {micError}
            </p>
          )}

          {/* Helpful speaking cues */}
          <div className="w-full rounded-2xl border border-white/12 bg-white/8 p-4 text-left">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                {lang === 'hi' ? 'क्या बोलें?' : 'Helpful Speaking Prompts'}
              </p>
              <button
                type="button"
                onClick={handleSpeakPrompt}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold text-amber-200 hover:bg-white/25"
              >
                <Volume2 className="h-3 w-3" />
                {lang === 'hi' ? 'सुनें' : 'Listen to Prompt'}
              </button>
            </div>
            <ol className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-heritage-ivory/85 sm:grid-cols-3">
              <li>1. {lang === 'hi' ? 'शिल्प व सामग्री क्या है?' : 'What is the craft & material?'}</li>
              <li>2. {lang === 'hi' ? 'कच्चे माल की लागत (₹)?' : 'How much did materials cost?'}</li>
              <li>3. {lang === 'hi' ? 'कितने घंटे या दिन लगे?' : 'How many hours or days?'}</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Collapsible Optional Quick Inputs */}
      <div className="rounded-3xl border border-indigo-slate/10 bg-white/85">
        <button
          type="button"
          onClick={() => setShowExtras((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-xs font-bold text-indigo-slate"
        >
          <span>
            {lang === 'hi'
              ? 'वैकल्पिक लिखित नोट्स, लागत और घंटे (यदि माइक उपलब्ध न हो)'
              : 'Optional Quick Notes, Material Cost & Labor Hours'}
          </span>
          {showExtras ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showExtras && (
          <div className="space-y-4 border-t border-indigo-slate/8 px-5 pb-5 pt-4">
            <div>
              <label htmlFor="vr-notes" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
                {lang === 'hi' ? 'लिखित विवरण (वैकल्पिक)' : 'Written Notes (Optional)'}
              </label>
              <textarea
                id="vr-notes"
                rows={2}
                value={draft.notesText}
                onChange={(e) => onUpdate({ notesText: e.target.value })}
                placeholder="e.g. Handwoven Ilkal cotton dupatta, 450 INR thread cost, 8 hours work"
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="vr-cat" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
                  {lang === 'hi' ? 'शिल्प श्रेणी संकेत' : 'Craft Category Hint'}
                </label>
                <select
                  id="vr-cat"
                  value={draft.craftCategoryHint}
                  onChange={(e) => onUpdate({ craftCategoryHint: e.target.value })}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none"
                >
                  <option value="">Auto-detect with AI</option>
                  {(benchmarks ?? []).map((bm) => (
                    <option key={bm.id} value={bm.craftCategory}>
                      {bm.craftCategory}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="vr-cost" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
                  {lang === 'hi' ? 'सामग्री लागत (₹)' : 'Material Cost (₹)'}
                </label>
                <input
                  id="vr-cost"
                  type="number"
                  min={0}
                  step={10}
                  value={draft.costHintInput}
                  onChange={(e) => onUpdate({ costHintInput: e.target.value })}
                  placeholder={lang === 'hi' ? 'आवाज़ से अपने आप' : 'Auto from voice'}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label htmlFor="vr-hours" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
                  {lang === 'hi' ? 'श्रम घंटे' : 'Labor Hours'}
                </label>
                <input
                  id="vr-hours"
                  type="number"
                  min={0}
                  step={0.5}
                  value={draft.hoursHintInput}
                  onChange={(e) => onUpdate({ hoursHintInput: e.target.value })}
                  placeholder={lang === 'hi' ? 'आवाज़ से अपने आप' : 'Auto from voice'}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onBack();
          }}
          disabled={isGenerating}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-5 py-3 text-xs font-bold text-indigo-slate hover:bg-warm-sand disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'पीछे: फ़ोटो' : 'Back to Photo'}
        </button>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || isRecording}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-royal-terracotta/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial"
        >
          {isGenerating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {lang === 'hi'
            ? 'द्विभाषी कैटलॉग और उचित मूल्य बनाएं'
            : 'Generate Bilingual Catalog & Fair Price'}
        </button>
      </div>
    </div>
  );
}
