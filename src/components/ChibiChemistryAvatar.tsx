import React, { useId } from 'react';
import { ChibiAvatarConfig } from '../types';
import { getDefaultChibiConfig } from '../utils/avatarSystem';

interface ChibiChemistryAvatarProps {
  config?: ChibiAvatarConfig | null;
  className?: string;
}

function adjustHexBrightness(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const num = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const ChibiChemistryAvatar: React.FC<ChibiChemistryAvatarProps> = ({
  config,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const resolved: ChibiAvatarConfig = config || getDefaultChibiConfig('male');
  const {
    gender,
    hairStyle,
    hairColor,
    innerOutfit,
    outfitColor = '#2563EB',
    hasLabCoat,
    skinTone = '#FDE2D2',
    expression = 'smile',
  } = resolved;

  const hairShadow = adjustHexBrightness(hairColor, -26);
  const hairHighlight = adjustHexBrightness(hairColor, 34);
  const skinShadow = adjustHexBrightness(skinTone, -18);
  const outfitDark = adjustHexBrightness(outfitColor, -28);

  const renderBackHair = () => {
    switch (hairStyle) {
      case 'female-long':
        return (
          <g>
            <path
              d="M36 68 C30 98 30 132 38 156 L122 156 C130 132 130 98 124 68 C122 40 104 22 80 22 C56 22 38 40 36 68 Z"
              fill={hairShadow}
            />
            <path
              d="M41 72 C36 100 38 128 44 152 L116 152 C122 128 124 100 119 72 Z"
              fill={hairColor}
            />
          </g>
        );
      case 'female-bob':
        return (
          <path
            d="M36 66 C32 90 36 112 46 118 L114 118 C124 112 128 90 124 66 C120 38 103 22 80 22 C57 22 40 38 36 66 Z"
            fill={hairShadow}
          />
        );
      case 'female-ponytail':
        return (
          <g>
            {/* High ponytail flowing behind right/back */}
            <path
              d="M106 34 C126 26 144 46 138 82 C135 100 128 114 120 122 C118 104 118 82 110 56 Z"
              fill={hairShadow}
            />
            <path
              d="M108 38 C124 32 138 50 132 78 C129 94 123 104 117 110 C116 92 114 70 106 48 Z"
              fill={hairColor}
            />
            {/* Scrunchie tie */}
            <circle cx="110" cy="40" r="6" fill="#0D9488" />
            <circle cx="110" cy="40" r="2.5" fill="#CCFBF1" />
            <ellipse cx="80" cy="60" rx="42" ry="38" fill={hairColor} />
          </g>
        );
      case 'female-buns':
        return (
          <g>
            {/* Twin buns */}
            <circle cx="42" cy="36" r="15" fill={hairShadow} />
            <circle cx="43" cy="35" r="12.5" fill={hairColor} />
            <circle cx="118" cy="36" r="15" fill={hairShadow} />
            <circle cx="117" cy="35" r="12.5" fill={hairColor} />
            {/* Ribbon bands */}
            <path d="M35 45 Q46 50 54 41" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M125 45 Q114 50 106 41" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <ellipse cx="80" cy="60" rx="42" ry="38" fill={hairColor} />
          </g>
        );
      case 'female-wavy':
        return (
          <g>
            <path
              d="M34 68 C26 92 34 114 28 138 C26 148 34 156 44 156 L116 156 C126 156 134 148 132 138 C126 114 134 92 126 68 C122 38 104 22 80 22 C56 22 38 38 34 68 Z"
              fill={hairShadow}
            />
            <path
              d="M38 72 C32 94 40 112 34 136 L126 136 C120 112 128 94 122 72 Z"
              fill={hairColor}
            />
          </g>
        );
      case 'male-curly':
        return <ellipse cx="80" cy="56" rx="44" ry="39" fill={hairShadow} />;
      default:
        return <ellipse cx="80" cy="58" rx="41" ry="37" fill={hairShadow} />;
    }
  };

  const renderFrontHair = () => {
    switch (hairStyle) {
      case 'male-neat':
        return (
          <g>
            <path
              d="M39 66 C38 36 56 22 80 22 C104 22 122 36 121 66 C115 54 106 46 95 45 C87 52 75 55 64 47 C54 53 45 58 39 66 Z"
              fill={hairColor}
            />
            <path
              d="M58 34 Q80 27 102 34"
              stroke={hairHighlight}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.55"
              fill="none"
            />
          </g>
        );
      case 'male-parted':
        return (
          <g>
            <path
              d="M38 68 C36 36 55 21 80 21 C106 21 124 36 122 68 C117 55 107 47 93 43 C97 53 102 58 106 60 C89 56 76 47 68 41 C61 52 50 61 38 68 Z"
              fill={hairColor}
            />
            <path
              d="M66 29 Q86 24 104 34"
              stroke={hairHighlight}
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.5"
              fill="none"
            />
          </g>
        );
      case 'male-spiky':
        return (
          <g>
            <path
              d="M38 66 C36 46 44 29 56 24 L62 15 L73 23 L84 12 L94 23 L108 17 L109 28 C119 36 124 49 122 66 C115 55 105 49 95 47 L89 57 L80 46 L68 57 L61 48 C51 53 43 58 38 66 Z"
              fill={hairColor}
            />
            <path
              d="M62 29 L74 26 L84 20"
              stroke={hairHighlight}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.5"
              fill="none"
            />
          </g>
        );
      case 'male-curly':
        return (
          <g>
            <path
              d="M37 68 C33 50 40 31 54 25 C61 19 72 18 80 21 C88 18 99 19 106 25 C120 31 127 50 123 68 C116 56 109 50 101 51 C96 57 88 57 83 51 C77 58 68 58 62 51 C53 51 44 57 37 68 Z"
              fill={hairColor}
            />
            <circle cx="57" cy="37" r="6" fill={hairHighlight} opacity="0.22" />
            <circle cx="96" cy="34" r="6.5" fill={hairHighlight} opacity="0.22" />
          </g>
        );
      case 'male-bangs':
        return (
          <g>
            <path
              d="M38 69 C36 37 55 21 80 21 C105 21 124 37 122 69 C117 58 111 54 104 59 L97 49 L87 60 L79 49 L70 60 L62 49 L52 59 C46 56 41 60 38 69 Z"
              fill={hairColor}
            />
            <path
              d="M56 34 Q80 28 104 34"
              stroke={hairHighlight}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.45"
              fill="none"
            />
          </g>
        );
      case 'female-long':
        return (
          <g>
            <path
              d="M38 72 C36 36 55 21 80 21 C105 21 124 36 122 72 C117 56 108 48 97 46 C91 56 85 59 80 48 C75 59 69 56 63 46 C52 48 43 56 38 72 Z"
              fill={hairColor}
            />
            <path
              d="M54 35 Q80 28 106 35"
              stroke={hairHighlight}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.55"
              fill="none"
            />
          </g>
        );
      case 'female-bob':
        return (
          <g>
            <path
              d="M35 88 C33 44 52 21 80 21 C108 21 127 44 125 88 C122 102 117 112 111 116 C113 98 115 78 111 58 C102 51 91 50 80 56 C69 50 58 51 49 58 C45 78 47 98 49 116 C43 112 38 102 35 88 Z"
              fill={hairColor}
            />
            <path
              d="M55 34 Q80 28 105 34"
              stroke={hairHighlight}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.55"
              fill="none"
            />
          </g>
        );
      case 'female-ponytail':
      case 'female-buns':
        return (
          <g>
            <path
              d="M38 69 C36 37 55 22 80 22 C105 22 124 37 122 69 C117 55 107 47 95 45 C89 54 83 56 80 46 C77 56 71 54 65 45 C53 47 43 55 38 69 Z"
              fill={hairColor}
            />
            <path
              d="M56 34 Q80 28 104 34"
              stroke={hairHighlight}
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.5"
              fill="none"
            />
          </g>
        );
      case 'female-wavy':
      default:
        return (
          <g>
            <path
              d="M37 74 C35 37 54 21 80 21 C106 21 125 37 123 74 C118 59 108 49 95 46 C87 56 79 56 72 47 C60 51 46 60 37 74 Z"
              fill={hairColor}
            />
            <path
              d="M56 34 Q80 27 104 34"
              stroke={hairHighlight}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.5"
              fill="none"
            />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bg_${uid}`} x1="16" y1="8" x2="144" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="55%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#CCFBF1" />
        </linearGradient>
        <clipPath id={`clip_${uid}`}>
          <circle cx="80" cy="80" r="80" />
        </clipPath>
      </defs>

      <g clipPath={`url(#clip_${uid})`}>
        {/* Soft Lab Backdrop */}
        <rect width="160" height="160" fill={`url(#bg_${uid})`} />
        <circle cx="130" cy="28" r="24" fill="#FFFFFF" opacity="0.45" />
        <circle cx="24" cy="34" r="14" fill="#BFDBFE" opacity="0.35" />

        {/* Back hair layer */}
        {renderBackHair()}

        {/* Shoulders & Inner Outfit */}
        <path
          d="M32 162 C33 130 51 116 80 116 C109 116 127 130 128 162 Z"
          fill={outfitColor}
        />

        {/* Neck */}
        <rect x="70" y="101" width="20" height="22" rx="9" fill={skinShadow} />
        <rect x="71" y="100" width="18" height="18" rx="8" fill={skinTone} />

        {/* Inner outfit collar details */}
        {innerOutfit === 'shirt' ? (
          <g>
            {/* White shirt front placket */}
            <path d="M64 117 L80 144 L96 117 Z" fill="#FFFFFF" />
            {/* Uniform tie / ribbon */}
            {gender === 'male' ? (
              <path d="M76 124 L84 124 L86 154 L80 160 L74 154 Z" fill={outfitDark} />
            ) : (
              <g>
                <path d="M80 126 L68 120 L68 132 Z" fill={outfitDark} />
                <path d="M80 126 L92 120 L92 132 Z" fill={outfitDark} />
                <circle cx="80" cy="126" r="3.5" fill={outfitColor} />
              </g>
            )}
            {/* Shirt collar flaps */}
            <path d="M65 114 L78 124 L69 130 L59 120 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
            <path d="M95 114 L82 124 L91 130 L101 120 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          </g>
        ) : (
          <g>
            {/* Crew-neck T-shirt collar */}
            <path
              d="M62 117 Q80 132 98 117"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M64 117 Q80 129 96 117" fill={skinTone} />
          </g>
        )}

        {/* Optional White Chemistry Lab Coat ("Áo Blouse phòng thí nghiệm") */}
        {hasLabCoat && (
          <g>
            {/* Left & Right Coat Body */}
            <path
              d="M31 162 C32 130 48 116 68 115 L74 162 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1.4"
            />
            <path
              d="M129 162 C128 130 112 116 92 115 L86 162 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1.4"
            />
            {/* Crisp Lab Coat Lapels */}
            <path
              d="M66 114 L76 142 L61 136 L55 123 Z"
              fill="#F8FAFC"
              stroke="#94A3B8"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M94 114 L84 142 L99 136 L105 123 Z"
              fill="#F8FAFC"
              stroke="#94A3B8"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Lab Coat Pocket + Tiny Flask Pen Detail */}
            <rect x="97" y="140" width="16" height="14" rx="2.5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.2" />
            <line x1="103" y1="136" x2="103" y2="142" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="108" y1="135" x2="108" y2="142" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {/* Ears */}
        <circle cx="43" cy="76" r="7.5" fill={skinTone} stroke={skinShadow} strokeWidth="1" />
        <circle cx="117" cy="76" r="7.5" fill={skinTone} stroke={skinShadow} strokeWidth="1" />

        {/* Chibi Head */}
        <path
          d="M44 69 C44 43 60 32 80 32 C100 32 116 43 116 69 C116 93 102 108 80 108 C58 108 44 93 44 69 Z"
          fill={skinTone}
        />

        {/* Subtle Cheek Blush */}
        <ellipse cx="56" cy="84" rx="6" ry="3.2" fill="#FDA4AF" opacity="0.52" />
        <ellipse cx="104" cy="84" rx="6" ry="3.2" fill="#FDA4AF" opacity="0.52" />

        {/* Eyes */}
        {expression === 'happy' ? (
          <g stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none">
            <path d="M56 76 Q62 69 68 76" />
            <path d="M92 76 Q98 69 104 76" />
          </g>
        ) : (
          <g>
            {/* Left Eye */}
            <ellipse cx="62" cy="75" rx="5.5" ry="6.4" fill="#1E293B" />
            <circle cx="60" cy="72.5" r="2" fill="#FFFFFF" />
            <circle cx="63.8" cy="77.2" r="1" fill="#FFFFFF" opacity="0.85" />
            {/* Right Eye */}
            <ellipse cx="98" cy="75" rx="5.5" ry="6.4" fill="#1E293B" />
            <circle cx="96" cy="72.5" r="2" fill="#FFFFFF" />
            <circle cx="99.8" cy="77.2" r="1" fill="#FFFFFF" opacity="0.85" />
            {/* Eyelash accent for female */}
            {gender === 'female' && (
              <g stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round">
                <line x1="56" y1="71" x2="53.5" y2="69" />
                <line x1="104" y1="71" x2="106.5" y2="69" />
              </g>
            )}
          </g>
        )}

        {/* Eyebrows */}
        <path
          d={expression === 'curious' ? 'M55 64 Q62 61 68 64' : 'M55 65 Q62 62 68 65'}
          stroke={hairShadow}
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={expression === 'curious' ? 'M92 62 Q99 58 105 63' : 'M92 65 Q98 62 105 65'}
          stroke={hairShadow}
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Nose */}
        <path d="M79 81 Q81 83.5 79 85" stroke={skinShadow} strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* Mouth */}
        {expression === 'happy' ? (
          <path d="M72 89 Q80 98 88 89 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="1.2" />
        ) : expression === 'curious' ? (
          <path d="M74 91 Q80 94 86 90" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M73 90 Q80 96 87 90" stroke="#9F1239" strokeWidth="2.1" strokeLinecap="round" fill="none" />
        )}

        {/* Front Hair Layer */}
        {renderFrontHair()}
      </g>
    </svg>
  );
};
