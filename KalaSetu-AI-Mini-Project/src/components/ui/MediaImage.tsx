import { ImageOff } from 'lucide-react';
import { useState } from 'react';

const UPLOADS_BASE = (import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:5000').replace(
  /\/$/,
  '',
);

export function resolveMediaUrl(src?: string | null): string | null {
  if (!src || !src.trim()) return null;
  const trimmed = src.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${UPLOADS_BASE}${trimmed}`;
  }
  return `${UPLOADS_BASE}/${trimmed}`;
}

interface MediaImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackLabel?: string;
}

export function MediaImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  containerClassName = '',
  fallbackLabel = 'Heritage Craft',
}: MediaImageProps) {
  const resolved = resolveMediaUrl(src);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-warm-sand via-heritage-ivory to-[#E8D9C5] text-indigo-slate/45 ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-slate/10 bg-white/70">
          <ImageOff className="h-4 w-4 text-royal-terracotta/70" />
        </div>
        <span className="text-[11px] font-semibold tracking-wide text-indigo-slate/55">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-warm-sand/80 ${containerClassName}`}>
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-warm-sand via-heritage-ivory to-warm-sand"
          aria-hidden="true"
        />
      )}
      <img
        src={resolved}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      />
    </div>
  );
}
