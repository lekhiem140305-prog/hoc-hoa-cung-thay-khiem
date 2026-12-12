import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Flag,
  History,
  Lock,
  MessageSquareHeart,
  Play,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import {
  ALKANE_EXAM_DURATION_MINUTES,
  ALKANE_EXAM_SUBTITLE,
  ALKANE_EXAM_TITLE,
  ALKANE_PART_I_BANK,
  ALKANE_PART_II_BANK,
  ALKANE_PART_III_BANK,
  ALKANE_VM_25C_1BAR,
} from '../data/alkanePracticeBank';
import { apiService } from '../services/api';
import {
  AlkaneActiveSession,
  AlkaneAttemptQuestionBreakdown,
  AlkaneExamAttempt,
  LeaderboardResponse,
  SupportLaunchContext,
  User,
} from '../types';
import {
  buildDefaultAlkaneExam,
  createActiveAlkaneSession,
  formatScoreVi,
  generateCustomAlkaneExam,
  getUnansweredSummary,
  PART_I_BY_CODE,
  PART_II_BY_CODE,
  PART_III_BY_CODE,
} from '../utils/alkaneExamEngine';
import { QuizResultHonorBoard } from './QuizResultHonorBoard';

interface AlkanePracticeExamProps {
  currentUser: User;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

type LandingTab = 'matrix' | 'history' | 'saved_wrong' | 'review_bank';
type ReviewFilter = 'all' | 'wrong_or_blank' | 'I' | 'II' | 'III';

interface FlatQuestionRef {
  flatIndex: number;
  part: 'I' | 'II' | 'III';
  displayNumber: number;
  code: string;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDurationVi(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins} phút ${secs} giây`;
}

function formatDateTimeVi(iso: string): string {
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export const AlkanePracticeExam: React.FC<AlkanePracticeExamProps> = ({
  currentUser,
  onOpenSupportModal,
}) => {
  const [isLoadingState, setIsLoadingState] = useState(true);
  const [activeSession, setActiveSession] = useState<AlkaneActiveSession | null>(null);
  const [attempts, setAttempts] = useState<AlkaneExamAttempt[]>([]);
  const [savedWrongCodes, setSavedWrongCodes] = useState<string[]>([]);

  // View Mode: landing | active | review
  const [viewMode, setViewMode] = useState<'landing' | 'active' | 'review'>('landing');
  const [landingTab, setLandingTab] = useState<LandingTab>('matrix');
  const [selectedAttempt, setSelectedAttempt] = useState<AlkaneExamAttempt | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  // Active exam helpers
  const [remainingSeconds, setRemainingSeconds] = useState<number>(ALKANE_EXAM_DURATION_MINUTES * 60);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [latestLeaderboard, setLatestLeaderboard] = useState<LeaderboardResponse | null>(null);
  const [justSubmittedAttemptId, setJustSubmittedAttemptId] = useState<string | null>(null);
  const [canViewAnswers, setCanViewAnswers] = useState<boolean>(currentUser.role === 'admin' ? true : true);
  const [showBreakdownDetails, setShowBreakdownDetails] = useState<boolean>(false);
  const [zoomedImage, setZoomedImage] = useState<{ url: string; alt: string } | null>(null);
  const autoSubmittedRef = useRef<string | null>(null);
  const submitLockRef = useRef<boolean>(false);
  const serverSyncTimerRef = useRef<number | null>(null);
  const breakdownRef = useRef<HTMLDivElement | null>(null);

  // Load persisted state isolated by currentUser.id
  useEffect(() => {
    let cancelled = false;
    setIsLoadingState(true);
    setViewMode('landing');
    setSelectedAttempt(null);
    setLatestLeaderboard(null);
    setJustSubmittedAttemptId(null);
    setShowBreakdownDetails(false);
    setShowSubmitModal(false);
    setSubmitError(null);

    apiService
      .getAlkanePracticeState(currentUser.id)
      .then(async ({ activeSession: loadedActive, attempts: loadedAttempts, savedWrongCodes: loadedWrong }) => {
        if (cancelled) return;
        setSavedWrongCodes(loadedWrong);

        if (loadedActive && loadedActive.userId === currentUser.id) {
          const secsLeft = Math.floor((loadedActive.endTimeMs - Date.now()) / 1000);
          if (secsLeft <= 0) {
            // Session expired while away -> submit to server for authoritative grading
            try {
              const { attempt: graded, leaderboard } = await apiService.submitAlkaneSession(
                currentUser.id,
                loadedActive,
                true,
                loadedActive.sessionId
              );
              if (cancelled) return;
              setActiveSession(null);
              setAttempts([graded, ...loadedAttempts.filter((a) => a.id !== graded.id)]);
              setSelectedAttempt(graded);
              setLatestLeaderboard(leaderboard ?? null);
              setJustSubmittedAttemptId(graded.id);
              setShowBreakdownDetails(false);
              setViewMode('review');
            } catch (err: any) {
              if (cancelled) return;
              // Never fake success: keep session intact so student can retry submission
              setActiveSession(loadedActive);
              setAttempts(loadedAttempts);
              setRemainingSeconds(0);
              autoSubmittedRef.current = loadedActive.sessionId;
              setSubmitError(
                err?.message ||
                  'Hết giờ làm bài nhưng chưa gửi được kết quả lên máy chủ. Vui lòng bấm "Thử lại nộp bài".'
              );
              setViewMode('active');
            }
          } else {
            setActiveSession(loadedActive);
            setAttempts(loadedAttempts);
            setRemainingSeconds(secsLeft);
            setViewMode('active');
          }
        } else {
          setActiveSession(null);
          setAttempts(loadedAttempts);
          setViewMode('landing');
        }
        setIsLoadingState(false);
      })
      .catch(() => {
        if (!cancelled) setIsLoadingState(false);
      });

    return () => {
      cancelled = true;
      if (serverSyncTimerRef.current !== null) {
        window.clearTimeout(serverSyncTimerRef.current);
      }
    };
  }, [currentUser.id]);

  // Persist active session changes cleanly (local immediate + debounced server PUT)
  const persistActiveSession = (next: AlkaneActiveSession | null, immediateServer: boolean = false) => {
    if (!next) {
      if (serverSyncTimerRef.current !== null) {
        window.clearTimeout(serverSyncTimerRef.current);
      }
      void apiService.saveAlkaneActiveSession(currentUser.id, null);
      return;
    }

    // Immediate localStorage write so reload at any millisecond retains answers
    try {
      localStorage.setItem(`chem_alkane_active_${currentUser.id}`, JSON.stringify(next));
    } catch {
      // Ignore quota
    }

    if (serverSyncTimerRef.current !== null) {
      window.clearTimeout(serverSyncTimerRef.current);
    }

    if (immediateServer) {
      void apiService.saveAlkaneActiveSession(currentUser.id, next);
    } else {
      serverSyncTimerRef.current = window.setTimeout(() => {
        void apiService.saveAlkaneActiveSession(currentUser.id, next);
      }, 350);
    }
  };

  // Live countdown timer & auto-submit when expired
  useEffect(() => {
    if (viewMode !== 'active' || !activeSession) return;

    const tick = () => {
      const secsLeft = Math.ceil((activeSession.endTimeMs - Date.now()) / 1000);
      if (secsLeft <= 0) {
        setRemainingSeconds(0);
        if (autoSubmittedRef.current !== activeSession.sessionId) {
          autoSubmittedRef.current = activeSession.sessionId;
          void handleFinalizeSubmit(true);
        }
      } else {
        setRemainingSeconds(secsLeft);
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, activeSession?.sessionId, activeSession?.endTimeMs]);

  const flatQuestions: FlatQuestionRef[] = useMemo(() => {
    if (!activeSession) return [];
    const list: FlatQuestionRef[] = [];
    activeSession.partICodes.forEach((code, idx) => {
      list.push({ flatIndex: list.length, part: 'I', displayNumber: idx + 1, code });
    });
    activeSession.partIICodes.forEach((code, idx) => {
      list.push({ flatIndex: list.length, part: 'II', displayNumber: idx + 1, code });
    });
    activeSession.partIIICodes.forEach((code, idx) => {
      list.push({ flatIndex: list.length, part: 'III', displayNumber: idx + 1, code });
    });
    return list;
  }, [activeSession]);

  const currentRef = flatQuestions[activeSession?.currentFlatIndex ?? 0] || flatQuestions[0];

  const handleStartExam = (mode: 'default' | 'custom') => {
    const spec = mode === 'default' ? buildDefaultAlkaneExam() : generateCustomAlkaneExam();
    const nextSession = createActiveAlkaneSession(currentUser.id, spec, Date.now());
    autoSubmittedRef.current = null;
    submitLockRef.current = false;
    setSubmitError(null);
    setLatestLeaderboard(null);
    setJustSubmittedAttemptId(null);
    setShowBreakdownDetails(false);
    setActiveSession(nextSession);
    setRemainingSeconds(ALKANE_EXAM_DURATION_MINUTES * 60);
    setShowSubmitModal(false);
    setViewMode('active');
    persistActiveSession(nextSession, true);
  };

  const handleRetrySameExam = (attempt: AlkaneExamAttempt) => {
    const nextSession = createActiveAlkaneSession(
      currentUser.id,
      {
        examMode: attempt.examMode,
        examTitle: attempt.examTitle,
        partICodes: [...attempt.partICodes],
        partIICodes: [...attempt.partIICodes],
        partIIICodes: [...attempt.partIIICodes],
      },
      Date.now()
    );
    autoSubmittedRef.current = null;
    submitLockRef.current = false;
    setSubmitError(null);
    setLatestLeaderboard(null);
    setJustSubmittedAttemptId(null);
    setShowBreakdownDetails(false);
    setActiveSession(nextSession);
    setRemainingSeconds(ALKANE_EXAM_DURATION_MINUTES * 60);
    setShowSubmitModal(false);
    setViewMode('active');
    persistActiveSession(nextSession, true);
  };

  const handleFinalizeSubmit = async (autoSubmitted: boolean) => {
    if (!activeSession || submitLockRef.current) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    if (serverSyncTimerRef.current !== null) {
      window.clearTimeout(serverSyncTimerRef.current);
    }

    try {
      const { attempt: graded, leaderboard } = await apiService.submitAlkaneSession(
        currentUser.id,
        activeSession,
        autoSubmitted,
        activeSession.sessionId
      );
      setShowSubmitModal(false);
      setActiveSession(null);
      setAttempts((prev) => [graded, ...prev.filter((a) => a.id !== graded.id)]);
      setSelectedAttempt(graded);
      setLatestLeaderboard(leaderboard ?? null);
      setJustSubmittedAttemptId(graded.id);
      setShowBreakdownDetails(false);
      setReviewFilter('all');
      setViewMode('review');
    } catch (err: any) {
      // Keep activeSession & answers intact; never fake success
      setShowSubmitModal(false);
      setSubmitError(
        err?.message || 'Không thể lưu và chấm bài trên máy chủ. Bài làm của em vẫn được giữ nguyên, hãy bấm thử lại.'
      );
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const updateActiveSession = (updater: (prev: AlkaneActiveSession) => AlkaneActiveSession) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      persistActiveSession(next, false);
      return next;
    });
  };

  const handleSelectPartIOption = (code: string, option: 'A' | 'B' | 'C' | 'D' | null) => {
    updateActiveSession((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        partI: {
          ...prev.answers.partI,
          [code]: option,
        },
      },
    }));
  };

  const handleTogglePartIIStatement = (
    code: string,
    stmtKey: 'a' | 'b' | 'c' | 'd',
    choice: boolean
  ) => {
    updateActiveSession((prev) => {
      const currentEntry = prev.answers.partII[code] || { a: null, b: null, c: null, d: null };
      const nextValue = currentEntry[stmtKey] === choice ? null : choice;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          partII: {
            ...prev.answers.partII,
            [code]: {
              ...currentEntry,
              [stmtKey]: nextValue,
            },
          },
        },
      };
    });
  };

  const handleChangePartIIIInput = (code: string, rawValue: string) => {
    updateActiveSession((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        partIII: {
          ...prev.answers.partIII,
          [code]: rawValue,
        },
      },
    }));
  };

  const handleToggleFlag = (code: string) => {
    updateActiveSession((prev) => {
      const exists = prev.flaggedCodes.includes(code);
      return {
        ...prev,
        flaggedCodes: exists
          ? prev.flaggedCodes.filter((c) => c !== code)
          : [...prev.flaggedCodes, code],
      };
    });
  };

  const handleJumpToFlatIndex = (nextIndex: number) => {
    updateActiveSession((prev) => ({
      ...prev,
      currentFlatIndex: Math.max(0, Math.min(flatQuestions.length - 1, nextIndex)),
    }));
  };

  const handleToggleSaveWrongCode = (code: string) => {
    setSavedWrongCodes((prev) => {
      const exists = prev.includes(code);
      const next = exists ? prev.filter((c) => c !== code) : [...prev, code];
      void apiService.saveAlkaneWrongCodes(currentUser.id, next);
      return next;
    });
  };

  const teacherReviewBank = useMemo(() => {
    return [
      ...ALKANE_PART_I_BANK.filter((q) => q.status === 'teacher_review'),
      ...ALKANE_PART_II_BANK.filter((q) => q.status === 'teacher_review'),
    ];
  }, []);

  const supplementaryBank = useMemo(() => {
    return ALKANE_PART_III_BANK.filter((q) => q.status === 'supplementary_bank');
  }, []);

  const renderZoomModal = () => {
    if (!zoomedImage) return null;
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={() => setZoomedImage(null)}
      >
        <div
          className="relative max-w-4xl w-full bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-800">{zoomedImage.alt}</p>
            <button
              type="button"
              onClick={() => setZoomedImage(null)}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-4 flex items-center justify-center bg-slate-50 rounded-2xl p-3 sm:p-5 overflow-auto max-h-[75vh]">
            <img
              src={zoomedImage.url}
              alt={zoomedImage.alt}
              className="max-w-full max-h-[68vh] w-auto h-auto object-contain rounded-lg"
            />
          </div>
        </div>
      </div>
    );
  };

  const renderClickableImage = (imageUrl?: string, imageAlt?: string) => {
    if (!imageUrl) return null;
    const alt = imageAlt || 'Hình minh họa câu hỏi';
    return (
      <div className="my-3">
        <button
          type="button"
          onClick={() => setZoomedImage({ url: imageUrl, alt })}
          className="group relative inline-flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-3 hover:border-blue-400 hover:shadow-sm transition-all text-left max-w-full"
        >
          <img
            src={imageUrl}
            alt={alt}
            className="max-h-64 w-auto max-w-full object-contain rounded-lg bg-white"
          />
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 group-hover:text-blue-800">
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Bấm vào hình để phóng to</span>
          </span>
        </button>
      </div>
    );
  };

  if (isLoadingState) {
    return (
      <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center text-sm font-semibold text-slate-500">
        Đang tải dữ liệu đề luyện Alkane...
      </div>
    );
  }

  // ==================== ACTIVE EXAM VIEW ====================
  if (viewMode === 'active' && activeSession && currentRef) {
    const isFlagged = activeSession.flaggedCodes.includes(currentRef.code);
    const unanswered = getUnansweredSummary(activeSession);
    const isLowTime = remainingSeconds <= 300;
    const isCriticalTime = remainingSeconds <= 60;

    const partIQ = currentRef.part === 'I' ? PART_I_BY_CODE[currentRef.code] : null;
    const partIIQ = currentRef.part === 'II' ? PART_II_BY_CODE[currentRef.code] : null;
    const partIIIQ = currentRef.part === 'III' ? PART_III_BY_CODE[currentRef.code] : null;

    const partTitleMap: Record<'I' | 'II' | 'III', string> = {
      I: 'Phần I · Trắc nghiệm 4 phương án (0,25 đ/câu)',
      II: 'Phần II · Trắc nghiệm Đúng/Sai (tối đa 1,00 đ/câu)',
      III: 'Phần III · Trả lời ngắn (0,25 đ/câu)',
    };

    const getPaletteItemState = (ref: FlatQuestionRef) => {
      const flagged = activeSession.flaggedCodes.includes(ref.code);
      const isCurrent = ref.flatIndex === activeSession.currentFlatIndex;

      if (ref.part === 'I') {
        const answered = activeSession.answers.partI[ref.code] != null;
        return { answered, partial: false, subLabel: '', flagged, isCurrent };
      }
      if (ref.part === 'II') {
        const entry = activeSession.answers.partII[ref.code] || {
          a: null,
          b: null,
          c: null,
          d: null,
        };
        const count = (['a', 'b', 'c', 'd'] as const).filter(
          (k) => entry[k] !== null && entry[k] !== undefined
        ).length;
        return {
          answered: count === 4,
          partial: count > 0 && count < 4,
          subLabel: `${count}/4`,
          flagged,
          isCurrent,
        };
      }
      const val = (activeSession.answers.partIII[ref.code] ?? '').trim();
      return { answered: val !== '', partial: false, subLabel: '', flagged, isCurrent };
    };

    return (
      <div className="space-y-5">
        {/* Sticky Exam Control Bar */}
        <div className="sticky top-16 z-20 rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-blue-700 uppercase tracking-wide">
              Bài 15. Alkane · {activeSession.examMode === 'default' ? 'Đề chuẩn ma trận' : 'Đề tự chọn 28 câu'}
            </div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 truncate">
              {activeSession.examTitle}
            </h3>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
            <div
              className={`px-3.5 py-2 rounded-2xl border font-mono text-sm sm:text-base font-black flex items-center gap-2 ${
                isCriticalTime
                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                  : isLowTime
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatCountdown(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setShowSubmitModal(true)}
              className="min-h-11 px-4 sm:px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors shadow-xs"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Đang nộp...' : 'Nộp bài'}</span>
            </button>
          </div>
        </div>

        {/* Retryable Server Save Error Banner */}
        {submitError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Chưa lưu được kết quả lên máy chủ</div>
                <p className="text-rose-800 mt-0.5">{submitError}</p>
              </div>
            </div>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleFinalizeSubmit(remainingSeconds <= 0)}
              className="min-h-10 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
              <span>{isSubmitting ? 'Đang gửi lại...' : 'Thử lại nộp bài'}</span>
            </button>
          </div>
        )}

        {/* Main Workspace + Palette */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
          {/* Active Question Card */}
          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <div className="text-xs font-bold text-slate-500">
                  {partTitleMap[currentRef.part]}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <span className="text-lg sm:text-xl font-black text-slate-900">
                    Câu {currentRef.displayNumber}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                    Mã {currentRef.code} (câu gốc #{partIQ?.sourceNumber ?? partIIQ?.sourceNumber ?? partIIIQ?.sourceNumber})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleToggleFlag(currentRef.code)}
                className={`min-h-10 px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  isFlagged
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isFlagged ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}</span>
              </button>
            </div>

            {/* Question Prompt & Figure */}
            {partIQ && (
              <div className="space-y-4">
                <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                  {partIQ.prompt}
                </p>
                {renderClickableImage(partIQ.imageUrl, partIQ.imageAlt)}

                <div className="space-y-2.5 pt-1">
                  {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                    const selected = activeSession.answers.partI[partIQ.code] === optKey;
                    return (
                      <button
                        key={optKey}
                        type="button"
                        onClick={() =>
                          handleSelectPartIOption(partIQ.code, selected ? null : optKey)
                        }
                        className={`w-full min-h-12 text-left p-3.5 sm:p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                          selected
                            ? 'bg-blue-50/80 border-blue-600 text-slate-900 shadow-xs'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                            selected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          {optKey}
                        </span>
                        <span className="text-sm sm:text-base leading-relaxed font-medium">
                          {partIQ.options[optKey]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {partIIQ && (
              <div className="space-y-4">
                <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                  {partIIQ.prompt}
                </p>
                {renderClickableImage(partIIQ.imageUrl, partIIQ.imageAlt)}

                <div className="space-y-3 pt-1">
                  {partIIQ.statements.map((stmt) => {
                    const entry = activeSession.answers.partII[partIIQ.code] || {
                      a: null,
                      b: null,
                      c: null,
                      d: null,
                    };
                    const currentChoice = entry[stmt.key];
                    return (
                      <div
                        key={stmt.key}
                        className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="text-sm sm:text-base text-slate-900 leading-relaxed">
                          <span className="font-black text-blue-700 mr-2">{stmt.key})</span>
                          <span className="font-medium">{stmt.text}</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleTogglePartIIStatement(partIIQ.code, stmt.key, true)
                            }
                            className={`min-h-10 min-w-[74px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                              currentChoice === true
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-emerald-50 hover:border-emerald-300'
                            }`}
                          >
                            Đúng
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleTogglePartIIStatement(partIIQ.code, stmt.key, false)
                            }
                            className={`min-h-10 min-w-[74px] px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                              currentChoice === false
                                ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-rose-50 hover:border-rose-300'
                            }`}
                          >
                            Sai
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {partIIIQ && (
              <div className="space-y-4">
                <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                  {partIIIQ.prompt}
                </p>
                {renderClickableImage(partIIIQ.imageUrl, partIIIQ.imageAlt)}

                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <label
                    htmlFor={`part3-input-${partIIIQ.code}`}
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wide"
                  >
                    Đáp số trả lời ngắn của em
                  </label>
                  <div className="flex items-center gap-2.5 max-w-md">
                    <input
                      id={`part3-input-${partIIIQ.code}`}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={activeSession.answers.partIII[partIIIQ.code] ?? ''}
                      onChange={(e) => handleChangePartIIIInput(partIIIQ.code, e.target.value)}
                      placeholder="Nhập số (vd: 15,8 hoặc 17)"
                      className="flex-1 min-h-12 px-4 py-2.5 rounded-xl bg-white border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-base font-bold text-slate-900"
                    />
                    {partIIIQ.unit && (
                      <span className="min-h-12 px-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 font-black text-sm flex items-center justify-center shrink-0">
                        {partIIIQ.unit}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Chấp nhận dấu phẩy (<code className="font-bold">,</code>) hoặc dấu chấm (
                    <code className="font-bold">.</code>) cho số thập phân. Quy ước ở 25°C, 1 bar lấy{' '}
                    <span className="font-bold text-slate-700">Vₘ = {String(ALKANE_VM_25C_1BAR).replace('.', ',')} L/mol</span>.
                  </p>
                </div>
              </div>
            )}

            {/* Question Navigation Footer */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentRef.flatIndex === 0}
                onClick={() => handleJumpToFlatIndex(currentRef.flatIndex - 1)}
                className="min-h-11 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-bold text-slate-700 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Câu trước</span>
              </button>

              <div className="text-xs font-semibold text-slate-500">
                Câu {currentRef.flatIndex + 1} / {flatQuestions.length}
              </div>

              {currentRef.flatIndex < flatQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => handleJumpToFlatIndex(currentRef.flatIndex + 1)}
                  className="min-h-11 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-2"
                >
                  <span>Câu sau</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="min-h-11 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Kiểm tra & Nộp bài</span>
                </button>
              )}
            </div>
          </div>

          {/* Navigator Palette Sidebar */}
          <aside className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900">Bảng theo dõi 28 câu</h4>
              <span className="text-xs font-semibold text-slate-500">
                Còn {unanswered.totalUnansweredQuestions} câu chưa xong
              </span>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-emerald-600 inline-block shrink-0" />
                <span>Đã làm đủ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-400 inline-block shrink-0" />
                <span>Làm dở (x/4)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-white border border-slate-300 inline-block shrink-0" />
                <span>Chưa làm</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Xem lại</span>
              </div>
            </div>

            {/* Grouped Question Buttons */}
            {(['I', 'II', 'III'] as const).map((part) => {
              const items = flatQuestions.filter((item) => item.part === part);
              const sectionTitle =
                part === 'I'
                  ? 'Phần I (18 câu)'
                  : part === 'II'
                  ? 'Phần II (4 câu · 16 ý)'
                  : 'Phần III (6 câu)';
              return (
                <div key={part} className="space-y-2">
                  <div className="text-xs font-bold text-slate-500">{sectionTitle}</div>
                  <div className={part === 'II' ? 'grid grid-cols-4 gap-2' : 'grid grid-cols-6 gap-1.5'}>
                    {items.map((ref) => {
                      const st = getPaletteItemState(ref);
                      return (
                        <button
                          key={ref.code}
                          type="button"
                          onClick={() => handleJumpToFlatIndex(ref.flatIndex)}
                          className={`relative min-h-10 rounded-xl border text-xs font-bold flex flex-col items-center justify-center transition-all ${
                            st.answered
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : st.partial
                              ? 'bg-amber-50 border-amber-400 text-amber-900'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          } ${st.isCurrent ? 'ring-2 ring-blue-600 ring-offset-1' : ''}`}
                        >
                          <span>{ref.displayNumber}</span>
                          {st.subLabel && (
                            <span
                              className={`text-[10px] leading-none mt-0.5 ${
                                st.answered ? 'text-emerald-100' : 'text-amber-700'
                              }`}
                            >
                              {st.subLabel}
                            </span>
                          )}
                          {st.flagged && (
                            <span
                              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[9px]"
                              title="Đánh dấu xem lại"
                            >
                              !
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>
        </div>

        {/* Pre-Submit Confirmation Modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-900">Xác nhận nộp bài</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Kiểm tra lại số câu còn bỏ trống trước khi hệ thống chấm điểm.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Phần I (chưa chọn phương án):</span>
                  <span className="font-bold text-slate-900">{unanswered.partIUnanswered} / 18 câu</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Phần II (ý Đ/S còn trống):</span>
                  <span className="font-bold text-slate-900">
                    {unanswered.partIIBlankStatements} / 16 ý ({unanswered.partIIIncompleteQuestions}/4 câu)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Phần III (chưa nhập đáp số):</span>
                  <span className="font-bold text-slate-900">{unanswered.partIIIUnanswered} / 6 câu</span>
                </div>
              </div>

              {(unanswered.partIUnanswered > 0 ||
                unanswered.partIIBlankStatements > 0 ||
                unanswered.partIIIUnanswered > 0) && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>Các câu hoặc ý Đúng/Sai để trống sẽ không được tính điểm.</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowSubmitModal(false)}
                  className="min-h-11 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs sm:text-sm font-bold text-slate-700"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleFinalizeSubmit(false)}
                  className="min-h-11 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold"
                >
                  {isSubmitting ? 'Đang chấm điểm...' : 'Nộp bài ngay'}
                </button>
              </div>
            </div>
          </div>
        )}

        {renderZoomModal()}
      </div>
    );
  }

  // ==================== POST-SUBMIT REVIEW VIEW ====================
  if (viewMode === 'review' && selectedAttempt) {
    const effectiveFilter: ReviewFilter =
      !canViewAnswers && reviewFilter === 'wrong_or_blank' ? 'all' : reviewFilter;

    const filteredBreakdown = selectedAttempt.breakdown.filter((item) => {
      if (effectiveFilter === 'all') return true;
      if (effectiveFilter === 'wrong_or_blank') return !item.isFullyCorrect;
      return item.part === effectiveFilter;
    });

    const wrongOrBlankCount = selectedAttempt.breakdown.filter((b) => !b.isFullyCorrect).length;
    const examKey =
      selectedAttempt.examMode === 'custom' ? 'alkane_exam:custom' : 'alkane_exam:default';

    const renderBreakdownCard = (item: AlkaneAttemptQuestionBreakdown) => {
      const isSaved = savedWrongCodes.includes(item.code);
      const partIQ = item.part === 'I' ? PART_I_BY_CODE[item.code] : null;
      const partIIQ = item.part === 'II' ? PART_II_BY_CODE[item.code] : null;
      const partIIIQ = item.part === 'III' ? PART_III_BY_CODE[item.code] : null;

      const statusLabel = !canViewAnswers
        ? item.isUnanswered
          ? 'Chưa trả lời'
          : 'Đã ghi nhận bài làm'
        : item.isFullyCorrect
        ? 'Đúng hoàn toàn'
        : item.isUnanswered
        ? 'Bỏ trống'
        : item.earnedScore > 0
        ? 'Đúng một phần'
        : 'Sai';

      const statusStyle = !canViewAnswers
        ? 'bg-slate-50 border-slate-200 text-slate-700'
        : item.isFullyCorrect
        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
        : item.earnedScore > 0
        ? 'bg-amber-50 border-amber-200 text-amber-800'
        : 'bg-rose-50 border-rose-200 text-rose-800';

      return (
        <div
          key={`${item.part}-${item.code}`}
          className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-black text-slate-900">
                Phần {item.part} · Câu {item.displayNumber}
              </span>
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                Mã {item.code} (gốc #{item.sourceNumber})
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border ${statusStyle}`}>
                {canViewAnswers
                  ? `${statusLabel} (${formatScoreVi(item.earnedScore)} / ${formatScoreVi(item.maxScore)} đ)`
                  : statusLabel}
              </span>
            </div>

            {canViewAnswers && (
              <button
                type="button"
                onClick={() => handleToggleSaveWrongCode(item.code)}
                className={`min-h-9 px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  isSaved
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Đã lưu để ôn lại</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Lưu câu sai để ôn lại</span>
                  </>
                )}
              </button>
            )}
          </div>

          {partIQ && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900 whitespace-pre-line leading-relaxed">
                {partIQ.prompt}
              </p>
              {renderClickableImage(partIQ.imageUrl, partIQ.imageAlt)}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                  const isUserPick = item.userAnswer === opt;
                  const isCorrectOpt = partIQ.correctOption === opt;

                  const optionClasses = !canViewAnswers
                    ? isUserPick
                      ? 'bg-blue-50 border-blue-300 text-blue-950 font-semibold'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700'
                    : isCorrectOpt
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                    : isUserPick
                    ? 'bg-rose-50 border-rose-300 text-rose-950 font-semibold'
                    : 'bg-slate-50/70 border-slate-200 text-slate-700';

                  return (
                    <div
                      key={opt}
                      className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${optionClasses}`}
                    >
                      <span className="font-black shrink-0">{opt}.</span>
                      <span className="flex-1">{partIQ.options[opt]}</span>
                      {canViewAnswers && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      {canViewAnswers && isUserPick && !isCorrectOpt && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="text-xs font-semibold text-slate-700 flex flex-wrap gap-4">
                <span>
                  Bài làm của em:{' '}
                  <strong
                    className={
                      !canViewAnswers
                        ? 'text-blue-700'
                        : item.isFullyCorrect
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }
                  >
                    {item.userAnswer || 'Bỏ trống'}
                  </strong>
                </span>
                {canViewAnswers && (
                  <span>
                    Đáp án đúng: <strong className="text-emerald-700">{partIQ.correctOption}</strong>
                  </span>
                )}
              </div>

              {canViewAnswers && (
                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 text-xs text-slate-800 leading-relaxed">
                  <span className="font-bold text-sky-900">Giải thích: </span>
                  {partIQ.explanation}
                </div>
              )}
            </div>
          )}

          {partIIQ && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900 whitespace-pre-line leading-relaxed">
                {partIIQ.prompt}
              </p>
              {renderClickableImage(partIIQ.imageUrl, partIIQ.imageAlt)}

              <div className="space-y-2">
                {partIIQ.statements.map((stmt) => {
                  const detail = item.statementDetails?.find((d) => d.key === stmt.key);
                  const userStr =
                    detail?.userChoice === true
                      ? 'Đúng'
                      : detail?.userChoice === false
                      ? 'Sai'
                      : 'Bỏ trống';
                  const corrStr = detail?.correctChoice ? 'Đúng' : 'Sai';
                  return (
                    <div
                      key={stmt.key}
                      className={`p-3 rounded-xl border text-xs sm:text-sm space-y-1 ${
                        !canViewAnswers
                          ? 'bg-slate-50/70 border-slate-200'
                          : detail?.isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-rose-50/60 border-rose-200'
                      }`}
                    >
                      <div className="text-slate-900 font-medium">
                        <span className="font-black mr-1.5">{stmt.key})</span>
                        {stmt.text}
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <span>
                          Em chọn:{' '}
                          <strong
                            className={
                              !canViewAnswers
                                ? 'text-blue-700'
                                : detail?.isCorrect
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                            }
                          >
                            {userStr}
                          </strong>
                        </span>
                        {canViewAnswers && (
                          <>
                            <span>
                              Đáp án: <strong className="text-emerald-700">{corrStr}</strong>
                            </span>
                            <span className="font-bold">
                              {detail?.isCorrect ? '✓ Đúng ý' : '✗ Sai / Chưa chọn'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {canViewAnswers && (
                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                  <div className="font-bold text-sky-900 mb-1">Giải thích chi tiết:</div>
                  {partIIQ.explanation}
                </div>
              )}
            </div>
          )}

          {partIIIQ && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900 whitespace-pre-line leading-relaxed">
                {partIIIQ.prompt}
              </p>
              {renderClickableImage(partIIIQ.imageUrl, partIIIQ.imageAlt)}

              <div className={`grid grid-cols-1 ${canViewAnswers ? 'sm:grid-cols-2' : ''} gap-3 text-xs sm:text-sm`}>
                <div
                  className={`p-3.5 rounded-xl border ${
                    !canViewAnswers
                      ? 'bg-blue-50/60 border-blue-200 text-slate-900'
                      : item.isFullyCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="text-xs font-bold opacity-80">Bài làm của em</div>
                  <div className="text-base font-black mt-0.5">
                    {String(item.userAnswer ?? '').trim() !== ''
                      ? `${item.userAnswer}${partIIIQ.unit ? ` ${partIIIQ.unit}` : ''}`
                      : 'Bỏ trống'}
                  </div>
                </div>
                {canViewAnswers && (
                  <div className="p-3.5 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-950">
                    <div className="text-xs font-bold opacity-80">Đáp án chính xác</div>
                    <div className="text-base font-black mt-0.5">
                      {partIIIQ.correctDisplay}
                      {partIIIQ.unit ? ` ${partIIIQ.unit}` : ''}
                    </div>
                  </div>
                )}
              </div>

              {canViewAnswers && (
                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 text-xs text-slate-800 space-y-1.5 leading-relaxed">
                  {partIIIQ.formula && (
                    <div>
                      <span className="font-bold text-sky-900">Công thức: </span>
                      {partIIIQ.formula}
                    </div>
                  )}
                  {partIIIQ.calculation && (
                    <div>
                      <span className="font-bold text-sky-900">Phép tính: </span>
                      {partIIIQ.calculation}
                    </div>
                  )}
                  <div>
                    <span className="font-bold text-sky-900">Giải thích & đơn vị: </span>
                    {partIIIQ.explanation}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
    };

    const partBreakdownSlot = (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
          <div className="text-xs font-bold text-[#1D4ED8]">Phần I (Trắc nghiệm 4 lựa chọn)</div>
          <div className="text-lg font-black text-[#1E293B] mt-1 tabular-nums">
            {formatScoreVi(selectedAttempt.partIScore)} / 4,50 đ
          </div>
          <div className="text-xs text-[#64748B] mt-0.5 tabular-nums">
            Đúng {selectedAttempt.partICorrectCount} / {selectedAttempt.partICodes.length} câu
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-xs font-bold text-[#2563EB]">Phần II (Đúng / Sai)</div>
          <div className="text-lg font-black text-[#1E293B] mt-1 tabular-nums">
            {formatScoreVi(selectedAttempt.partIIScore)} / 4,00 đ
          </div>
          <div className="text-xs text-[#64748B] mt-0.5 tabular-nums">
            Đúng {selectedAttempt.partIICorrectStatements} / {selectedAttempt.partIICodes.length * 4} ý
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]">
          <div className="text-xs font-bold text-[#0F766E]">Phần III (Trả lời ngắn)</div>
          <div className="text-lg font-black text-[#1E293B] mt-1 tabular-nums">
            {formatScoreVi(selectedAttempt.partIIIScore)} / 1,50 đ
          </div>
          <div className="text-xs text-[#64748B] mt-0.5 tabular-nums">
            Đúng {selectedAttempt.partIIICorrectCount} / {selectedAttempt.partIIICodes.length} câu
          </div>
        </div>
      </div>
    );

    const filterTabs = [
      { id: 'all' as const, label: `Tất cả (${selectedAttempt.breakdown.length})` },
      ...(canViewAnswers
        ? [{ id: 'wrong_or_blank' as const, label: `Câu sai & thiếu ý (${wrongOrBlankCount})` }]
        : []),
      { id: 'I' as const, label: 'Phần I (18)' },
      { id: 'II' as const, label: 'Phần II (4)' },
      { id: 'III' as const, label: 'Phần III (6)' },
    ];

    return (
      <div className="space-y-6">
        <QuizResultHonorBoard
          examKey={examKey}
          currentUser={currentUser}
          summary={{
            submissionId: selectedAttempt.id,
            studentName: currentUser.fullName,
            className: currentUser.className,
            examTitle: selectedAttempt.examTitle,
            score: selectedAttempt.totalScore,
            maxScore: selectedAttempt.maxScore ?? 10,
            correctCountLabel: `PI: ${selectedAttempt.partICorrectCount}/${selectedAttempt.partICodes.length} · PII: ${selectedAttempt.partIICorrectStatements}/${selectedAttempt.partIICodes.length * 4} ý · PIII: ${selectedAttempt.partIIICorrectCount}/${selectedAttempt.partIIICodes.length}`,
            durationSeconds: selectedAttempt.durationSeconds,
            completedAt: selectedAttempt.submittedAt,
            status: selectedAttempt.status || 'graded',
            justSubmitted: justSubmittedAttemptId === selectedAttempt.id,
          }}
          initialLeaderboard={
            justSubmittedAttemptId === selectedAttempt.id ? latestLeaderboard : null
          }
          breakdownSlot={partBreakdownSlot}
          onViewSubmission={() => {
            setReviewFilter('all');
            setShowBreakdownDetails(true);
            window.setTimeout(() => {
              breakdownRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          }}
          onReviewWrongQuestions={() => {
            setShowBreakdownDetails(true);
            setReviewFilter('wrong_or_blank');
            window.setTimeout(() => {
              breakdownRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          }}
          wrongQuestionsCount={wrongOrBlankCount}
          onBackToLesson={() => {
            setViewMode('landing');
            setSelectedAttempt(null);
            setJustSubmittedAttemptId(null);
            setShowBreakdownDetails(false);
          }}
          backButtonLabel="Về bài học"
          onRetake={() => handleRetrySameExam(selectedAttempt)}
          retakeButtonLabel="Làm lại đề này"
          extraActions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleStartExam('custom')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Tạo đề khác</span>
              </button>
              {onOpenSupportModal && currentUser.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenSupportModal({
                      contextType: 'alkane_exam',
                      contextLessonId: 15,
                      contextRefId: selectedAttempt.id,
                      contextLabel: `Luyện đề Bài 15. Alkane · ${selectedAttempt.examTitle}`,
                      defaultTitle: `Thắc mắc sau bài luyện đề ${selectedAttempt.examTitle}`,
                      suggestedWork: {
                        type: 'alkane_attempt',
                        referenceId: selectedAttempt.id,
                        lessonId: 15,
                        title: `${selectedAttempt.examTitle} (${formatScoreVi(selectedAttempt.totalScore)}/10 đ)`,
                        summary: `PI: ${selectedAttempt.partICorrectCount}/${selectedAttempt.partICodes.length} · PII: ${selectedAttempt.partIICorrectStatements}/${selectedAttempt.partIICodes.length * 4} ý · PIII: ${selectedAttempt.partIIICorrectCount}/${selectedAttempt.partIIICodes.length}`,
                      },
                    })
                  }
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquareHeart className="w-4 h-4 shrink-0" />
                  <span>Gửi thắc mắc</span>
                </button>
              )}
            </div>
          }
          onSettingsResolved={setCanViewAnswers}
        />

        {/* Detailed Submission Breakdown (Shown when student clicks "Xem bài làm" or toggles) */}
        <div ref={breakdownRef} className="space-y-4">
          {showBreakdownDetails && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <h4 className="text-base font-black text-slate-900">
                  {canViewAnswers ? 'Chi tiết bài làm & Đáp án' : 'Bài làm đã nộp của bạn'}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowBreakdownDetails(false)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  Thu gọn bài làm
                </button>
              </div>

              {/* Filter Controls */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {filterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReviewFilter(tab.id)}
                    className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                      effectiveFilter === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Breakdown List */}
              <div className="space-y-4">
                {filteredBreakdown.length === 0 ? (
                  <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center text-sm font-semibold text-slate-600">
                    Không có câu sai hay thiếu ý nào trong bộ lọc này.
                  </div>
                ) : (
                  filteredBreakdown.map(renderBreakdownCard)
                )}
              </div>
            </>
          )}
        </div>

        {renderZoomModal()}
      </div>
    );
  }

  // ==================== LANDING VIEW ====================
  return (
    <div className="space-y-6">
      {/* Resume Active Banner if an in-progress session exists */}
      {activeSession && (
        <div className="rounded-3xl bg-amber-50 border border-amber-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-black text-amber-800 uppercase tracking-wide">
              Đang có bài làm dở chưa nộp
            </div>
            <div className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
              {activeSession.examTitle} · Còn khoảng {formatCountdown(Math.ceil((activeSession.endTimeMs - Date.now()) / 1000))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('active')}
            className="min-h-11 px-5 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shrink-0"
          >
            <Play className="w-4 h-4" />
            <span>Tiếp tục bài đang làm</span>
          </button>
        </div>
      )}

      {/* Exam Hero Overview */}
      <div className="lab-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold text-[#2563EB]">
              Chương 4. Hydrocarbon · Bài 15. Alkane
            </div>
            <h3 className="text-2xl font-black text-[#1E293B] tracking-tight">
              {ALKANE_EXAM_TITLE}
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              {ALKANE_EXAM_SUBTITLE}. Quy ước thể tích mol khí ở 25°C, 1 bar là{' '}
              <strong className="text-[#1E293B]">Vₘ = {String(ALKANE_VM_25C_1BAR).replace('.', ',')} L/mol</strong>.
              Đáp án và lời giải được ẩn hoàn toàn trong suốt quá trình làm bài.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleStartExam('default')}
              className="min-h-[44px] px-6 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Bắt đầu</span>
            </button>

            <button
              type="button"
              onClick={() => handleStartExam('custom')}
              className="min-h-[44px] px-5 py-3 rounded-2xl bg-[#1E293B] hover:bg-[#0F172A] text-white text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>Tạo đề khác</span>
            </button>

            {onOpenSupportModal && currentUser.role !== 'admin' && (
              <button
                type="button"
                onClick={() =>
                  onOpenSupportModal({
                    contextType: 'alkane_exam',
                    contextLessonId: 15,
                    contextLabel: 'Luyện đề Bài 15. Alkane',
                    defaultTitle: 'Thắc mắc về bài tập Alkane (Bài 15)',
                  })
                }
                className="min-h-[44px] px-4 py-3 rounded-2xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <MessageSquareHeart className="w-4 h-4 shrink-0" />
                <span>Gửi thắc mắc</span>
              </button>
            )}
          </div>
        </div>

        {/* 3-Part Scoring Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0]">
          <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
            <div className="text-xs font-bold text-[#1D4ED8]">Phần I · 18 câu</div>
            <div className="text-base font-black text-[#1E293B] mt-1">Tối đa 4,50 điểm</div>
            <div className="text-xs text-[#64748B] mt-0.5">Chọn 1 phương án A/B/C/D (0,25 đ/câu)</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-xs font-bold text-[#2563EB]">Phần II · 4 câu (16 ý)</div>
            <div className="text-base font-black text-[#1E293B] mt-1">Tối đa 4,00 điểm</div>
            <div className="text-xs text-[#64748B] mt-0.5">Đúng 1/2/3/4 ý đạt 0,10 / 0,25 / 0,50 / 1,00 đ</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]">
            <div className="text-xs font-bold text-[#0F766E]">Phần III · 6 câu</div>
            <div className="text-base font-black text-[#1E293B] mt-1">Tối đa 1,50 điểm</div>
            <div className="text-xs text-[#64748B] mt-0.5">Trả lời ngắn nhập số (0,25 đ/câu)</div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'matrix' as const, label: 'Cấu trúc đề mặc định', icon: FileCheck2 },
          { id: 'history' as const, label: `Lịch sử làm bài (${attempts.length})`, icon: History },
          { id: 'saved_wrong' as const, label: `Câu sai đã lưu (${savedWrongCodes.length})`, icon: Bookmark },
          {
            id: 'review_bank' as const,
            label: `Nhóm GV rà soát & Ngân hàng ôn tập (${teacherReviewBank.length + supplementaryBank.length})`,
            icon: Lock,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = landingTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLandingTab(tab.id)}
              className={`min-h-10 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 transition-colors ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {landingTab === 'matrix' && (
        <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4 text-xs sm:text-sm text-slate-700">
          <h4 className="text-base font-black text-slate-900">
            Ma trận đề chuẩn theo Quyết định 764/QĐ-BGDĐT (08/3/2024)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900">Phần I — 18 câu nguồn</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Thứ tự câu nguồn: 1, 2, 3, 5, 9, 12, 13, 14, 15, 18, 19, 20, 22, 26, 33, 34, 38, 39.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900">Phần II — 4 câu nguồn (đánh lại 1–4)</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Thứ tự câu nguồn: 3, 4, 9, 10 (mỗi câu 4 ý a, b, c, d Đúng/Sai độc lập).
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900">Phần III — 6 câu nguồn (đánh lại 1–6)</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Thứ tự câu nguồn: 3, 4 (%), 7, 14, 16 (g), 17 (kJ).
              </p>
            </div>
          </div>
        </div>
      )}

      {landingTab === 'history' && (
        <div className="space-y-3">
          {attempts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm font-semibold text-slate-500">
              Em chưa có lượt nộp bài nào cho đề luyện Alkane này. Hãy bấm &ldquo;Bắt đầu&rdquo; để làm bài đầu tiên!
            </div>
          ) : (
            attempts.map((att) => (
              <div
                key={att.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-sm font-black text-slate-900">{att.examTitle}</div>
                  <div className="text-xs text-slate-500">
                    Nộp lúc {formatDateTimeVi(att.submittedAt)} · Thời gian làm: {formatDurationVi(att.durationSeconds)}
                    {att.autoSubmitted ? ' · Hết giờ tự nộp' : ''}
                  </div>
                  <div className="text-xs font-semibold text-slate-700">
                    PI: {formatScoreVi(att.partIScore)} đ · PII: {formatScoreVi(att.partIIScore)} đ · PIII: {formatScoreVi(att.partIIIScore)} đ
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-black">
                    {formatScoreVi(att.totalScore)} / 10
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAttempt(att);
                      setJustSubmittedAttemptId(null);
                      setLatestLeaderboard(null);
                      setShowBreakdownDetails(true);
                      setReviewFilter('all');
                      setViewMode('review');
                    }}
                    className="min-h-10 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Xem lại</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {landingTab === 'saved_wrong' && (
        <div className="space-y-4">
          {savedWrongCodes.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm font-semibold text-slate-500">
              Chưa có câu hỏi nào được lưu để ôn lại. Sau khi nộp bài, em có thể bấm &ldquo;Lưu câu sai để ôn lại&rdquo; ở từng câu.
            </div>
          ) : (
            savedWrongCodes.map((code) => {
              const q1 = PART_I_BY_CODE[code];
              const q2 = PART_II_BY_CODE[code];
              const q3 = PART_III_BY_CODE[code];
              const q = q1 || q2 || q3;
              if (!q) return null;

              return (
                <div
                  key={code}
                  className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                      Mã {q.code} (câu nguồn #{q.sourceNumber})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleSaveWrongCode(code)}
                      className="min-h-9 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-bold text-slate-600 flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Bỏ lưu</span>
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 whitespace-pre-line">{q.prompt}</p>
                  {renderClickableImage(q.imageUrl, q.imageAlt)}

                  {q1 && (
                    <div className="text-xs font-bold text-emerald-700">
                      Đáp án đúng: {q1.correctOption}. {q1.correctOption ? q1.options[q1.correctOption] : ''}
                    </div>
                  )}
                  {q2 && (
                    <div className="space-y-1 text-xs">
                      {q2.statements.map((s) => (
                        <div key={s.key}>
                          <strong>{s.key})</strong> {s.text} →{' '}
                          <strong className="text-emerald-700">
                            {s.correct === true ? 'Đúng' : s.correct === false ? 'Sai' : 'Chưa chốt'}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                  {q3 && (
                    <div className="text-xs font-bold text-emerald-700">
                      Đáp án đúng: {q3.correctDisplay}
                      {q3.unit ? ` ${q3.unit}` : ''}
                    </div>
                  )}

                  <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                    {q3?.formula && (
                      <div>
                        <strong>Công thức:</strong> {q3.formula}
                      </div>
                    )}
                    {q3?.calculation && (
                      <div>
                        <strong>Phép tính:</strong> {q3.calculation}
                      </div>
                    )}
                    <div>
                      <strong>Giải thích:</strong> {q.explanation}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {landingTab === 'review_bank' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
            <div>
              <h4 className="text-base font-black text-slate-900">
                Nhóm giáo viên rà soát (8 câu không đưa vào đề tự sinh)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Gồm các câu cần rà soát nội dung/đơn vị hoặc bị thiếu dữ liệu trong tài liệu nguồn: I.31, I.36, I.40, II.01, II.02, II.06, II.08, II.11.
              </p>
            </div>
            <div className="space-y-3">
              {teacherReviewBank.map((q) => (
                <div
                  key={q.code}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black text-slate-900 bg-white border border-slate-200 px-2.5 py-0.5 rounded-md">
                      {q.code} (gốc #{q.sourceNumber})
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 ${
                        q.isLocked
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {q.isLocked && <Lock className="w-3 h-3" />}
                      <span>{q.isLocked ? 'Tạm khóa (thiếu dữ liệu)' : 'Chờ giáo viên rà soát'}</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 whitespace-pre-line">
                    {q.prompt}
                  </p>
                  {q.statusNote && <p className="text-xs text-slate-600">{q.statusNote}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
            <div>
              <h4 className="text-base font-black text-slate-900">
                Ngân hàng ôn tập bổ sung (III.18, III.19)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Không đưa vào đề thi tự chấm cho tới khi chuẩn hoá một ô nhập và đơn vị.
              </p>
            </div>
            <div className="space-y-3">
              {supplementaryBank.map((q) => (
                <div
                  key={q.code}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black text-slate-900 bg-white border border-slate-200 px-2.5 py-0.5 rounded-md">
                      {q.code} (gốc #{q.sourceNumber})
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                      Ngân hàng ôn tập
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 whitespace-pre-line">
                    {q.prompt}
                  </p>
                  <div className="text-xs text-emerald-800 font-semibold">
                    Kết quả tham khảo: {q.correctDisplay}
                  </div>
                  {q.statusNote && <p className="text-xs text-slate-600">{q.statusNote}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {renderZoomModal()}
    </div>
  );
};
