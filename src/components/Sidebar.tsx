import React from 'react';
import { 
  Home, 
  BookOpen, 
  PenTool, 
  FileCheck2, 
  User as UserIcon, 
  ShieldCheck, 
  ChevronRight,
  FlaskConical,
  CalendarCheck2,
  MessageSquareHeart
} from 'lucide-react';
import { PublicTeacherSummary, User } from '../types';
import { UserAvatar } from './UserAvatar';
import { getTeacherStatusMeta } from '../utils/avatarSystem';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  teacherSummary?: PublicTeacherSummary | null;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
  unreadSupportCount?: number;
  unreadTeacherSupportCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  teacherSummary,
  isOpenMobile,
  setIsOpenMobile,
  unreadSupportCount = 0,
  unreadTeacherSupportCount = 0,
}) => {
  const isAdmin = currentUser?.role === 'admin';
  const effectiveTeacher =
    currentUser?.role === 'admin'
      ? {
          fullName: currentUser.fullName,
          avatarUrl: currentUser.avatarUrl,
          avatarConfig: currentUser.avatarConfig,
          teacherStatus: currentUser.teacherStatus,
        }
      : teacherSummary;
  const teacherStatusMeta = getTeacherStatusMeta(effectiveTeacher?.teacherStatus || 'online');

  const menuItems = [
    { id: 'home', label: 'Trang chủ', icon: Home, badge: null },
    { id: 'lessons', label: 'Học theo bài', icon: BookOpen, badge: '25 bài' },
    { id: 'practice', label: 'Luyện tập', icon: PenTool, badge: null },
    { id: 'exam', label: 'Kiểm tra', icon: FileCheck2, badge: null },
    { id: 'plans', label: 'Kế hoạch của tôi', icon: CalendarCheck2, badge: null },
    ...(!isAdmin
      ? [
          {
            id: 'support',
            label: 'Thắc mắc của tôi',
            icon: MessageSquareHeart,
            badge: unreadSupportCount > 0 ? String(unreadSupportCount) : null,
          },
        ]
      : []),
    { id: 'profile', label: 'Hồ sơ cá nhân', icon: UserIcon, badge: null },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    setIsOpenMobile(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 left-0 bottom-0 w-72 bg-white border-r border-[#E2E8F0] z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#2563EB] to-[#0D9488] flex items-center justify-center text-white shadow-sm shadow-blue-600/20 shrink-0">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                Hóa học 11 · KNTT
              </div>
              <h1 className="text-base font-extrabold text-[#1E293B] leading-tight">
                Học Hóa cùng Thầy Khiêm
              </h1>
            </div>
          </div>
        </div>

        {/* Teacher Banner */}
        <div className="mx-4 mt-4 p-3 rounded-2xl bg-[#F5F8FF] border border-[#E2E8F0] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <UserAvatar
              fullName={effectiveTeacher?.fullName || 'Lê Thiện Khiêm'}
              role="admin"
              avatarUrl={effectiveTeacher?.avatarUrl}
              avatarConfig={effectiveTeacher?.avatarConfig}
              teacherStatus={effectiveTeacher?.teacherStatus}
              size="sm"
              showVerifiedTeacherBadge
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#1E293B] truncate">
                GV: {effectiveTeacher?.fullName || 'Lê Thiện Khiêm'}
              </div>
              <div className="text-[11px] text-[#64748B] flex items-center gap-1.5 mt-0.5">
                <span className={`w-2 h-2 rounded-full shrink-0 ${teacherStatusMeta.dotColorClass}`} />
                <span className="truncate">{teacherStatusMeta.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav aria-label="Điều hướng chính" className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive 
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] font-bold border border-[#BFDBFE]/70' 
                    : 'text-[#64748B] hover:bg-[#F5F8FF] hover:text-[#1E293B]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[11px] px-2 py-0.5 rounded-md font-bold ${
                    isActive ? 'bg-white text-[#2563EB]' : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Admin Dashboard tab if Admin */}
          {isAdmin && (
            <div className="pt-3 mt-3 border-t border-[#E2E8F0]">
              <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                Khu vực Quản trị
              </div>
              <button
                id="sidebar-link-admin"
                type="button"
                onClick={() => handleSelect('admin')}
                className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === 'admin' 
                    ? 'bg-[#FFFBEB] text-[#78350F] font-bold border border-[#FDE68A]' 
                    : 'text-[#1E293B] hover:bg-[#FFFBEB]/60 hover:text-[#78350F]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-[#D97706]" />
                  <span>Quản trị Thầy Khiêm</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {unreadTeacherSupportCount > 0 && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md font-bold bg-[#FEF3C7] text-[#92400E] tabular-nums">
                      {unreadTeacherSupportCount}
                    </span>
                  )}
                  <ChevronRight className="w-3.5 h-3.5 text-[#D97706]" />
                </div>
              </button>
            </div>
          )}
        </nav>
      </aside>
    </>
  );
};
