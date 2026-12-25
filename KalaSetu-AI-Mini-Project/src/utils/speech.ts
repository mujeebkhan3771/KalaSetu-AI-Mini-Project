export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation quirks
  }
}

function normalizeLangTag(tag: string): string {
  return tag.trim().replace('_', '-').toLowerCase();
}

function scoreVoice(voice: SpeechSynthesisVoice, targetTag: string, primarySubtag: string): number {
  const voiceTag = normalizeLangTag(voice.lang);
  const name = voice.name.toLowerCase();

  let score = 0;
  if (voiceTag === targetTag) {
    score += 100;
  } else if (voiceTag.startsWith(`${primarySubtag}-`)) {
    score += 75;
  } else if (voiceTag === primarySubtag) {
    score += 70;
  } else if (voiceTag === 'en-in') {
    score += 20;
  } else if (voiceTag.startsWith('en-')) {
    score += 10;
  } else {
    return 0;
  }

  if (name.includes('google') || name.includes('natural') || name.includes('microsoft')) {
    score += 12;
  }
  if (voice.localService) {
    score += 4;
  }
  return score;
}

export function getBestVoiceForLang(lang = 'hi-IN'): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const targetTag = normalizeLangTag(lang || 'hi-IN');
  const primarySubtag = targetTag.split('-')[0] || 'hi';

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = 0;

  for (const voice of voices) {
    const score = scoreVoice(voice, targetTag, primarySubtag);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestScore > 0 ? bestVoice : null;
}

export function speakText(text: string, lang = 'hi-IN', options: SpeakOptions = {}): boolean {
  const trimmed = text.trim();
  if (!trimmed || !isSpeechSupported()) {
    return false;
  }

  try {
    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(trimmed);
    const voice = getBestVoiceForLang(lang);
    utterance.lang = voice ? voice.lang : lang || 'hi-IN';
    if (voice) {
      utterance.voice = voice;
    }

    utterance.rate = options.rate ?? 0.96;
    utterance.pitch = options.pitch ?? 1.0;
    utterance.volume = options.volume ?? 1.0;

    if (options.onStart) utterance.onstart = options.onStart;
    if (options.onEnd) utterance.onend = options.onEnd;
    if (options.onError) {
      utterance.onerror = (event) => {
        options.onError?.(event.error || 'Speech synthesis error');
      };
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to speak text';
    options.onError?.(message);
    return false;
  }
}
