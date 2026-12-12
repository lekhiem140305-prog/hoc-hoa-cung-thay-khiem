import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  PauseCircle,
  Send,
  HelpCircle,
  CheckCircle2,
  CloudOff,
  Cloud,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import {
  DiagnosticActiveQuestionView,
  DiagnosticAttemptClientView,
  DiagnosticResponseStatus,
  DiagnosticTestConfig,
  User,
} from '../types';
import {
  apiService,
  DiagnosticAnswerDraftItem,
  readDiagnosticLocalDraft,
  readDiagnosticOfflineQueue,
} from '../services/api';
import { getAttemptLabelText } from '../utils/diagnosticEngine';

interface DiagnosticTestRunnerProps {
  currentUser: User;
  testConfig: DiagnosticTestConfig;
  attempt: DiagnosticAttemptClientView;
  onAttemptUpdated: (attempt: DiagnosticAttemptClientView) => void;
  onPaused: (attempt: DiagnosticAttemptClientView) => void;
  onSubmitted: (attempt: DiagnosticAttemptClientView) => void;
  onExitToCard: () => void;
}

type SyncState = 'idle' | 'saving' | 'synced' | 'offline_pending' | 'error';

export const DiagnosticTestRunner: React.FC<DiagnosticTestRunnerProps> = ({
  currentUser,
  testConfig,
  attempt,
  onAttemptUpdated,
  onPaused,
  onSubmitted,
  onExitToCard,
}) => {
  const questions = attempt.questions as DiagnosticActiveQuestionView[];
  const [currentIndex, setCurrentIndex] = useState(0);

  // Merge server answers with any newer local draft (e.g. saved offline before reload)
  const [localAnswers, setLocalAnswers] = useState<
    Record<
      string,
      {
        questionId: string;
        selectedDisplayIndex: number | null;
        responseStatus: DiagnosticResponseStatus;
        savedAt: string;
      }
    >
  >(() => {
    const merged: Record<string, any> = {};
    const draft = readDiagnosticLocalDraft(currentUser.id, attempt.id);
    for (const q of questions) {
      const srv = attempt.answers?.[q.id];
      const loc = draft[q.id];
      if (loc && (!srv || !srv.savedAt || loc.savedAt > srv.savedAt)) {
        merged[q.id] = {
          questionId: q.id,
          selectedDisplayIndex: loc.selectedDisplayIndex,
          responseStatus: loc.responseStatus,
          savedAt: loc.savedAt,
        };
      } else if (srv) {
        merged[q.id] = {
          questionId: q.id,
          selectedDisplayIndex: srv.selectedDisplayIndex,
          responseStatus: srv.responseStatus,
          savedAt: srv.savedAt,
        };
      } else {
        merged[q.id] = {
          questionId: q.id,
          selectedDisplayIndex: null,
          responseStatus: 'unanswered',
          savedAt: attempt.updatedAt,
        };
      }
    }
    return merged;
  });

  const [syncState, setSyncState] = useState<SyncState>(() => {
    const pending = readDiagnosticOfflineQueue(currentUser.id, attempt.id);
    if (pending.length > 0 || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return 'offline_pending';
    }
    return 'synced';
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPausing, setIsPausing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMissingConfirm, setShowMissingConfirm] = useState(false);

  const submitLockRef = useRef(false);
  const clientSubmissionIdRef = useRef(`diag_sub_${attempt.id}_${Date.now()}`);

  // Sync queued answers automatically when mounted online or when browser regains network
  useEffect(() => {
    let mounted = true;

    const trySync = async () => {
      const queue = readDiagnosticOfflineQueue(currentUser.id, attempt.id);
      if (queue.length === 0) {
        if (mounted && navigator.onLine) setSyncState('synced');
        return;
      }
      setSyncState('saving');
      const res = await apiService.syncDiagnosticOfflineQueue(currentUser.id, attempt.id);
      if (!mounted) return;
      if (res.synced) {
        setSyncState('synced');
        setStatusMessage(null);
        if (res.attempt) onAttemptUpdated(res.attempt);
      } else {
        setSyncState('offline_pending');
      }
    };

    const handleOnline = () => {
      void trySync();
    };
    const handleOffline = () => {
      if (mounted) setSyncState('offline_pending');
    };

    void trySync();
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      mounted = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [currentUser.id, attempt.id, onAttemptUpdated]);

  const currentQuestion = questions[currentIndex];

  const { respondedCount, unansweredNumbers } = useMemo(() => {
    let count = 0;
    const missing: number[] = [];
    questions.forEach((q, idx) => {
      const a = localAnswers[q.id];
      if (a && (a.responseStatus === 'answered' || a.responseStatus === 'dont_know')) {
        count++;
      } else {
        missing.push(idx + 1);
      }
    });
    return { respondedCount: count, unansweredNumbers: missing };
  }, [questions, localAnswers]);

  const handleSelectResponse = async (
    questionId: string,
    responseStatus: DiagnosticResponseStatus,
    selectedDisplayIndex: number | null
  ) => {
    const nowIso = new Date().toISOString();
    setLocalAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        responseStatus,
        selectedDisplayIndex,
        savedAt: nowIso,
      },
    }));
    setStatusMessage(null);
    setSyncState('saving');

    try {
      const res = await apiService.saveDiagnosticAnswer(currentUser.id, attempt.id, {
        questionId,
        responseStatus,
        selectedDisplayIndex,
      });
      if (res.offlineQueued) {
        setSyncState('offline_pending');
      } else {
        setSyncState('synced');
        if (res.attempt) {
          onAttemptUpdated(res.attempt);
        }
      }
    } catch (err: any) {
      setSyncState('error');
      setStatusMessage(err?.message || 'Không thể lưu thay đổi câu trả lời.');
    }
  };

  const handlePause = async () => {
    setIsPausing(true);
    setStatusMessage(null);
    try {
      const pausedAttempt = await apiService.pauseDiagnosticAttempt(currentUser.id, attempt.id);
      onPaused(pausedAttempt);
    } catch {
      // Even if offline, local draft is safe; let student exit back to card
      onExitToCard();
    } finally {
      setIsPausing(false);
    }
  };

  const executeSubmit = async () => {
    if (submitLockRef.current || isSubmitting) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    setShowMissingConfirm(false);
    setStatusMessage(null);

    const finalAnswers: DiagnosticAnswerDraftItem[] = questions.map((q) => {
      const ans = localAnswers[q.id];
      return {
        questionId: q.id,
        responseStatus: ans?.responseStatus || 'unanswered',
        selectedDisplayIndex:
          ans?.responseStatus === 'answered' ? ans.selectedDisplayIndex : null,
        savedAt: ans?.savedAt || new Date().toISOString(),
      };
    });

    try {
      const res = await apiService.submitDiagnosticAttempt(
        currentUser.id,
        attempt.id,
        clientSubmissionIdRef.current,
        finalAnswers
      );
      onSubmitted(res.attempt);
    } catch (err: any) {
      setStatusMessage(
        err?.message ||
          'Chưa thể nộp bài lên máy chủ. Câu trả lời vẫn được lưu an toàn trên thiết bị.'
      );
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncState('offline_pending');
      }
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleClickSubmit = () => {
    if (unansweredNumbers.length > 0) {
      setShowMissingConfirm(true);
      return;
    }
    void executeSubmit();
  };

  if (!currentQuestion) {
    return (
      <div className="lab-card p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#1E293B]">Không có câu hỏi nào trong lượt làm này.</p>
        <button
          type="button"
          onClick={onExitToCard}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
        >
          Quay lại
        </button>
      </div>
    );
  }

  const currentAns = localAnswers[currentQuestion.id];

  return (
    <section
      aria-label="Làm bài kiểm tra kiến thức ban đầu"
      className="lab-card p-5 sm:p-7 space-y-6 border-[#BFDBFE]"
    >
      {/* Header & Save Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#2563EB]">
            <button
              type="button"
              onClick={onExitToCard}
              className="inline-flex items-center gap-1 text-[#64748B] hover:text-[#1E293B] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Thu gọn</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>{getAttemptLabelText(attempt.attemptLabel)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Đề v{attempt.testVersion}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
            {testConfig.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#1E293B] tabular-nums">
            Đã trả lời {respondedCount}/{questions.length} câu
          </div>

          {syncState === 'saving' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#1D4ED8]">
              <span className="w-3 h-3 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
              <span>Đang lưu...</span>
            </span>
          )}
          {syncState === 'synced' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs font-bold text-[#0F766E]">
              <Cloud className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>Đã lưu trên hệ thống</span>
            </span>
          )}
          {syncState === 'offline_pending' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-bold text-[#92400E]">
              <CloudOff className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Đã lưu trên thiết bị, đang chờ đồng bộ</span>
            </span>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Question Navigator */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="font-bold">Danh sách câu hỏi</span>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2563EB]" /> Đã chọn đáp án
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" /> Em chưa biết
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#E2E8F0]" /> Chưa làm
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const ans = localAnswers[q.id];
            const isCurrent = idx === currentIndex;
            const status = ans?.responseStatus || 'unanswered';

            let colorClass = 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]';
            if (status === 'answered') {
              colorClass = 'bg-[#2563EB] text-white border-[#2563EB]';
            } else if (status === 'dont_know') {
              colorClass = 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`min-w-[44px] min-h-[44px] px-3 rounded-xl text-xs font-extrabold border tabular-nums transition-all cursor-pointer ${colorClass} ${
                  isCurrent ? 'ring-2 ring-offset-2 ring-[#2563EB]' : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Content */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B]">
          <span className="text-[#1D4ED8] font-extrabold tabular-nums">
            Câu {currentIndex + 1}/{questions.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {currentQuestion.questionKind === 'foundation'
              ? 'Kiến thức nền liên quan'
              : 'Thăm dò nội dung bài học'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#0F766E]">{currentQuestion.knowledgeGroupTitle}</span>
        </div>

        <div className="text-base sm:text-[17px] font-bold text-[#1E293B] leading-relaxed">
          {currentQuestion.content}
        </div>

        <div className="space-y-2.5">
          {currentQuestion.displayOptions.map((optText, optIdx) => {
            const isSelected =
              currentAns?.responseStatus === 'answered' &&
              currentAns.selectedDisplayIndex === optIdx;

            return (
              <button
                key={optIdx}
                type="button"
                onClick={() =>
                  void handleSelectResponse(currentQuestion.id, 'answered', optIdx)
                }
                className={`w-full min-h-[52px] p-3.5 sm:p-4 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20 text-[#1E293B]'
                    : 'bg-white border-[#E2E8F0] hover:border-[#93C5FD] text-[#1E293B]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span className="text-sm sm:text-[15px] font-medium leading-relaxed flex-1">
                  {optText}
                </span>
                {isSelected && (
                  <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Distinct "Em chưa biết" Option */}
        <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
          <button
            id="btn-diagnostic-dont-know"
            type="button"
            onClick={() =>
              void handleSelectResponse(currentQuestion.id, 'dont_know', null)
            }
            className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
              currentAns?.responseStatus === 'dont_know'
                ? 'bg-[#FFFBEB] border-[#D97706] ring-2 ring-[#F59E0B]/25 text-[#78350F]'
                : 'bg-white border-dashed border-[#CBD5E1] hover:border-[#D97706] text-[#475569]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <HelpCircle
                className={`w-5 h-5 shrink-0 ${
                  currentAns?.responseStatus === 'dont_know'
                    ? 'text-[#D97706]'
                    : 'text-[#64748B]'
                }`}
              />
              <span className="text-sm font-bold">Em chưa biết</span>
            </div>
            <span className="text-xs font-semibold">
              {currentAns?.responseStatus === 'dont_know'
                ? 'Đã đánh dấu chưa biết'
                : 'Chọn nếu em chưa chắc kiến thức này'}
            </span>
          </button>

          {currentAns && currentAns.responseStatus !== 'unanswered' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  void handleSelectResponse(currentQuestion.id, 'unanswered', null)
                }
                className="text-xs font-semibold text-[#64748B] hover:text-[#1E293B] underline cursor-pointer"
              >
                Bỏ chọn câu này
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#1E293B] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            disabled={currentIndex >= questions.length - 1}
            onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#1E293B] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <span>Câu tiếp</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-diagnostic-pause"
            type="button"
            disabled={isPausing || isSubmitting}
            onClick={() => void handlePause()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#FFFBEB] border border-[#CBD5E1] text-[#475569] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PauseCircle className="w-4 h-4 text-[#D97706]" />
            <span>{isPausing ? 'Đang tạm dừng...' : 'Tạm dừng'}</span>
          </button>

          <button
            id="btn-diagnostic-submit"
            type="button"
            disabled={isSubmitting}
            onClick={handleClickSubmit}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-xs disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Đang nộp bài...' : 'Nộp bài'}</span>
          </button>
        </div>
      </div>

      {/* Warning Modal if some questions are unanswered */}
      {showMissingConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 border border-[#E2E8F0] shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-[#1E293B]">
                  Còn {unansweredNumbers.length} câu chưa trả lời
                </h4>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Em chưa chọn đáp án hoặc mục &ldquo;Em chưa biết&rdquo; ở câu{' '}
                  <strong className="text-[#1E293B]">{unansweredNumbers.join(', ')}</strong>. Em muốn quay lại làm tiếp hay vẫn nộp bài?
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowMissingConfirm(false);
                  if (unansweredNumbers[0]) {
                    setCurrentIndex(unansweredNumbers[0] - 1);
                  }
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs sm:text-sm font-bold text-[#1E293B] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Quay lại câu còn trống
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void executeSubmit()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                Vẫn nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
