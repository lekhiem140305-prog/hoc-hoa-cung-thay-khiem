import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Coins,
  Crown,
  Flame,
  Lock,
  Move,
  RotateCcw,
  Save,
  Shirt,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  CompanionCategory,
  CompanionDanceStyle,
  CompanionLayerTransform,
  CompanionPetId,
  User,
  UserCompanionData,
} from '../types';
import { apiService } from '../services/api';
import {
  COMPANION_DANCE_OPTIONS,
  COMPANION_ITEM_MAP,
  COMPANION_PETS,
  COMPANION_WARDROBE_ITEMS,
  CompanionPetSpec,
  CompanionWardrobeItem,
  DEFAULT_LAYER_TRANSFORMS,
  evaluateCompanionMood,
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

const CATEGORY_TABS: Array<{
  id: CompanionCategory;
  label: string;
  count: number;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'outfit',
    label: 'Trang phục',
    count: COMPANION_WARDROBE_ITEMS.filter((i) => i.category === 'outfit').length,
    icon: Shirt,
  },
  {
    id: 'hat',
    label: 'Mũ & Cài tóc',
    count: COMPANION_WARDROBE_ITEMS.filter((i) => i.category === 'hat').length,
    icon: Crown,
  },
  {
    id: 'accessory',
    label: 'Phụ kiện',
    count: COMPANION_WARDROBE_ITEMS.filter((i) => i.category === 'accessory').length,
    icon: Wand2,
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
  const [activeCategory, setActiveCategory] = useState<CompanionCategory>('outfit');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'owned' | 'locked'>('all');
  const [draftCompanion, setDraftCompanion] = useState<UserCompanionData>(normalized);
  const [hasUnsavedTransforms, setHasUnsavedTransforms] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const { speechText, soundEnabled, isSpeaking, toggleSound, triggerSpeech } =
    useCompanionVoiceControls(mood.isTired);
  const [unlockConfirmItem, setUnlockConfirmItem] = useState<CompanionWardrobeItem | null>(null);

  useEffect(() => {
    setDraftCompanion(normalized);
    setHasUnsavedTransforms(false);
  }, [normalized]);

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
      // Keep local fallback only when network fails and it isn't an explicit server validation rejection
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

  const handleChangeDanceStyle = async (style: CompanionDanceStyle) => {
    const nextState: UserCompanionData = {
      ...draftCompanion,
      danceStyle: style,
    };
    setDraftCompanion(nextState);
    await persistCompanionUpdate(nextState);
  };

  const activeTransform: CompanionLayerTransform =
    draftCompanion.transforms?.[activeCategory] || DEFAULT_LAYER_TRANSFORMS[activeCategory];

  const handleAdjustTransform = (patch: Partial<CompanionLayerTransform>) => {
    const updatedLayer: CompanionLayerTransform = {
      ...activeTransform,
      ...patch,
    };
    setDraftCompanion((prev) => ({
      ...prev,
      transforms: {
        ...prev.transforms,
        [activeCategory]: updatedLayer,
      },
    }));
    setHasUnsavedTransforms(true);
  };

  const handleResetActiveTransform = () => {
    handleAdjustTransform({ ...DEFAULT_LAYER_TRANSFORMS[activeCategory] });
  };

  const handleSaveStudio = async () => {
    await persistCompanionUpdate(draftCompanion, 'Đã lưu phối đồ & vị trí trang phục!');
  };

  const visibleItems = useMemo(() => {
    return COMPANION_WARDROBE_ITEMS.filter((item) => {
      if (item.category !== activeCategory) return false;
      const owned = unlockedSet.has(item.id);
      if (ownershipFilter === 'owned') return owned;
      if (ownershipFilter === 'locked') return !owned;
      return true;
    });
  }, [activeCategory, ownershipFilter, unlockedSet]);

  const activePetSpec = getCompanionPetSpec(draftCompanion.petId);

  // ================= VIEW 1: ONE-TIME PET SELECTION =================
  if (!normalized.petLocked || !activePetSpec) {
    return (
      <section id="companion-section" className="p-6 md:p-8 lab-card space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2563EB] uppercase tracking-wider">
              <Flame className="w-4 h-4 text-[#F97316]" />
              <span>Linh thú đồng hành</span>
            </div>
            <h3 className="text-xl font-black text-[#1E293B] mt-1">
              Chọn Linh Thú Ngọn Lửa Đầu Tiên
            </h3>
            <p className="text-xs text-[#64748B] mt-1">
              {isTeacher
                ? `Thầy/Cô được chọn miễn phí 1 trong 4 linh thú làm bạn đồng hành và mở khóa sẵn toàn bộ ${TOTAL_WARDROBE_COUNT} món trang phục.`
                : 'Chọn miễn phí 1 trong 4 linh thú ngọn lửa làm bạn đồng hành suốt quá trình học tập. Lưu ý: Chỉ chọn 1 lần duy nhất.'}
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs font-bold self-start">
            Chỉ chọn 1 lần duy nhất
          </span>
        </div>

        {statusMessage && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 ${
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
                  <p className="text-[11px] text-[#64748B] leading-relaxed">{pet.tagline}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setPendingSelectPet(pet)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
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

  return (
    <section id="companion-section" className="p-4 sm:p-5 xl:p-6 lab-card space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#F97316]" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
              Linh thú của tôi
            </span>
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${activePetSpec.badgeBgClass} ${activePetSpec.badgeTextClass}`}
            >
              {activePetSpec.name}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-[#1E293B] mt-0.5">
            Phòng Thay Đồ &amp; Tủ Trang Phục
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Chạm vào trang phục để mặc thử ngay, kéo thanh chỉnh vị trí ngay bên cạnh và chọn điệu nhảy yêu thích.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isTeacher ? (
            <div className="px-3.5 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F] text-xs font-bold flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-[#D97706]" />
              <span>
                Giáo viên: Mở khóa {TOTAL_WARDROBE_COUNT}/{TOTAL_WARDROBE_COUNT} món
              </span>
            </div>
          ) : (
            <div className="px-3.5 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F] text-xs font-bold flex items-center gap-2">
              <Coins className="w-4 h-4 text-[#D97706]" />
              <span>
                XP khả dụng: <strong className="text-sm font-black">{spendableXp}</strong>
              </span>
              <span className="text-[11px] text-[#92400E]/80 font-semibold">
                (Đã sở hữu {unlockedSet.size}/{TOTAL_WARDROBE_COUNT})
              </span>
            </div>
          )}
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E]'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3-Column Horizontal Dressing Studio */}
      <div className="grid grid-cols-1 md:grid-cols-[205px_200px_minmax(0,1fr)] lg:grid-cols-[205px_195px_minmax(0,1fr)] xl:grid-cols-[270px_255px_minmax(0,1fr)] 2xl:grid-cols-[295px_275px_minmax(0,1fr)] gap-3.5 xl:gap-4 items-start">
        {/* CỘT 1 (Bên trái): Khung Linh thú cố định + Hàng nút điệu nhảy bên dưới */}
        <div className="space-y-3 md:sticky md:top-4">
          <div
            className={`p-3.5 xl:p-4 rounded-2xl border flex flex-col items-center justify-center text-center relative overflow-hidden ${
              mood.isTired
                ? 'bg-gradient-to-b from-slate-100 to-slate-50 border-slate-200'
                : 'bg-gradient-to-b from-[#EFF6FF] via-white to-[#F0FDFA] border-[#DBEAFE]'
            }`}
          >
            <div className="w-full flex flex-wrap items-center justify-between gap-1 mb-2">
              <span
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                  mood.isTired
                    ? 'bg-slate-200 text-slate-700'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {mood.isTired ? 'Đang uể oải' : 'Tràn năng lượng'}
              </span>
              <span className="text-[10px] font-semibold text-[#64748B]">
                Chạm vào bé
              </span>
            </div>

            <CompanionStage
              companion={draftCompanion}
              isTired={mood.isTired}
              isSpeaking={isSpeaking}
              soundEnabled={soundEnabled}
              onToggleSound={toggleSound}
              speechText={speechText}
              onPetClick={triggerSpeech}
              size="lg"
            />

            {mood.isTired && (
              <p className="mt-2 text-[11px] font-semibold text-slate-600 leading-snug">
                {mood.reasonText}
              </p>
            )}
          </div>

          {/* Dance Animation Selector right under the pet */}
          <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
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
                    className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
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

        {/* CỘT 2 (Ở giữa - NGAY CẠNH linh thú): 3 Lớp đang phối + Chỉnh vị trí & Kích thước */}
        <div className="space-y-3 md:sticky md:top-4">
          {/* Equipped 3-Layer Summary */}
          <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-2">
            <div className="text-xs font-extrabold text-[#1E293B]">3 Lớp đang phối trên người</div>
            <div className="space-y-1.5 text-xs">
              {[
                { cat: 'outfit' as const, label: 'Trang phục', item: currentOutfitItem },
                { cat: 'hat' as const, label: 'Mũ & Cài tóc', item: currentHatItem },
                { cat: 'accessory' as const, label: 'Phụ kiện', item: currentAccItem },
              ].map((slot) => (
                <div
                  key={slot.cat}
                  onClick={() => setActiveCategory(slot.cat)}
                  className={`p-2 rounded-xl border flex items-center justify-between gap-1.5 cursor-pointer transition-colors ${
                    activeCategory === slot.cat
                      ? 'bg-[#EFF6FF] border-[#93C5FD]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-[#64748B]">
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
                      className="min-h-[28px] px-2 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Tháo
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Size & Position Fine-tuning */}
          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#1E293B] min-w-0">
                <Move className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="truncate">
                  {CATEGORY_TABS.find((t) => t.id === activeCategory)?.label}
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetActiveTransform}
                className="text-[10px] font-bold text-[#64748B] hover:text-[#1E293B] inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Mặc định</span>
              </button>
            </div>

            <div className="space-y-2 text-[11px] font-semibold text-[#475569]">
              <label className="block">
                <div className="flex justify-between mb-0.5">
                  <span>Kích thước</span>
                  <span className="font-bold text-[#1E293B] tabular-nums">
                    {Math.round(activeTransform.scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.65}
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
                    {activeTransform.offsetX > 0 ? `+${activeTransform.offsetX}` : activeTransform.offsetX} px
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
                    {activeTransform.offsetY > 0 ? `+${activeTransform.offsetY}` : activeTransform.offsetY} px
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
              className={`w-full min-h-[40px] px-3 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                hasUnsavedTransforms
                  ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm'
                  : 'bg-white border border-[#CBD5E1] text-[#1E293B] hover:bg-slate-50'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{hasUnsavedTransforms ? 'Lưu vị trí & phối đồ' : 'Lưu phối đồ'}</span>
            </button>
          </div>
        </div>

        {/* CỘT 3 (Bên phải): Tủ trang phục & Cửa hàng với thanh cuộn riêng */}
        <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 min-w-0">
          {/* Category Tabs & Ownership Filter */}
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
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                        : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#93C5FD]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] ${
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
                    className={`min-h-[30px] px-2.5 rounded-lg transition-colors cursor-pointer ${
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

          {/* Item Grid with internal scroll */}
          {!assets.ready ? (
            <div className="p-10 rounded-2xl border border-dashed border-[#CBD5E1] bg-white text-center text-xs font-semibold text-[#64748B]">
              Đang tách nền và chuẩn bị {TOTAL_WARDROBE_COUNT} món trang phục...
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="p-10 rounded-2xl border border-dashed border-[#CBD5E1] bg-white text-center text-xs font-semibold text-[#64748B]">
              Chưa có món nào trong bộ lọc này.
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2.5 max-h-[420px] xl:max-h-[470px] overflow-y-auto pr-1">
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
                    className={`group p-2.5 rounded-2xl border text-left flex flex-col justify-between gap-2 transition-all cursor-pointer ${
                      equipped
                        ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20'
                        : owned
                        ? 'bg-white border-[#E2E8F0] hover:border-[#93C5FD]'
                        : 'bg-slate-50 border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="relative aspect-square w-full rounded-xl bg-gradient-to-br from-[#F8FAFC] to-[#EEF2FF] border border-[#E2E8F0]/70 flex items-center justify-center p-2 overflow-hidden">
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt={item.name}
                          className={`w-full h-full object-contain transition-transform group-hover:scale-105 ${
                            !owned ? 'opacity-70' : ''
                          }`}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse" />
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

                    <div className="space-y-1">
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

      {/* Student XP Unlock Confirmation Modal */}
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

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setUnlockConfirmItem(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#475569] hover:bg-slate-50 cursor-pointer"
              >
                Đóng
              </button>
              {spendableXp >= unlockConfirmItem.xpCost && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleConfirmUnlockItem()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Mở khóa & Mặc ngay</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
