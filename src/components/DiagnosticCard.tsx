import React from 'react';
import {
  ClipboardCheck,
  Play,
  RotateCcw,
  Eye,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  DiagnosticAttemptLabel,
  DiagnosticLessonStateResponse,
} from '../types';
import { DIAGNOSTIC_INTRO_COPY } from '../data/diagnosticBank';

interface DiagnosticCardProps {
  lessonId: number;
  lessonTitle: string;
  state: DiagnosticLessonStateResponse | null;
  isLoading: boolean;
  isStarting: boolean;
  error: string | null;
  onStart: (attemptLabel?: DiagnosticAttemptLabel) => void;
  onResume: () => void;
  onViewResult: () => void;
  onRetryLoad: () => void;
}

export const DiagnosticCard: React.FC<DiagnosticCardProps> = ({
  lessonTitle,
  state,
  isLoading,
  isStarting,
  error,
  onStart,
  onResume,
  onViewResult,
  onRetryLoad,
}) => {
  const status = state?.overallStatus || 'not_started';
  const config = state?.testConfig;
  const questionCount = config
    ? Math.min(config.questionCount, Math.max(1, state?.approvedQuestionCount || config.questionCount))
    : 6;
  const estimatedMinutes = config?.estimatedMinutes ?? 6;
  const submittedCount = state?.submittedAttempts.length || 0;
  const allowRetake = config?.allowRetake ?? true;
  const noApprovedQuestions = state !== null && state.approvedQuestionCount === 0;

  const statusMeta =
    status === 'submitted'
      ? {
          label: 'Đã nộp',
          className: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />,
        }
      : status === 'in_progress'
      ? {
          label: 'Đang làm',
          className: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
          icon: <Clock className="w-3.5 h-3.5 text-[#D97706]" />,
        }
      : {
          label: 'Chưa bắt đầu',
          className: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
          icon: <ClipboardCheck className="w-3.5 h-3.5 text-[#2563EB]" />,
        };

  return (
    <section
      aria-label="Kiểm tra kiến thức ban đầu"
      className="lab-card p-5 sm:p-6 border-[#BFDBFE] bg-gradient-to-br from-white via-[#F8FBFF] to-[#F0FDFA]/60"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                Đánh giá chẩn đoán trước học · {lessonTitle}
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] leading-snug">
                {config?.title || 'Kiểm tra kiến thức ban đầu'}
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${statusMeta.className}`}
            >
              {statusMeta.icon}
              <span>{statusMeta.label}</span>
            </span>
          </div>

          <p className="text-sm text-[#334155] leading-relaxed">
            {config?.purpose || DIAGNOSTIC_INTRO_COPY}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#64748B] tabular-nums">
            <span>{questionCount} câu hỏi</span>
            <span aria-hidden="true">·</span>
            <span>Thời gian ước tính: {estimatedMinutes} phút</span>
            <span aria-hidden="true">·</span>
            <span>Không chặn quyền xem bài học</span>
            {submittedCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0F766E] font-bold">
                  Đã lưu {submittedCount} lượt (giữ nguyên lượt xuất phát)
                </span>
              </>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={onRetryLoad}
                className="font-bold underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Thử lại
              </button>
            </div>
          )}

          {noApprovedQuestions && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
              Giáo viên hiện đang cập nhật bộ câu hỏi chính thức cho bài học này. Em vẫn có thể học các mục bên dưới bình thường.
            </div>
          )}
        </div>

        {/* CTA Area */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isLoading ? (
            <div className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F1F5F9] text-[#64748B] text-xs sm:text-sm font-bold inline-flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
              <span>Đang tải...</span>
            </div>
          ) : status === 'not_started' ? (
            <button
              id="btn-diagnostic-start"
              type="button"
              disabled={isStarting || noApprovedQuestions}
              onClick={() => onStart('initial')}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold inline-flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{isStarting ? 'Đang khởi tạo...' : 'Bắt đầu'}</span>
            </button>
          ) : status === 'in_progress' ? (
            <button
              id="btn-diagnostic-resume"
              type="button"
              onClick={onResume}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-bold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Tiếp tục</span>
            </button>
          ) : (
            <>
              <button
                id="btn-diagnostic-view-result"
                type="button"
                onClick={onViewResult}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Xem kết quả</span>
              </button>
              {allowRetake && !noApprovedQuestions && (
                <button
                  id="btn-diagnostic-retake"
                  type="button"
                  disabled={isStarting}
                  onClick={() => onStart('retake_after_feedback')}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{isStarting ? 'Đang mở...' : 'Làm lại sau phản hồi'}</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
