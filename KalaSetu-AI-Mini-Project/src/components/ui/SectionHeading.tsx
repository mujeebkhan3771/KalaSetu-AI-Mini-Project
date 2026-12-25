import type { ReactNode } from 'react';
import { FadeInUp } from './MotionPrimitives';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  align?: 'center' | 'left';
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  tone = 'dark',
  className = '',
}: SectionHeadingProps) {
  const isCentered = align === 'center';
  const isLightText = tone === 'light';

  return (
    <FadeInUp
      className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl text-left'} ${className}`}
    >
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
          isLightText
            ? 'border-amber-300/30 bg-amber-400/10 text-amber-200'
            : 'border-royal-terracotta/25 bg-royal-terracotta/8 text-royal-terracotta'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isLightText ? 'bg-amber-300' : 'bg-royal-terracotta'
          }`}
        />
        {eyebrow}
      </span>

      <h2
        className={`mt-4 font-display text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.6rem] ${
          isLightText ? 'text-heritage-ivory' : 'text-indigo-slate'
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`mt-3 text-sm leading-relaxed sm:text-base ${
            isLightText ? 'text-heritage-ivory/75' : 'text-crisp-ink/70'
          }`}
        >
          {subtitle}
        </p>
      )}
    </FadeInUp>
  );
}
