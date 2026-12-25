interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showSubtitle?: boolean;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({
  variant = 'dark',
  showSubtitle = false,
  subtitle = 'MoSJE Heritage Initiative',
  size = 'md',
}: BrandLogoProps) {
  const isLight = variant === 'light';
  const boxClasses =
    size === 'sm' ? 'h-9 w-9 rounded-xl' : size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'sm' ? 20 : size === 'lg' ? 26 : 22;
  const wordmarkClasses =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative flex shrink-0 items-center justify-center shadow-md ${boxClasses} ${
          isLight
            ? 'bg-white/10 ring-1 ring-amber-300/40 shadow-black/25'
            : 'bg-indigo-slate ring-1 ring-ochre-gold/40 shadow-indigo-slate/20'
        }`}
      >
        {/* Stylized handloom shuttle + AI sparkle node */}
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Warp threads */}
          <path
            d="M8 6V26M16 4V28M24 6V26"
            stroke="rgba(250,247,242,0.22)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Handloom shuttle hull */}
          <path
            d="M3.5 16C7.8 10.6 12.2 8.8 16 8.8C19.8 8.8 24.2 10.6 28.5 16C24.2 21.4 19.8 23.2 16 23.2C12.2 23.2 7.8 21.4 3.5 16Z"
            fill="url(#ksShuttle)"
            stroke="#FDE68A"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          {/* Shuttle bobbin cutout */}
          <ellipse cx="16" cy="16" rx="5.2" ry="3.1" fill="#0F172A" />
          {/* AI sparkle node inside bobbin */}
          <path
            d="M16 11.4L17.05 14.55L20.2 15.6L17.05 16.65L16 19.8L14.95 16.65L11.8 15.6L14.95 14.55L16 11.4Z"
            fill="#F59E0B"
          />
          <circle cx="25.5" cy="8" r="1.6" fill="#FDE68A" />
          <defs>
            <linearGradient
              id="ksShuttle"
              x1="4"
              y1="10"
              x2="28"
              y2="22"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#C25934" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
        </svg>
      </span>

      <span className="flex flex-col leading-tight">
        <span
          className={`font-display font-bold tracking-tight ${wordmarkClasses} ${
            isLight ? 'text-heritage-ivory' : 'text-indigo-slate'
          }`}
        >
          KalaSetu{' '}
          <span className={isLight ? 'text-ochre-gold-soft' : 'text-royal-terracotta'}>AI</span>
        </span>
        {showSubtitle && (
          <span
            className={`text-[10px] font-semibold tracking-wide ${
              isLight ? 'text-heritage-ivory/65' : 'text-indigo-slate/60'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
