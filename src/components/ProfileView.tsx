import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Key, 
  LogOut, 
  CheckCircle2, 
  AlertCircle,
  Camera,
  Lock,
  Sparkles,
  Check,
  User as UserIcon,
  Flame,
} from 'lucide-react';
import {
  AvatarFrameLevel,
  LearningGoalItem,
  StudyPlanItem,
  TeacherPresenceStatus,
  User,
} from '../types';
import { apiService } from '../services/api';
import { LearningGoalsPanel } from './LearningGoalsPanel';
import { ProfileCompanionPanel } from './ProfileCompanionPanel';
import { UserAvatar } from './UserAvatar';
import {
  TEACHER_STATUS_OPTIONS,
  evaluateAvatarFrameUnlocks,
  normalizeUserAvatarData,
  saveTeacherPublicLocal,
  saveUserAvatarLocal,
} from '../utils/avatarSystem';

export type ProfileSubTab = 'info' | 'companion';

interface ProfileViewProps {
  currentUser: User;
  onLogout: () => void;
  onUserUpdated: (updatedUser: User) => void;
  onOpenAvatarModal?: () => void;
  onOpenGoalPlanner?: (goal: LearningGoalItem, linkedPlan?: StudyPlanItem | null) => void;
  activeSubTab?: ProfileSubTab;
  onSubTabChange?: (tab: ProfileSubTab) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  onLogout,
  onUserUpdated,
  onOpenAvatarModal,
  onOpenGoalPlanner,
  activeSubTab,
  onSubTabChange,
}) => {
  const [internalSubTab, setInternalSubTab] = useState<ProfileSubTab>('info');
  const currentSubTab = activeSubTab ?? internalSubTab;
  const setCurrentSubTab = (tab: ProfileSubTab) => {
    setInternalSubTab(tab);
    onSubTabChange?.(tab);
  };

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (!newPassword || newPassword.length < 4) {
      setMsg({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 4 ký tự.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    setIsUpdating(true);
    try {
      const updated = await apiService.updateUser(currentUser.id, { password: newPassword });
      onUserUpdated(updated);
      setMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Lỗi đổi mật khẩu' });
    } finally {
      setIsUpdating(false);
    }
  };

  const isTeacher = currentUser.role === 'admin';
  const normalizedAvatar = normalizeUserAvatarData(currentUser);
  const { evaluations } = evaluateAvatarFrameUnlocks(currentUser);

  const handleEquipFrame = async (frameLevel: AvatarFrameLevel) => {
    const nextConfig = {
      ...normalizedAvatar,
      frameLevel,
      updatedAt: new Date().toISOString(),
    };
    try {
      const updated = await apiService.updateUser(currentUser.id, { avatarConfig: nextConfig });
      onUserUpdated(updated);
    } catch {
      saveUserAvatarLocal(currentUser.id, {
        avatarUrl: currentUser.avatarUrl,
        avatarConfig: nextConfig,
      });
      onUserUpdated({ ...currentUser, avatarConfig: nextConfig });
    }
  };

  const handleChangeTeacherStatus = async (nextStatus: TeacherPresenceStatus) => {
    try {
      const updated = await apiService.updateUser(currentUser.id, { teacherStatus: nextStatus });
      saveTeacherPublicLocal({
        id: updated.id,
        fullName: updated.fullName,
        schoolName: updated.schoolName,
        avatarUrl: updated.avatarUrl,
        avatarConfig: updated.avatarConfig,
        teacherStatus: nextStatus,
      });
      onUserUpdated(updated);
    } catch {
      saveUserAvatarLocal(currentUser.id, {
        avatarUrl: currentUser.avatarUrl,
        avatarConfig: currentUser.avatarConfig,
        teacherStatus: nextStatus,
      });
      onUserUpdated({ ...currentUser, teacherStatus: nextStatus });
    }
  };

  return (
    <div className="space-y-5 w-full max-w-7xl mx-auto">
      {/* 2 Horizontal Sub-Tabs at Top of Profile Page */}
      <div
        role="tablist"
        aria-label="Mục con Hồ sơ cá nhân"
        className="p-1.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs grid grid-cols-2 sm:inline-flex gap-1.5 w-full sm:w-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={currentSubTab === 'info'}
          onClick={() => setCurrentSubTab('info')}
          className={`min-h-[44px] px-3 sm:px-5 py-2 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            currentSubTab === 'info'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
          }`}
        >
          <UserIcon className="w-4 h-4 shrink-0" />
          <span>Thông tin &amp; Mục tiêu</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={currentSubTab === 'companion'}
          onClick={() => setCurrentSubTab('companion')}
          className={`min-h-[44px] px-3 sm:px-5 py-2 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            currentSubTab === 'companion'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
          }`}
        >
          <Flame
            className={`w-4 h-4 shrink-0 ${
              currentSubTab === 'companion' ? 'text-amber-300' : 'text-[#F97316]'
            }`}
          />
          <span>Linh thú của tôi</span>
        </button>
      </div>

      {currentSubTab === 'companion' ? (
        /* TAB 2: Companion Dressing Studio & Wardrobe */
        <ProfileCompanionPanel currentUser={currentUser} onUserUpdated={onUserUpdated} />
      ) : (
        /* TAB 1: Account Info, Stats, Password & Learning Goals */
        <div className="space-y-6 max-w-5xl">
          {/* Profile Card Header */}
          <div className="p-4 sm:p-6 md:p-8 lab-card flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() => onOpenAvatarModal?.()}
            className="relative group self-start sm:self-center cursor-pointer"
            title="Đổi ảnh đại diện"
          >
            <UserAvatar
              fullName={currentUser.fullName}
              role={currentUser.role}
              avatarUrl={currentUser.avatarUrl}
              avatarConfig={currentUser.avatarConfig}
              teacherStatus={currentUser.teacherStatus}
              size="xl"
              showTeacherStatusDot={isTeacher}
            />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-white border border-[#E2E8F0] shadow-xs text-[10px] font-bold text-[#2563EB] flex items-center gap-1 whitespace-nowrap opacity-95 group-hover:bg-[#EFF6FF] z-30">
              <Camera className="w-3 h-3" />
              <span>Đổi ảnh</span>
            </span>
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl md:text-2xl font-black text-[#1E293B]">
                {currentUser.fullName}
              </h2>
              {isTeacher ? (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFFBEB] text-[#78350F] border border-[#FDE68A] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D97706]" /> Giáo viên xác thực
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                  Học sinh Lớp {currentUser.className}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1.5">
              Tên đăng nhập: <code className="font-mono font-bold text-[#1E293B] bg-[#F1F5F9] px-1.5 py-0.5 rounded">@{currentUser.username}</code> • Trường: {currentUser.schoolName || 'THPT'}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenAvatarModal?.()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] font-bold text-sm md:text-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 md:w-3.5 md:h-3.5" />
                <span>{isTeacher ? 'Cập nhật ảnh chân dung' : 'Tùy chỉnh Avatar & Khung'}</span>
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="min-h-[44px] px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-sm md:text-xs flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>ĐĂNG XUẤT</span>
        </button>
      </div>

      {/* Teacher Quick Status Selector OR Student 3-Tier Avatar Frame Showcase */}
      {isTeacher ? (
        <div className="p-6 lab-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-[#1E293B]">Trạng thái hiển thị nhanh bên cạnh Avatar</h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Học sinh sẽ nhìn thấy trạng thái này ở thanh điều hướng, trang chủ và khung trao đổi hỗ trợ.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TEACHER_STATUS_OPTIONS.map((opt) => {
              const active = (currentUser.teacherStatus || 'online') === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => void handleChangeTeacherStatus(opt.value)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm md:text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8] ring-2 ring-[#2563EB]/15'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                  }`}
                >
                  <span className="flex items-center gap-2">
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
        <div className="p-4 sm:p-6 lab-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="font-bold text-base text-[#1E293B]">Bộ sưu tập Khung Avatar Hóa học</h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Tích lũy điểm XP và hoàn thành bài học để tự động mở khóa khung cấp cao hơn.
              </p>
            </div>
            {normalizedAvatar.frameLevel !== 0 && (
              <button
                type="button"
                onClick={() => void handleEquipFrame(0)}
                className="min-h-[44px] md:min-h-[36px] px-3.5 rounded-xl border border-[#E2E8F0] text-sm md:text-xs font-bold text-[#64748B] hover:text-[#1E293B] hover:bg-slate-50 cursor-pointer"
              >
                Tạm tháo khung
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {evaluations.map((ev) => {
              const isEquipped = normalizedAvatar.frameLevel === ev.level;
              return (
                <div
                  key={ev.level}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                    !ev.unlocked
                      ? 'bg-slate-50 border-slate-200 opacity-80'
                      : isEquipped
                      ? `${ev.tier.softBgClass} ${ev.tier.borderClass} ring-2 ring-[#2563EB]/20`
                      : 'bg-white border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                      <img
                        src={ev.tier.assetUrl}
                        alt={ev.tier.name}
                        className={`w-full h-full object-contain ${!ev.unlocked ? 'grayscale opacity-50' : ''}`}
                      />
                      {!ev.unlocked && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="w-7 h-7 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm md:text-xs font-extrabold text-[#1E293B]">{ev.tier.name}</div>
                      <div className={`text-xs md:text-[11px] font-bold mt-0.5 ${ev.tier.textClass}`}>
                        {ev.tier.badgeTitle}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs md:text-[11px] text-[#64748B] leading-relaxed">
                    {ev.unlocked ? ev.tier.description : `Điều kiện mở khóa: ${ev.tier.unlockConditionLabel}`}
                  </p>

                  {ev.unlocked ? (
                    <button
                      type="button"
                      disabled={isEquipped}
                      onClick={() => void handleEquipFrame(ev.level)}
                      className={`min-h-[44px] w-full rounded-xl text-sm md:text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                        isEquipped
                          ? 'bg-[#2563EB] text-white cursor-default'
                          : 'bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] cursor-pointer'
                      }`}
                    >
                      {isEquipped ? (
                        <>
                          <Check className="w-4 h-4 md:w-3.5 md:h-3.5" />
                          <span>Đang trang bị</span>
                        </>
                      ) : (
                        <span>Trang bị khung này</span>
                      )}
                    </button>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#2563EB]"
                          style={{ width: `${ev.progressPct}%` }}
                        />
                      </div>
                      <div className="text-xs md:text-[11px] font-bold text-slate-600 tabular-nums">
                        {ev.progressText}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Stats Summary: 2x2 Grid on mobile (< 768px), 4 columns on md+ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
        <div className="p-4 lab-card">
          <div className="text-xs font-semibold text-[#64748B]">Cấp độ</div>
          <div className="text-xl sm:text-2xl font-black text-[#1E293B] mt-1">
            Cấp {currentUser.level || 1}
          </div>
        </div>
        <div className="p-4 lab-card">
          <div className="text-xs font-semibold text-[#64748B]">Tổng XP</div>
          <div className="text-xl sm:text-2xl font-black text-[#B45309] mt-1">
            {currentUser.xp || 0}
          </div>
        </div>
        <div className="p-4 lab-card">
          <div className="text-xs font-semibold text-[#64748B]">Chuỗi ngày học</div>
          <div className="text-xl sm:text-2xl font-black text-[#D97706] mt-1">
            {currentUser.streak || 0} ngày
          </div>
        </div>
        <div className="p-4 lab-card">
          <div className="text-xs font-semibold text-[#64748B]">Bài hoàn thành</div>
          <div className="text-xl sm:text-2xl font-black text-[#0D9488] mt-1">
            {currentUser.completedLessons?.length || 0}/25
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="p-4 sm:p-6 md:p-8 lab-card space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <Key className="w-4 h-4 text-[#2563EB]" />
          <h3 className="font-bold text-base text-[#1E293B]">Đổi Mật Khẩu Cá Nhân</h3>
        </div>

        {msg && (
          <div
            className={`p-3.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 ${
              msg.type === 'success'
                ? 'bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E]'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            {msg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{msg.text}</span>
          </div>
        )}

        <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md text-xs sm:text-sm">
          <div>
            <label className="font-semibold text-[#1E293B] block mb-1">
              Mật khẩu mới (ít nhất 4 ký tự)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nhập mật khẩu mới"
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              required
            />
          </div>

          <div>
            <label className="font-semibold text-[#1E293B] block mb-1">
              Xác nhận mật khẩu mới
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm md:text-xs flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-60 cursor-pointer"
          >
            {isUpdating ? (
              <span className="inline-block animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <>
                <Key className="w-4 h-4 md:w-3.5 md:h-3.5" />
                <span>CẬP NHẬT MẬT KHẨU</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Student Learning Goals Across Lessons */}
      <LearningGoalsPanel currentUser={currentUser} onOpenGoalPlanner={onOpenGoalPlanner} />
        </div>
      )}
    </div>
  );
};
