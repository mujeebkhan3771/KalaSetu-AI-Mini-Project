import { MoveHorizontal } from 'lucide-react';
import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';
import { MediaImage } from '@/components/ui/MediaImage';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  isRestyling?: boolean;
  isTransparentAfter?: boolean;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Original Raw',
  afterLabel = 'AI Studio',
  isRestyling = false,
  isTransparentAfter = false,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState(44);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if capture already released
      }
      setDragging(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition((p) => Math.max(4, p - 5));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition((p) => Math.min(96, p + 5));
    }
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Compare original raw photo with AI studio photo"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className="relative aspect-square w-full touch-none select-none overflow-hidden rounded-3xl border border-indigo-slate/12 bg-warm-sand shadow-xl outline-none focus:ring-2 focus:ring-royal-terracotta/40"
    >
      {/* Left base layer: Original raw photo */}
      <div className="pointer-events-none absolute inset-0">
        <MediaImage
          src={beforeSrc}
          alt={beforeLabel}
          containerClassName="h-full w-full"
          className="h-full w-full object-cover"
          fallbackLabel={beforeLabel}
        />
      </div>

      {/* Right overlay layer: AI studio photo clipped from left */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: `inset(0 0 0 ${position}%)`,
          ...(isTransparentAfter
            ? {
                backgroundImage:
                  'linear-gradient(45deg, #E2E8F0 25%, transparent 25%), linear-gradient(-45deg, #E2E8F0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2E8F0 75%), linear-gradient(-45deg, transparent 75%, #E2E8F0 75%)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                backgroundColor: '#FFFFFF',
              }
            : {}),
        }}
      >
        <MediaImage
          src={afterSrc}
          alt={afterLabel}
          containerClassName="h-full w-full bg-transparent"
          className={`h-full w-full ${isTransparentAfter ? 'object-contain p-4' : 'object-cover'}`}
          fallbackLabel={afterLabel}
        />
      </div>

      {/* Restyling overlay shimmer */}
      {isRestyling && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-indigo-slate/25 backdrop-blur-[2px]">
          <span className="rounded-full bg-indigo-slate/90 px-4 py-1.5 text-xs font-bold text-amber-200 shadow-lg">
            Switching backdrop…
          </span>
        </div>
      )}

      {/* Corner labels */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-indigo-slate/75 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-heritage-ivory backdrop-blur-md">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-royal-terracotta/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
        {afterLabel}
      </span>

      {/* Divider line & draggable handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 top-0 w-[2px] bg-white shadow-[0_0_12px_rgba(15,23,42,0.55)]"
        style={{ left: `${position}%` }}
      >
        <div
          className={`absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-indigo-slate text-amber-300 shadow-xl transition-transform ${
            dragging ? 'scale-110' : ''
          }`}
        >
          <MoveHorizontal className="h-5 w-5" />
        </div>
      </div>

      <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
        Drag to compare
      </span>
    </div>
  );
}
