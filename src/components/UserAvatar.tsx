import React from 'react';
import { Atom } from 'lucide-react';
import {
  AvatarFrameLevel,
  TeacherPresenceStatus,
  UserAvatarData,
  UserRole,
} from '../types';
import {
  AVATAR_FRAME_ASSETS,
  extractAvatarInitials,
  getTeacherStatusMeta,
} from '../utils/avatarSystem';
import { ChibiChemistryAvatar } from './ChibiChemistryAvatar';

export type UserAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface UserAvatarProps {
  fullName?: string;
  role?: UserRole;
  avatarUrl?: string;
  avatarConfig?: UserAvatarData | null;
  teacherStatus?: TeacherPresenceStatus | null;
  frameOverride?: AvatarFrameLevel;
  size?: UserAvatarSize;
  showVerifiedTeacherBadge?: boolean;
  showTeacherStatusDot?: boolean;
  ringAccentClass?: string;
  className?: string;
}

const SIZE_MAP: Record<
  UserAvatarSize,
  {
    outer: string;
    text: string;
    badgeBox: string;
    badgeIcon: string;
    dot: string;
  }
> = {
  xs: {
    outer: 'w-8 h-8',
    text: 'text-[10px]',
    badgeBox: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5',
    badgeIcon: 'w-2 h-2',
    dot: 'w-2.5 h-2.5 -top-0.5 -right-0.5',
  },
  sm: {
    outer: 'w-10 h-10',
    text: 'text-xs',
    badgeBox: 'w-4 h-4 -bottom-0.5 -right-0.5',
    badgeIcon: 'w-2.5 h-2.5',
    dot: 'w-2.5 h-2.5 top-0 right-0',
  },
  md: {
    outer: 'w-12 h-12',
    text: 'text-sm',
    badgeBox: 'w-5 h-5 -bottom-0.5 -right-0.5',
    badgeIcon: 'w-3 h-3',
    dot: 'w-3 h-3 top-0 right-0',
  },
  lg: {
    outer: 'w-16 h-16',
    text: 'text-lg',
    badgeBox: 'w-6 h-6 -bottom-0.5 -right-0.5',
    badgeIcon: 'w-3.5 h-3.5',
    dot: 'w-3.5 h-3.5 top-0.5 right-0.5',
  },
  xl: {
    outer: 'w-24 h-24',
    text: 'text-2xl',
    badgeBox: 'w-7 h-7 bottom-0 right-0',
    badgeIcon: 'w-4 h-4',
    dot: 'w-4 h-4 top-1 right-1',
  },
  '2xl': {
    outer: 'w-32 h-32',
    text: 'text-3xl',
    badgeBox: 'w-8 h-8 bottom-0.5 right-0.5',
    badgeIcon: 'w-4.5 h-4.5',
    dot: 'w-4.5 h-4.5 top-1.5 right-1.5',
  },
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  fullName = 'Học sinh',
  role = 'student',
  avatarUrl,
  avatarConfig,
  teacherStatus,
  frameOverride,
  size = 'md',
  showVerifiedTeacherBadge = true,
  showTeacherStatusDot = false,
  ringAccentClass,
  className = '',
}) => {
  const dims = SIZE_MAP[size];
  const isTeacher = role === 'admin';

  // Determine frame level (students use frame 1..3 when equipped; teachers don't wear student rank frames)
  const rawFrame: AvatarFrameLevel =
    frameOverride !== undefined
      ? frameOverride
      : isTeacher
      ? 0
      : avatarConfig?.frameLevel ?? 1;
  const activeFrame: 1 | 2 | 3 | 0 =
    rawFrame === 1 || rawFrame === 2 || rawFrame === 3 ? rawFrame : 0;

  // Match inner circular avatar scale strictly to each frame's transparent inner aperture
  const innerCircleScaleClass =
    activeFrame === 3
      ? 'w-[73%] h-[73%]'
      : activeFrame === 1 || activeFrame === 2
      ? 'w-[80%] h-[80%]'
      : 'w-full h-full';

  const resolvedPhoto =
    avatarConfig?.mode === 'upload'
      ? avatarConfig.uploadedImageDataUrl || avatarUrl
      : avatarConfig?.mode === 'chibi'
      ? undefined
      : avatarUrl;

  const isChibi = avatarConfig?.mode === 'chibi' && Boolean(avatarConfig.chibi);
  const statusMeta = isTeacher && teacherStatus ? getTeacherStatusMeta(teacherStatus) : null;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${dims.outer} ${className}`}
    >
      {/* Inner Circular Avatar Container */}
      <div
        className={`${innerCircleScaleClass} rounded-full overflow-hidden flex items-center justify-center relative z-0 ${
          activeFrame === 0
            ? ringAccentClass ||
              (isTeacher
                ? 'ring-2 ring-[#F59E0B]/70 bg-gradient-to-tr from-[#1D4ED8] to-[#0D9488]'
                : 'ring-1 ring-[#BFDBFE] bg-gradient-to-tr from-[#2563EB] to-[#0D9488]')
            : 'bg-white'
        }`}
      >
        {resolvedPhoto ? (
          <img
            src={resolvedPhoto}
            alt={`Ảnh đại diện của ${fullName}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : isChibi && avatarConfig?.chibi ? (
          <ChibiChemistryAvatar config={avatarConfig.chibi} className="w-full h-full" />
        ) : (
          <span
            className={`w-full h-full flex items-center justify-center font-extrabold text-white bg-gradient-to-tr ${
              isTeacher ? 'from-[#1D4ED8] to-[#0D9488]' : 'from-[#2563EB] to-[#0D9488]'
            } ${dims.text}`}
          >
            {extractAvatarInitials(fullName)}
          </span>
        )}
      </div>

      {/* Transparent Frame PNG Overlay (higher z-index, pointer-events: none) */}
      {activeFrame !== 0 && (
        <img
          src={AVATAR_FRAME_ASSETS[activeFrame]}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-10"
        />
      )}

      {/* Teacher Verified Badge (bottom-right atom emblem) */}
      {isTeacher && showVerifiedTeacherBadge && (
        <span
          title="Giáo viên đã xác thực"
          aria-label="Giáo viên đã xác thực"
          className={`absolute ${dims.badgeBox} rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white ring-2 ring-white shadow-sm flex items-center justify-center z-20 pointer-events-none`}
        >
          <Atom className={dims.badgeIcon} />
        </span>
      )}

      {/* Optional Teacher Quick Status Dot (top-right when requested) */}
      {isTeacher && showTeacherStatusDot && statusMeta && (
        <span
          title={statusMeta.label}
          className={`absolute ${dims.dot} rounded-full ${statusMeta.dotColorClass} ring-2 ring-white z-20 pointer-events-none`}
        />
      )}
    </div>
  );
};
