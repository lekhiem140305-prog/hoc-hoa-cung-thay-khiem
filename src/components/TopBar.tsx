import React, { useState } from 'react';
import { 
  Zap, 
  Flame, 
  Bell, 
  LogOut, 
  Menu, 
  Shield,
  MessageSquareHeart,
  CheckCheck,
  X,
  Camera,
  ChevronDown,
  Check,
} from 'lucide-react';
import { AppNotification, TeacherPresenceStatus, User } from '../types';
import { UserAvatar } from './UserAvatar';
import { TEACHER_STATUS_OPTIONS, getTeacherStatusMeta } from '../utils/avatarSystem';

interface TopBarProps {
  currentUser: User | null;
  onLogout: () => void;
  onToggleMobileMenu: () => void;
  onOpenAvatarModal?: () => void;
  onQuickTeacherStatusChange?: (status: TeacherPresenceStatus) => void;
  notifications?: AppNotification[];
  unreadNotificationCount?: number;
  onMarkNotificationRead?: (notificationId: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onOpenNotificationThread?: (threadId: string) => void;
}

function formatNotifTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Vừa xong';
  return d.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
}

export const TopBar: React.FC<TopBarProps> = ({
  currentUser,
  onLogout,
  onToggleMobileMenu,
  onOpenAvatarModal,
  onQuickTeacherStatusChange,
  notifications = [],
  unreadNotificationCount = 0,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenNotificationThread,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTeacherStatusMenu, setShowTeacherStatusMenu] = useState(false);
  const isTeacher = currentUser?.role === 'admin';
  const teacherStatusMeta = isTeacher ? getTeacherStatusMeta(currentUser?.teacherStatus) : null;

  return (
    <header className="sticky top-0 right-0 left-0 lg:left-72 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] z-30 h-14 sm:h-16 flex items-center justify-between px-3 sm:px-4 lg:px-8">
      {/* Left: Mobile Menu Trigger & System Name */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          id="btn-mobile-menu"
          type="button"
          onClick={onToggleMobileMenu}
          className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl text-[#1E293B] hover:bg-[#EFF6FF] flex items-center justify-center lg:hidden cursor-pointer"
          aria-label="Mở danh mục"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-[#1E293B] text-sm md:text-base truncate">
              Học Hóa cùng Thầy Khiêm
            </span>
            <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] shrink-0">
              Lớp 11
            </span>
          </div>
        </div>
      </div>

      {/* Right: Gamification Stats, Notifications, Profile & Logout */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Streak Counter */}
        <div 
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F] text-xs font-bold tabular-nums"
          title="Chuỗi ngày học liên tục"
        >
          <Flame className="w-4 h-4 text-[#D97706] fill-[#F59E0B]" />
          <span>{currentUser?.streak || 0} ngày</span>
        </div>

        {/* XP & Level */}
        <div 
          className="hidden xs:flex sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-xs font-bold tabular-nums"
          title="Điểm kinh nghiệm & Cấp độ"
        >
          <Zap className="w-4 h-4 text-[#2563EB] fill-[#2563EB]" />
          <span>{currentUser?.xp || 0} XP</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white text-[#1D4ED8] border border-[#BFDBFE]/80 ml-0.5">
            Cấp {currentUser?.level || 1}
          </span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            id="btn-notifications"
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="min-w-[44px] min-h-[44px] rounded-xl text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F8FF] relative transition-colors flex items-center justify-center cursor-pointer"
            aria-label="Thông báo"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums">
                {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-[min(calc(100vw-1.5rem),22rem)] sm:w-96 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-3 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-4 pb-2 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                <div className="font-bold text-xs text-[#1E293B] uppercase tracking-wider">
                  Thông báo {unreadNotificationCount > 0 ? `(${unreadNotificationCount})` : ''}
                </div>
                <div className="flex items-center gap-1">
                  {unreadNotificationCount > 0 && onMarkAllNotificationsRead && (
                    <button
                      type="button"
                      onClick={() => onMarkAllNotificationsRead()}
                      className="min-h-[36px] px-2.5 rounded-lg text-sm sm:text-[11px] font-bold text-[#2563EB] hover:bg-[#EFF6FF] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Đánh dấu đã đọc</span>
                    </button>
                  )}
                  <button 
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    aria-label="Đóng thông báo"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F8FF] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#64748B]">
                    Chưa có thông báo mới. Khi thầy phản hồi hoặc học sinh gửi thắc mắc, thông báo sẽ hiện tại đây.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (!n.isRead) {
                          onMarkNotificationRead?.(n.id);
                        }
                        if (n.threadId && onOpenNotificationThread) {
                          setShowNotifications(false);
                          onOpenNotificationThread(n.threadId);
                        }
                      }}
                      className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                        n.isRead ? 'bg-white hover:bg-[#F8FAFC]' : 'bg-[#EFF6FF]/50 hover:bg-[#EFF6FF]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            n.isRead
                              ? 'bg-[#F1F5F9] text-[#64748B]'
                              : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                          }`}
                        >
                          <MessageSquareHeart className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#1E293B] truncate">
                              {n.title}
                            </span>
                            {!n.isRead && (
                              <span className="text-[10px] font-bold text-[#2563EB] shrink-0">
                                Mới
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#475569] mt-0.5 leading-relaxed break-words">
                            {n.message}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 tabular-nums">
                            {formatNotifTime(n.createdAt)}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info & Synchronized Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#E2E8F0] relative">
          <button
            id="btn-open-avatar-modal"
            type="button"
            onClick={() => onOpenAvatarModal?.()}
            title="Tùy chỉnh ảnh đại diện"
            className="flex items-center gap-2.5 rounded-xl p-1 -m-1 hover:bg-[#F5F8FF] transition-colors text-left cursor-pointer group"
          >
            <div className="relative">
              <UserAvatar
                fullName={currentUser?.fullName || 'Học sinh'}
                role={currentUser?.role}
                avatarUrl={currentUser?.avatarUrl}
                avatarConfig={currentUser?.avatarConfig}
                teacherStatus={currentUser?.teacherStatus}
                size="sm"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -left-0.5 w-4 h-4 rounded-full bg-white border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-2xs z-30"
              >
                <Camera className="w-2.5 h-2.5" />
              </span>
            </div>

            <div className="hidden lg:block text-left">
              <div className="text-xs font-bold text-[#1E293B] leading-none">
                {currentUser?.fullName || 'Học sinh'}
              </div>
              <div className="text-[11px] text-[#64748B] mt-1 flex items-center gap-1">
                {isTeacher ? (
                  <span className="text-[#92400E] font-semibold flex items-center gap-0.5">
                    <Shield className="w-3 h-3 text-[#D97706]" /> Giáo viên
                  </span>
                ) : (
                  <span>Lớp {currentUser?.className || '11'}</span>
                )}
              </div>
            </div>
          </button>

          {/* Teacher Quick Status Selector right beside avatar */}
          {isTeacher && teacherStatusMeta && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowTeacherStatusMenu((v) => !v)}
                className={`hidden md:inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${teacherStatusMeta.pillClass}`}
                title="Đổi trạng thái hiển thị nhanh"
              >
                <span className={`w-2 h-2 rounded-full ${teacherStatusMeta.dotColorClass}`} />
                <span className="whitespace-nowrap">{teacherStatusMeta.label}</span>
                <ChevronDown className="w-3 h-3 opacity-75" />
              </button>

              {showTeacherStatusMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] p-1.5 z-50">
                  <div className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#64748B]">
                    Trạng thái Giáo viên
                  </div>
                  {TEACHER_STATUS_OPTIONS.map((opt) => {
                    const active = (currentUser?.teacherStatus || 'online') === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setShowTeacherStatusMenu(false);
                          onQuickTeacherStatusChange?.(opt.value);
                        }}
                        className={`w-full min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${opt.dotColorClass}`} />
                          <span>{opt.label}</span>
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          id="btn-logout"
          type="button"
          onClick={onLogout}
          className="min-w-[44px] min-h-[44px] rounded-xl text-[#64748B] hover:text-rose-600 hover:bg-rose-50 transition-colors flex items-center justify-center cursor-pointer"
          title="Đăng xuất"
          aria-label="Đăng xuất"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
