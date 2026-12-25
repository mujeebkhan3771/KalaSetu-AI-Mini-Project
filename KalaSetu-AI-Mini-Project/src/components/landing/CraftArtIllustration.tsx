import type { StudioBackdropId } from '@/types/ai';

export type PreviewBackdropId = Exclude<StudioBackdropId, 'transparent'>;

export const PREVIEW_BACKDROPS: Record<
  PreviewBackdropId,
  {
    id: PreviewBackdropId;
    label: string;
    inner: string;
    outer: string;
    isDark: boolean;
    idealFor: string;
  }
> = {
  'warm-stone': {
    id: 'warm-stone',
    label: 'Warm Stone',
    inner: '#FBF8F3',
    outer: '#EDE6DA',
    isDark: false,
    idealFor: 'Handloom & Terracotta',
  },
  'pure-white': {
    id: 'pure-white',
    label: 'Pure White',
    inner: '#FFFFFF',
    outer: '#F5F5F7',
    isDark: false,
    idealFor: 'GeM / ONDC / Amazon',
  },
  'heritage-linen': {
    id: 'heritage-linen',
    label: 'Heritage Linen',
    inner: '#F6EFE6',
    outer: '#E5D6C3',
    isDark: false,
    idealFor: 'Brass, Bamboo & Wood',
  },
  'obsidian-gallery': {
    id: 'obsidian-gallery',
    label: 'Obsidian Gallery',
    inner: '#272D38',
    outer: '#111827',
    isDark: true,
    idealFor: 'Bidriware, Zari & Silver',
  },
};

interface CraftArtIllustrationProps {
  mode: 'raw' | 'studio';
  backdrop?: PreviewBackdropId;
  className?: string;
}

export function CraftArtIllustration({
  mode,
  backdrop = 'warm-stone',
  className = 'h-full w-full',
}: CraftArtIllustrationProps) {
  const preset = PREVIEW_BACKDROPS[backdrop];
  const isRaw = mode === 'raw';
  const uid = `${mode}-${backdrop}`;

  return (
    <svg
      viewBox="0 0 420 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={
        isRaw
          ? 'Raw workshop photograph of a handcrafted terracotta vessel'
          : `AI studio enhanced handcrafted terracotta vessel on ${preset.label} backdrop`
      }
    >
      <defs>
        <radialGradient id={`bg-${uid}`} cx="50%" cy="42%" r="68%">
          <stop offset="0%" stopColor={preset.inner} />
          <stop offset="100%" stopColor={preset.outer} />
        </radialGradient>
        <linearGradient id={`clay-${uid}`} x1="120" y1="88" x2="300" y2="335" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isRaw ? '#B66345' : '#CF663F'} />
          <stop offset="52%" stopColor={isRaw ? '#8D4329' : '#A94422'} />
          <stop offset="100%" stopColor={isRaw ? '#602B19' : '#742912'} />
        </linearGradient>
        <linearGradient id={`zari-${uid}`} x1="128" y1="0" x2="292" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="30%" stopColor="#F59E0B" />
          <stop offset="52%" stopColor="#FDE68A" />
          <stop offset="75%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={`gloss-${uid}`} x1="130" y1="0" x2="290" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" stopOpacity={isRaw ? '0.32' : '0.24'} />
          <stop offset="28%" stopColor="#FFFFFF" stopOpacity={isRaw ? '0.07' : '0.18'} />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity={isRaw ? '0.4' : '0.34'} />
        </linearGradient>
        <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#020617" stopOpacity={preset.isDark ? '0.72' : '0.28'} />
          <stop offset="55%" stopColor="#020617" stopOpacity={preset.isDark ? '0.34' : '0.1'} />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8AFA3" />
          <stop offset="100%" stopColor="#9B9082" />
        </linearGradient>
        <linearGradient id={`table-${uid}`} x1="0" y1="275" x2="0" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7A614B" />
          <stop offset="100%" stopColor="#523E2E" />
        </linearGradient>
      </defs>

      {/* Background */}
      {isRaw ? (
        <g>
          <rect width="420" height="282" fill={`url(#wall-${uid})`} />
          {/* Subtle uneven plaster & shelf clutter */}
          <rect x="0" y="64" width="132" height="10" fill="#6F5B49" opacity="0.55" />
          <rect x="26" y="34" width="28" height="30" rx="3" fill="#847567" opacity="0.55" />
          <rect x="64" y="42" width="44" height="22" rx="2" fill="#6B6258" opacity="0.45" />
          <rect x="308" y="88" width="96" height="132" rx="2" fill="#8C8275" opacity="0.45" />
          <path d="M316 96H396V210H316V96Z" stroke="#6E655A" strokeWidth="2" opacity="0.35" />
          {/* Wooden workshop table */}
          <rect y="276" width="420" height="144" fill={`url(#table-${uid})`} />
          <line x1="0" y1="308" x2="420" y2="308" stroke="#3D2D21" strokeOpacity="0.28" strokeWidth="1.5" />
          <line x1="0" y1="354" x2="420" y2="354" stroke="#3D2D21" strokeOpacity="0.22" strokeWidth="1.5" />
          {/* Stray folded cloth & harsh uneven cast shadow */}
          <ellipse cx="242" cy="342" rx="110" ry="22" fill="#1F1610" fillOpacity="0.38" />
          <path d="M18 336L114 316L134 368L26 394Z" fill="#5D6B5E" opacity="0.72" />
        </g>
      ) : (
        <g>
          <rect width="420" height="420" fill={`url(#bg-${uid})`} />
          {/* Soft subtle studio spotlight rim on dark backdrop */}
          {preset.isDark && (
            <ellipse cx="210" cy="186" rx="150" ry="150" fill="#F59E0B" fillOpacity="0.06" />
          )}
          {/* Grounded dual-layer studio contact shadow */}
          <ellipse cx="210" cy="342" rx="108" ry="20" fill={`url(#shadow-${uid})`} />
          <ellipse
            cx="210"
            cy="339"
            rx="62"
            ry="8"
            fill="#020617"
            fillOpacity={preset.isDark ? '0.68' : '0.26'}
          />
        </g>
      )}

      {/* Handcrafted Terracotta & Kasuti Zari Vessel */}
      <g transform={isRaw ? 'translate(-6, 6) rotate(-1.6 210 215)' : undefined}>
        {/* Decorative twin ear handles */}
        <path
          d="M162 152C126 154 122 204 148 214"
          stroke={isRaw ? '#7D3B23' : '#963A1B'}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M258 152C294 154 298 204 272 214"
          stroke={isRaw ? '#6E321D' : '#853116'}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Vessel body */}
        <path
          d="M164 102C164 96 256 96 256 102L244 150C302 184 308 268 262 330C244 338 176 338 158 330C112 268 118 184 176 150L164 102Z"
          fill={`url(#clay-${uid})`}
          stroke="#4A1A0B"
          strokeWidth="2.5"
        />

        {/* Neck gold collar */}
        <path d="M174 144C198 150 222 150 246 144" stroke={`url(#zari-${uid})`} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M172 156C198 162 222 162 248 156" stroke="#FDE68A" strokeOpacity="0.65" strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Indigo handloom-inspired waist band */}
        <path
          d="M132 220C178 232 242 232 288 220C290 238 288 258 284 274C240 286 180 286 136 274C132 258 130 238 132 220Z"
          fill="#0F172A"
        />
        <path d="M132 220C178 232 242 232 288 220" stroke={`url(#zari-${uid})`} strokeWidth="5" />
        <path d="M136 274C180 286 240 286 284 274" stroke={`url(#zari-${uid})`} strokeWidth="5" />

        {/* Kasuti geometric diamond motifs */}
        {[162, 194, 226, 258].map((cx, i) => (
          <g key={cx}>
            <polygon
              points={`${cx},237 ${cx + 12},251 ${cx},265 ${cx - 12},251`}
              fill={i % 2 === 0 ? '#F59E0B' : '#FAF7F2'}
              fillOpacity={isRaw ? '0.82' : '0.96'}
            />
            <polygon
              points={`${cx},244 ${cx + 5},251 ${cx},258 ${cx - 5},251`}
              fill="#C25934"
            />
          </g>
        ))}

        {/* Shoulder pearl dot motif */}
        {[166, 184, 202, 218, 236, 254].map((cx) => (
          <circle key={cx} cx={cx} cy={190 + Math.abs(210 - cx) * 0.08} r="2.6" fill="#FDE68A" fillOpacity={isRaw ? '0.6' : '0.88'} />
        ))}

        {/* Flared top rim */}
        <ellipse cx="210" cy="100" rx="50" ry="13" fill="#6D2814" stroke={`url(#zari-${uid})`} strokeWidth="3.5" />
        <ellipse cx="210" cy="100" rx="36" ry="7.5" fill="#230B04" />

        {/* Specular highlight & depth shading */}
        <path
          d="M164 102C164 96 256 96 256 102L244 150C302 184 308 268 262 330C244 338 176 338 158 330C112 268 118 184 176 150L164 102Z"
          fill={`url(#gloss-${uid})`}
        />
        {!isRaw && (
          <path
            d="M172 178C152 212 150 260 168 302"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="7"
            strokeLinecap="round"
          />
        )}

        {/* Foot pedestal ring */}
        <ellipse cx="210" cy="330" rx="52" ry="9" fill="#4A1A0B" />
      </g>
    </svg>
  );
}
