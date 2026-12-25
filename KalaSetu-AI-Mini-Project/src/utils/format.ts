export function formatInr(amount?: number | null): string {
  const num = typeof amount === 'number' && Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getSafeRedirectPath(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
  if (trimmed.startsWith('/login') || trimmed.startsWith('/register')) return null;
  return trimmed;
}

export function formatAiEngineLabel(
  modelUsed?: string | null,
  context: 'vision' | 'nlp' = 'nlp',
): string {
  const raw = modelUsed?.trim() ?? '';
  if (!raw) return 'AI Engine';
  if (raw === 'offline-benchmark-draft') {
    return 'Smart Benchmark Draft (Offline Fallback)';
  }
  if (raw === 'local-sharp-coach') {
    return 'On-Device Vision Coach';
  }
  return context === 'vision' ? 'AI Vision Coach' : 'Multilingual NLP Engine';
}
