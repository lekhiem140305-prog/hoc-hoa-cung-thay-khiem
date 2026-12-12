import React, { useEffect, useState } from 'react';
import {
  MessageSquareHeart,
  MessageSquarePlus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { SupportLaunchContext, SupportThread, User } from '../types';
import { apiService } from '../services/api';
import { getSupportStatusMeta } from './SupportAttachmentControls';
import { SupportThreadView } from './SupportThreadView';

interface MySupportThreadsViewProps {
  currentUser: User;
  selectedThreadId?: string | null;
  onSelectThreadId?: (threadId: string | null) => void;
  onOpenNewSupportModal: (ctx: SupportLaunchContext) => void;
  onOpenAppResource: (lessonId: number, tab?: 'theory' | 'experiments' | 'quiz') => void;
  onUnreadCountChange?: (unreadCount: number) => void;
  liveTick?: number;
}

export const MySupportThreadsView: React.FC<MySupportThreadsViewProps> = ({
  currentUser,
  selectedThreadId = null,
  onSelectThreadId,
  onOpenNewSupportModal,
  onOpenAppResource,
  onUnreadCountChange,
  liveTick = 0,
}) => {
  const [threads, setThreads] = useState<SupportThread[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [localSelectedId, setLocalSelectedId] = useState<string | null>(selectedThreadId);

  useEffect(() => {
    if (selectedThreadId) {
      setLocalSelectedId(selectedThreadId);
    }
  }, [selectedThreadId]);

  const activeId = selectedThreadId !== undefined ? selectedThreadId : localSelectedId;
  const setActiveId = (id: string | null) => {
    setLocalSelectedId(id);
    onSelectThreadId?.(id);
  };

  const loadThreads = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiService.getSupportThreads(currentUser.id, {
        status: statusFilter,
        search: searchQuery.trim() || undefined,
      });
      setThreads(res.threads);
      onUnreadCountChange?.(res.unreadCount);
      if (!activeId && res.threads.length > 0 && typeof window !== 'undefined' && window.innerWidth >= 1024) {
        setActiveId(res.threads[0].id);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Không thể tải danh sách thắc mắc.');
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadThreads(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, statusFilter, searchQuery, liveTick]);

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <section className="lab-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
            <MessageSquareHeart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Thắc mắc của tôi
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5 leading-relaxed">
              Xem lại toàn bộ câu hỏi em đã gửi theo từng bài học, bài tập hoặc kế hoạch tự học và trao đổi riêng với giáo viên.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadThreads(false)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F5F8FF] text-xs font-bold text-[#475569] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>

          {currentUser.role === 'student' && (
            <button
              id="btn-new-general-support"
              type="button"
              onClick={() =>
                onOpenNewSupportModal({
                  contextType: 'general',
                  contextLabel: 'Hỏi đáp Hóa học 11 · Trao đổi chung',
                  defaultTitle: 'Thắc mắc bài học Hóa học 11',
                })
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Gửi thắc mắc mới</span>
            </button>
          )}
        </div>
      </section>

      {/* Filter Bar */}
      <div className="lab-card p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'waiting_reply', label: 'Chờ phản hồi' },
            { id: 'discussing', label: 'Đang trao đổi' },
            { id: 'resolved_by_student', label: 'Đã giải đáp' },
            { id: 'reopened', label: 'Đã mở lại' },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === st.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0] hover:bg-[#EFF6FF]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tiêu đề hoặc bài học..."
            className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm">
          {errorMsg}
        </div>
      )}

      {/* Split Master-Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Thread List */}
        <section
          className={`lg:col-span-5 lab-card overflow-hidden flex flex-col ${
            activeId ? 'hidden lg:flex' : 'flex'
          }`}
          style={{ minHeight: '520px', maxHeight: '72vh' }}
        >
          <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-extrabold text-[#1E293B] tabular-nums">
            Danh sách trao đổi ({threads.length})
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
            {isLoading && threads.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">
                Đang tải danh sách thắc mắc...
              </div>
            ) : threads.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquareHeart className="w-8 h-8 text-[#94A3B8] mx-auto" />
                <div className="text-sm font-bold text-[#1E293B]">
                  Chưa có thắc mắc nào trong mục này
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Khi học bài, làm bài tập hoặc thực hiện nhiệm vụ tự học, em có thể bấm nút &ldquo;Gửi thắc mắc&rdquo; để trao đổi riêng với giáo viên.
                </p>
              </div>
            ) : (
              threads.map((thr) => {
                const st = getSupportStatusMeta(thr.status);
                const selected = activeId === thr.id;
                return (
                  <button
                    key={thr.id}
                    type="button"
                    onClick={() => setActiveId(thr.id)}
                    className={`w-full text-left p-4 space-y-1.5 transition-colors cursor-pointer ${
                      selected ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs sm:text-sm font-extrabold text-[#1E293B] line-clamp-1">
                        {thr.title}
                      </div>
                      {thr.hasUnreadForStudent && (
                        <span className="px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold shrink-0">
                          Phản hồi mới
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] font-semibold text-[#2563EB] truncate">
                      {thr.contextLabel}
                    </div>

                    <div className="text-xs text-[#64748B] line-clamp-2">
                      {thr.lastMessagePreview || thr.whatIsStuck}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 text-[11px] tabular-nums">
                      <span className={`px-2 py-0.5 rounded-lg font-bold border ${st.className}`}>
                        {st.label}
                      </span>
                      <span className="text-[#94A3B8]">
                        {thr.messageCount} tin nhắn · {new Date(thr.updatedAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Thread Conversation View */}
        <section
          className={`lg:col-span-7 lab-card overflow-hidden flex flex-col ${
            activeId ? 'flex' : 'hidden lg:flex'
          }`}
          style={{ minHeight: '520px', maxHeight: '72vh' }}
        >
          {activeId ? (
            <SupportThreadView
              threadId={activeId}
              currentUser={currentUser}
              onBack={() => setActiveId(null)}
              backLabel="Danh sách thắc mắc"
              onThreadUpdated={() => void loadThreads(true)}
              onOpenAppResource={onOpenAppResource}
              liveTick={liveTick}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2 text-[#64748B]">
              <MessageSquareHeart className="w-10 h-10 text-[#94A3B8]" />
              <div className="text-sm font-bold text-[#1E293B]">
                Chọn một cuộc trao đổi để xem nội dung chi tiết
              </div>
              <p className="text-xs max-w-md">
                Toàn bộ câu hỏi, hình ảnh, file Word và phản hồi của giáo viên được lưu giữ tại đây để em xem lại khi ôn tập.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
