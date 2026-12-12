import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Coins,
  Crown,
  Flame,
  Image as ImageIcon,
  Lock,
  Move,
  RotateCcw,
  Save,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  CompanionCategory,
  CompanionDanceStyle,
  CompanionLayerTransform,
  CompanionPetId,
  CompanionStudioTab,
  User,
  UserCompanionData,
} from '../types';
import { apiService } from '../services/api';
import {
  COMPANION_BACKGROUNDS,
  COMPANION_DANCE_OPTIONS,
  COMPANION_ITEM_MAP,
  COMPANION_PETS,
  COMPANION_WARDROBE_ITEMS,
  CompanionBackgroundSpec,
  CompanionPetSpec,
  CompanionWardrobeItem,
  DEFAULT_COMPANION_BACKGROUND_ID,
  DEFAULT_LAYER_TRANSFORMS,
  STARTER_FREE_BACKGROUND_IDS,
  evaluateCompanionMood,
  getCompanionBackgroundSpec,
  getCompanionPetSpec,
  getSpendableCompanionXp,
  normalizeUserCompanionData,
  saveUserCompanionLocal,
} from '../utils/companionSystem';
import { useCompanionVoiceControls } from '../utils/companionAudio';
import { useProcessedCompanionAssets } from '../utils/companionCanvasProcessor';
import { CompanionStage } from './CompanionStage';

interface ProfileCompanionPanelProps {
  currentUser: User;
  onUserUpdated: (updatedUser: User) => void;
}

const TOTAL_WARDROBE_COUNT = COMPANION_WARDROBE_ITEMS.length;
const TOTAL_BACKGROUND_COUNT = COMPANION_BACKGROUNDS.length;

const CATEGORY_TABS: Array<{
  id: CompanionStudioTab;
  label: string;
  mobileLabel: string;
  count: number;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'outfit',
    label: 'Trang phục',
    mobileLabel: 'Trang phục',
    count: COMPANION_WARDROBE_ITEMS.filter((i) => i.category === 'outfit').length,
    icon: Shirt,
  },
  {
    id: 'hat',
    label: 'Mũ & Cài tóc',
    mobileLabel: 'Mũ & Cài',
    count: COMPANION_WARDROBE_ITEMS.filter((i) => i.category === 'hat').length,
    icon: Crown,
  },
  {
    id: 'accessory',
    label: 'Phụ kiện',
    mobileLabel: 'Phụ kiện',
    count: COMPANION_WARDROBE_ITEMS.filter((i) => i.category === 'accessory').length,
    icon: Wand2,
  },
  {
    id: 'background',
    label: 'Phông nền',
    mobileLabel: 'Phông nền (10)',
    count: TOTAL_BACKGROUND_COUNT,
    icon: ImageIcon,
  },
];

export const ProfileCompanionPanel: React.FC<ProfileCompanionPanelProps> = ({
  currentUser,
  onUserUpdated,
}) => {
  const isTeacher = currentUser.role === 'admin';
  const assets = useProcessedCompanionAssets();
  const normalized = useMemo(() => normalizeUserCompanionData(currentUser), [currentUser]);
  const mood = useMemo(() => evaluateCompanionMood(currentUser), [currentUser]);
  const spendableXp = useMemo(() => getSpendableCompanionXp(currentUser), [currentUser]);

  // One-time selection confirmation state
  const [pendingSelectPet, setPendingSelectPet] = useState<CompanionPetSpec | null>(null);
  const [isConfirmingPet, setIsConfirmingPet] = useState(false);

  // Wardrobe & Dressing Studio state
  const [activeCategory, setActiveCategory] = useState<CompanionStudioTab>('outfit');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'owned' | 'locked'>('all');
  const [draftCompanion, setDraftCompanion] = useState<UserCompanionData>(normalized);
  const [hasUnsavedTransforms, setHasUnsavedTransforms] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const { isSpeaking, triggerSpeech } = useCompanionVoiceControls(mood.isTired);
  const [unlockConfirmItem, setUnlockConfirmItem] = useState<CompanionWardrobeItem | null>(null);
  const [unlockConfirmBg, setUnlockConfirmBg] = useState<CompanionBackgroundSpec | null>(null);
  const [isMobileAdjustOpen, setIsMobileAdjustOpen] = useState(false);
  const [isMobileDanceMenuOpen, setIsMobileDanceMenuOpen] = useState(false);
  const mobileDanceMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraftCompanion(normalized);
    setHasUnsavedTransforms(false);
  }, [normalized]);

  useEffect(() => {
    if (!isMobileDanceMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        mobileDanceMenuRef.current &&
        !mobileDanceMenuRef.current.contains(e.target as Node)
      ) {
        setIsMobileDanceMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isMobileDanceMenuOpen]);

  const persistCompanionUpdate = async (nextCompanion: UserCompanionData, toast?: string) => {
    setIsSaving(true);
    setStatusMessage(null);
    const stamped: UserCompanionData = {
      ...nextCompanion,
      updatedAt: new Date().toISOString(),
    };
    try {
      const updatedUser = await apiService.updateUser(currentUser.id, {
        companion: stamped,
      });
      saveUserCompanionLocal(currentUser.id, normalizeUserCompanionData(updatedUser));
      onUserUpdated(updatedUser);
      setHasUnsavedTransforms(false);
      if (toast) {
        setStatusMessage({ type: 'success', text: toast });
      }
    } catch (err: any) {
      const msg = err?.message || 'Không thể lưu thay đổi linh thú.';
      if (msg.includes('Failed to fetch')) {
        const localUser: User = { ...currentUser, companion: stamped };
        saveUserCompanionLocal(currentUser.id, stamped);
        onUserUpdated(localUser);
        setHasUnsavedTransforms(false);
        if (toast) {
          setStatusMessage({ type: 'success', text: toast });
        }
      } else {
        setStatusMessage({ type: 'error', text: msg });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmFirstPet = async () => {
    if (!pendingSelectPet || normalized.petLocked) return;
    setIsConfirmingPet(true);
    const initialCompanion: UserCompanionData = {
      ...normalized,
      petId: pendingSelectPet.id as CompanionPetId,
      petLocked: true,
      selectedAt: new Date().toISOString(),
      backgroundId: normalized.backgroundId || DEFAULT_COMPANION_BACKGROUND_ID,
      danceStyle: 'bounce',
      updatedAt: new Date().toISOString(),
    };
    await persistCompanionUpdate(
      initialCompanion,
      `Đã chọn ${pendingSelectPet.name} làm bạn đồng hành!`
    );
    setPendingSelectPet(null);
    setIsConfirmingPet(false);
  };

  const unlockedSet = useMemo(() => {
    if (isTeacher) {
      return new Set(COMPANION_WARDROBE_ITEMS.map((i) => i.id));
    }
    return new Set(draftCompanion.unlockedItemIds || []);
  }, [isTeacher, draftCompanion.unlockedItemIds]);

  const unlockedBgSet = useMemo(() => {
    if (isTeacher) {
      return new Set(COMPANION_BACKGROUNDS.map((bg) => bg.id));
    }
    return new Set([
      ...STARTER_FREE_BACKGROUND_IDS,
      ...(draftCompanion.unlockedBackgroundIds || []),
    ]);
  }, [isTeacher, draftCompanion.unlockedBackgroundIds]);

  const activeBackground = useMemo(
    () => getCompanionBackgroundSpec(draftCompanion.backgroundId),
    [draftCompanion.backgroundId]
  );

  const getEquippedIdForCategory = (cat: CompanionCategory): string | null => {
    if (cat === 'outfit') return draftCompanion.equipped?.outfitId || null;
    if (cat === 'hat') return draftCompanion.equipped?.hatId || null;
    return draftCompanion.equipped?.accessoryId || null;
  };

  const handleToggleEquipItem = async (item: CompanionWardrobeItem) => {
    if (!unlockedSet.has(item.id)) {
      setUnlockConfirmItem(item);
      return;
    }

    const currentEqId = getEquippedIdForCategory(item.category);
    const nextId = currentEqId === item.id ? null : item.id;

    const nextEquipped = {
      ...draftCompanion.equipped,
      ...(item.category === 'outfit' ? { outfitId: nextId } : {}),
      ...(item.category === 'hat' ? { hatId: nextId } : {}),
      ...(item.category === 'accessory' ? { accessoryId: nextId } : {}),
    };

    const nextState: UserCompanionData = {
      ...draftCompanion,
      equipped: nextEquipped,
    };
    setDraftCompanion(nextState);
    await persistCompanionUpdate(
      nextState,
      nextId ? `Đã mặc ${item.name} cho linh thú.` : `Đã tháo ${item.name}.`
    );
  };

  const handleSelectBackground = async (bg: CompanionBackgroundSpec) => {
    if (!unlockedBgSet.has(bg.id)) {
      setUnlockConfirmBg(bg);
      return;
    }
    if ((draftCompanion.backgroundId || DEFAULT_COMPANION_BACKGROUND_ID) === bg.id) {
      return;
    }
    const nextState: UserCompanionData = {
      ...draftCompanion,
      backgroundId: bg.id,
    };
    setDraftCompanion(nextState);
    await persistCompanionUpdate(nextState, `Đã đổi phông nền "${bg.name}".`);
  };

  const handleUnequipCategory = async (cat: CompanionCategory) => {
    const nextEquipped = {
      ...draftCompanion.equipped,
      ...(cat === 'outfit' ? { outfitId: null } : {}),
      ...(cat === 'hat' ? { hatId: null } : {}),
      ...(cat === 'accessory' ? { accessoryId: null } : {}),
    };
    const nextState: UserCompanionData = {
      ...draftCompanion,
      equipped: nextEquipped,
    };
    setDraftCompanion(nextState);
    await persistCompanionUpdate(nextState);
  };

  const handleConfirmUnlockItem = async () => {
    if (!unlockConfirmItem) return;
    if (!isTeacher && spendableXp < unlockConfirmItem.xpCost) {
      setStatusMessage({
        type: 'error',
        text: `Cần ${unlockConfirmItem.xpCost} XP để mở khóa món này (hiện có ${spendableXp} XP khả dụng).`,
      });
      setUnlockConfirmItem(null);
      return;
    }

    const nextUnlocked = Array.from(
      new Set([...(draftCompanion.unlockedItemIds || []), unlockConfirmItem.id])
    );
    const nextEquipped = {
      ...draftCompanion.equipped,
      ...(unlockConfirmItem.category === 'outfit' ? { outfitId: unlockConfirmItem.id } : {}),
      ...(unlockConfirmItem.category === 'hat' ? { hatId: unlockConfirmItem.id } : {}),
      ...(unlockConfirmItem.category === 'accessory'
        ? { accessoryId: unlockConfirmItem.id }
        : {}),
    };
    const nextState: UserCompanionData = {
      ...draftCompanion,
      unlockedItemIds: nextUnlocked,
      spentXp: isTeacher ? 0 : (draftCompanion.spentXp || 0) + unlockConfirmItem.xpCost,
      equipped: nextEquipped,
    };
    const unlockedName = unlockConfirmItem.name;
    setUnlockConfirmItem(null);
    setDraftCompanion(nextState);
    await persistCompanionUpdate(nextState, `Đã mở khóa và mặc ${unlockedName}!`);
  };

  const handleConfirmUnlockBackground = async () => {
    if (!unlockConfirmBg) return;
    if (!isTeacher && spendableXp < unlockConfirmBg.xpCost) {
      setStatusMessage({
        type: 'error',
        text: `Cần ${unlockConfirmBg.xpCost} XP để mở khóa phông nền này (hiện có ${spendableXp} XP khả dụng).`,
      });
      setUnlockConfirmBg(null);
      return;
    }

    const nextUnlockedBgs = Array.from(
      new Set([
        ...STARTER_FREE_BACKGROUND_IDS,
        ...(draftCompanion.unlockedBackgroundIds || []),
        unlockConfirmBg.id,
      ])
    );
    const nextState: UserCompanionData = {
      ...draftCompanion,
      unlockedBackgroundIds: nextUnlockedBgs,
      backgroundId: unlockConfirmBg.id,
      spentXp: isTeacher ? 0 : (draftCompanion.spentXp || 0) + unlockConfirmBg.xpCost,
    };
    const unlockedName = unlockConfirmBg.name;
    setUnlockConfirmBg(null);
    setDraftCompanion(nextState);
    await persistCompanionUpdate(nextState, `Đã mở khóa và áp dụng phông nền "${unlockedName}"!`);
  };

  const handleChangeDanceStyle = async (style: CompanionDanceStyle) => {
    const nextState: UserCompanionData = {
      ...draftCompanion,
      danceStyle: style,
    };
    setDraftCompanion(nextState);
    await persistCompanionUpdate(nextState);
  };

  const activeTransformCategory: CompanionCategory =
    activeCategory === 'background' ? 'outfit' : activeCategory;

  const activeTransform: CompanionLayerTransform =
    draftCompanion.transforms?.[activeTransformCategory] ||
    DEFAULT_LAYER_TRANSFORMS[activeTransformCategory];

  const handleAdjustTransform = (patch: Partial<CompanionLayerTransform>) => {
    const updatedLayer: CompanionLayerTransform = {
      ...activeTransform,
      ...patch,
    };
    setDraftCompanion((prev) => ({
      ...prev,
      transforms: {
        ...prev.transforms,
        [activeTransformCategory]: updatedLayer,
      },
    }));
    setHasUnsavedTransforms(true);
  };

  const handleResetActiveTransform = () => {
    handleAdjustTransform({ ...DEFAULT_LAYER_TRANSFORMS[activeTransformCategory] });
  };

  const handleSaveStudio = async () => {
    await persistCompanionUpdate(draftCompanion, 'Đã lưu phối đồ & vị trí trang phục!');
  };

  const visibleItems = useMemo(() => {
    if (activeCategory === 'background') return [];
    return COMPANION_WARDROBE_ITEMS.filter((item) => {
      if (item.category !== activeCategory) return false;
      const owned = unlockedSet.has(item.id);
      if (ownershipFilter === 'owned') return owned;
      if (ownershipFilter === 'locked') return !owned;
      return true;
    });
  }, [activeCategory, ownershipFilter, unlockedSet]);

  const visibleBackgrounds = useMemo(() => {
    if (activeCategory !== 'background') return [];
    return COMPANION_BACKGROUNDS.filter((bg) => {
      const owned = unlockedBgSet.has(bg.id);
      if (ownershipFilter === 'owned') return owned;
      if (ownershipFilter === 'locked') return !owned;
      return true;
    });
  }, [activeCategory, ownershipFilter, unlockedBgSet]);

  const activePetSpec = getCompanionPetSpec(draftCompanion.petId);

  // ================= VIEW 1: ONE-TIME PET SELECTION =================
  if (!normalized.petLocked || !activePetSpec) {
    return (
      <section id="companion-section" className="p-4 sm:p-6 md:p-8 lab-card space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2563EB] uppercase tracking-wider">
              <Flame className="w-4 h-4 text-[#F97316]" />
              <span>Linh thú đồng hành</span>
            </div>
            <h3 className="text-xl font-black text-[#1E293B] mt-1">
              Chọn Linh Thú Ngọn Lửa Đầu Tiên
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              {isTeacher
                ? `Thầy/Cô được chọn miễn phí 1 trong 4 linh thú làm bạn đồng hành và mở khóa sẵn toàn bộ ${TOTAL_WARDROBE_COUNT} món trang phục cùng ${TOTAL_BACKGROUND_COUNT} phông nền.`
                : 'Chọn miễn phí 1 trong 4 linh thú ngọn lửa làm bạn đồng hành suốt quá trình học tập. Lưu ý: Chỉ chọn 1 lần duy nhất.'}
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs font-bold self-start">
            Chỉ chọn 1 lần duy nhất
          </span>
        </div>

        {statusMessage && (
          <div
            className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E]'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            <span>{statusMessage.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPANION_PETS.map((pet) => {
            const imgSrc = assets.pets[pet.id] || pet.assetUrl;
            return (
              <div
                key={pet.id}
                className={`p-4 rounded-2xl border ${pet.borderClass} bg-white flex flex-col items-center text-center justify-between gap-3 lab-card-hover`}
              >
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <div
                    className="companion-aura-pulse absolute inset-1 rounded-full pointer-events-none"
                    style={{ background: pet.auraGradient }}
                  />
                  <img
                    src={imgSrc}
                    alt={pet.name}
                    className="companion-anim-bounce w-32 h-32 object-contain relative z-10 drop-shadow-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${pet.badgeBgClass} ${pet.badgeTextClass}`}
                  >
                    {pet.colorLabel}
                  </span>
                  <h4 className="text-base font-black text-[#1E293B]">{pet.name}</h4>
                  <p className="text-xs text-[#64748B] leading-relaxed">{pet.tagline}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setPendingSelectPet(pet)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm md:text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 md:w-3.5 md:h-3.5" />
                  <span>Chọn {pet.name}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* One-time Confirmation Modal */}
        {pendingSelectPet && (
          <div
            className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-w-md w-full p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={assets.pets[pendingSelectPet.id] || pendingSelectPet.assetUrl}
                    alt={pendingSelectPet.name}
                    className="w-16 h-16 object-contain shrink-0"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#2563EB]">Xác nhận bạn đồng hành</div>
                    <h4 className="text-lg font-black text-[#1E293B]">{pendingSelectPet.name}</h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingSelectPet(null)}
                  className="min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                  aria-label="Đóng"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-semibold text-[#78350F] leading-relaxed">
                {isTeacher ? 'Thầy' : 'Cậu'} chắc chắn muốn chọn{' '}
                <span className="font-black">{pendingSelectPet.name}</span> làm bạn đồng hành chứ?
                Lưu ý: Chỉ được chọn 1 lần duy nhất và không thể đổi lại!
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isConfirmingPet}
                  onClick={() => setPendingSelectPet(null)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#475569] hover:bg-slate-50 cursor-pointer"
                >
                  Xem lại
                </button>
                <button
                  type="button"
                  disabled={isConfirmingPet}
                  onClick={() => void handleConfirmFirstPet()}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Check className="w-4 h-4" />
                  <span>{isConfirmingPet ? 'Đang xác nhận...' : 'Chắc chắn chọn'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  // ================= VIEW 2: DRESSING ROOM & WARDROBE =================
  const currentOutfitItem = draftCompanion.equipped?.outfitId
    ? COMPANION_ITEM_MAP[draftCompanion.equipped.outfitId]
    : null;
  const currentHatItem = draftCompanion.equipped?.hatId
    ? COMPANION_ITEM_MAP[draftCompanion.equipped.hatId]
    : null;
  const currentAccItem = draftCompanion.equipped?.accessoryId
    ? COMPANION_ITEM_MAP[draftCompanion.equipped.accessoryId]
    : null;

  const equippedSlots = [
    { cat: 'outfit' as const, label: 'Trang phục', shortLabel: 'Trang phục', item: currentOutfitItem },
    { cat: 'hat' as const, label: 'Mũ & Cài tóc', shortLabel: 'Mũ & Cài', item: currentHatItem },
    { cat: 'accessory' as const, label: 'Phụ kiện', shortLabel: 'Phụ kiện', item: currentAccItem },
  ];

  const activeDanceOption =
    COMPANION_DANCE_OPTIONS.find((opt) => opt.id === (draftCompanion.danceStyle || 'bounce')) ||
    COMPANION_DANCE_OPTIONS[0];

  const activeTransformLabel =
    CATEGORY_TABS.find((t) => t.id === activeTransformCategory)?.label || 'Trang phục';

  return (
    <section id="companion-section" className="p-3 sm:p-5 xl:p-6 lab-card space-y-3 md:space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 md:gap-3 border-b border-[#E2E8F0] pb-3 md:pb-3.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Flame className="w-4 h-4 text-[#F97316]" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
              Linh thú của tôi
            </span>
            <span className="text-xs font-bold text-[#64748B]">· {activePetSpec.name}</span>
          </div>
          <h3 className="text-base sm:text-xl font-black text-[#1E293B] mt-0.5">
            Phòng Thay Đồ &amp; Tủ Trang Phục
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isTeacher ? (
            <div className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F] text-xs font-bold flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-[#D97706]" />
              <span>
                Giáo viên: Mở {TOTAL_WARDROBE_COUNT}/{TOTAL_WARDROBE_COUNT} món · {TOTAL_BACKGROUND_COUNT}/{TOTAL_BACKGROUND_COUNT} nền
              </span>
            </div>
          ) : (
            <div className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F] text-xs font-bold flex items-center gap-2 tabular-nums">
              <Coins className="w-4 h-4 text-[#D97706]" />
              <span>
                XP khả dụng: <strong className="text-sm font-black">{spendableXp}</strong>
              </span>
              <span className="text-[11px] text-[#92400E]/80 font-semibold">
                ({unlockedSet.size}/{TOTAL_WARDROBE_COUNT} món · {unlockedBgSet.size}/{TOTAL_BACKGROUND_COUNT} nền)
              </span>
            </div>
          )}
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E]'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ==================== MOBILE LAYOUT (< 768px): FULL-WIDTH 1:1 SQUARE PREVIEW ==================== */}
      <div className="md:hidden space-y-3">
        {/* Khung xem trước Linh thú tỉ lệ vuông 1:1 trọn vẹn phông nền (không chữ/nhãn/nút che ảnh) */}
        <div
          className="w-full max-w-[420px] mx-auto aspect-square rounded-2xl border border-[#CBD5E1]/90 relative overflow-hidden flex items-end justify-center pb-[3%] shadow-xs"
          style={{
            backgroundImage: `url("${activeBackground.imageUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <CompanionStage
            companion={draftCompanion}
            isTired={mood.isTired}
            isSpeaking={isSpeaking}
            onPetClick={triggerSpeech}
            size="studio"
          />
        </div>

        {/* Hàng điều khiển gọn ngay dưới khung 1:1: Chọn Điệu nhảy + Căn chỉnh */}
        <div className="flex items-center justify-between gap-2">
          <div className="relative" ref={mobileDanceMenuRef}>
            <button
              type="button"
              onClick={() => setIsMobileDanceMenuOpen((v) => !v)}
              aria-expanded={isMobileDanceMenuOpen}
              className="min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] bg-white text-[#1E293B] text-sm font-bold inline-flex items-center gap-1.5 shadow-2xs whitespace-nowrap cursor-pointer"
            >
              <span>{activeDanceOption.label}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] transition-transform ${
                  isMobileDanceMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isMobileDanceMenuOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-44 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-1.5 z-30 space-y-1">
                {COMPANION_DANCE_OPTIONS.map((opt) => {
                  const active = (draftCompanion.danceStyle || 'bounce') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setIsMobileDanceMenuOpen(false);
                        void handleChangeDanceStyle(opt.id);
                      }}
                      className={`w-full min-h-[44px] px-3 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'text-[#334155] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="w-4 h-4 text-[#2563EB]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileAdjustOpen((v) => !v)}
            aria-expanded={isMobileAdjustOpen}
            className={`relative min-h-[44px] px-3 rounded-xl border text-sm font-bold inline-flex items-center gap-1.5 shadow-2xs whitespace-nowrap transition-colors cursor-pointer ${
              isMobileAdjustOpen
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white border-[#E2E8F0] text-[#1E293B]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>{isMobileAdjustOpen ? 'Đóng chỉnh' : 'Căn chỉnh'}</span>
            {hasUnsavedTransforms && !isMobileAdjustOpen && (
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            )}
          </button>
        </div>

        {/* Thanh điều khiển Căn chỉnh thu gọn */}
        {isMobileAdjustOpen && (
          <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#BFDBFE] shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#1E293B] min-w-0">
                <Move className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span className="truncate">Chỉnh: {activeTransformLabel}</span>
              </div>
              <button
                type="button"
                onClick={handleResetActiveTransform}
                className="min-h-[36px] px-2.5 rounded-lg text-sm font-bold text-[#64748B] hover:text-[#1E293B] hover:bg-slate-200/60 inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mặc định</span>
              </button>
            </div>

            <div className="space-y-1.5 text-xs font-semibold text-[#475569]">
              <label className="flex items-center gap-2.5">
                <span className="w-20 shrink-0">Kích thước</span>
                <input
                  type="range"
                  min={0.5}
                  max={1.45}
                  step={0.05}
                  value={activeTransform.scale}
                  onChange={(e) => handleAdjustTransform({ scale: Number(e.target.value) })}
                  className="flex-1 accent-[#2563EB] cursor-pointer"
                />
                <span className="w-12 text-right font-bold text-[#1E293B] tabular-nums shrink-0">
                  {Math.round(activeTransform.scale * 100)}%
                </span>
              </label>

              <label className="flex items-center gap-2.5">
                <span className="w-20 shrink-0">Trái / Phải</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={activeTransform.offsetX}
                  onChange={(e) => handleAdjustTransform({ offsetX: Number(e.target.value) })}
                  className="flex-1 accent-[#2563EB] cursor-pointer"
                />
                <span className="w-12 text-right font-bold text-[#1E293B] tabular-nums shrink-0">
                  {activeTransform.offsetX > 0 ? `+${activeTransform.offsetX}` : activeTransform.offsetX}
                </span>
              </label>

              <label className="flex items-center gap-2.5">
                <span className="w-20 shrink-0">Lên / Xuống</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={activeTransform.offsetY}
                  onChange={(e) => handleAdjustTransform({ offsetY: Number(e.target.value) })}
                  className="flex-1 accent-[#2563EB] cursor-pointer"
                />
                <span className="w-12 text-right font-bold text-[#1E293B] tabular-nums shrink-0">
                  {activeTransform.offsetY > 0 ? `+${activeTransform.offsetY}` : activeTransform.offsetY}
                </span>
              </label>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveStudio()}
                className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  hasUnsavedTransforms
                    ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm'
                    : 'bg-white border border-[#BFDBFE] text-[#1D4ED8]'
                }`}
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Đang lưu...' : 'Lưu vị trí'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsMobileAdjustOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] font-bold text-sm cursor-pointer"
              >
                Xong
              </button>
            </div>
          </div>
        )}

        {/* 3 Lớp đang phối: 3 thẻ chip nằm ngang 1 hàng có nút × tháo nhanh */}
        <div className="grid grid-cols-3 gap-1.5">
          {equippedSlots.map((slot) => {
            const isSelectedSlot = activeCategory === slot.cat;
            return (
              <div
                key={slot.cat}
                className={`min-h-[44px] rounded-xl border flex items-center justify-between pl-2 pr-1 py-1 gap-1 transition-colors ${
                  isSelectedSlot
                    ? 'bg-[#EFF6FF] border-[#2563EB]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveCategory(slot.cat)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div className="text-[10px] font-bold uppercase text-[#64748B] leading-none truncate">
                    {slot.shortLabel}
                  </div>
                  <div className="text-xs font-extrabold text-[#1E293B] truncate mt-0.5">
                    {slot.item ? slot.item.name : 'Chưa mặc'}
                  </div>
                </button>
                {slot.item && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleUnequipCategory(slot.cat);
                    }}
                    aria-label={`Tháo ${slot.item.name}`}
                    className="w-7 h-8 rounded-lg text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Thanh 4 tab danh mục dính gọn khi cuộn danh sách đồ bên dưới */}
        <div className="sticky top-14 z-20 -mx-3 px-3 py-2 bg-white/95 backdrop-blur-md border-y border-[#E2E8F0] shadow-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`min-h-[44px] px-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.mobileLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lưới vật phẩm / phông nền 3 cột trên điện thoại */}
        <div className="space-y-3">
          {!isTeacher && (
            <div className="grid grid-cols-3 gap-1.5 bg-[#F8FAFC] border border-[#E2E8F0] p-1 rounded-2xl">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'owned', label: 'Đã có' },
                  { id: 'locked', label: 'Chưa mở' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOwnershipFilter(f.id)}
                  className={`min-h-[44px] px-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    ownershipFilter === f.id
                      ? 'bg-white text-[#1D4ED8] shadow-xs border border-[#BFDBFE]'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {activeCategory === 'background' ? (
            visibleBackgrounds.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center text-sm font-semibold text-[#64748B]">
                Chưa có phông nền nào trong bộ lọc này.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {visibleBackgrounds.map((bg) => {
                  const owned = unlockedBgSet.has(bg.id);
                  const active = activeBackground.id === bg.id;
                  const canAfford = isTeacher || spendableXp >= bg.xpCost;

                  return (
                    <button
                      key={bg.id}
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleSelectBackground(bg)}
                      className={`p-2 rounded-2xl border text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20'
                          : owned
                          ? 'bg-white border-[#E2E8F0]'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="relative aspect-square w-full rounded-xl border border-[#E2E8F0]/70 overflow-hidden bg-slate-100">
                        <img
                          src={bg.imageUrl}
                          alt={bg.name}
                          loading="lazy"
                          className={`w-full h-full object-cover ${!owned ? 'opacity-75' : ''}`}
                        />

                        {active && (
                          <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold flex items-center gap-0.5 shadow-xs">
                            <Check className="w-2.5 h-2.5" /> Chọn
                          </span>
                        )}

                        {!owned && (
                          <span className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 w-full">
                        <div className="text-[13px] font-bold text-[#1E293B] line-clamp-2 leading-tight min-h-[34px]">
                          {bg.name}
                        </div>
                        {owned ? (
                          <div
                            className={`min-h-[28px] px-1.5 py-1 rounded-lg text-sm font-extrabold text-center whitespace-nowrap ${
                              active
                                ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                                : 'bg-[#F0FDFA] text-[#0D9488]'
                            }`}
                          >
                            {active
                              ? 'Đang dùng'
                              : isTeacher
                              ? 'Đã mở'
                              : bg.isStarterFree
                              ? 'Miễn phí'
                              : 'Đã có'}
                          </div>
                        ) : (
                          <div
                            className={`min-h-[28px] px-1.5 py-1 rounded-lg text-sm font-extrabold flex items-center justify-center gap-1 whitespace-nowrap tabular-nums ${
                              canAfford
                                ? 'bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309]'
                                : 'bg-slate-200/70 text-slate-600'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5 shrink-0" />
                            <span>{bg.xpCost} XP</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : !assets.ready ? (
            <div className="p-8 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center text-sm font-semibold text-[#64748B]">
              Đang tách nền và chuẩn bị {TOTAL_WARDROBE_COUNT} món trang phục...
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center text-sm font-semibold text-[#64748B]">
              Chưa có món nào trong bộ lọc này.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {visibleItems.map((item) => {
                const owned = unlockedSet.has(item.id);
                const equipped = getEquippedIdForCategory(item.category) === item.id;
                const thumbSrc = assets.items[item.id];
                const canAfford = isTeacher || spendableXp >= item.xpCost;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleToggleEquipItem(item)}
                    className={`p-2 rounded-2xl border text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
                      equipped
                        ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20'
                        : owned
                        ? 'bg-white border-[#E2E8F0]'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-xl bg-gradient-to-br from-[#F8FAFC] to-[#EEF2FF] border border-[#E2E8F0]/70 flex items-center justify-center p-1.5 overflow-hidden">
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt={item.name}
                          className={`w-full h-full object-contain ${!owned ? 'opacity-75' : ''}`}
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />
                      )}

                      {equipped && (
                        <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> Mặc
                        </span>
                      )}

                      {!owned && (
                        <span className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                          <Lock className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 w-full">
                      <div className="text-[13px] font-bold text-[#1E293B] line-clamp-2 leading-tight min-h-[34px]">
                        {item.name}
                      </div>
                      {owned ? (
                        <div
                          className={`min-h-[28px] px-1.5 py-1 rounded-lg text-sm font-extrabold text-center whitespace-nowrap ${
                            equipped
                              ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                              : 'bg-[#F0FDFA] text-[#0D9488]'
                          }`}
                        >
                          {equipped
                            ? 'Tháo'
                            : isTeacher
                            ? 'Đã mở'
                            : item.isStarterFree
                            ? 'Miễn phí'
                            : 'Đã có'}
                        </div>
                      ) : (
                        <div
                          className={`min-h-[28px] px-1.5 py-1 rounded-lg text-sm font-extrabold flex items-center justify-center gap-1 whitespace-nowrap tabular-nums ${
                            canAfford
                              ? 'bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309]'
                              : 'bg-slate-200/70 text-slate-600'
                          }`}
                        >
                          <Coins className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.xpCost} XP</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ==================== DESKTOP 3-COLUMN STUDIO (>= 768px): KHUNG VUÔNG 1:1 RỘNG + 2 CỘT ĐIỀU KHIỂN GỌN ==================== */}
      <div className="hidden md:grid md:grid-cols-[280px_170px_minmax(0,1fr)] lg:grid-cols-[270px_164px_minmax(0,1fr)] xl:grid-cols-[345px_182px_minmax(0,1fr)] 2xl:grid-cols-[372px_192px_minmax(0,1fr)] gap-3 items-start">
        {/* CỘT 1 (Bên trái): Khung vuông 1:1 chuẩn 100% phông nền 3D (không nhãn chữ/nút loa) + Điệu nhảy */}
        <div className="space-y-3 md:sticky md:top-4">
          <div
            className="aspect-square w-full rounded-2xl border border-[#CBD5E1]/90 relative overflow-hidden flex items-end justify-center pb-[3%] shadow-xs"
            style={{
              backgroundImage: `url("${activeBackground.imageUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <CompanionStage
              companion={draftCompanion}
              isTired={mood.isTired}
              isSpeaking={isSpeaking}
              onPetClick={triggerSpeech}
              size="studio"
            />
          </div>

          {/* Dance Animation Selector right under the 1:1 square stage */}
          <div className="p-2.5 xl:p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <div className="text-[11px] font-extrabold text-[#1E293B] flex items-center justify-between gap-1">
              <span>Điệu nhảy liên tục</span>
              {isSaving && <span className="text-[10px] text-[#2563EB]">Đang lưu...</span>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COMPANION_DANCE_OPTIONS.map((opt) => {
                const active = (draftCompanion.danceStyle || 'bounce') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => void handleChangeDanceStyle(opt.id)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                        : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#93C5FD]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* CỘT 2 (Ở giữa - thu gọn chiều ngang): 3 Lớp đang phối + Bảng 3 thanh trượt */}
        <div className="space-y-2.5 md:sticky md:top-4">
          <div className="p-2.5 xl:p-3 rounded-2xl bg-white border border-[#E2E8F0] space-y-1.5">
            <div className="text-[11px] font-extrabold text-[#1E293B]">
              3 Lớp đang phối
            </div>
            <div className="space-y-1.5 text-xs">
              {[
                { cat: 'outfit' as const, label: 'Trang phục', item: currentOutfitItem },
                { cat: 'hat' as const, label: 'Mũ & Cài tóc', item: currentHatItem },
                { cat: 'accessory' as const, label: 'Phụ kiện', item: currentAccItem },
              ].map((slot) => (
                <div
                  key={slot.cat}
                  onClick={() => setActiveCategory(slot.cat)}
                  className={`p-1.5 xl:p-2 rounded-xl border flex items-center justify-between gap-1 cursor-pointer transition-colors ${
                    activeCategory === slot.cat
                      ? 'bg-[#EFF6FF] border-[#93C5FD]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[9px] font-bold uppercase text-[#64748B]">
                      {slot.label}
                    </div>
                    <div className="text-[11px] font-bold text-[#1E293B] truncate">
                      {slot.item ? slot.item.name : 'Chưa mặc'}
                    </div>
                  </div>
                  {slot.item && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleUnequipCategory(slot.cat);
                      }}
                      className="min-h-[26px] px-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Tháo
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="p-2.5 xl:p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#1E293B] min-w-0">
                <Move className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="truncate">{activeTransformLabel}</span>
              </div>
              <button
                type="button"
                onClick={handleResetActiveTransform}
                className="text-[10px] font-bold text-[#64748B] hover:text-[#1E293B] inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                title="Khôi phục mặc định"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            {activeCategory === 'background' && (
              <div className="px-2 py-1 rounded-lg bg-white border border-[#E2E8F0] text-[10px] font-semibold text-[#64748B] leading-snug truncate">
                {activeBackground.name}
              </div>
            )}

            <div className="space-y-1.5 text-[11px] font-semibold text-[#475569]">
              <label className="block">
                <div className="flex justify-between mb-0.5">
                  <span>Kích thước</span>
                  <span className="font-bold text-[#1E293B] tabular-nums">
                    {Math.round(activeTransform.scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.45}
                  step={0.05}
                  value={activeTransform.scale}
                  onChange={(e) => handleAdjustTransform({ scale: Number(e.target.value) })}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </label>

              <label className="block">
                <div className="flex justify-between mb-0.5">
                  <span>Trái / Phải</span>
                  <span className="font-bold text-[#1E293B] tabular-nums">
                    {activeTransform.offsetX > 0 ? `+${activeTransform.offsetX}` : activeTransform.offsetX}
                  </span>
                </div>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={activeTransform.offsetX}
                  onChange={(e) => handleAdjustTransform({ offsetX: Number(e.target.value) })}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </label>

              <label className="block">
                <div className="flex justify-between mb-0.5">
                  <span>Lên / Xuống</span>
                  <span className="font-bold text-[#1E293B] tabular-nums">
                    {activeTransform.offsetY > 0 ? `+${activeTransform.offsetY}` : activeTransform.offsetY}
                  </span>
                </div>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={activeTransform.offsetY}
                  onChange={(e) => handleAdjustTransform({ offsetY: Number(e.target.value) })}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSaveStudio()}
              className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer ${
                hasUnsavedTransforms
                  ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm'
                  : 'bg-white border border-[#CBD5E1] text-[#1E293B] hover:bg-slate-50'
              }`}
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{hasUnsavedTransforms ? 'Lưu vị trí' : 'Lưu phối đồ'}</span>
            </button>
          </div>
        </div>

        {/* CỘT 3 (Bên phải - thu gọn gọn gàng): Tủ trang phục, 10 Phông nền & Cửa hàng */}
        <div className="p-2.5 xl:p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5 min-w-0">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id)}
                    className={`min-h-[34px] px-2 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                        : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#93C5FD]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                    <span
                      className={`px-1 py-0.5 rounded-md text-[10px] ${
                        active ? 'bg-white/20 text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {!isTeacher && (
              <div className="inline-flex items-center gap-1 bg-white border border-[#E2E8F0] p-1 rounded-xl text-[11px] font-bold">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'owned', label: 'Đã có' },
                    { id: 'locked', label: 'Chưa mở' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOwnershipFilter(f.id)}
                    className={`min-h-[28px] px-2 rounded-lg transition-colors cursor-pointer ${
                      ownershipFilter === f.id
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-[#64748B] hover:text-[#1E293B]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeCategory === 'background' ? (
            visibleBackgrounds.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-[#CBD5E1] bg-white text-center text-xs font-semibold text-[#64748B]">
                Chưa có phông nền nào trong bộ lọc này.
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-2 max-h-[430px] xl:max-h-[470px] overflow-y-auto pr-1">
                {visibleBackgrounds.map((bg) => {
                  const owned = unlockedBgSet.has(bg.id);
                  const active = activeBackground.id === bg.id;
                  const canAfford = isTeacher || spendableXp >= bg.xpCost;

                  return (
                    <button
                      key={bg.id}
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleSelectBackground(bg)}
                      className={`group p-2 rounded-2xl border text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20'
                          : owned
                          ? 'bg-white border-[#E2E8F0] hover:border-[#93C5FD]'
                          : 'bg-slate-50 border-slate-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="relative aspect-square w-full rounded-xl border border-[#E2E8F0]/70 overflow-hidden bg-slate-100">
                        <img
                          src={bg.imageUrl}
                          alt={bg.name}
                          loading="lazy"
                          className={`w-full h-full object-cover transition-transform group-hover:scale-105 ${
                            !owned ? 'opacity-70' : ''
                          }`}
                        />

                        {active && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold flex items-center gap-0.5 shadow-xs">
                            <Check className="w-2.5 h-2.5" /> Đang dùng
                          </span>
                        )}

                        {!owned && (
                          <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <div className="text-[11px] font-bold text-[#1E293B] line-clamp-2 leading-snug min-h-[30px]">
                          {bg.name}
                        </div>
                        {owned ? (
                          <div className="text-[10px] font-extrabold text-[#0D9488]">
                            {active
                              ? 'Đang áp dụng'
                              : isTeacher
                              ? 'Đã mở sẵn'
                              : bg.isStarterFree
                              ? 'Miễn phí'
                              : 'Đã sở hữu'}
                          </div>
                        ) : (
                          <div
                            className={`text-[10px] font-extrabold flex items-center gap-1 ${
                              canAfford ? 'text-[#B45309]' : 'text-slate-500'
                            }`}
                          >
                            <Coins className="w-3 h-3 shrink-0" />
                            <span>{bg.xpCost} XP</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : !assets.ready ? (
            <div className="p-8 rounded-2xl border border-dashed border-[#CBD5E1] bg-white text-center text-xs font-semibold text-[#64748B]">
              Đang tách nền và chuẩn bị {TOTAL_WARDROBE_COUNT} món trang phục...
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-[#CBD5E1] bg-white text-center text-xs font-semibold text-[#64748B]">
              Chưa có món nào trong bộ lọc này.
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-2 max-h-[430px] xl:max-h-[470px] overflow-y-auto pr-1">
              {visibleItems.map((item) => {
                const owned = unlockedSet.has(item.id);
                const equipped = getEquippedIdForCategory(item.category) === item.id;
                const thumbSrc = assets.items[item.id];
                const canAfford = isTeacher || spendableXp >= item.xpCost;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleToggleEquipItem(item)}
                    className={`group p-2 rounded-2xl border text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
                      equipped
                        ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20'
                        : owned
                        ? 'bg-white border-[#E2E8F0] hover:border-[#93C5FD]'
                        : 'bg-slate-50 border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-xl bg-gradient-to-br from-[#F8FAFC] to-[#EEF2FF] border border-[#E2E8F0]/70 flex items-center justify-center p-1.5 overflow-hidden">
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt={item.name}
                          className={`w-full h-full object-contain transition-transform group-hover:scale-105 ${
                            !owned ? 'opacity-70' : ''
                          }`}
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-200 animate-pulse" />
                      )}

                      {equipped && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> Mặc
                        </span>
                      )}

                      {!owned && (
                        <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                          <Lock className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-[11px] font-bold text-[#1E293B] line-clamp-2 leading-snug min-h-[30px]">
                        {item.name}
                      </div>
                      {owned ? (
                        <div className="text-[10px] font-extrabold text-[#0D9488]">
                          {equipped
                            ? 'Chạm để tháo'
                            : isTeacher
                            ? 'Đã mở sẵn'
                            : item.isStarterFree
                            ? 'Miễn phí'
                            : 'Đã sở hữu'}
                        </div>
                      ) : (
                        <div
                          className={`text-[10px] font-extrabold flex items-center gap-1 ${
                            canAfford ? 'text-[#B45309]' : 'text-slate-500'
                          }`}
                        >
                          <Coins className="w-3 h-3 shrink-0" />
                          <span>{item.xpCost} XP</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Student XP Unlock Item Confirmation Modal */}
      {unlockConfirmItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center p-2 shrink-0">
                  {assets.items[unlockConfirmItem.id] && (
                    <img
                      src={assets.items[unlockConfirmItem.id]}
                      alt={unlockConfirmItem.name}
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#2563EB]">Mở khóa trang phục</div>
                  <h4 className="text-base font-black text-[#1E293B]">{unlockConfirmItem.name}</h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUnlockConfirmItem(null)}
                className="min-w-[36px] min-h-[36px] rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {spendableXp >= unlockConfirmItem.xpCost ? (
              <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#78350F] space-y-1">
                <div>
                  Giá mở khóa: <strong>{unlockConfirmItem.xpCost} XP</strong>
                </div>
                <div>
                  XP khả dụng sau khi mở:{' '}
                  <strong>{spendableXp - unlockConfirmItem.xpCost} XP</strong> (Tổng XP vẫn giữ nguyên)
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                Cần <strong>{unlockConfirmItem.xpCost} XP</strong> để mở khóa món này. Hiện tại
                em có <strong>{spendableXp} XP</strong> khả dụng — hãy hoàn thành thêm bài luyện tập
                để tích lũy nhé!
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setUnlockConfirmItem(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-sm md:text-xs font-bold text-[#475569] hover:bg-slate-50 cursor-pointer"
              >
                Đóng
              </button>
              {spendableXp >= unlockConfirmItem.xpCost && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleConfirmUnlockItem()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm md:text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 md:w-3.5 md:h-3.5" />
                  <span>Mở khóa & Mặc ngay</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student XP Unlock Background Confirmation Modal */}
      {unlockConfirmBg && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden shrink-0">
                  <img
                    src={unlockConfirmBg.imageUrl}
                    alt={unlockConfirmBg.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#2563EB]">Mở khóa phông nền 3D</div>
                  <h4 className="text-base font-black text-[#1E293B]">{unlockConfirmBg.name}</h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUnlockConfirmBg(null)}
                className="min-w-[36px] min-h-[36px] rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {spendableXp >= unlockConfirmBg.xpCost ? (
              <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#78350F] space-y-1">
                <div>
                  Giá mở khóa: <strong>{unlockConfirmBg.xpCost} XP</strong>
                </div>
                <div>
                  XP khả dụng sau khi mở:{' '}
                  <strong>{spendableXp - unlockConfirmBg.xpCost} XP</strong> (Tổng XP vẫn giữ nguyên)
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                Cần <strong>{unlockConfirmBg.xpCost} XP</strong> để mở khóa phông nền này. Hiện tại
                em có <strong>{spendableXp} XP</strong> khả dụng — hãy hoàn thành thêm bài luyện tập
                để tích lũy nhé!
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setUnlockConfirmBg(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-sm md:text-xs font-bold text-[#475569] hover:bg-slate-50 cursor-pointer"
              >
                Đóng
              </button>
              {spendableXp >= unlockConfirmBg.xpCost && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleConfirmUnlockBackground()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm md:text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 md:w-3.5 md:h-3.5" />
                  <span>Mở khóa & Dùng ngay</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
