import React, { useState } from 'react';
import { ExternalLink, Play, Video, RotateCcw } from 'lucide-react';

/**
 * Hero Lab Illustration for Homepage Banner (Erlenmeyer flask, test tube, solution droplet, molecular model)
 * Decorative illustration: strictly aria-hidden="true".
 */
export const DigitalLabHeroIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 320 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="heroFlaskLiquid" x1="110" y1="128" x2="175" y2="188" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0D9488" stopOpacity="0.88" />
        <stop offset="100%" stopColor="#2563EB" stopOpacity="0.92" />
      </linearGradient>
      <linearGradient id="heroTubeLiquid" x1="210" y1="100" x2="235" y2="170" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#0D9488" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="heroDroplet" x1="265" y1="44" x2="282" y2="74" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
    </defs>

    {/* Subtle Lab Grid / Rings behind apparatus */}
    <circle cx="164" cy="112" r="92" fill="#EFF6FF" stroke="#DBEAFE" strokeWidth="1.5" />
    <circle cx="164" cy="112" r="66" stroke="#BFDBFE" strokeWidth="1" strokeDasharray="4 4" />

    {/* Ball-and-stick Molecular Model (Ethane/Ethanol-like cluster, top-left) */}
    <g stroke="#64748B" strokeWidth="2.5" strokeLinecap="round">
      <line x1="62" y1="64" x2="94" y2="48" />
      <line x1="94" y1="48" x2="122" y2="66" />
      <line x1="62" y1="64" x2="46" y2="42" />
      <line x1="62" y1="64" x2="48" y2="86" />
      <line x1="94" y1="48" x2="94" y2="24" />
    </g>
    {/* Carbon atoms */}
    <circle cx="62" cy="64" r="10" fill="#1E293B" />
    <circle cx="94" cy="48" r="10" fill="#1E293B" />
    {/* Oxygen atom (red, IUPAC CPK) */}
    <circle cx="122" cy="66" r="9.5" fill="#DC2626" />
    {/* Hydrogen atoms */}
    <circle cx="46" cy="42" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
    <circle cx="48" cy="86" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
    <circle cx="94" cy="24" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />

    {/* Lab Bench Base Line */}
    <line x1="48" y1="188" x2="282" y2="188" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />

    {/* Erlenmeyer Flask (Center) */}
    <path
      d="M132 54H162V90L198 164C202.2 172.6 196 182 186.5 182H107.5C98 182 91.8 172.6 96 164L132 90V54Z"
      fill="#FFFFFF"
      stroke="#1E293B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Flask Rim */}
    <rect x="126" y="48" width="42" height="7" rx="3.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.8" />
    {/* Flask Solution */}
    <path
      d="M113 134C128 128 142 138 156 135C167 132 175 130 181 134L194 162C197.2 169 192 176 184.5 176H109.5C102 176 96.8 169 100 162L113 134Z"
      fill="url(#heroFlaskLiquid)"
    />
    {/* Gentle Bubbles inside Flask */}
    <circle cx="136" cy="158" r="3.5" fill="#CCFBF1" className="lab-bubble" />
    <circle cx="155" cy="149" r="2.5" fill="#DBEAFE" className="lab-bubble" />
    <circle cx="148" cy="166" r="2" fill="#FFFFFF" opacity="0.85" />
    {/* Flask Volume Marks */}
    <line x1="138" y1="106" x2="147" y2="106" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
    <line x1="136" y1="118" x2="145" y2="118" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />

    {/* Test Tube Stand & Tilted Test Tube (Right) */}
    <rect x="206" y="136" width="52" height="6" rx="3" fill="#CBD5E1" />
    <rect x="212" y="142" width="4" height="44" rx="2" fill="#94A3B8" />
    <rect x="248" y="142" width="4" height="44" rx="2" fill="#94A3B8" />
    <g transform="rotate(8 232 120)">
      <rect x="219" y="72" width="26" height="98" rx="13" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
      <rect x="214" y="68" width="36" height="6" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
      <path
        d="M222 118C228 115 236 121 242 118V156C242 161.5 237.5 166 232 166C226.5 166 222 161.5 222 156V118Z"
        fill="url(#heroTubeLiquid)"
      />
      <circle cx="231" cy="144" r="2.5" fill="#CCFBF1" />
      <circle cx="235" cy="133" r="2" fill="#FFFFFF" opacity="0.85" />
    </g>

    {/* Pipette Droplet */}
    <path
      d="M273 42C273 42 284 56 284 63.5C284 69.6 279.1 74.5 273 74.5C266.9 74.5 262 69.6 262 63.5C262 56 273 42 273 42Z"
      fill="url(#heroDroplet)"
    />
    <circle cx="269.5" cy="63" r="2" fill="#FFFFFF" opacity="0.8" />
  </svg>
);

/**
 * Faint 3-5% molecular lattice watermark strictly for neutral outer canvas corners.
 * Never rendered behind theory body text, formulas, questions, or answers.
 */
export const LabCornerWatermark: React.FC = () => (
  <svg
    viewBox="0 0 220 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="pointer-events-none select-none fixed bottom-2 right-2 w-48 h-48 text-blue-700 opacity-[0.04] z-0 hidden xl:block"
    aria-hidden="true"
  >
    <polygon points="110,28 148,50 148,94 110,116 72,94 72,50" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="110" cy="72" r="22" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4" />
    <polygon points="148,94 186,116 186,160 148,182 110,160 110,116" stroke="currentColor" strokeWidth="2.5" />
    <line x1="72" y1="94" x2="36" y2="115" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="36" cy="115" r="7" stroke="currentColor" strokeWidth="2.5" />
    <line x1="148" y1="50" x2="180" y2="32" stroke="currentColor" strokeWidth="2.5" />
    <circle cx="180" cy="32" r="6" stroke="currentColor" strokeWidth="2.5" />
  </svg>
);

/**
 * Chapter-level crisp chemistry vector icons (Chapters 1 to 6).
 */
export const ChapterLabIcon: React.FC<{ chapterId: number; className?: string }> = ({
  chapterId,
  className = 'w-11 h-11',
}) => {
  switch (chapterId) {
    case 1:
      // Cân bằng hóa học: Reversible arrows + Equilibrium curve
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <rect width="44" height="44" rx="12" fill="#EFF6FF" />
          <path d="M12 17H31L26.5 13" stroke="#2563EB" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 23H13L17.5 27" stroke="#0D9488" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 33C16 29 24 29 33 33" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 2:
      // Nitrogen - Sulfur: Triple bond N≡N + Flask droplet
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <rect width="44" height="44" rx="12" fill="#EFF6FF" />
          <circle cx="13" cy="17" r="4.5" fill="#2563EB" />
          <circle cx="31" cy="17" r="4.5" fill="#2563EB" />
          <line x1="18" y1="14.2" x2="26" y2="14.2" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="18" y1="17" x2="26" y2="17" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="18" y1="19.8" x2="26" y2="19.8" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 24C22 24 26.5 29.2 26.5 32.2C26.5 34.7 24.5 36.5 22 36.5C19.5 36.5 17.5 34.7 17.5 32.2C17.5 29.2 22 24 22 24Z" fill="#F59E0B" />
        </svg>
      );
    case 3:
      // Đại cương Hữu cơ: Tetrahedral carbon + spectrum wave
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <rect width="44" height="44" rx="12" fill="#F0FDFA" />
          <line x1="22" y1="22" x2="22" y2="10" stroke="#475569" strokeWidth="2" />
          <line x1="22" y1="22" x2="12" y2="28" stroke="#475569" strokeWidth="2" />
          <line x1="22" y1="22" x2="32" y2="28" stroke="#475569" strokeWidth="2" />
          <circle cx="22" cy="22" r="4.5" fill="#1E293B" />
          <circle cx="22" cy="10" r="2.8" fill="#0D9488" />
          <circle cx="12" cy="28" r="2.8" fill="#2563EB" />
          <circle cx="32" cy="28" r="2.8" fill="#2563EB" />
          <path d="M10 35H16L18.5 31L21 36L24 33L27 35H34" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 4:
      // Hydrocarbon: Aromatic hexagon + C=C
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <rect width="44" height="44" rx="12" fill="#EFF6FF" />
          <polygon points="22,9 33,15.5 33,28.5 22,35 11,28.5 11,15.5" stroke="#1E293B" strokeWidth="2.2" fill="#FFFFFF" />
          <circle cx="22" cy="22" r="5.5" stroke="#2563EB" strokeWidth="2" />
        </svg>
      );
    case 5:
      // Dẫn xuất halogen - Alcohol - Phenol: C2H5-OH with highlighted -OH
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <rect width="44" height="44" rx="12" fill="#F0FDFA" />
          <polyline points="10,27 17,19 25,25" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="25" y1="25" x2="32" y2="18" stroke="#0D9488" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="10" cy="27" r="2.5" fill="#1E293B" />
          <circle cx="17" cy="19" r="2.5" fill="#1E293B" />
          <circle cx="25" cy="25" r="2.5" fill="#1E293B" />
          <circle cx="33" cy="17" r="4" fill="#DC2626" />
          <text x="27" y="34" fill="#0D9488" fontSize="8.5" fontWeight="800">OH</text>
        </svg>
      );
    case 6:
    default:
      // Carbonyl - Carboxylic acid: C=O group
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <rect width="44" height="44" rx="12" fill="#FFFBEB" />
          <line x1="12" y1="28" x2="21" y2="23" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="30" y1="28" x2="21" y2="23" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="19.3" y1="23" x2="19.3" y2="14" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="22.7" y1="23" x2="22.7" y2="14" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="21" cy="23" r="3" fill="#1E293B" />
          <circle cx="21" cy="11.5" r="3.5" fill="#DC2626" />
        </svg>
      );
  }
};

/**
 * Lesson-level small chemistry illustration (verified structures or neutral lab equipment).
 */
export const LessonTopicSvg: React.FC<{ lessonId: number; className?: string }> = ({
  lessonId,
  className = 'w-11 h-11',
}) => {
  // Lesson 4: N2 triple bond
  if (lessonId === 4) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#EFF6FF" />
        <circle cx="13" cy="22" r="5" fill="#2563EB" />
        <circle cx="31" cy="22" r="5" fill="#2563EB" />
        <line x1="18.5" y1="19" x2="25.5" y2="19" stroke="#1E293B" strokeWidth="1.8" />
        <line x1="18.5" y1="22" x2="25.5" y2="22" stroke="#1E293B" strokeWidth="1.8" />
        <line x1="18.5" y1="25" x2="25.5" y2="25" stroke="#1E293B" strokeWidth="1.8" />
      </svg>
    );
  }

  // Lesson 5: NH3 trigonal pyramid
  if (lessonId === 5) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#EFF6FF" />
        <line x1="22" y1="15" x2="12" y2="29" stroke="#64748B" strokeWidth="2" />
        <line x1="22" y1="15" x2="22" y2="32" stroke="#64748B" strokeWidth="2" />
        <line x1="22" y1="15" x2="32" y2="29" stroke="#64748B" strokeWidth="2" />
        <circle cx="22" cy="15" r="5" fill="#2563EB" />
        <circle cx="12" cy="29" r="3" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
        <circle cx="22" cy="32" r="3" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
        <circle cx="32" cy="29" r="3" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
      </svg>
    );
  }

  // Lesson 7: SO2 bent O=S=O
  if (lessonId === 7) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#FFFBEB" />
        <line x1="22" y1="17" x2="12" y2="27" stroke="#475569" strokeWidth="3.5" />
        <line x1="22" y1="17" x2="12" y2="27" stroke="#FFFBEB" strokeWidth="1.2" />
        <line x1="22" y1="17" x2="32" y2="27" stroke="#475569" strokeWidth="3.5" />
        <line x1="22" y1="17" x2="32" y2="27" stroke="#FFFBEB" strokeWidth="1.2" />
        <circle cx="22" cy="16" r="5" fill="#F59E0B" />
        <circle cx="12" cy="28" r="4" fill="#DC2626" />
        <circle cx="32" cy="28" r="4" fill="#DC2626" />
      </svg>
    );
  }

  // Lesson 15: Alkane CH4 tetrahedral (4 single C-H bonds)
  if (lessonId === 15) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#EFF6FF" />
        <line x1="22" y1="22" x2="22" y2="9" stroke="#475569" strokeWidth="2" />
        <line x1="22" y1="22" x2="11" y2="29" stroke="#475569" strokeWidth="2" />
        <line x1="22" y1="22" x2="33" y2="29" stroke="#475569" strokeWidth="2" />
        <line x1="22" y1="22" x2="22" y2="35" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="2 2" />
        <circle cx="22" cy="22" r="4.5" fill="#1E293B" />
        <circle cx="22" cy="9" r="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
        <circle cx="11" cy="29" r="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
        <circle cx="33" cy="29" r="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
        <circle cx="22" cy="35" r="2.6" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
      </svg>
    );
  }

  // Lesson 16: Hydrocarbon không no — Alkene C=C double bond
  if (lessonId === 16) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#F0FDFA" />
        <line x1="16" y1="20.5" x2="28" y2="20.5" stroke="#0D9488" strokeWidth="2.2" />
        <line x1="16" y1="23.5" x2="28" y2="23.5" stroke="#0D9488" strokeWidth="2.2" />
        <line x1="16" y1="22" x2="10" y2="14" stroke="#475569" strokeWidth="1.8" />
        <line x1="16" y1="22" x2="10" y2="30" stroke="#475569" strokeWidth="1.8" />
        <line x1="28" y1="22" x2="34" y2="14" stroke="#475569" strokeWidth="1.8" />
        <line x1="28" y1="22" x2="34" y2="30" stroke="#475569" strokeWidth="1.8" />
        <circle cx="16" cy="22" r="4" fill="#1E293B" />
        <circle cx="28" cy="22" r="4" fill="#1E293B" />
      </svg>
    );
  }

  // Lesson 17: Arene — Benzene ring C6H6
  if (lessonId === 17) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#EFF6FF" />
        <polygon points="22,9 33,15.5 33,28.5 22,35 11,28.5 11,15.5" stroke="#1E293B" strokeWidth="2.2" fill="#FFFFFF" />
        <circle cx="22" cy="22" r="5.5" stroke="#2563EB" strokeWidth="2" />
      </svg>
    );
  }

  // Lesson 19: Halogen derivative C-X
  if (lessonId === 19) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#EFF6FF" />
        <line x1="15" y1="22" x2="29" y2="22" stroke="#2563EB" strokeWidth="2.4" />
        <line x1="15" y1="22" x2="10" y2="15" stroke="#64748B" strokeWidth="1.6" />
        <line x1="15" y1="22" x2="10" y2="29" stroke="#64748B" strokeWidth="1.6" />
        <circle cx="15" cy="22" r="4.2" fill="#1E293B" />
        <circle cx="30" cy="22" r="5.5" fill="#0D9488" />
        <text x="27.2" y="24.5" fill="#FFFFFF" fontSize="7.5" fontWeight="800">X</text>
      </svg>
    );
  }

  // Lesson 20: Alcohol R-OH
  if (lessonId === 20) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#F0FDFA" />
        <polyline points="9,26 17,19 25,25" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="25" y1="25" x2="32" y2="18" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="9" cy="26" r="2.5" fill="#1E293B" />
        <circle cx="17" cy="19" r="2.5" fill="#1E293B" />
        <circle cx="25" cy="25" r="2.5" fill="#1E293B" />
        <circle cx="32.5" cy="17.5" r="3.8" fill="#DC2626" />
        <text x="26" y="34" fill="#0D9488" fontSize="8" fontWeight="800">OH</text>
      </svg>
    );
  }

  // Lesson 21: Phenol C6H5-OH
  if (lessonId === 21) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#EFF6FF" />
        <polygon points="18,12 27,17 27,27 18,32 9,27 9,17" stroke="#1E293B" strokeWidth="2" fill="#FFFFFF" />
        <circle cx="18" cy="22" r="4.2" stroke="#2563EB" strokeWidth="1.7" />
        <line x1="27" y1="17" x2="32" y2="14" stroke="#0D9488" strokeWidth="2.2" />
        <circle cx="33.5" cy="13" r="3" fill="#DC2626" />
        <text x="28" y="30" fill="#0D9488" fontSize="7.5" fontWeight="800">OH</text>
      </svg>
    );
  }

  // Lesson 23: Carbonyl C=O
  if (lessonId === 23) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#FFFBEB" />
        <line x1="12" y1="29" x2="22" y2="23" stroke="#1E293B" strokeWidth="2.2" />
        <line x1="32" y1="29" x2="22" y2="23" stroke="#1E293B" strokeWidth="2.2" />
        <line x1="20.2" y1="23" x2="20.2" y2="14" stroke="#D97706" strokeWidth="2.2" />
        <line x1="23.8" y1="23" x2="23.8" y2="14" stroke="#D97706" strokeWidth="2.2" />
        <circle cx="22" cy="23" r="3" fill="#1E293B" />
        <circle cx="22" cy="12" r="3.8" fill="#DC2626" />
      </svg>
    );
  }

  // Lesson 24: Carboxylic acid -COOH
  if (lessonId === 24) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#F0FDFA" />
        <line x1="10" y1="24" x2="20" y2="24" stroke="#1E293B" strokeWidth="2.2" />
        <line x1="18.5" y1="24" x2="18.5" y2="14" stroke="#D97706" strokeWidth="2" />
        <line x1="21.5" y1="24" x2="21.5" y2="14" stroke="#D97706" strokeWidth="2" />
        <line x1="20" y1="24" x2="29" y2="29" stroke="#0D9488" strokeWidth="2.2" />
        <circle cx="20" cy="24" r="3" fill="#1E293B" />
        <circle cx="20" cy="12" r="3.5" fill="#DC2626" />
        <circle cx="30" cy="29.5" r="3.5" fill="#DC2626" />
      </svg>
    );
  }

  // Neutral lab apparatus / equilibrium / review icon for conceptual & review lessons
  const isReview = [3, 9, 14, 18, 22, 25].includes(lessonId);
  if (isReview) {
    return (
      <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
        <rect width="44" height="44" rx="12" fill="#EFF6FF" />
        <circle cx="22" cy="13" r="4" fill="#2563EB" />
        <circle cx="13" cy="29" r="4" fill="#0D9488" />
        <circle cx="31" cy="29" r="4" fill="#F59E0B" />
        <line x1="20" y1="16.5" x2="15" y2="25.5" stroke="#64748B" strokeWidth="2" />
        <line x1="24" y1="16.5" x2="29" y2="25.5" stroke="#64748B" strokeWidth="2" />
        <line x1="17" y1="29" x2="27" y2="29" stroke="#64748B" strokeWidth="2" />
      </svg>
    );
  }

  // Neutral Erlenmeyer / Titration Lab Flask
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect width="44" height="44" rx="12" fill="#F0FDFA" />
      <path
        d="M19 10H25V17L32 30C33 32 31.6 34 29.4 34H14.6C12.4 34 11 32 12 30L19 17V10Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M15 26H29L31 30C31.5 31 30.8 32 29.4 32H14.6C13.2 32 12.5 31 13 30L15 26Z" fill="#0D9488" opacity="0.85" />
      <line x1="17.5" y1="10" x2="26.5" y2="10" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

interface ChemistryClickToLoadVideoProps {
  youtubeId: string;
  youtubeUrl: string;
  title: string;
  channelName?: string;
  mediaLabel?: string;
  branchTitle?: string;
  note?: string;
  compact?: boolean;
}

/**
 * Click-to-load YouTube experiment video poster:
 * - Does NOT load YouTube iframe until student clicks "Phát video thí nghiệm".
 * - Shows YouTube poster image with clean dark-lab SVG fallback if thumbnail fails.
 * - Never autoplays and never overlays bubbles/watermarks on top of the playing video.
 */
export const ChemistryClickToLoadVideo: React.FC<ChemistryClickToLoadVideoProps> = ({
  youtubeId,
  youtubeUrl,
  title,
  channelName,
  mediaLabel = 'Video thí nghiệm',
  branchTitle,
  note,
  compact = false,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [showEmbedFallback, setShowEmbedFallback] = useState(false);

  const posterUrl = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
  const embedSrc = `https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0&modestbranding=1`;

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:p-4 space-y-3">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Video className="w-4 h-4 text-[#2563EB] shrink-0" />
          <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-xs font-extrabold uppercase tracking-wide text-[#2563EB]">
              {mediaLabel}
            </span>
            {branchTitle && (
              <>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-xs font-bold text-[#1E293B]">{branchTitle}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isLoaded && (
            <button
              type="button"
              onClick={() => {
                setIsLoaded(false);
                setShowEmbedFallback(false);
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-[#E2E8F0] text-xs font-semibold text-[#1E293B] transition-colors cursor-pointer"
            >
              <span>Thu gọn khung phát</span>
            </button>
          )}
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1E293B] hover:bg-slate-900 text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <span>Mở trên YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Click-to-Load 16:9 Poster OR Active Iframe */}
      {!isLoaded ? (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-[#E2E8F0] group">
          {!thumbFailed ? (
            <img
              src={posterUrl}
              alt={`Ảnh đại diện video thí nghiệm: ${title}`}
              loading="lazy"
              onError={() => setThumbFailed(true)}
              className="w-full h-full object-cover opacity-85 group-hover:opacity-95 transition-opacity"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-blue-950 to-teal-950 flex flex-col items-center justify-center p-6 text-center">
              <svg viewBox="0 0 64 64" fill="none" className="w-14 h-14 mb-2 opacity-80" aria-hidden="true">
                <path d="M26 12H38V24L49 46C50.6 49.3 48.2 53 44.5 53H19.5C15.8 53 13.4 49.3 15 46L26 24V12Z" stroke="#60A5FA" strokeWidth="2.8" />
                <path d="M19 39H45L47.5 45C48.5 47 47 49 44.5 49H19.5C17 49 15.5 47 16.5 45L19 39Z" fill="#0D9488" opacity="0.8" />
              </svg>
              <span className="text-xs font-semibold text-blue-200">Video thí nghiệm Hóa học 11</span>
            </div>
          )}

          {/* Clean dark scrim + large click-to-play button */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-slate-950/20 flex flex-col items-center justify-center p-4 text-center">
            <button
              type="button"
              onClick={() => setIsLoaded(true)}
              aria-label={`Phát video thí nghiệm: ${title}`}
              className="min-h-[52px] px-5 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm inline-flex items-center gap-3 shadow-xl shadow-blue-950/40 transition-transform group-hover:scale-[1.03] cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Play className="w-4 h-4 fill-white text-white ml-0.5" />
              </span>
              <span>Phát video thí nghiệm</span>
            </button>
            <p className="mt-2.5 text-xs font-semibold text-white/95 max-w-md line-clamp-2 drop-shadow-xs">
              {title}
            </p>
          </div>
        </div>
      ) : showEmbedFallback ? (
        <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-5 text-center space-y-3">
          <div className="space-y-1 max-w-lg mx-auto">
            <p className="text-sm font-bold text-[#78350F]">
              Khung nhúng YouTube đang gặp hạn chế trên trình duyệt hoặc mạng trường học?
            </p>
            <p className="text-xs text-[#92400E] leading-relaxed">
              Em bấm nút <strong>Mở trên YouTube</strong> để xem trực tiếp video{' '}
              <em>“{title}”</em>. Toàn bộ hướng dẫn quan sát và đối chiếu SGK vẫn hoạt động đầy đủ.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Mở trên YouTube</span>
            </a>
            <button
              type="button"
              onClick={() => setShowEmbedFallback(false)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-[#E2E8F0] text-[#1E293B] text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Thử lại khung phát</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-950 border border-[#E2E8F0] shadow-xs">
          <iframe
            src={embedSrc}
            title={title}
            className="w-full h-full border-0"
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      )}

      {/* Attribution & Fallback trigger */}
      <div className="space-y-1 text-xs text-[#64748B]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="leading-relaxed">
            {channelName ? (
              <>
                <span className="font-semibold text-[#1E293B]">Nguồn:</span> Kênh{' '}
                <span className="font-bold text-[#1E293B]">{channelName}</span> trên YouTube
                {!compact && (
                  <>
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span>{title}</span>
                  </>
                )}
              </>
            ) : (
              <span>
                Bấm <strong>Phát video thí nghiệm</strong> để mở khung xem hoặc chọn{' '}
                <strong>Mở trên YouTube</strong> nếu mạng trường học chặn nhúng.
              </span>
            )}
          </div>
          {isLoaded && !showEmbedFallback && (
            <button
              type="button"
              onClick={() => setShowEmbedFallback(true)}
              className="text-xs font-semibold text-[#2563EB] hover:underline shrink-0 cursor-pointer"
            >
              Video không hiển thị?
            </button>
          )}
        </div>
        {note && <p className="text-[12.5px] text-[#64748B] leading-relaxed">{note}</p>}
      </div>
    </div>
  );
};
