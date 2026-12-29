export function StickerArt({ id, className = 'w-14 h-14' }: { id: string; className?: string }) {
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
