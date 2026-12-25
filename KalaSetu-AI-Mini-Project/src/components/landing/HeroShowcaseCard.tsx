import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Mic, ShieldCheck, Sparkles, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { CraftArtIllustration, type PreviewBackdropId } from './CraftArtIllustration';

const WAVE_HEIGHTS = [42, 78, 56, 95, 64, 88, 48, 72, 92, 54, 68, 40];

export function HeroShowcaseCard() {
  const { lang } = useLanguage();
  const [mode, setMode] = useState<'studio' | 'raw'>('studio');
  const [studioBackdrop, setStudioBackdrop] = useState<PreviewBackdropId>('warm-stone');

  const isStudio = mode === 'studio';

  return (
    <div className="relative mx-auto w-full max-w-[490px] pt-6 pb-8 sm:px-4">
      {/* Soft glow behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-royal-terracotta/25 via-ochre-gold/20 to-emerald-trust/15 blur-2xl"
      />

      {/* Top-left floating pill: Raw Photo + 15s Regional Voice Note */}
      <motion.div
        initial={{ opacity: 0, x: -18, y: -8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.55, delay: 0.25 }}
        className="glass-dark relative z-20 mb-3 inline-flex max-w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-heritage-ivory sm:absolute sm:-left-4 sm:top-0 sm:mb-0"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-royal-terracotta text-white shadow-md">
          <Mic className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wide text-amber-200">
              {lang === 'hi' ? 'कच्ची फ़ोटो + 15s वॉइस नोट' : 'Raw Photo + 15s Voice Note'}
            </span>
            <div className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
              {WAVE_HEIGHTS.slice(0, 8).map((h, idx) => (
                <span
                  key={idx}
                  className="voice-wave-bar w-[2px] rounded-full bg-amber-300"
                  style={{
                    height: `${Math.round((h / 100) * 14)}px`,
                    animationDelay: `${idx * 0.11}s`,
                  }}
                />
              ))}
            </div>
          </div>
          <p className="truncate text-[10px] text-heritage-ivory/75">
            &ldquo;450₹ dhaga, 8 ghante ki mehnat lagi...&rdquo;
          </p>
        </div>
      </motion.div>

      {/* Center Interactive Transformation Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="glass-heritage relative z-10 overflow-hidden rounded-[2rem] p-3.5 shadow-2xl shadow-indigo-slate/20"
      >
        {/* Top stage frame */}
        <div className="relative aspect-square w-full overflow-hidden rounded-[1.5rem] border border-indigo-slate/10">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${mode}-${studioBackdrop}`}
              initial={{ opacity: 0.25, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25, scale: 0.98 }}
              transition={{ duration: 0.32 }}
              className="h-full w-full"
            >
              <CraftArtIllustration mode={mode} backdrop={studioBackdrop} />
            </motion.div>
          </AnimatePresence>

          {/* Status chip inside image top-right */}
          <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-indigo-slate/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-heritage-ivory backdrop-blur-md">
            {isStudio ? (
              <>
                <Sparkles className="h-3 w-3 text-ochre-gold-soft" />
                {studioBackdrop === 'obsidian-gallery' ? 'AI Studio · Obsidian' : 'AI Studio · Warm Stone'}
              </>
            ) : (
              <span>Workshop Raw</span>
            )}
          </div>

          {/* Photo Coach chip inside studio view bottom-right */}
          {isStudio && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-3 right-3 rounded-xl border border-emerald-trust/30 bg-white/90 px-2.5 py-1.5 text-[10px] font-bold text-indigo-slate shadow-md backdrop-blur-md"
            >
              <span className="text-emerald-trust">90/100</span> · Studio Ready
            </motion.div>
          )}
        </div>

        {/* Interactive toggle bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-warm-sand/80 px-3 py-2">
          <div className="inline-flex rounded-full bg-white p-0.5 shadow-2xs ring-1 ring-indigo-slate/10">
            <button
              type="button"
              onClick={() => setMode('raw')}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                !isStudio
                  ? 'bg-indigo-slate text-heritage-ivory'
                  : 'text-indigo-slate/65 hover:text-indigo-slate'
              }`}
            >
              {lang === 'hi' ? 'कच्ची फ़ोटो' : 'Workshop Raw'}
            </button>
            <button
              type="button"
              onClick={() => setMode('studio')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                isStudio
                  ? 'bg-gradient-to-r from-royal-terracotta to-ochre-gold text-white shadow-xs'
                  : 'text-indigo-slate/65 hover:text-indigo-slate'
              }`}
            >
              <Wand2 className="h-3 w-3" />
              {lang === 'hi' ? 'AI स्टूडियो' : 'AI Studio'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold text-indigo-slate/55">
              {lang === 'hi' ? 'बैकड्रॉप:' : 'Backdrop:'}
            </span>
            <button
              type="button"
              title="Warm Stone"
              aria-label="Preview Warm Stone backdrop"
              onClick={() => {
                setMode('studio');
                setStudioBackdrop('warm-stone');
              }}
              className={`h-5 w-5 cursor-pointer rounded-full border-2 bg-gradient-to-br from-[#FBF8F3] to-[#E5D8C5] transition ${
                isStudio && studioBackdrop === 'warm-stone'
                  ? 'scale-110 border-royal-terracotta ring-2 ring-royal-terracotta/25'
                  : 'border-indigo-slate/20'
              }`}
            />
            <button
              type="button"
              title="Obsidian Gallery"
              aria-label="Preview Obsidian Gallery backdrop"
              onClick={() => {
                setMode('studio');
                setStudioBackdrop('obsidian-gallery');
              }}
              className={`h-5 w-5 cursor-pointer rounded-full border-2 bg-gradient-to-br from-[#272D38] to-[#0F172A] transition ${
                isStudio && studioBackdrop === 'obsidian-gallery'
                  ? 'scale-110 border-ochre-gold ring-2 ring-ochre-gold/30'
                  : 'border-indigo-slate/20'
              }`}
            />
          </div>
        </div>
      </motion.div>

      {/* Bottom floating badges */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.35 }}
        className="relative z-20 mt-3 flex flex-wrap items-center justify-center gap-2 sm:absolute sm:-bottom-1 sm:left-0 sm:right-0"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-slate/12 bg-white/95 px-3 py-1.5 text-[11px] font-bold text-indigo-slate shadow-lg backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-royal-terracotta" />
          EN + हिंदी SEO Catalog
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-trust/25 bg-emerald-trust px-3 py-1.5 text-[11px] font-bold text-white shadow-lg">
          <ShieldCheck className="h-3.5 w-3.5" />
          Fair-Wage Floor ₹2,170
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-slate/12 bg-indigo-slate px-3 py-1.5 text-[11px] font-bold text-amber-200 shadow-lg">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-trust-soft" />
          GeM &amp; ONDC Ready
        </span>
      </motion.div>
    </div>
  );
}
