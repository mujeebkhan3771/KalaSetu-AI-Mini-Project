import {
  ChevronDown,
  ChevronUp,
  Mic,
  Pause,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { resolveMediaUrl } from '@/components/ui/MediaImage';
import { useLanguage } from '@/context/LanguageContext';
import { speakText, stopSpeaking } from '@/utils/speech';

const WAVE_BARS = [38, 72, 54, 96, 62, 86, 42, 78, 92, 50, 68, 84, 46, 74, 58, 90, 44, 66];

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${mins}:${secs}`;
}

interface VoiceStoryPlayerProps {
  voiceNoteUrl?: string | null;
  voiceLanguage?: string | null;
  rawTranscript?: string | null;
  craftStoryEn?: string | null;
  craftStoryHi?: string | null;
  artisanName?: string | null;
}

export function VoiceStoryPlayer({
  voiceNoteUrl,
  voiceLanguage,
  rawTranscript,
  craftStoryEn,
  craftStoryHi,
  artisanName,
}: VoiceStoryPlayerProps) {
  const { lang } = useLanguage();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resolvedAudio = resolveMediaUrl(voiceNoteUrl);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioFailed, setAudioFailed] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isSpeakingStory, setIsSpeakingStory] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioFailed(false);
    setIsSpeakingStory(false);
    stopSpeaking();
    return () => {
      audioRef.current?.pause();
      stopSpeaking();
    };
  }, [resolvedAudio]);

  const togglePlayAudio = async () => {
    const el = audioRef.current;
    if (!el || audioFailed) return;

    if (isSpeakingStory) {
      stopSpeaking();
      setIsSpeakingStory(false);
    }

    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setAudioFailed(true);
      toast.error('Unable to play the recorded audio note in this browser.');
    }
  };

  const handleScrub = (event: ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    const next = Number(event.target.value);
    if (!el || !Number.isFinite(next)) return;
    el.currentTime = next;
    setCurrentTime(next);
  };

  const storyText =
    lang === 'hi'
      ? (craftStoryHi?.trim() || craftStoryEn?.trim() || '')
      : (craftStoryEn?.trim() || craftStoryHi?.trim() || '');

  const toggleSpeakStory = () => {
    if (isSpeakingStory) {
      stopSpeaking();
      setIsSpeakingStory(false);
      return;
    }

    if (!storyText) {
      toast.info('No written craft story is available to read aloud.');
      return;
    }

    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }

    const started = speakText(storyText, lang === 'hi' ? 'hi-IN' : 'en-IN', {
      onStart: () => setIsSpeakingStory(true),
      onEnd: () => setIsSpeakingStory(false),
      onError: () => setIsSpeakingStory(false),
    });
    if (!started) {
      toast.info('Speech synthesis is not supported in this browser.');
    }
  };

  const hasRecording = Boolean(resolvedAudio) && !audioFailed;
  const maxScrub = duration > 0 && Number.isFinite(duration) ? duration : 100;
  const progressPct = duration > 0 && Number.isFinite(duration) ? (currentTime / duration) * 100 : 0;

  return (
    <div className="heritage-mesh-dark rounded-3xl p-5 text-heritage-ivory shadow-xl ring-1 ring-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-royal-terracotta text-white shadow-sm">
            <Mic className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold tracking-wide text-amber-200">
              {lang === 'hi' ? 'कारीगर की आवाज़ में कहानी सुनें' : "Hear Artisan's Voice Story"}
            </p>
            <p className="text-[11px] text-heritage-ivory/65">
              {artisanName || 'Verified Maker'}
              {voiceLanguage ? ` · ${voiceLanguage}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleSpeakStory}
          disabled={!storyText}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
            isSpeakingStory
              ? 'bg-amber-400 text-slate-950'
              : 'border border-white/20 bg-white/10 text-heritage-ivory hover:bg-white/20'
          }`}
        >
          {isSpeakingStory ? (
            <Square className="h-3 w-3 fill-current" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          )}
          {isSpeakingStory
            ? lang === 'hi'
              ? 'पढ़ना रोकें'
              : 'Stop Story'
            : lang === 'hi'
              ? 'शिल्प कहानी सुनें'
              : 'Listen to Craft Story'}
        </button>
      </div>

      {/* Custom Recorded Audio Player */}
      {hasRecording ? (
        <div className="mt-4 rounded-2xl border border-white/12 bg-white/8 p-3.5 backdrop-blur-md">
          <audio
            ref={audioRef}
            src={resolvedAudio ?? undefined}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onDurationChange={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => {
              setIsPlaying(false);
              setCurrentTime(0);
            }}
            onError={() => {
              setIsPlaying(false);
              setAudioFailed(true);
            }}
          />

          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => void togglePlayAudio()}
              aria-label={isPlaying ? 'Pause voice story' : 'Play voice story'}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-royal-terracotta to-ochre-gold text-white shadow-lg transition hover:brightness-110 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex h-5 items-end justify-between gap-1" aria-hidden="true">
                {WAVE_BARS.map((h, idx) => (
                  <span
                    key={idx}
                    className={`w-1 flex-1 rounded-full transition-colors ${
                      (idx / WAVE_BARS.length) * 100 <= progressPct
                        ? 'bg-amber-300'
                        : 'bg-white/25'
                    } ${isPlaying ? 'voice-wave-bar' : ''}`}
                    style={{
                      height: `${Math.max(4, Math.round((h / 100) * 18))}px`,
                      ...(isPlaying ? { animationDelay: `${idx * 0.08}s` } : {}),
                    }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2 text-[10px] font-semibold text-heritage-ivory/75">
                <span className="tabular-nums">{formatAudioTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={maxScrub}
                  step={0.1}
                  value={Math.min(currentTime, maxScrub)}
                  onChange={handleScrub}
                  disabled={!duration}
                  aria-label="Seek audio position"
                  className="h-1 flex-1 cursor-pointer accent-amber-400"
                />
                <span className="tabular-nums">
                  {duration > 0 ? formatAudioTime(duration) : '--:--'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-3 rounded-xl border border-white/10 bg-white/6 px-3.5 py-2.5 text-xs text-heritage-ivory/70">
          {audioFailed
            ? 'Original audio recording could not be played. Use "Listen to Craft Story" above for spoken readback.'
            : lang === 'hi'
              ? 'इस उत्पाद के साथ रिकॉर्ड की गई वॉइस क्लिप नहीं है — आप ऊपर "शिल्प कहानी सुनें" से कहानी सुन सकते हैं।'
              : 'No voice recording attached — use "Listen to Craft Story" above to hear the heritage story read aloud.'}
        </p>
      )}

      {/* Collapsible Original Transcript */}
      {rawTranscript && rawTranscript.trim().length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-amber-200/90 hover:text-amber-200"
          >
            {showTranscript ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {lang === 'hi' ? 'मूल ट्रांसक्रिप्ट देखें' : 'Original Transcript'}
          </button>

          {showTranscript && (
            <p className="mt-2 rounded-xl border border-white/10 bg-black/25 p-3 text-xs italic leading-relaxed text-heritage-ivory/85">
              &ldquo;{rawTranscript}&rdquo;
            </p>
          )}
        </div>
      )}
    </div>
  );
}
