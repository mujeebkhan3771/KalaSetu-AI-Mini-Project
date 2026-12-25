import type { AuthUser } from '@/types/auth';

export type AdminExportKind = 'gem-csv' | 'ondc-csv' | 'pdf-lookbook';

export interface DownloadExportOptions {
  query?: Record<string, string>;
  onTokenRefreshed?: (accessToken: string, user: AuthUser) => void;
  onAuthFailed?: () => void;
}

interface RefreshPayload {
  accessToken?: string;
  user?: AuthUser;
}

const FALLBACK_FILENAMES: Record<AdminExportKind, string> = {
  'gem-csv': 'kalasetu-gem-catalog.csv',
  'ondc-csv': 'kalasetu-ondc-catalog.csv',
  'pdf-lookbook': 'kalasetu-heritage-lookbook.pdf',
};

function parseFilenameFromDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const utf8Match = header.match(/filename\*=UTF-8''([^;\n]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return fallback;
    }
  }
  const quotedMatch = header.match(/filename="([^"]+)"/i);
  if (quotedMatch?.[1]) return quotedMatch[1].trim();
  const bareMatch = header.match(/filename=([^;\n]+)/i);
  if (bareMatch?.[1]) return bareMatch[1].trim();
  return fallback;
}

async function fetchExport(url: string, token: string | null): Promise<Response> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return fetch(url, {
    method: 'GET',
    headers,
    credentials: 'include',
  });
}

async function tryRefreshAccessToken(
  apiBase: string,
  options: DownloadExportOptions,
): Promise<string | null> {
  try {
    const refreshRes = await fetch(`${apiBase}/auth/refresh`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    if (!refreshRes.ok) {
      options.onAuthFailed?.();
      return null;
    }
    const payload = (await refreshRes.json()) as RefreshPayload;
    if (payload.accessToken && payload.user) {
      options.onTokenRefreshed?.(payload.accessToken, payload.user);
      return payload.accessToken;
    }
    options.onAuthFailed?.();
    return null;
  } catch {
    options.onAuthFailed?.();
    return null;
  }
}

export async function downloadAdminExport(
  type: AdminExportKind,
  accessToken: string | null,
  queryOrOptions?: Record<string, string> | DownloadExportOptions,
): Promise<string> {
  const options: DownloadExportOptions =
    queryOrOptions &&
    ('query' in queryOrOptions ||
      'onTokenRefreshed' in queryOrOptions ||
      'onAuthFailed' in queryOrOptions)
      ? (queryOrOptions as DownloadExportOptions)
      : { query: queryOrOptions as Record<string, string> | undefined };

  const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(
    /\/$/,
    '',
  );

  const url = new URL(`${apiBase}/admin/exports/${type}`);
  if (options.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value && value.trim()) {
        url.searchParams.set(key, value.trim());
      }
    }
  }

  let response = await fetchExport(url.toString(), accessToken);

  if (response.status === 401) {
    const refreshedToken = await tryRefreshAccessToken(apiBase, options);
    if (!refreshedToken) {
      throw new Error('Your session expired. Please sign in again.');
    }
    response = await fetchExport(url.toString(), refreshedToken);
  }

  if (!response.ok) {
    let message = `Export failed (HTTP ${response.status})`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson.error?.message) message = errJson.error.message;
    } catch {
      // Non-JSON error body
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const filename = parseFilenameFromDisposition(
    response.headers.get('Content-Disposition'),
    FALLBACK_FILENAMES[type],
  );

  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  return filename;
}
