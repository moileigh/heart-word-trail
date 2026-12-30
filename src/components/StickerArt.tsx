const SHINY_LEVEL_PALETTES = [
  { rim: '#D79A24', fill: '#F2B84B', gem: '#CF3E57', light: '#FFF7D6' }, // Level 1: Early Trail (Honey Gold)
  { rim: '#155850', fill: '#4AA89D', gem: '#F2B84B', light: '#E1F7F4' }, // Level 2: Meadow Path (Meadow Teal)
  { rim: '#2E6288', fill: '#64A6D6', gem: '#CF3E57', light: '#EAF6FF' }, // Level 3: Fern Ridge (Sky Blue)
  { rim: '#8E3552', fill: '#D86C84', gem: '#F2B84B', light: '#FCECF1' }, // Level 4: Summit View (Berry Rose)
  { rim: '#1D5E43', fill: '#4AA478', gem: '#E0911F', light: '#E4F5EC' }, // Level 5: Pine Hollow (Pine Emerald)
  { rim: '#1D6A74', fill: '#55B8C4', gem: '#CF3E57', light: '#E2F7FA' }, // Level 6: River Bend (River Aqua)
  { rim: '#5B3E78', fill: '#9B7CC2', gem: '#F2B84B', light: '#F1EAF9' }, // Level 7: Whispering Woods (Woodland Plum)
  { rim: '#A8511C', fill: '#EE9353', gem: '#1E7469', light: '#FDF0E5' }, // Level 8: Windy Ridge (Sunset Apricot)
  { rim: '#2B3E75', fill: '#6C84C9', gem: '#F2B84B', light: '#EAEFFA' }, // Level 9: Moonlit Peak (Twilight Indigo)
  { rim: '#8A452C', fill: '#D88A66', gem: '#1E7469', light: '#FAEEE8' }, // Level 10: Calendar Clearing (Copper)
];

export function StickerArt({ id, className = 'w-14 h-14' }: { id: string; className?: string }) {
  if (id === 'shiny-all-words') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="grand-crown-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE17D" />
            <stop offset="35%" stopColor="#F5A6BE" />
            <stop offset="68%" stopColor="#7FD8CC" />
            <stop offset="100%" stopColor="#F2B84B" />
          </linearGradient>
          <linearGradient id="grand-halo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF6D6" />
            <stop offset="50%" stopColor="#FCE8EC" />
            <stop offset="100%" stopColor="#E1F0ED" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="27" fill="url(#grand-halo)" stroke="#C97D10" strokeWidth="2.5" />
        <path d="M12 43L16 20l10 10 6-14 6 14 10-10 4 23H12z" fill="url(#grand-crown-grad)" stroke="#8F5508" strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="12" y="42" width="40" height="7" rx="3" fill="#F2B84B" stroke="#8F5508" strokeWidth="2" />
        <path d="M32 39c-3.2-2.4-4.8-4.5-4.8-6.4 0-1.5 1.2-2.6 2.6-2.6.9 0 1.6.4 2.2 1.2.6-.8 1.3-1.2 2.2-1.2 1.4 0 2.6 1.1 2.6 2.6 0 1.9-1.6 4-4.8 6.4z" fill="#CF3E57" />
        <circle cx="16" cy="18" r="2.6" fill="#FFFFFF" stroke="#C97D10" strokeWidth="1.5" />
        <circle cx="32" cy="13" r="3" fill="#FFFFFF" stroke="#C97D10" strokeWidth="1.5" />
        <circle cx="48" cy="18" r="2.6" fill="#FFFFFF" stroke="#C97D10" strokeWidth="1.5" />
        <path d="M8 14l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4z" fill="#F2B84B" />
        <path d="M56 10l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5 1.5-3z" fill="#CF3E57" />
      </svg>
    );
  }

  if (id.startsWith('shiny-level-')) {
    const levelNumMatch = id.match(/(\d+)$/);
    const idx = levelNumMatch ? Math.max(0, Number(levelNumMatch[1]) - 1) : 0;
    const palette = SHINY_LEVEL_PALETTES[idx % SHINY_LEVEL_PALETTES.length];
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="25" fill={palette.light} stroke={palette.rim} strokeWidth="2.5" />
        <polygon
          points="32,10 38.2,23.2 52.8,25 42.2,35.2 44.8,49.6 32,42.6 19.2,49.6 21.8,35.2 11.2,25 25.8,23.2"
          fill={palette.fill}
          stroke={palette.rim}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <polygon
          points="32,20 35.4,27.2 43.2,28.2 37.5,33.6 38.9,41.4 32,37.6 25.1,41.4 26.5,33.6 20.8,28.2 28.6,27.2"
          fill={palette.light}
          opacity="0.7"
        />
        <circle cx="32" cy="32" r="4.5" fill={palette.gem} stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M51 11l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5 1.5-3z" fill={palette.rim} />
      </svg>
    );
  }

  switch (id) {
    case 'word-check-hero':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#E1F0ED" stroke="#1E7469" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="17" fill="#FFFFFF" stroke="#B7CCC6" strokeWidth="1.5" />
          <polygon points="32,14 38,32 32,30 26,32" fill="#CF3E57" />
          <polygon points="32,50 38,32 32,34 26,32" fill="#1E7469" />
          <circle cx="32" cy="32" r="3" fill="#E0911F" />
        </svg>
      );
    case 'first-teacher':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="9" y="13" width="46" height="34" rx="5" fill="#2A5851" stroke="#8C6846" strokeWidth="3.5" />
          <path d="M32 39c-7.5-5.6-11-10.3-11-14.5 0-3.4 2.6-6 6-6 2 0 3.7 1 5 2.7 1.3-1.7 3-2.7 5-2.7 3.4 0 6 2.6 6 6 0 4.2-3.5 8.9-11 14.5z" fill="#FCE8EC" />
          <rect x="14" y="47" width="36" height="4" rx="2" fill="#B5895F" />
        </svg>
      );
    case 'first-step':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 27c0-9 6-14 14-14s14 5 14 14H18z" fill="#7C5133" />
          <path d="M32 7c3 0 5 3 4 7" stroke="#5A3A23" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M19 27h26c0 15-6 26-13 30-7-4-13-15-13-30z" fill="#D59A5A" />
          <path d="M23 30c0 10 3 18 8 22" stroke="#F0C794" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'bubble-friend':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#D9F2F7" stroke="#5BA8A0" strokeWidth="2.5" />
          <ellipse cx="23" cy="22" rx="7" ry="4" transform="rotate(-35 23 22)" fill="#FFFFFF" opacity="0.9" />
          <circle cx="44" cy="18" r="5" fill="#E8F9FC" stroke="#7CC0B9" strokeWidth="2" />
          <circle cx="15" cy="48" r="3.5" fill="#FCE8EC" stroke="#E57A8D" strokeWidth="1.5" />
        </svg>
      );
    case 'block-builder':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="12" width="44" height="40" rx="8" fill="#E6C296" stroke="#B78C59" strokeWidth="2.5" />
          <rect x="14" y="16" width="36" height="32" rx="5" fill="#F4D9B6" />
          <path d="M32 23l-9 18h4l1.8-4h10.4l1.8 4h4L32 23zm-2.3 10.5L32 28.6l2.3 4.9h-4.6z" fill="#1F2A2E" />
        </svg>
      );
    case 'heart-spotter':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 54C16 42 10 32 10 22c0-7.5 5.8-13 13-13 4.3 0 7.6 2 9 5.1 1.4-3.1 4.7-5.1 9-5.1 7.2 0 13 5.5 13 13 0 10-6 20-22 32z" fill="#CF3E57" />
          <path d="M18 22c0-4 2.8-7 6.5-7" stroke="#F8A8B6" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="30" r="3" fill="#FCE8EC" opacity="0.5" />
        </svg>
      );
    case 'bridge-walker':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="38" rx="24" ry="13" fill="#B5936F" />
          <ellipse cx="32" cy="32" rx="24" ry="13" fill="#D9B68C" stroke="#8E6F4E" strokeWidth="2" />
          <ellipse cx="32" cy="32" rx="16" ry="7.5" fill="none" stroke="#B5936F" strokeWidth="2" />
          <ellipse cx="32" cy="32" rx="8" ry="3.5" fill="none" stroke="#B5936F" strokeWidth="1.5" />
        </svg>
      );
    case 'streak-three':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M24 14h16l4 8H20l4-8z" fill="#1E7469" />
          <rect x="20" y="22" width="24" height="26" rx="5" fill="#FDF3DF" stroke="#C97D10" strokeWidth="2.5" />
          <path d="M32 28c4 4 6 7 6 10a6 6 0 11-12 0c0-3 2-6 6-10z" fill="#E0911F" />
          <path d="M32 34c2 2 2.5 3.5 2.5 4.8a2.5 2.5 0 01-5 0c0-1.3.5-2.8 2.5-4.8z" fill="#FFF7D6" />
          <rect x="18" y="48" width="28" height="5" rx="2.5" fill="#1E7469" />
        </svg>
      );
    case 'feather-quill':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M48 12C33 12 19 23 15 41l9 3c16-4 28-17 24-32z" fill="#5BA8A0" stroke="#1E7469" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M46 14C34 26 23 39 14 52" stroke="#F6F7F4" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M28 28l-4 7M36 22l-5 6" stroke="#E1F0ED" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'clover-luck':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 32v20" stroke="#1E7469" strokeWidth="4" strokeLinecap="round" />
          <circle cx="23" cy="23" r="10" fill="#43A47E" stroke="#1E7469" strokeWidth="2" />
          <circle cx="41" cy="23" r="10" fill="#43A47E" stroke="#1E7469" strokeWidth="2" />
          <circle cx="23" cy="39" r="10" fill="#53B88E" stroke="#1E7469" strokeWidth="2" />
          <circle cx="41" cy="39" r="10" fill="#53B88E" stroke="#1E7469" strokeWidth="2" />
          <circle cx="32" cy="31" r="4" fill="#FDF3DF" />
        </svg>
      );
    case 'rainbow-arc':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M10 42a22 22 0 0144 0" stroke="#CF3E57" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <path d="M16 42a16 16 0 0132 0" stroke="#E0911F" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <path d="M22 42a10 10 0 0120 0" stroke="#1E7469" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <ellipse cx="15" cy="45" rx="8" ry="5.5" fill="#FFFFFF" stroke="#DCE2D8" strokeWidth="1.5" />
          <ellipse cx="49" cy="45" rx="8" ry="5.5" fill="#FFFFFF" stroke="#DCE2D8" strokeWidth="1.5" />
        </svg>
      );
    case 'mushroom-cap':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M25 32h14l2 20H23l2-20z" fill="#F4EBD9" stroke="#C4B08B" strokeWidth="2" />
          <path d="M10 34C10 19 20 11 32 11s22 8 22 23H10z" fill="#CF3E57" stroke="#9D293E" strokeWidth="2.2" />
          <circle cx="24" cy="23" r="4" fill="#FFF8F0" />
          <circle cx="38" cy="20" r="3.2" fill="#FFF8F0" />
          <circle cx="43" cy="28" r="2.5" fill="#FFF8F0" />
        </svg>
      );
    case 'cozy-mug':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M44 26h5a6 6 0 010 12h-5" stroke="#1E7469" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <rect x="14" y="21" width="32" height="29" rx="7" fill="#E1F0ED" stroke="#1E7469" strokeWidth="2.5" />
          <path d="M24 14c0-3 3-3 3-6M33 14c0-3 3-3 3-6" stroke="#C97D10" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M30 40c-4.5-3.4-7-6.2-7-8.8 0-2 1.6-3.7 3.7-3.7 1.3 0 2.5.7 3.3 1.7.8-1 2-1.7 3.3-1.7 2.1 0 3.7 1.6 3.7 3.7 0 2.6-2.5 5.4-7 8.8z" fill="#CF3E57" />
        </svg>
      );
    case 'snail-pal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 45h38c4 0 6-3 6-6s-2-6-6-6h-5" fill="#E9D6BA" stroke="#9C7F57" strokeWidth="2" strokeLinecap="round" />
          <circle cx="29" cy="31" r="14" fill="#D59A5A" stroke="#8A5E2F" strokeWidth="2.2" />
          <path d="M29 31m-8 0a8 8 0 1116 0 6 6 0 11-12 0 4 4 0 118 0" fill="none" stroke="#FDF3DF" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M51 33l3-7M46 33l-1-7" stroke="#9C7F57" strokeWidth="2" strokeLinecap="round" />
          <circle cx="54" cy="25" r="2.2" fill="#1F2A2E" />
          <circle cx="45" cy="25" r="2.2" fill="#1F2A2E" />
        </svg>
      );
    case 'honey-pot':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M19 20h26c4 4 6 10 6 18 0 10-7 16-19 16s-19-6-19-16c0-8 2-14 6-18z" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.5" />
          <rect x="18" y="13" width="28" height="8" rx="3" fill="#D59A5A" stroke="#8A5E2F" strokeWidth="2" />
          <path d="M21 21c2 5 6 5 8 0 2 6 6 6 9 0 2 4 5 4 7 0" fill="#FFF3C4" opacity="0.85" />
          <rect x="23" y="34" width="18" height="10" rx="3" fill="#FFFFFF" opacity="0.85" />
        </svg>
      );
    case 'paper-plane':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="8,30 56,12 42,52 29,37" fill="#FFFFFF" stroke="#1E7469" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="29,37 56,12 36,41" fill="#CBE5E0" />
          <path d="M10 46c4 3 8 3 12 0" stroke="#E0911F" strokeWidth="2.5" strokeDasharray="3 4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'camp-tent':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="32,12 56,48 8,48" fill="#5BA8A0" stroke="#1E7469" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="32,26 41,48 23,48" fill="#1E7469" />
          <polygon points="32,12 39,23 25,23" fill="#F2B84B" />
          <line x1="6" y1="48" x2="58" y2="48" stroke="#8C6846" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'streak-six':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="21" cy="24" rx="12" ry="10" transform="rotate(-22 21 24)" fill="#F2B84B" stroke="#C97D10" strokeWidth="2" />
          <ellipse cx="43" cy="24" rx="12" ry="10" transform="rotate(22 43 24)" fill="#F2B84B" stroke="#C97D10" strokeWidth="2" />
          <ellipse cx="23" cy="40" rx="9" ry="7.5" transform="rotate(18 23 40)" fill="#FCE1A2" stroke="#C97D10" strokeWidth="2" />
          <ellipse cx="41" cy="40" rx="9" ry="7.5" transform="rotate(-18 41 40)" fill="#FCE1A2" stroke="#C97D10" strokeWidth="2" />
          <rect x="29.5" y="18" width="5" height="28" rx="2.5" fill="#1F2A2E" />
          <path d="M30 19l-5-7M34 19l5-7" stroke="#1F2A2E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'stars-15':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 8l7.3 14.8 16.3 2.4-11.8 11.5 2.8 16.3L32 45.3 17.4 53l2.8-16.3L8.4 25.2l16.3-2.4L32 8z" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="27" cy="31" r="2.2" fill="#1F2A2E" />
          <circle cx="37" cy="31" r="2.2" fill="#1F2A2E" />
          <path d="M28 37c2 2.5 6 2.5 8 0" stroke="#1F2A2E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'stars-35':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 36l-8 19 10-4 6 6 2-21z" fill="#1E7469" />
          <path d="M42 36l8 19-10-4-6 6-2-21z" fill="#1E7469" />
          <circle cx="32" cy="26" r="15" fill="#CF3E57" stroke="#9D293E" strokeWidth="2" />
          <circle cx="32" cy="26" r="8" fill="#F2B84B" />
        </svg>
      );
    case 'master-five':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 50C12 24 28 10 52 12c2 24-12 40-38 38h-2z" fill="#3B9B7B" stroke="#1E7469" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M14 48C26 36 37 26 48 16" stroke="#E1F0ED" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M25 37l2-10M34 29l10 1" stroke="#E1F0ED" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'rounds-five':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="36" rx="18" ry="20" fill="#A17653" />
          <ellipse cx="32" cy="40" rx="12" ry="13" fill="#F4E7D3" />
          <circle cx="24" cy="27" r="7" fill="#FFFFFF" stroke="#6E4E34" strokeWidth="2" />
          <circle cx="40" cy="27" r="7" fill="#FFFFFF" stroke="#6E4E34" strokeWidth="2" />
          <circle cx="25" cy="27" r="3" fill="#1F2A2E" />
          <circle cx="39" cy="27" r="3" fill="#1F2A2E" />
          <path d="M28 33l4 5 4-5h-8z" fill="#C97D10" />
          <path d="M17 37c9 4 21 4 30 0" stroke="#1E7469" strokeWidth="6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'sun-medallion':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 6v8M32 50v8M6 32h8M50 32h8M14 14l6 6M44 44l6 6M50 14l-6 6M20 44l-6 6" stroke="#E0911F" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="15" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.5" />
          <circle cx="27" cy="30" r="2" fill="#1F2A2E" />
          <circle cx="37" cy="30" r="2" fill="#1F2A2E" />
          <path d="M27 36c2.5 3 7.5 3 10 0" stroke="#1F2A2E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'pine-cone':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 8c10 0 18 14 18 28 0 12-8 20-18 20s-18-8-18-20c0-14 8-28 18-28z" fill="#8C5D3C" stroke="#5E3D26" strokeWidth="2.2" />
          <path d="M22 24l10 8 10-8M18 35l14 10 14-10M22 46l10 7 10-7" stroke="#D59A5A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M32 6v6" stroke="#5E3D26" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'stars-75':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M10 34h44l-5 19H15L10 34z" fill="#E0A55A" stroke="#8C5D3C" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M8 34c0-11 10-20 24-20s24 9 24 20H8z" fill="#CF3E57" stroke="#9D293E" strokeWidth="2.2" />
          <path d="M14 34c4-12 32-12 36 0" stroke="#F6D59C" strokeWidth="3.5" strokeDasharray="6 5" fill="none" />
          <circle cx="32" cy="21" r="3" fill="#FFF3C4" />
        </svg>
      );
    case 'ladybug-charm':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="18" r="9" fill="#1F2A2E" />
          <path d="M26 12l-5-5M38 12l5-5" stroke="#1F2A2E" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="32" cy="38" rx="18" ry="19" fill="#CF3E57" stroke="#8E2235" strokeWidth="2.2" />
          <line x1="32" y1="20" x2="32" y2="57" stroke="#1F2A2E" strokeWidth="3" />
          <circle cx="23" cy="31" r="3.5" fill="#1F2A2E" />
          <circle cx="41" cy="31" r="3.5" fill="#1F2A2E" />
          <circle cx="22" cy="44" r="3" fill="#1F2A2E" />
          <circle cx="42" cy="44" r="3" fill="#1F2A2E" />
        </svg>
      );
    case 'magnifying-lens':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="39" y1="39" x2="54" y2="54" stroke="#8C5D3C" strokeWidth="7" strokeLinecap="round" />
          <circle cx="27" cy="27" r="17" fill="#D9F2F7" stroke="#C97D10" strokeWidth="4" />
          <path d="M18 22c2-4 6-6 10-6" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M27 33c-3.5-2.6-5.5-4.8-5.5-7 0-1.6 1.3-2.9 2.9-2.9 1 0 2 .6 2.6 1.4.6-.8 1.6-1.4 2.6-1.4 1.6 0 2.9 1.3 2.9 2.9 0 2.2-2 4.4-5.5 7z" fill="#CF3E57" />
        </svg>
      );
    case 'wooden-train':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="26" width="38" height="18" rx="4" fill="#1E7469" />
          <rect x="34" y="15" width="16" height="15" rx="3" fill="#CF3E57" />
          <rect x="14" y="15" width="8" height="12" rx="2" fill="#E0911F" />
          <rect x="38" y="19" width="8" height="7" rx="1.5" fill="#E1F0ED" />
          <circle cx="20" cy="46" r="7" fill="#F2B84B" stroke="#8C5D3C" strokeWidth="2.5" />
          <circle cx="42" cy="46" r="7" fill="#F2B84B" stroke="#8C5D3C" strokeWidth="2.5" />
          <circle cx="18" cy="10" r="3" fill="#DCE5DF" />
        </svg>
      );
    case 'wooden-boat':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 10v28" stroke="#8C5D3C" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="34,12 52,32 34,32" fill="#FFF8EB" stroke="#C9B390" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="30,16 15,32 30,32" fill="#FCE8EC" stroke="#E57A8D" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10 38h44l-8 13H18L10 38z" fill="#1E7469" stroke="#15534B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M8 54c6-3 12 3 18 0s12 3 18 0 10 2 12 0" stroke="#5BA8A0" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'kite-sky':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="32,8 50,26 32,44 14,26" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="32,8 50,26 32,26" fill="#CF3E57" />
          <polygon points="14,26 32,26 32,44" fill="#1E7469" />
          <path d="M32 44c-6 6 6 8 0 14" stroke="#8C5D3C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <polygon points="26,50 32,52 26,54" fill="#CF3E57" />
          <polygon points="38,51 32,53 38,55" fill="#1E7469" />
        </svg>
      );
    case 'fox-cub':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="14,28 20,10 30,22" fill="#D97336" />
          <polygon points="50,28 44,10 34,22" fill="#D97336" />
          <path d="M12 32c0-10 9-16 20-16s20 6 20 16c0 12-10 21-20 23-10-2-20-11-20-23z" fill="#E38244" />
          <path d="M14 34c8 0 14 7 18 20-10-2-18-10-18-20z" fill="#FFF7EB" />
          <path d="M50 34c-8 0-14 7-18 20 10-2 18-10 18-20z" fill="#FFF7EB" />
          <circle cx="24" cy="30" r="2.6" fill="#1F2A2E" />
          <circle cx="40" cy="30" r="2.6" fill="#1F2A2E" />
          <circle cx="32" cy="40" r="3.2" fill="#1F2A2E" />
        </svg>
      );
    case 'moon-crescent':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M40 12a21 21 0 1012 36 16 16 0 11-12-36z" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="44" cy="20" r="3" fill="#FFF3C4" />
          <circle cx="52" cy="28" r="2" fill="#FFF3C4" />
          <path d="M24 32c2 2 5 2 7 0" stroke="#8C5D3C" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'streak-20':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M10 48c10-6 20-14 28-24" stroke="#E0911F" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M16 54c8-5 16-12 24-21" stroke="#CF3E57" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M42 10l3.8 8.2 8.9 1.1-6.5 6.1 1.7 8.8-7.9-4.3-7.9 4.3 1.7-8.8-6.5-6.1 8.9-1.1L42 10z" fill="#F2B84B" stroke="#C97D10" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'turtle-shell':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="52" cy="36" rx="7" ry="6" fill="#6BB08C" />
          <circle cx="54" cy="34" r="1.6" fill="#1F2A2E" />
          <ellipse cx="20" cy="46" rx="5" ry="4" fill="#6BB08C" />
          <ellipse cx="38" cy="46" rx="5" ry="4" fill="#6BB08C" />
          <path d="M10 40c0-13 9-22 21-22s20 9 20 22H10z" fill="#1E7469" stroke="#15534B" strokeWidth="2.2" />
          <path d="M22 24l9 6 9-6M31 30v10" stroke="#7BC7A5" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'music-bell':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 10v6" stroke="#C97D10" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 44c0-16 6-28 16-28s16 12 16 28l5 5H11l5-5z" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="51" r="5" fill="#C97D10" />
          <path d="M24 28c1-4 3-7 6-8" stroke="#FFF3C4" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'tulip-bloom':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 34v22" stroke="#1E7469" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 48c-8 0-12-6-12-10 6 0 11 4 12 10zM32 45c8 0 12-6 12-10-6 0-11 4-12 10z" fill="#43A47E" />
          <path d="M18 18c0 10 6 18 14 18s14-8 14-18c-4 3-7 2-9-3-2 4-3 4-5 0-2 4-3 4-5 0-2 5-5 6-9 3z" fill="#CF3E57" stroke="#9D293E" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'strawberry-pop':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 24c0-7 7-11 16-11s16 4 16 11c0 16-9 30-16 32-7-2-16-16-16-32z" fill="#CF3E57" stroke="#9D293E" strokeWidth="2" />
          <path d="M22 15c3-5 10-7 10-2 2-5 9-3 10 2-4 2-7 2-10 0-3 2-6 2-10 0z" fill="#3B9B7B" />
          <circle cx="26" cy="28" r="1.8" fill="#FCE8B2" />
          <circle cx="38" cy="28" r="1.8" fill="#FCE8B2" />
          <circle cx="32" cy="36" r="1.8" fill="#FCE8B2" />
          <circle cx="27" cy="43" r="1.8" fill="#FCE8B2" />
          <circle cx="37" cy="43" r="1.8" fill="#FCE8B2" />
        </svg>
      );
    case 'apple-basket':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 18c0-5 2-8 6-9" stroke="#7C5133" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M34 14c6-4 12-2 13 3-5 3-10 2-13-3z" fill="#43A47E" />
          <path d="M32 20c-8-4-19 2-19 14 0 12 9 20 16 20 2 0 3-1 3-1s1 1 3 1c7 0 16-8 16-20 0-12-11-18-19-14z" fill="#CF3E57" stroke="#9D293E" strokeWidth="2" />
          <path d="M20 28c0-4 2.5-6 5-6" stroke="#F8A8B6" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'frog-lily':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="48" rx="24" ry="8" fill="#7BC7A5" />
          <circle cx="22" cy="24" r="7" fill="#43A47E" stroke="#1E7469" strokeWidth="2" />
          <circle cx="42" cy="24" r="7" fill="#43A47E" stroke="#1E7469" strokeWidth="2" />
          <circle cx="22" cy="24" r="3" fill="#1F2A2E" />
          <circle cx="42" cy="24" r="3" fill="#1F2A2E" />
          <ellipse cx="32" cy="36" rx="18" ry="13" fill="#53B88E" stroke="#1E7469" strokeWidth="2" />
          <path d="M25 38c3 3 11 3 14 0" stroke="#1E7469" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'bluebird-song':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="50,27 60,30 50,34" fill="#E0911F" />
          <path d="M12 42c6 4 16 6 24 6 10 0 16-6 16-16 0-8-6-15-15-15-8 0-13 6-14 14l-11 11z" fill="#5BA8C9" stroke="#2D6E8A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M26 32c6-4 14-1 16 6-6 4-13 2-16-6z" fill="#D9F2F7" />
          <circle cx="42" cy="26" r="2.5" fill="#1F2A2E" />
          <line x1="28" y1="48" x2="26" y2="56" stroke="#8C5D3C" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="38" y1="48" x2="40" y2="56" stroke="#8C5D3C" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'drum-beat':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="12" y="24" width="40" height="28" rx="6" fill="#CF3E57" stroke="#9D293E" strokeWidth="2.2" />
          <ellipse cx="32" cy="24" rx="20" ry="8" fill="#FFF8EB" stroke="#C9B390" strokeWidth="2.2" />
          <path d="M14 28l9 21 9-20 9 20 9-21" stroke="#F2B84B" strokeWidth="3" strokeLinejoin="round" fill="none" />
          <line x1="14" y1="12" x2="28" y2="23" stroke="#8C5D3C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="14" cy="12" r="3" fill="#E0911F" />
        </svg>
      );
    case 'watering-can':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 32L8 22l4-4 10 10" stroke="#1E7469" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M44 26h5a7 7 0 010 14h-5" stroke="#1E7469" strokeWidth="4" fill="none" />
          <rect x="18" y="24" width="26" height="26" rx="5" fill="#5BA8A0" stroke="#1E7469" strokeWidth="2.2" />
          <path d="M22 24a10 10 0 0118 0" stroke="#1E7469" strokeWidth="3.5" fill="none" />
          <circle cx="6" cy="16" r="2.2" fill="#7CC0E8" />
          <circle cx="11" cy="11" r="1.8" fill="#7CC0E8" />
        </svg>
      );
    case 'bee-buzz':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="24" cy="20" rx="8" ry="11" transform="rotate(-25 24 20)" fill="#E8F9FC" stroke="#7CC0B9" strokeWidth="2" />
          <ellipse cx="40" cy="20" rx="8" ry="11" transform="rotate(25 40 20)" fill="#E8F9FC" stroke="#7CC0B9" strokeWidth="2" />
          <ellipse cx="32" cy="36" rx="18" ry="13" fill="#F2B84B" stroke="#8C5D3C" strokeWidth="2.2" />
          <line x1="25" y1="24" x2="25" y2="48" stroke="#1F2A2E" strokeWidth="4.5" />
          <line x1="36" y1="24" x2="36" y2="48" stroke="#1F2A2E" strokeWidth="4.5" />
          <circle cx="44" cy="34" r="2" fill="#1F2A2E" />
        </svg>
      );
    case 'whale-splash':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M10 38c0-11 9-18 22-18s20 7 22 18c-3 7-10 11-22 11S13 45 10 38z" fill="#5BA8A0" stroke="#1E7469" strokeWidth="2.2" />
          <path d="M18 42c6 5 20 5 26 0" fill="#E1F0ED" />
          <path d="M52 36l6-7 1 12-7-5z" fill="#1E7469" />
          <path d="M26 20c-2-7-7-8-8-4M29 20c2-8 8-8 8-4" stroke="#7CC0E8" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="20" cy="34" r="2.2" fill="#1F2A2E" />
        </svg>
      );
    case 'pumpkin-patch':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 18c0-6 3-9 6-9" stroke="#5A3A23" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="20" cy="37" rx="12" ry="15" fill="#D97336" stroke="#9C4E1F" strokeWidth="2" />
          <ellipse cx="44" cy="37" rx="12" ry="15" fill="#D97336" stroke="#9C4E1F" strokeWidth="2" />
          <ellipse cx="32" cy="38" rx="12" ry="16" fill="#E88A44" stroke="#9C4E1F" strokeWidth="2" />
        </svg>
      );
    case 'cupcake-treat':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="16,36 48,36 43,54 21,54" fill="#D59A5A" stroke="#8C5D3C" strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 36c0-9 8-14 19-14s19 5 19 14H13z" fill="#FCE8EC" stroke="#E57A8D" strokeWidth="2" />
          <path d="M20 26c2-9 22-9 24 0" fill="#F6B8C4" />
          <circle cx="32" cy="14" r="5" fill="#CF3E57" />
        </svg>
      );
    case 'rocket-star':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 8c10 8 14 20 14 34H18c0-14 4-26 14-34z" fill="#F6F7F4" stroke="#1E7469" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 8c5 5 8 11 10 16H22c2-5 5-11 10-16z" fill="#CF3E57" />
          <polygon points="18,32 10,44 18,42" fill="#1E7469" />
          <polygon points="46,32 54,44 46,42" fill="#1E7469" />
          <circle cx="32" cy="30" r="5" fill="#7CC0E8" stroke="#1E7469" strokeWidth="2" />
          <path d="M25 42l7 14 7-14z" fill="#F2B84B" />
        </svg>
      );
    case 'mountain-peak':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="8,50 28,16 48,50" fill="#5BA8A0" stroke="#1E7469" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="24,50 40,22 56,50" fill="#468A82" stroke="#155850" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="28,16 21,28 28,25 35,28" fill="#FFFFFF" />
          <polygon points="40,22 35,31 40,29 45,31" fill="#F6F7F4" />
          <line x1="28" y1="8" x2="28" y2="16" stroke="#8C5D3C" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="28,8 37,11 28,14" fill="#CF3E57" />
        </svg>
      );
    case 'star-lantern':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 14h20l4 8H18l4-8z" fill="#2E6288" />
          <path d="M26 10a6 6 0 0112 0" stroke="#2E6288" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x="18" y="22" width="28" height="28" rx="6" fill="#EAF6FF" stroke="#2E6288" strokeWidth="2.5" />
          <polygon points="32,27 35,34 42,35 37,40 38,47 32,43 26,47 27,40 22,35 29,34" fill="#F2B84B" stroke="#C97D10" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="16" y="48" width="32" height="5" rx="2.5" fill="#2E6288" />
        </svg>
      );
    case 'word-atlas':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="12" y="12" width="20" height="40" rx="3" fill="#E1F0ED" stroke="#1E7469" strokeWidth="2.2" />
          <rect x="32" y="12" width="20" height="40" rx="3" fill="#FFF8EB" stroke="#1E7469" strokeWidth="2.2" />
          <path d="M18 24c4 4 4 10 8 14s8 2 12-4 6-8 10-8" stroke="#CF3E57" strokeWidth="2.5" strokeDasharray="3 3" fill="none" strokeLinecap="round" />
          <circle cx="18" cy="24" r="3" fill="#1E7469" />
          <circle cx="46" cy="26" r="3" fill="#CF3E57" />
        </svg>
      );
    case 'golden-badge':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 38l-6 18 10-5 6 5 2-18z" fill="#CF3E57" />
          <path d="M42 38l6 18-10-5-6 5-2-18z" fill="#CF3E57" />
          <circle cx="32" cy="26" r="16" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.5" />
          <circle cx="32" cy="26" r="11" fill="#FFF3C4" stroke="#D79A24" strokeWidth="1.8" />
          <polygon points="32,17 34.8,22.8 41,23.6 36.5,28 37.6,34.2 32,31.2 26.4,34.2 27.5,28 23,23.6 29.2,22.8" fill="#E0911F" />
        </svg>
      );
    case 'aurora-crest':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 14h36v18c0 12-10 20-18 24-8-4-18-12-18-24V14z" fill="#E8EEF6" stroke="#4D6682" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20 20h24v11c0 8-6 13-12 16-6-3-12-8-12-16V20z" fill="#64A6D6" />
          <path d="M32 24l3 6 6.5 1-4.8 4.6 1.2 6.4L32 39l-5.9 3 1.2-6.4L22.5 31 29 30l3-6z" fill="#FFF8D6" />
        </svg>
      );
    case 'legend-gem':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="32,10 52,24 32,54 12,24" fill="#7FD8CC" stroke="#1E7469" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="32,10 42,24 32,54 22,24" fill="#B5EDE4" />
          <polygon points="12,24 52,24 32,10" fill="#E2F9F6" opacity="0.85" />
          <path d="M32 37c-3.5-2.6-5.2-4.8-5.2-6.9 0-1.6 1.2-2.8 2.8-2.8 1 0 1.8.5 2.4 1.3.6-.8 1.4-1.3 2.4-1.3 1.6 0 2.8 1.2 2.8 2.8 0 2.1-1.7 4.3-5.2 6.9z" fill="#CF3E57" />
        </svg>
      );
    case 'grand-map':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="#7CC0E8" stroke="#2E6288" strokeWidth="2.5" />
          <path d="M18 24c5-4 10-2 12 3s-2 8-6 10-8-2-10-6 0-5 4-7z" fill="#53B88E" />
          <path d="M36 22c5-2 11 2 10 8s-4 12-9 12-6-6-5-11 0-7 4-9z" fill="#43A47E" />
          <circle cx="32" cy="32" r="21" fill="none" stroke="#2E6288" strokeWidth="2.5" />
          <path d="M15 32h34" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.45" />
          <path d="M32 11c7 11 7 31 0 42" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.45" fill="none" />
        </svg>
      );
    case 'trail-crest':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 7l4 9 9-4-2 10 10 1-7 7 7 7-10 1 2 10-9-4-4 9-4-9-9 4 2-10-10-1 7-7-7-7 10-1-2-10 9 4 4-9z" fill="#F2B84B" stroke="#C97D10" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="13" fill="#FFF7D6" stroke="#D79A24" strokeWidth="2" />
          <path d="M32 39c-4.5-3.4-6.8-6.2-6.8-8.8 0-2 1.6-3.7 3.7-3.7 1.3 0 2.5.7 3.1 1.7.6-1 1.8-1.7 3.1-1.7 2.1 0 3.7 1.7 3.7 3.7 0 2.6-2.3 5.4-6.8 8.8z" fill="#CF3E57" />
        </svg>
      );
    case 'master-twelve':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M10 44L16 18l11 11 5-13 5 13 11-11 6 26H10z" fill="#F2B84B" stroke="#C97D10" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="10" y="44" width="44" height="8" rx="3" fill="#E0911F" stroke="#C97D10" strokeWidth="2" />
          <circle cx="32" cy="36" r="4" fill="#CF3E57" />
        </svg>
      );
  }
}
