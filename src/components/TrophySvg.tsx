import React, { useId } from 'react';
import { UserAvatarData, UserRole } from '../types';
import { UserAvatar } from './UserAvatar';

export type TrophyTier = 1 | 2 | 3 | 'empty';

interface TrophySvgProps {
  tier: TrophyTier;
  size?: number;
  className?: string;
}

const PALETTES: Record<
  1 | 2 | 3,
  { light: string; mid: string; dark: string; rim: string; baseDark: string }
> = {
  // Metallic Gold (#D4AF37)
  1: {
    light: '#F8E391',
    mid: '#D4AF37',
    dark: '#9F7B16',
    rim: '#FCEEB0',
    baseDark: '#7C5D0E',
  },
  // Metallic Silver (#A7AFBC)
  2: {
    light: '#E3E8F0',
    mid: '#A7AFBC',
    dark: '#6D7684',
    rim: '#F3F6FA',
    baseDark: '#525B68',
  },
  // Metallic Bronze (#B87333)
  3: {
    light: '#E5A970',
    mid: '#B87333',
    dark: '#804A1A',
    rim: '#F3C79B',
    baseDark: '#5E3410',
  },
};

export const TrophySvg: React.FC<TrophySvgProps> = ({
  tier,
  size = 36,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  if (tier === 'empty') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M19 13H45V25C45 33.284 39.18 40 32 40C24.82 40 19 33.284 19 25V13Z"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M19 17H11.5C11.5 24.5 14.5 29.5 19.5 30.5"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M45 17H52.5C52.5 24.5 49.5 29.5 44.5 30.5"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M32 40V49" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M22 52C22 50.343 23.343 49 25 49H39C40.657 49 42 50.343 42 52V54H22V52Z"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  const p = PALETTES[tier];
  const cupGradId = `trophy-cup-${tier}-${uid}`;
  const baseGradId = `trophy-base-${tier}-${uid}`;
  const handleGradId = `trophy-handle-${tier}-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={cupGradId} x1="16" y1="10" x2="48" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="48%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
        <linearGradient id={handleGradId} x1="10" y1="16" x2="54" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
        <linearGradient id={baseGradId} x1="20" y1="46" x2="44" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="55%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.baseDark} />
        </linearGradient>
      </defs>

      {/* Left & Right handles */}
      <path
        d="M19 16H11.5C11.5 24 14.5 29.5 20.5 31"
        stroke={`url(#${handleGradId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 16H52.5C52.5 24 49.5 29.5 43.5 31"
        stroke={`url(#${handleGradId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Cup body */}
      <path
        d="M18.5 12.5C18.5 11.672 19.172 11 20 11H44C44.828 11 45.5 11.672 45.5 12.5V24.5C45.5 33.06 39.456 40 32 40C24.544 40 18.5 33.06 18.5 24.5V12.5Z"
        fill={`url(#${cupGradId})`}
        stroke={p.dark}
        strokeWidth="1.2"
      />

      {/* Subtle metallic vertical highlight */}
      <path
        d="M23.5 15V24.5C23.5 29.5 25.8 33.8 29 35.8"
        stroke={p.rim}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />

      {/* Top rim */}
      <rect
        x="17"
        y="9.5"
        width="30"
        height="3.2"
        rx="1.6"
        fill={p.rim}
        stroke={p.mid}
        strokeWidth="0.9"
      />

      {/* Stem */}
      <path
        d="M28.5 39.5H35.5L36.5 48H27.5L28.5 39.5Z"
        fill={`url(#${baseGradId})`}
      />

      {/* Pedestal base */}
      <path
        d="M21 51C21 49.343 22.343 48 24 48H40C41.657 48 43 49.343 43 51V54.5C43 55.328 42.328 56 41.5 56H22.5C21.672 56 21 55.328 21 54.5V51Z"
        fill={`url(#${baseGradId})`}
        stroke={p.baseDark}
        strokeWidth="1.1"
      />

      {/* Crisp rank numeral centered on cup */}
      <text
        x="32"
        y="28.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {tier}
      </text>
    </svg>
  );
};

interface StudentAvatarProps {
  fullName: string;
  avatarUrl?: string;
  avatarConfig?: UserAvatarData;
  role?: UserRole;
  tier?: 1 | 2 | 3 | null;
  size?: 'sm' | 'md' | 'lg';
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  fullName,
  avatarUrl,
  avatarConfig,
  role = 'student',
  tier = null,
  size = 'md',
}) => {
  const ringClass =
    tier === 1
      ? 'ring-2 ring-[#D4AF37] bg-[#FDF4D7]'
      : tier === 2
      ? 'ring-2 ring-[#A7AFBC] bg-[#EEF1F6]'
      : tier === 3
      ? 'ring-2 ring-[#B87333] bg-[#FBECE0]'
      : 'ring-1 ring-blue-200 bg-blue-50';

  const mappedSize = size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md';

  return (
    <UserAvatar
      fullName={fullName}
      role={role}
      avatarUrl={avatarUrl}
      avatarConfig={avatarConfig}
      size={mappedSize}
      ringAccentClass={ringClass}
      showVerifiedTeacherBadge={role === 'admin'}
    />
  );
};
