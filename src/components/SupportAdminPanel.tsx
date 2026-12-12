import React, { useEffect, useState } from 'react';
import {
  Filter,
  MessageSquareHeart,
  RefreshCw,
  Search,
} from 'lucide-react';
import { SupportThread, User } from '../types';
import { apiService } from '../services/api';
import { LESSON_DETAILS } from '../data/lessonDetails';
import { getSupportStatusMeta } from './SupportAttachmentControls';
import { SupportThreadView } from './SupportThreadView';

interface SupportAdminPanelProps {
  currentUser: User;
  initialThreadId?: string | null;
  onOpenAppResource?: (lessonId: number, tab?: 'theory' | 'experiments' | 'quiz') => void;
  onUnreadCountChange?: (unreadCount: number) => void;
  liveTick?: number;
}

export const SupportAdminPanel: React.FC<SupportAdminPanelProps> = ({
  currentUser,
  initialThreadId = null,
  onOpenAppResource,
  onUnreadCountChange,
  liveTick = 0,
}) => {
  const [threads, setThreads] = useState<SupportThread[]>([]);
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [classFilter, setClassFilter] = useState('ALL');
  const [lessonFilter, setLessonFilter] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(initialThreadId);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialThreadId) {
      setSelectedThreadId(initialThreadId);
    }
  }, [initialThreadId]);

  const loadThreads = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiService.getSupportThreads(currentUser.id, {
        className: classFilter,
        lessonId: lessonFilter,
        status: statusFilter,
        unreadOnly,
        search: searchQuery.trim() || undefined,
      });
      setThreads(res.threads);
      setAvailableClasses(res.availableClasses || []);
      setUnreadCount(res.unreadCount);
      onUnreadCountChange?.(res.unreadCount);

      if (
        !selectedThreadId &&
        res.threads.length > 0 &&
        typeof window !== 'undefined' &&
        window.innerWidth >= 1024
      ) {
        setSelectedThreadId(res.threads[0].id);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Không thể tải danh sách thắc mắc của học sinh.');
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadThreads(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, classFilter, lessonFilter, statusFilter, unreadOnly, searchQuery, liveTick]);

  const waitingCount = threads.filter(
    (t) => t.status === 'waiting_reply' || t.status === 'reopened'
  ).length;
  const resolvedCount = threads.filter((t) => t.status === 'resolved_by_student').length;

  return (
    <div className="space-y-5">
      {/* Summary Header */}
      <section className="lab-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
                Thắc mắc của học sinh
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                Đọc phần học sinh vướng mắc, bài làm đã thử, tệp đính kèm và gửi gợi ý hỗ trợ theo từng lớp phụ trách.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadThreads(false)}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F5F8FF] text-xs font-bold text-[#1E293B] inline-flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Cập nhật</span>
          </button>
        </div>

        {/* Real counts only (never auto-scores self-directed competence) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#E2E8F0] tabular-nums">
          <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] font-bold text-[#64748B]">Tổng luồng theo bộ lọc</div>
            <div className="text-xl font-black text-[#1E293B] mt-0.5">{threads.length}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
            <div className="text-[11px] font-bold text-[#92400E]">Chờ GV phản hồi / Mở lại</div>
            <div className="text-xl font-black text-[#92400E] mt-0.5">{waitingCount}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
            <div className="text-[11px] font-bold text-[#1D4ED8]">Tin chưa đọc</div>
            <div className="text-xl font-black text-[#2563EB] mt-0.5">{unreadCount}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]">
            <div className="text-[11px] font-bold text-[#0F766E]">HS đã xác nhận hiểu</div>
            <div className="text-xl font-black text-[#0F766E] mt-0.5">{resolvedCount}</div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="lab-card p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E293B]">
          <Filter className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>Lọc thắc mắc theo lớp, bài học và trạng thái</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên học sinh, tiêu đề hoặc nội dung..."
              className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B]"
            />
          </div>

          <select
            aria-label="Lọc theo lớp"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#1E293B]"
          >
            <option value="ALL">Tất cả các lớp phụ trách</option>
            {availableClasses.map((cls) => (
              <option key={cls} value={cls}>
                Lớp {cls}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo bài học"
            value={lessonFilter ?? ''}
            onChange={(e) => setLessonFilter(e.target.value ? Number(e.target.value) : null)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#1E293B]"
          >
            <option value="">Tất cả bài học</option>
            {Object.values(LESSON_DETAILS).map((l) => (
              <option key={l.id} value={l.id}>
                Bài {l.lessonNumber}: {l.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#1E293B]"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="waiting_reply">Chờ phản hồi</option>
            <option value="reopened">Đã mở lại</option>
            <option value="discussing">Đang trao đổi</option>
            <option value="resolved_by_student">Đã giải đáp (HS xác nhận)</option>
          </select>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#1E293B] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
          />
          <span>Chỉ hiện thắc mắc có tin nhắn chưa đọc</span>
        </label>
      </section>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm">
          {errorMsg}
        </div>
      )}

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          className={`lg:col-span-5 lab-card overflow-hidden flex flex-col ${
            selectedThreadId ? 'hidden lg:flex' : 'flex'
          }`}
          style={{ minHeight: '540px', maxHeight: '75vh' }}
        >
          <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-extrabold text-[#1E293B] tabular-nums">
            Hàng đợi hỗ trợ ({threads.length})
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
            {isLoading && threads.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">
                Đang tải thắc mắc của học sinh...
              </div>
            ) : threads.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquareHeart className="w-8 h-8 text-[#94A3B8] mx-auto" />
                <div className="text-sm font-bold text-[#1E293B]">
                  Chưa có thắc mắc nào khớp bộ lọc
                </div>
                <p className="text-xs text-[#64748B]">
                  Khi học sinh gửi câu hỏi từ bài học, bài tập hoặc kế hoạch tự học, câu hỏi sẽ xuất hiện tại đây.
                </p>
              </div>
            ) : (
              threads.map((thr) => {
                const st = getSupportStatusMeta(thr.status);
                const active = selectedThreadId === thr.id;
                return (
                  <button
                    key={thr.id}
                    type="button"
                    onClick={() => setSelectedThreadId(thr.id)}
                    className={`w-full text-left p-4 space-y-1.5 transition-colors cursor-pointer ${
                      active ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs sm:text-sm font-extrabold text-[#1E293B] line-clamp-1">
                        {thr.title}
                      </div>
                      {thr.hasUnreadForTeacher && (
                        <span className="px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold shrink-0">
                          Chưa đọc
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] font-bold text-[#475569]">
                      {thr.studentName} · Lớp {thr.studentClassName}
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

        <section
          className={`lg:col-span-7 lab-card overflow-hidden flex flex-col ${
            selectedThreadId ? 'flex' : 'hidden lg:flex'
          }`}
          style={{ minHeight: '540px', maxHeight: '75vh' }}
        >
          {selectedThreadId ? (
            <SupportThreadView
              threadId={selectedThreadId}
              currentUser={currentUser}
              onBack={() => setSelectedThreadId(null)}
              backLabel="Danh sách học sinh"
              onThreadUpdated={() => void loadThreads(true)}
              onOpenAppResource={onOpenAppResource}
              liveTick={liveTick}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2 text-[#64748B]">
              <MessageSquareHeart className="w-10 h-10 text-[#94A3B8]" />
              <div className="text-sm font-bold text-[#1E293B]">
                Chọn một thắc mắc của học sinh để xem và phản hồi
              </div>
              <p className="text-xs max-w-md">
                Hệ thống hiển thị đầy đủ bài học/nhiệm vụ liên quan, phần học sinh đã thử, ảnh hoặc file Word học sinh đính kèm.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
