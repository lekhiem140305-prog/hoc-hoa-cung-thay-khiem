import React, { useEffect, useRef, useState } from 'react';
import {
  Atom,
  Camera,
  Check,
  Lock,
  Shuffle,
  Sparkles,
  Upload,
  UserCheck,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import {
  AvatarFrameLevel,
  ChibiAvatarConfig,
  TeacherPresenceStatus,
  User,
  UserAvatarData,
} from '../types';
import {
  AVATAR_FRAME_ASSETS,
  CHIBI_HAIR_COLORS,
  CHIBI_HAIR_STYLES,
  CHIBI_OUTFIT_COLORS,
  CHIBI_SKIN_TONES,
  TEACHER_STATUS_OPTIONS,
  compressCroppedAvatarImage,
  evaluateAvatarFrameUnlocks,
  generateRandomChibiConfig,
  getDefaultChibiConfig,
  normalizeUserAvatarData,
  saveTeacherPublicLocal,
  saveUserAvatarLocal,
} from '../utils/avatarSystem';
import { apiService } from '../services/api';
import { UserAvatar } from './UserAvatar';
import { ChibiChemistryAvatar } from './ChibiChemistryAvatar';

interface AvatarCustomizerModalProps {
  currentUser: User;
  onClose: () => void;
  onUserUpdated: (updatedUser: User) => void;
}

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  currentUser,
  onClose,
  onUserUpdated,
}) => {
  const isTeacher = currentUser.role === 'admin';
  const normalizedInit = normalizeUserAvatarData(currentUser);
  const { evaluations } = evaluateAvatarFrameUnlocks(currentUser);

  const [activeMode, setActiveMode] = useState<'upload' | 'chibi'>(
    isTeacher
      ? 'upload'
      : normalizedInit.mode === 'upload' && normalizedInit.uploadedImageDataUrl
      ? 'upload'
      : 'chibi'
  );

  // Chibi state
  const [chibi, setChibi] = useState<ChibiAvatarConfig>(
    normalizedInit.chibi || getDefaultChibiConfig('male')
  );

  // Student frame level
  const [selectedFrame, setSelectedFrame] = useState<AvatarFrameLevel>(
    isTeacher ? 0 : normalizedInit.frameLevel
  );

  // Teacher presence status
  const [teacherStatus, setTeacherStatus] = useState<TeacherPresenceStatus>(
    currentUser.teacherStatus || 'online'
  );

  // Image upload & interactive circular cropper state
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [savedPhotoUrl, setSavedPhotoUrl] = useState<string | undefined>(
    normalizedInit.uploadedImageDataUrl || currentUser.avatarUrl
  );
  const [zoom, setZoom] = useState(1.1);
  const [cropOffset, setCropOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Reset cropper when selecting a new image file
  useEffect(() => {
    if (!rawImageSrc) {
      loadedImageRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
    };
    img.src = rawImageSrc;
  }, [rawImageSrc]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.type)) {
      setErrorMsg('Vui lòng chọn tệp ảnh hợp lệ (JPG, PNG, WebP hoặc GIF).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('Ảnh gốc quá lớn (tối đa 8 MB). Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(String(reader.result || ''));
      setZoom(1.15);
      setCropOffset({ x: 0, y: 0 });
      setActiveMode('upload');
    };
    reader.onerror = () => setErrorMsg('Không thể đọc tệp ảnh vừa chọn.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rawImageSrc) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: cropOffset.x,
      startY: cropOffset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    // Scale px drag into -50..50 percentage offset cleanly
    const clampOffset = (val: number) => Math.max(-50, Math.min(50, val));
    setCropOffset({
      x: clampOffset(dragStartRef.current.startX + dx * 0.45),
      y: clampOffset(dragStartRef.current.startY + dy * 0.45),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleGenderChange = (nextGender: 'male' | 'female') => {
    if (chibi.gender === nextGender) return;
    const defaultStyle = CHIBI_HAIR_STYLES[nextGender][0].id;
    setChibi((prev) => ({
      ...prev,
      gender: nextGender,
      hairStyle: defaultStyle,
    }));
  };

  const handleRandomizeChibi = () => {
    setChibi(generateRandomChibiConfig());
  };

  const handleSave = async () => {
    setErrorMsg(null);
    setIsSaving(true);
    try {
      let finalUploadedDataUrl = savedPhotoUrl;

      if (activeMode === 'upload') {
        if (rawImageSrc && loadedImageRef.current) {
          finalUploadedDataUrl = await compressCroppedAvatarImage({
            imageElement: loadedImageRef.current,
            cropXPercent: cropOffset.x,
            cropYPercent: cropOffset.y,
            zoom,
            outputSize: 256,
          });
        } else if (!finalUploadedDataUrl && !isTeacher) {
          setErrorMsg('Em hãy chọn ảnh từ thiết bị hoặc chuyển sang chế độ Chibi nhé.');
          setIsSaving(false);
          return;
        }
      }

      const nowIso = new Date().toISOString();
      const unlockedFrames = evaluations.filter((e) => e.unlocked).map((e) => e.level);

      const nextMode: UserAvatarData['mode'] =
        activeMode === 'upload'
          ? finalUploadedDataUrl
            ? 'upload'
            : 'initials'
          : 'chibi';

      const nextAvatarConfig: UserAvatarData = {
        mode: nextMode,
        ...(finalUploadedDataUrl ? { uploadedImageDataUrl: finalUploadedDataUrl } : {}),
        ...(nextMode === 'chibi' || normalizedInit.chibi
          ? { chibi: activeMode === 'chibi' ? chibi : normalizedInit.chibi }
          : {}),
        frameLevel: isTeacher ? 0 : selectedFrame,
        unlockedFrames,
        updatedAt: nowIso,
      };

      const nextAvatarUrl =
        nextMode === 'upload' && finalUploadedDataUrl ? finalUploadedDataUrl : '';

      const updates: Partial<User> = {
        avatarUrl: nextAvatarUrl,
        avatarConfig: nextAvatarConfig,
        ...(isTeacher ? { teacherStatus } : {}),
      };

      let savedUser: User;
      try {
        savedUser = await apiService.updateUser(currentUser.id, updates);
      } catch {
        // Persist locally if offline
        savedUser = {
          ...currentUser,
          ...updates,
        };
      }

      saveUserAvatarLocal(currentUser.id, {
        avatarUrl: nextAvatarUrl,
        avatarConfig: nextAvatarConfig,
        ...(isTeacher ? { teacherStatus } : {}),
      });

      if (isTeacher) {
        saveTeacherPublicLocal({
          id: savedUser.id,
          fullName: savedUser.fullName,
          schoolName: savedUser.schoolName,
          avatarUrl: nextAvatarUrl,
          avatarConfig: nextAvatarConfig,
          teacherStatus,
        });
      }

      onUserUpdated({
        ...savedUser,
        avatarUrl: nextAvatarUrl,
        avatarConfig: nextAvatarConfig,
        ...(isTeacher ? { teacherStatus } : {}),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Không thể lưu ảnh đại diện lúc này. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  // Live preview avatar config
  const previewConfig: UserAvatarData = {
    mode:
      activeMode === 'upload'
        ? rawImageSrc || savedPhotoUrl
          ? 'upload'
          : 'initials'
        : 'chibi',
    uploadedImageDataUrl: activeMode === 'upload' ? savedPhotoUrl : undefined,
    chibi: activeMode === 'chibi' ? chibi : normalizedInit.chibi,
    frameLevel: isTeacher ? 0 : selectedFrame,
    unlockedFrames: evaluations.filter((e) => e.unlocked).map((e) => e.level),
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
    >
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-3 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 id="avatar-modal-title" className="text-base sm:text-lg font-extrabold text-[#1E293B] truncate">
                {isTeacher ? 'Ảnh đại diện & Trạng thái Giáo viên' : 'Tùy chỉnh Ảnh đại diện & Khung Hóa học'}
              </h2>
              <p className="text-xs text-[#64748B] truncate">
                {isTeacher
                  ? 'Ảnh chân dung có huy hiệu xác thực Giáo viên đồng bộ toàn hệ thống'
                  : 'Chọn tải ảnh cá nhân hoặc tự thiết kế nhân vật Chibi phòng thí nghiệm'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="min-w-[44px] min-h-[44px] rounded-xl text-[#64748B] hover:text-[#1E293B] hover:bg-[#E2E8F0]/60 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Live Framed Preview + Status / Frame Picker */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-5 rounded-2xl bg-gradient-to-b from-[#F5F8FF] to-white border border-[#E2E8F0] flex flex-col items-center text-center">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-3">
                  Xem trước hiển thị
                </div>

                {/* Live Preview */}
                {activeMode === 'upload' && rawImageSrc ? (
                  <div className="relative w-32 h-32 inline-flex items-center justify-center">
                    <div
                      className={`${
                        !isTeacher && selectedFrame === 3
                          ? 'w-[73%] h-[73%]'
                          : !isTeacher && (selectedFrame === 1 || selectedFrame === 2)
                          ? 'w-[80%] h-[80%]'
                          : 'w-full h-full'
                      } rounded-full overflow-hidden relative bg-white ring-2 ring-[#BFDBFE]`}
                    >
                      <img
                        src={rawImageSrc}
                        alt="Xem trước ảnh cắt"
                        className="w-full h-full object-cover select-none pointer-events-none"
                        style={{
                          transform: `translate(${cropOffset.x}%, ${cropOffset.y}%) scale(${zoom})`,
                        }}
                      />
                    </div>
                    {!isTeacher && selectedFrame !== 0 && (
                      <img
                        src={AVATAR_FRAME_ASSETS[selectedFrame]}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-10"
                      />
                    )}
                    {isTeacher && (
                      <span className="absolute w-8 h-8 bottom-0.5 right-0.5 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white ring-2 ring-white shadow-sm flex items-center justify-center z-20">
                        <Atom className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                ) : (
                  <UserAvatar
                    fullName={currentUser.fullName}
                    role={currentUser.role}
                    avatarUrl={previewConfig.uploadedImageDataUrl}
                    avatarConfig={previewConfig}
                    teacherStatus={teacherStatus}
                    frameOverride={isTeacher ? 0 : selectedFrame}
                    size="2xl"
                    showTeacherStatusDot={isTeacher}
                  />
                )}

                <div className="mt-3 font-extrabold text-sm text-[#1E293B]">
                  {currentUser.fullName}
                </div>

                {isTeacher ? (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-xs font-bold">
                    <UserCheck className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Huy hiệu Giáo viên xác thực</span>
                  </div>
                ) : (
                  <div className="mt-1.5 text-xs text-[#64748B]">
                    {selectedFrame === 0
                      ? 'Không dùng khung'
                      : evaluations.find((e) => e.level === selectedFrame)?.tier.badgeTitle}
                  </div>
                )}
              </div>

              {/* Teacher Quick Status Selector OR Student 3-Tier Frame Selector */}
              {isTeacher ? (
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                  <div className="text-xs font-extrabold text-[#1E293B]">
                    Trạng thái hiển thị nhanh
                  </div>
                  <div className="space-y-2">
                    {TEACHER_STATUS_OPTIONS.map((opt) => {
                      const active = teacherStatus === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setTeacherStatus(opt.value)}
                          className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-white border-[#2563EB] text-[#1E293B] ring-2 ring-[#2563EB]/15'
                              : 'bg-white/70 border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${opt.dotColorClass}`} />
                            <span>{opt.label}</span>
                          </span>
                          {active && <Check className="w-4 h-4 text-[#2563EB]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1E293B]">
                      Khung Avatar Hóa học (3 Cấp)
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedFrame(0)}
                      className={`text-[11px] font-bold px-2 py-1 rounded-lg border cursor-pointer ${
                        selectedFrame === 0
                          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#1E293B]'
                      }`}
                    >
                      Bỏ khung
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {evaluations.map((ev) => {
                      const isEquipped = selectedFrame === ev.level;
                      return (
                        <button
                          key={ev.level}
                          type="button"
                          disabled={!ev.unlocked}
                          onClick={() => {
                            if (ev.unlocked) setSelectedFrame(ev.level);
                          }}
                          className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                            !ev.unlocked
                              ? 'bg-slate-100/80 border-slate-200 opacity-70 cursor-not-allowed'
                              : isEquipped
                              ? `${ev.tier.softBgClass} ${ev.tier.borderClass} ring-2 ring-[#2563EB]/20 cursor-pointer`
                              : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/40 cursor-pointer'
                          }`}
                        >
                          <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                            <img
                              src={ev.tier.assetUrl}
                              alt={ev.tier.name}
                              className={`w-full h-full object-contain ${
                                !ev.unlocked ? 'grayscale opacity-50' : ''
                              }`}
                            />
                            {!ev.unlocked && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <span className="w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                                  <Lock className="w-3 h-3" />
                                </span>
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-extrabold text-[#1E293B] truncate">
                                {ev.tier.name}
                              </span>
                              {ev.unlocked ? (
                                isEquipped ? (
                                  <span className="text-[10px] font-extrabold text-[#2563EB] shrink-0">
                                    Đang dùng
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-bold text-[#0D9488] shrink-0">
                                    Đã mở
                                  </span>
                                )
                              ) : (
                                <span className="text-[10px] font-bold text-slate-500 shrink-0">
                                  Chưa mở
                                </span>
                              )}
                            </div>

                            <div className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                              {ev.unlocked ? ev.tier.badgeTitle : ev.tier.unlockConditionLabel}
                            </div>

                            {!ev.unlocked && (
                              <div className="mt-1.5 space-y-1">
                                <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#2563EB]"
                                    style={{ width: `${ev.progressPct}%` }}
                                  />
                                </div>
                                <div className="text-[10px] font-semibold text-slate-500 tabular-nums">
                                  {ev.progressText}
                                </div>
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Mode Controls */}
            <div className="lg:col-span-7 space-y-4">
              {!isTeacher && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setActiveMode('chibi')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      activeMode === 'chibi'
                        ? 'bg-white text-[#2563EB] shadow-xs'
                        : 'text-[#64748B] hover:text-[#1E293B]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Kho Avatar Chibi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMode('upload')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      activeMode === 'upload'
                        ? 'bg-white text-[#2563EB] shadow-xs'
                        : 'text-[#64748B] hover:text-[#1E293B]'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    <span>Tải ảnh cá nhân</span>
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              {/* MODE 1: DEVICE UPLOAD + CIRCULAR CROPPER */}
              {activeMode === 'upload' && (
                <div className="p-5 rounded-2xl border border-[#E2E8F0] bg-white space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1E293B]">
                        {isTeacher ? 'Tải ảnh chân dung Giáo viên' : 'Tải ảnh từ máy tính / điện thoại'}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Kéo ảnh để căn giữa khung tròn, thu phóng vừa ý. Ảnh được tự động nén gọn nhẹ trước khi lưu.
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs inline-flex items-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{rawImageSrc || savedPhotoUrl ? 'Chọn ảnh khác' : 'Chọn ảnh từ thiết bị'}</span>
                    </button>
                  </div>

                  {rawImageSrc ? (
                    <div className="space-y-4">
                      {/* Interactive Circular Crop Canvas */}
                      <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#0F172A] border border-slate-700">
                        <div
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerCancel={handlePointerUp}
                          className={`relative w-56 h-56 rounded-full overflow-hidden border-4 border-white shadow-xl touch-none select-none ${
                            isDragging ? 'cursor-grabbing' : 'cursor-grab'
                          }`}
                        >
                          <img
                            src={rawImageSrc}
                            alt="Vùng cắt ảnh"
                            draggable={false}
                            className="w-full h-full object-cover pointer-events-none"
                            style={{
                              transform: `translate(${cropOffset.x}%, ${cropOffset.y}%) scale(${zoom})`,
                            }}
                          />
                          {/* Subtle crosshair guide */}
                          <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/40 pointer-events-none" />
                        </div>
                        <p className="text-[11px] text-slate-300 mt-2.5">
                          Chạm và kéo trực tiếp trên ảnh để căn chỉnh khuôn mặt vào giữa hình tròn
                        </p>
                      </div>

                      {/* Zoom & Reset Controls */}
                      <div className="flex flex-wrap items-center gap-3 bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                        <ZoomOut className="w-4 h-4 text-[#64748B] shrink-0" />
                        <input
                          type="range"
                          min={1}
                          max={3}
                          step={0.05}
                          value={zoom}
                          onChange={(e) => setZoom(Number(e.target.value))}
                          aria-label="Thu phóng ảnh"
                          className="flex-1 accent-[#2563EB] cursor-pointer"
                        />
                        <ZoomIn className="w-4 h-4 text-[#64748B] shrink-0" />
                        <span className="text-xs font-bold text-[#1E293B] tabular-nums w-11 text-right">
                          {Math.round(zoom * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setZoom(1.15);
                            setCropOffset({ x: 0, y: 0 });
                          }}
                          className="min-h-[36px] px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-bold text-[#475569] hover:text-[#1E293B] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Căn giữa</span>
                        </button>
                      </div>
                    </div>
                  ) : savedPhotoUrl ? (
                    <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] flex flex-col items-center text-center gap-3">
                      <img
                        src={savedPhotoUrl}
                        alt="Ảnh hiện tại"
                        className="w-28 h-28 rounded-full object-cover border-2 border-[#BFDBFE] shadow-xs"
                      />
                      <div className="text-xs text-[#475569]">
                        Đang sử dụng ảnh đã lưu. Nhấn <strong>“Chọn ảnh khác”</strong> nếu muốn tải ảnh mới để cắt lại.
                      </div>
                      {isTeacher && (
                        <button
                          type="button"
                          onClick={() => setSavedPhotoUrl(undefined)}
                          className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          Gỡ ảnh, dùng chữ viết tắt
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-10 px-4 rounded-2xl border-2 border-dashed border-[#CBD5E1] hover:border-[#2563EB] bg-[#F8FAFC] hover:bg-[#EFF6FF]/40 transition-colors flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center shadow-2xs">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-bold text-[#1E293B]">
                        Nhấn để chọn ảnh từ máy tính hoặc điện thoại
                      </div>
                      <div className="text-xs text-[#64748B]">
                        Hỗ trợ JPG, PNG, WebP · Tự động cắt tròn & nén tối ưu
                      </div>
                    </button>
                  )}
                </div>
              )}

              {/* MODE 2: STUDENT CHIBI CHEMISTRY STUDIO */}
              {!isTeacher && activeMode === 'chibi' && (
                <div className="p-5 rounded-2xl border border-[#E2E8F0] bg-white space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1E293B]">
                        Thiết kế nhân vật Chibi Hóa học
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        Tùy biến giới tính, kiểu tóc, màu tóc và trang phục phòng thí nghiệm
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRandomizeChibi}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>Tạo ngẫu nhiên</span>
                    </button>
                  </div>

                  {/* Gender & Expression */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-bold text-[#1E293B] mb-2">Giới tính</div>
                      <div className="grid grid-cols-2 gap-2">
                        {(['male', 'female'] as const).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => handleGenderChange(g)}
                            className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                              chibi.gender === g
                                ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                            }`}
                          >
                            {g === 'male' ? 'Nam sinh' : 'Nữ sinh'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-[#1E293B] mb-2">Biểu cảm</div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'smile', label: 'Mỉm cười' },
                          { id: 'happy', label: 'Hào hứng' },
                          { id: 'curious', label: 'Tò mò' },
                        ].map((exp) => (
                          <button
                            key={exp.id}
                            type="button"
                            onClick={() =>
                              setChibi((prev) => ({
                                ...prev,
                                expression: exp.id as ChibiAvatarConfig['expression'],
                              }))
                            }
                            className={`min-h-[42px] px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                              (chibi.expression || 'smile') === exp.id
                                ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                            }`}
                          >
                            {exp.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Hairstyles (5 styles per gender with mini live SVG previews!) */}
                  <div>
                    <div className="text-xs font-bold text-[#1E293B] mb-2">
                      Kiểu tóc ({CHIBI_HAIR_STYLES[chibi.gender].length} mẫu)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {CHIBI_HAIR_STYLES[chibi.gender].map((style) => {
                        const selected = chibi.hairStyle === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => setChibi((prev) => ({ ...prev, hairStyle: style.id }))}
                            className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1]'
                            }`}
                          >
                            <div className="w-11 h-11 rounded-full overflow-hidden bg-white border border-slate-200">
                              <ChibiChemistryAvatar
                                config={{ ...chibi, hairStyle: style.id }}
                                className="w-full h-full"
                              />
                            </div>
                            <span className="text-[11px] font-bold text-[#1E293B] leading-tight">
                              {style.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hair Colors (8 colors) + Skin Tone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-bold text-[#1E293B] mb-2">
                        Màu tóc ({CHIBI_HAIR_COLORS.length} màu)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {CHIBI_HAIR_COLORS.map((c) => {
                          const active = chibi.hairColor.toLowerCase() === c.hex.toLowerCase();
                          return (
                            <button
                              key={c.id}
                              type="button"
                              title={c.label}
                              aria-label={`Màu tóc ${c.label}`}
                              onClick={() => setChibi((prev) => ({ ...prev, hairColor: c.hex }))}
                              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform cursor-pointer ${
                                active
                                  ? 'border-[#2563EB] scale-110 ring-2 ring-[#2563EB]/25'
                                  : 'border-white shadow-xs hover:scale-105'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            >
                              {active && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-[#1E293B] mb-2">Tông da</div>
                      <div className="flex flex-wrap gap-2">
                        {CHIBI_SKIN_TONES.map((s) => {
                          const active = (chibi.skinTone || '#FDE2D2').toLowerCase() === s.hex.toLowerCase();
                          return (
                            <button
                              key={s.id}
                              type="button"
                              title={s.label}
                              aria-label={`Tông da ${s.label}`}
                              onClick={() => setChibi((prev) => ({ ...prev, skinTone: s.hex }))}
                              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform cursor-pointer ${
                                active
                                  ? 'border-[#2563EB] scale-110 ring-2 ring-[#2563EB]/25'
                                  : 'border-slate-200 hover:scale-105'
                              }`}
                              style={{ backgroundColor: s.hex }}
                            >
                              {active && <Check className="w-3.5 h-3.5 text-[#1E293B]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Outfit & Lab Coat Toggle */}
                  <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                      <div>
                        <div className="text-xs font-bold text-[#1E293B] mb-2">Trang phục bên trong</div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setChibi((prev) => ({ ...prev, innerOutfit: 'shirt' }))}
                            className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                              chibi.innerOutfit === 'shirt'
                                ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                            }`}
                          >
                            Sơ mi đồng phục
                          </button>
                          <button
                            type="button"
                            onClick={() => setChibi((prev) => ({ ...prev, innerOutfit: 'tshirt' }))}
                            className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                              chibi.innerOutfit === 'tshirt'
                                ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                            }`}
                          >
                            Áo thun
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-[#1E293B] mb-2">Màu trang phục</div>
                        <div className="flex flex-wrap gap-2">
                          {CHIBI_OUTFIT_COLORS.map((oc) => {
                            const active = (chibi.outfitColor || '#2563EB').toLowerCase() === oc.hex.toLowerCase();
                            return (
                              <button
                                key={oc.id}
                                type="button"
                                title={oc.label}
                                onClick={() => setChibi((prev) => ({ ...prev, outfitColor: oc.hex }))}
                                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer ${
                                  active
                                    ? 'border-[#1E293B] scale-110'
                                    : 'border-white shadow-xs hover:scale-105'
                                }`}
                                style={{ backgroundColor: oc.hex }}
                              >
                                {active && <Check className="w-3.5 h-3.5 text-white" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Lab Coat Toggle */}
                    <button
                      type="button"
                      onClick={() => setChibi((prev) => ({ ...prev, hasLabCoat: !prev.hasLabCoat }))}
                      className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        chibi.hasLabCoat
                          ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                      }`}
                    >
                      <div className="text-left">
                        <div className="text-xs font-extrabold">
                          Áo Blouse phòng thí nghiệm (màu trắng)
                        </div>
                        <div className="text-[11px] opacity-80">
                          Khoác ngoài trang phục với túi bút thí nghiệm đặc trưng Hóa học
                        </div>
                      </div>
                      <span
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                          chibi.hasLabCoat ? 'bg-[#0D9488] justify-end' : 'bg-slate-300 justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#475569] font-bold text-xs cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
          >
            {isSaving ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span>LƯU ẢNH ĐẠI DIỆN</span>
          </button>
        </div>
      </div>
    </div>
  );
};
