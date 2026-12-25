interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ path?: string; message?: string }>;
  };
  message?: string;
}

const MODEL_ID_PATTERN = /\b[a-z]+-\d+(?:\.\d+)*-(?:pro|flash|lite|hydrogen)[a-z0-9.-]*\b/gi;
const RAW_AI_UPSTREAM_PATTERN =
  /\{"error"\s*:|all\s+\w+\s+models\s+failed|structured generation|gen\s?ai\s*error|\bmodel\s+"[^"]+"/i;

function sanitizeApiMessage(raw: string): string {
  const trimmed = raw.trim();
  const hasTransient =
    /\b(429|503)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|timed out/i.test(trimmed);
  const hasUpstreamDetails =
    RAW_AI_UPSTREAM_PATTERN.test(trimmed) || MODEL_ID_PATTERN.test(trimmed);
  MODEL_ID_PATTERN.lastIndex = 0;

  if (hasUpstreamDetails) {
    return 'AI processing service is temporarily busy. Please try again in a few seconds.';
  }
  if (hasTransient) {
    return 'Service is temporarily busy. Please try again in a few seconds.';
  }
  if (trimmed.length > 260 && trimmed.includes('{') && trimmed.includes('}')) {
    const prefix = trimmed
      .slice(0, trimmed.indexOf('{'))
      .replace(MODEL_ID_PATTERN, 'AI processing engine')
      .replace(/[:(\s]+$/, '');
    return `${prefix || 'Request failed'}. Please try again.`;
  }
  return trimmed;
}

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!err || typeof err !== 'object') return fallback;

  if ('data' in err) {
    const data = (err as { data?: ApiErrorPayload | string }).data;
    if (typeof data === 'string' && data.trim()) return sanitizeApiMessage(data);
    if (data && typeof data === 'object') {
      const firstDetail = data.error?.details?.[0]?.message;
      if (firstDetail) {
        const path = data.error?.details?.[0]?.path;
        return sanitizeApiMessage(path ? `${path}: ${firstDetail}` : firstDetail);
      }
      if (data.error?.message) return sanitizeApiMessage(data.error.message);
      if (data.message) return sanitizeApiMessage(data.message);
    }
  }

  if ('error' in err && typeof (err as { error?: unknown }).error === 'string') {
    const networkMsg = (err as { error: string }).error;
    if (networkMsg.includes('Failed to fetch')) {
      return 'Unable to reach the server. Please verify the API is running.';
    }
    return sanitizeApiMessage(networkMsg);
  }

  if ('message' in err && typeof (err as { message?: unknown }).message === 'string') {
    return sanitizeApiMessage((err as { message: string }).message);
  }

  return fallback;
}
