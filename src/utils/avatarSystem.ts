import {
  AvatarFrameLevel,
  ChibiAvatarConfig,
  PublicTeacherSummary,
  TeacherPresenceStatus,
  User,
  UserAvatarData,
} from '../types';

export const AVATAR_FRAME_ASSETS: Record<1 | 2 | 3, string> = {
  1: '/assets/aistudio/Khung_avatar_h_a_h_c_ng_c_lam-1_fc650fed.png',
  2: '/assets/aistudio/Khung_avatar_h_a_h_c_sapphire-2_8c7109dd.png',
  3: '/assets/aistudio/Khung_avatar_benzen_v_ng_t_m-3_6e213a1c.png',
};

export interface AvatarFrameTierInfo {
  level: 1 | 2 | 3;
  name: string;
  badgeTitle: string;
  description: string;
  unlockConditionLabel: string;
  xpTarget: number;
  lessonsTarget: number;
  assetUrl: string;
  accentColor: string;
  softBgClass: string;
  borderClass: string;
  textClass: string;
}

export const AVATAR_FRAME_TIERS: AvatarFrameTierInfo[] = [
  {
    level: 1,
    name: 'Khung Ngọc Lam',
    badgeTitle: 'Cấp 1 · Khởi đầu',
    description: 'Mở khóa mặc định cho mọi học sinh bước vào phòng thí nghiệm Hóa học 11.',
    unlockConditionLabel: 'Mở khóa mặc định cho tất cả học sinh',
    xpTarget: 0,
    lessonsTarget: 0,
    assetUrl: AVATAR_FRAME_ASSETS[1],
    accentColor: '#0D9488',
    softBgClass: 'bg-[#F0FDFA]',
    borderClass: 'border-[#99F6E4]',
    textClass: 'text-[#0F766E]',
  },
  {
    level: 2,
    name: 'Khung Sapphire',
    badgeTitle: 'Cấp 2 · Bứt phá',
    description: 'Dành cho học sinh tích cực rèn luyện và tích lũy kiến thức nền tảng.',
    unlockConditionLabel: 'Đạt 300 XP hoặc hoàn thành 3 bài học',
    xpTarget: 300,
    lessonsTarget: 3,
    assetUrl: AVATAR_FRAME_ASSETS[2],
    accentColor: '#2563EB',
    softBgClass: 'bg-[#EFF6FF]',
    borderClass: 'border-[#BFDBFE]',
    textClass: 'text-[#1D4ED8]',
  },
  {
    level: 3,
    name: 'Khung Benzen Vàng-Tím',
    badgeTitle: 'Cấp 3 · Chinh phục',
    description: 'Biểu tượng vinh dự dành cho nhà hóa học trẻ xuất sắc chinh phục Hóa 11.',
    unlockConditionLabel: 'Đạt 800 XP hoặc hoàn thành 8 bài học',
    xpTarget: 800,
    lessonsTarget: 8,
    assetUrl: AVATAR_FRAME_ASSETS[3],
    accentColor: '#9333EA',
    softBgClass: 'bg-[#FAF5FF]',
    borderClass: 'border-[#E9D5FF]',
    textClass: 'text-[#7E22CE]',
  },
];

export interface FrameUnlockEvaluation {
  level: 1 | 2 | 3;
  unlocked: boolean;
  progressPct: number;
  progressText: string;
  tier: AvatarFrameTierInfo;
}

export function evaluateAvatarFrameUnlocks(
  user?: Pick<User, 'role' | 'xp' | 'completedLessons' | 'avatarConfig'> | null
): {
  unlockedLevels: number[];
  evaluations: FrameUnlockEvaluation[];
} {
  const isAdmin = user?.role === 'admin';
  const xp = Math.max(0, Number(user?.xp || 0));
  const lessonsCount = Array.isArray(user?.completedLessons) ? user.completedLessons.length : 0;
  const persistedUnlocked = Array.isArray(user?.avatarConfig?.unlockedFrames)
    ? user.avatarConfig.unlockedFrames
    : [];

  const evaluations: FrameUnlockEvaluation[] = AVATAR_FRAME_TIERS.map((tier) => {
    if (isAdmin || tier.level === 1 || persistedUnlocked.includes(tier.level)) {
      return {
        level: tier.level,
        unlocked: true,
        progressPct: 100,
        progressText: tier.level === 1 ? 'Đã mở mặc định' : 'Đã mở khóa',
        tier,
      };
    }

    const meetsXp = xp >= tier.xpTarget;
    const meetsLessons = lessonsCount >= tier.lessonsTarget;
    const unlocked = meetsXp || meetsLessons;

    const xpPct = tier.xpTarget > 0 ? Math.min(100, Math.round((xp / tier.xpTarget) * 100)) : 100;
    const lessonPct =
      tier.lessonsTarget > 0 ? Math.min(100, Math.round((lessonsCount / tier.lessonsTarget) * 100)) : 100;
    const progressPct = unlocked ? 100 : Math.max(xpPct, lessonPct);

    const progressText = unlocked
      ? 'Đã đủ điều kiện mở khóa'
      : `Hiện có ${xp}/${tier.xpTarget} XP · ${lessonsCount}/${tier.lessonsTarget} bài`;

    return {
      level: tier.level,
      unlocked,
      progressPct,
      progressText,
      tier,
    };
  });

  const unlockedLevels = evaluations.filter((e) => e.unlocked).map((e) => e.level);
  return { unlockedLevels, evaluations };
}

export interface TeacherStatusMeta {
  value: TeacherPresenceStatus;
  label: string;
  shortLabel: string;
  dotColorClass: string;
  pillClass: string;
}

export const TEACHER_STATUS_OPTIONS: TeacherStatusMeta[] = [
  {
    value: 'online',
    label: 'Đang trực tuyến',
    shortLabel: 'Trực tuyến',
    dotColorClass: 'bg-emerald-500',
    pillClass: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  },
  {
    value: 'ready_to_help',
    label: 'Sẵn sàng giải đáp',
    shortLabel: 'Sẵn sàng giải đáp',
    dotColorClass: 'bg-[#2563EB]',
    pillClass: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  },
  {
    value: 'grading',
    label: 'Đang chấm bài',
    shortLabel: 'Đang chấm bài',
    dotColorClass: 'bg-[#D97706]',
    pillClass: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  },
];

export function getTeacherStatusMeta(status?: TeacherPresenceStatus | null): TeacherStatusMeta {
  return (
    TEACHER_STATUS_OPTIONS.find((opt) => opt.value === status) || TEACHER_STATUS_OPTIONS[0]
  );
}

export interface ChibiHairOption {
  id: string;
  label: string;
}

export const CHIBI_HAIR_STYLES: Record<'male' | 'female', ChibiHairOption[]> = {
  male: [
    { id: 'male-neat', label: 'Tóc ngắn gọn' },
    { id: 'male-parted', label: 'Tóc rẽ ngôi' },
    { id: 'male-spiky', label: 'Tóc vuốt năng động' },
    { id: 'male-curly', label: 'Tóc xoăn nhẹ' },
    { id: 'male-bangs', label: 'Tóc mái thư sinh' },
  ],
  female: [
    { id: 'female-long', label: 'Tóc dài suôn mượt' },
    { id: 'female-bob', label: 'Tóc bob năng động' },
    { id: 'female-ponytail', label: 'Đuôi ngựa cột cao' },
    { id: 'female-buns', label: 'Tóc búi hai bên' },
    { id: 'female-wavy', label: 'Tóc uốn gợn sóng' },
  ],
};

export interface ChibiColorOption {
  id: string;
  label: string;
  hex: string;
}

export const CHIBI_HAIR_COLORS: ChibiColorOption[] = [
  { id: 'black', label: 'Đen tự nhiên', hex: '#1E293B' },
  { id: 'chestnut', label: 'Nâu hạt dẻ', hex: '#6B3E26' },
  { id: 'caramel', label: 'Nâu mật ong', hex: '#B46B34' },
  { id: 'navy', label: 'Xanh dương đậm', hex: '#1E40AF' },
  { id: 'teal', label: 'Xanh ngọc hóa học', hex: '#0F766E' },
  { id: 'violet', label: 'Tím khói', hex: '#6D28D9' },
  { id: 'burgundy', label: 'Đỏ rượu vang', hex: '#9F1239' },
  { id: 'silver', label: 'Bạch kim ánh bạc', hex: '#94A3B8' },
];

export const CHIBI_SKIN_TONES: ChibiColorOption[] = [
  { id: 'porcelain', label: 'Sáng hồng', hex: '#FDE2D2' },
  { id: 'warm', label: 'Tự nhiên', hex: '#F6CCA8' },
  { id: 'golden', label: 'Vàng ấm', hex: '#EAB88C' },
  { id: 'tan', label: 'Rám nắng', hex: '#C68A5B' },
];

export const CHIBI_OUTFIT_COLORS: ChibiColorOption[] = [
  { id: 'blue', label: 'Xanh đồng phục', hex: '#2563EB' },
  { id: 'teal', label: 'Xanh ngọc', hex: '#0D9488' },
  { id: 'indigo', label: 'Xanh chàm', hex: '#4338CA' },
  { id: 'rose', label: 'Hồng san hô', hex: '#E11D48' },
  { id: 'amber', label: 'Vàng hổ phách', hex: '#D97706' },
];

export function getDefaultChibiConfig(gender: 'male' | 'female' = 'male'): ChibiAvatarConfig {
  return {
    gender,
    hairStyle: gender === 'male' ? 'male-neat' : 'female-long',
    hairColor: '#1E293B',
    innerOutfit: 'shirt',
    outfitColor: '#2563EB',
    hasLabCoat: true,
    skinTone: '#FDE2D2',
    expression: 'smile',
  };
}

export function generateRandomChibiConfig(): ChibiAvatarConfig {
  const gender: 'male' | 'female' = Math.random() < 0.5 ? 'male' : 'female';
  const styles = CHIBI_HAIR_STYLES[gender];
  const pickStyle = styles[Math.floor(Math.random() * styles.length)].id;
  const pickColor = CHIBI_HAIR_COLORS[Math.floor(Math.random() * CHIBI_HAIR_COLORS.length)].hex;
  const pickSkin = CHIBI_SKIN_TONES[Math.floor(Math.random() * CHIBI_SKIN_TONES.length)].hex;
  const pickOutfitColor =
    CHIBI_OUTFIT_COLORS[Math.floor(Math.random() * CHIBI_OUTFIT_COLORS.length)].hex;
  const innerOutfit: 'shirt' | 'tshirt' = Math.random() < 0.55 ? 'shirt' : 'tshirt';
  const expressions: Array<'smile' | 'happy' | 'curious'> = ['smile', 'happy', 'curious'];
  const expression = expressions[Math.floor(Math.random() * expressions.length)];

  return {
    gender,
    hairStyle: pickStyle,
    hairColor: pickColor,
    innerOutfit,
    outfitColor: pickOutfitColor,
    hasLabCoat: Math.random() < 0.72,
    skinTone: pickSkin,
    expression,
  };
}

export function normalizeUserAvatarData(
  user?: Pick<User, 'role' | 'avatarUrl' | 'avatarConfig' | 'xp' | 'completedLessons'> | null
): UserAvatarData {
  const isAdmin = user?.role === 'admin';
  const { unlockedLevels } = evaluateAvatarFrameUnlocks(user);
  const raw = user?.avatarConfig;

  let mode = raw?.mode;
  const uploaded = raw?.uploadedImageDataUrl || user?.avatarUrl;
  if (!mode) {
    if (uploaded) mode = 'upload';
    else if (raw?.chibi) mode = 'chibi';
    else mode = 'initials';
  }

  // Teachers never use student tier frames unless explicitly desired (default 0 for teachers)
  let frameLevel: AvatarFrameLevel = isAdmin ? 0 : 1;
  if (!isAdmin) {
    const requested = raw?.frameLevel;
    if (requested === 0) {
      frameLevel = 0;
    } else if (
      (requested === 1 || requested === 2 || requested === 3) &&
      unlockedLevels.includes(requested)
    ) {
      frameLevel = requested;
    } else {
      frameLevel = 1;
    }
  }

  return {
    mode,
    ...(uploaded ? { uploadedImageDataUrl: uploaded } : {}),
    ...(raw?.chibi ? { chibi: raw.chibi } : {}),
    frameLevel,
    unlockedFrames: unlockedLevels,
    updatedAt: raw?.updatedAt,
  };
}

export function extractAvatarInitials(fullName?: string): string {
  const clean = (fullName || '').trim();
  if (!clean) return 'HS';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const first = parts[parts.length - 2][0] || '';
  const last = parts[parts.length - 1][0] || '';
  return (first + last).toUpperCase() || clean.charAt(0).toUpperCase();
}

export function isValidAvatarImageDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!value.startsWith('data:image/')) return false;
  // Cap around ~320KB text payload (~230KB binary) to protect db.json and localStorage quota
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value) && value.length <= 360_000;
}

export async function compressCroppedAvatarImage(params: {
  imageElement: HTMLImageElement;
  cropXPercent: number; // -50 to 50 offset
  cropYPercent: number; // -50 to 50 offset
  zoom: number; // 1 to 3
  outputSize?: number; // default 256
}): Promise<string> {
  const { imageElement, cropXPercent, cropYPercent, zoom, outputSize = 256 } = params;
  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, outputSize, outputSize);

  const natW = imageElement.naturalWidth || imageElement.width;
  const natH = imageElement.naturalHeight || imageElement.height;
  if (!natW || !natH) {
    throw new Error('Không đọc được kích thước ảnh.');
  }

  // Cover scale so the shortest edge fills the square viewport at zoom = 1
  const baseScale = Math.max(outputSize / natW, outputSize / natH);
  const effectiveScale = baseScale * Math.max(1, Math.min(3.5, zoom));
  const drawW = natW * effectiveScale;
  const drawH = natH * effectiveScale;

  // Center + pan offset
  const maxShiftX = Math.max(0, (drawW - outputSize) / 2);
  const maxShiftY = Math.max(0, (drawH - outputSize) / 2);
  const centerX = outputSize / 2 + (cropXPercent / 50) * maxShiftX;
  const centerY = outputSize / 2 + (cropYPercent / 50) * maxShiftY;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(imageElement, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);

  const qualities = [0.86, 0.76, 0.65, 0.55];
  for (const q of qualities) {
    const dataUrl = canvas.toDataURL('image/jpeg', q);
    if (dataUrl.length <= 140_000) {
      return dataUrl;
    }
  }
  return canvas.toDataURL('image/jpeg', 0.5);
}

// ================= LocalStorage Persistence & Celebration Helpers =================

const LOCAL_AVATAR_PREFIX = 'chem_user_avatar_v1_';
const LOCAL_FRAME_ACK_PREFIX = 'chem_frame_unlocked_ack_v1_';
const LOCAL_TEACHER_PUBLIC_KEY = 'chem_teacher_public_summary_v1';

export interface StoredLocalAvatarPayload {
  avatarUrl?: string;
  avatarConfig?: UserAvatarData;
  teacherStatus?: TeacherPresenceStatus;
  updatedAt: string;
}

export function saveUserAvatarLocal(
  userId: string,
  payload: Omit<StoredLocalAvatarPayload, 'updatedAt'>
): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    const record: StoredLocalAvatarPayload = {
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(`${LOCAL_AVATAR_PREFIX}${userId}`, JSON.stringify(record));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function loadUserAvatarLocal(userId: string): StoredLocalAvatarPayload | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const raw = localStorage.getItem(`${LOCAL_AVATAR_PREFIX}${userId}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function mergeUserWithLocalAvatar(user: User): User {
  const local = loadUserAvatarLocal(user.id);
  const merged: User = { ...user };
  if (local) {
    const serverUpdated = Date.parse(user.avatarConfig?.updatedAt || '') || 0;
    const localUpdated = Date.parse(local.updatedAt || '') || 0;
    if (!user.avatarConfig && local.avatarConfig) {
      merged.avatarConfig = local.avatarConfig;
      if (local.avatarUrl) merged.avatarUrl = local.avatarUrl;
    } else if (localUpdated > serverUpdated && local.avatarConfig) {
      merged.avatarConfig = local.avatarConfig;
      if (local.avatarUrl !== undefined) merged.avatarUrl = local.avatarUrl;
    }
    if (!merged.teacherStatus && local.teacherStatus) {
      merged.teacherStatus = local.teacherStatus;
    }
  }
  merged.avatarConfig = normalizeUserAvatarData(merged);
  if (merged.avatarConfig.mode === 'upload' && merged.avatarConfig.uploadedImageDataUrl) {
    merged.avatarUrl = merged.avatarConfig.uploadedImageDataUrl;
  }
  return merged;
}

export function saveTeacherPublicLocal(summary: PublicTeacherSummary): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_TEACHER_PUBLIC_KEY, JSON.stringify(summary));
  } catch {
    // Ignore
  }
}

export function loadTeacherPublicLocal(): PublicTeacherSummary | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_TEACHER_PUBLIC_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getFrameCelebrationAckedLocal(userId: string): number[] {
  if (typeof window === 'undefined' || !userId) return [1];
  try {
    const raw = localStorage.getItem(`${LOCAL_FRAME_ACK_PREFIX}${userId}`);
    if (!raw) return [1];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [1];
  } catch {
    return [1];
  }
}

export function markFrameCelebrationAckedLocal(userId: string, unlockedLevels: number[]): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    const existing = new Set(getFrameCelebrationAckedLocal(userId));
    for (const lvl of unlockedLevels) existing.add(lvl);
    localStorage.setItem(`${LOCAL_FRAME_ACK_PREFIX}${userId}`, JSON.stringify(Array.from(existing)));
  } catch {
    // Ignore
  }
}
