import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Lock,
  MessageSquareHeart,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { LeaderboardResponse, QuizQuestion, QuizResult, SupportLaunchContext, User } from '../types';
import { apiService } from '../services/api';
import { QuizResultHonorBoard } from './QuizResultHonorBoard';

interface QuizEngineProps {
  lessonId: number;
  lessonTitle: string;
  questions: QuizQuestion[];
  currentUser: User;
  onQuizCompleted: (result: QuizResult, updatedUser: Partial<User>) => void;
  onBackToLesson: () => void;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

function createSubmissionId(lessonId: number, userId: string): string {
  return `qsub_${lessonId}_${userId}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  lessonId,
  lessonTitle,
  questions,
  currentUser,
  onQuizCompleted,
  onBackToLesson,
  onOpenSupportModal,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [showHintLevel, setShowHintLevel] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [initialLeaderboard, setInitialLeaderboard] = useState<LeaderboardResponse | null>(null);
  const [canViewAnswers, setCanViewAnswers] = useState<boolean>(true);
  const [showSubmissionDetails, setShowSubmissionDetails] = useState<boolean>(false);
  const [showWrongOnly, setShowWrongOnly] = useState(false);

  const startedAtMsRef = useRef<number>(Date.now());
  const submissionIdRef = useRef<string>(createSubmissionId(lessonId, currentUser.id));
  const submitLockRef = useRef<boolean>(false);
  const detailsSectionRef = useRef<HTMLDivElement | null>(null);

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(userAnswers).length;
  const examKey = `lesson_quiz:${lessonId}`;

  const handleSelectOption = (optionIdx: number) => {
    if (quizResult || isSubmitting) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionIdx,
    }));
  };

  const handleToggleHint = (qId: string) => {
    setShowHintLevel((prev) => {
      const cur = prev[qId] || 0;
      return { ...prev, [qId]: cur === 0 ? 1 : cur === 1 ? 2 : 0 };
    });
  };

  const executeServerSubmit = async () => {
    // Hard lock against double-clicking submit
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    setShowConfirmSubmit(false);

    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startedAtMsRef.current) / 1000)
    );

    const answerPayload = questions.map((q) => ({
      questionId: q.id,
      selectedAnswer: userAnswers[q.id] !== undefined ? userAnswers[q.id] : -1,
    }));

    try {
      const response = await apiService.saveQuizResult({
        userId: currentUser.id,
        lessonId,
        durationSeconds,
        clientSubmissionId: submissionIdRef.current,
        answers: answerPayload,
      });

      setQuizResult(response.result);
      if (response.leaderboard) {
        setInitialLeaderboard(response.leaderboard);
        const allowed =
          currentUser.role === 'admin' ||
          response.leaderboard.settings.showAnswersAfterSubmit;
        setCanViewAnswers(allowed);
      }
      onQuizCompleted(response.result, response.user);
    } catch (err: any) {
      // Never report fake success or increment completion counts on failure
      setSubmitError(
        err?.message ||
          'Lưu và chấm bài thất bại do lỗi kết nối máy chủ. Bài làm của em vẫn được giữ nguyên, hãy bấm Thử lại.'
      );
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const handleClickSubmit = () => {
    if (submitLockRef.current || isSubmitting) return;
    if (answeredCount < questions.length) {
      setShowConfirmSubmit(true);
      return;
    }
    executeServerSubmit();
  };

  const handleRetake = () => {
    setUserAnswers({});
    setShowHintLevel({});
    setQuizResult(null);
    setInitialLeaderboard(null);
    setSubmitError(null);
    setShowConfirmSubmit(false);
    setCurrentIdx(0);
    setShowSubmissionDetails(false);
    setShowWrongOnly(false);
    startedAtMsRef.current = Date.now();
    submissionIdRef.current = createSubmissionId(lessonId, currentUser.id);
    submitLockRef.current = false;
  };

  const handleViewSubmission = () => {
    setShowWrongOnly(false);
    setShowSubmissionDetails(true);
    window.setTimeout(() => {
      detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleReviewWrongQuestions = () => {
    setShowSubmissionDetails(true);
    setShowWrongOnly(true);
    window.setTimeout(() => {
      detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // Result & Honor Board Mode
  if (quizResult) {
    const wrongQuestions = questions.filter((q) => {
      const a = quizResult.answers.find((ans) => ans.questionId === q.id);
      return a && !a.isCorrect;
    });

    const displayedQuestions =
      showWrongOnly && canViewAnswers ? wrongQuestions : questions;

    const levelBreakdownSlot = (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
          <div className="text-[11px] font-bold text-[#1D4ED8]">Nhận biết</div>
          <div className="text-lg font-black text-[#1E293B] mt-0.5 tabular-nums">
            {quizResult.recognitionScore.correct} / {quizResult.recognitionScore.total} câu
          </div>
          <div className="text-[11px] text-[#64748B]">Khái niệm &amp; định nghĩa</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F5F8FF] border border-[#E2E8F0]">
          <div className="text-[11px] font-bold text-[#2563EB]">Thông hiểu</div>
          <div className="text-lg font-black text-[#1E293B] mt-0.5 tabular-nums">
            {quizResult.understandingScore.correct} / {quizResult.understandingScore.total} câu
          </div>
          <div className="text-[11px] text-[#64748B]">Bản chất &amp; hiện tượng</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]">
          <div className="text-[11px] font-bold text-[#0F766E]">Vận dụng</div>
          <div className="text-lg font-black text-[#1E293B] mt-0.5 tabular-nums">
            {quizResult.applicationScore.correct} / {quizResult.applicationScore.total} câu
          </div>
          <div className="text-[11px] text-[#64748B]">Tính toán &amp; thực tiễn</div>
        </div>
      </div>
    );

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <QuizResultHonorBoard
          examKey={examKey}
          currentUser={currentUser}
          summary={{
            submissionId: quizResult.id,
            studentName: currentUser.fullName,
            className: currentUser.className || '',
            examTitle: `Kiểm tra 10 câu · ${lessonTitle}`,
            score: quizResult.score,
            maxScore: quizResult.maxScore ?? 10,
            correctCount: quizResult.correctCount,
            totalQuestions: quizResult.totalQuestions,
            durationSeconds: quizResult.durationSeconds ?? null,
            completedAt: quizResult.createdAt,
            status: quizResult.status === 'pending_review' ? 'pending_review' : 'graded',
            justSubmitted: true,
          }}
          initialLeaderboard={initialLeaderboard}
          breakdownSlot={levelBreakdownSlot}
          onViewSubmission={handleViewSubmission}
          onReviewWrongQuestions={handleReviewWrongQuestions}
          wrongQuestionsCount={wrongQuestions.length}
          onBackToLesson={onBackToLesson}
          backButtonLabel="Về bài học"
          onRetake={handleRetake}
          retakeButtonLabel="Làm lại bài kiểm tra"
          extraActions={
            onOpenSupportModal && currentUser.role !== 'admin' ? (
              <button
                type="button"
                onClick={() =>
                  onOpenSupportModal({
                    contextType: 'quiz',
                    contextLessonId: lessonId,
                    contextRefId: quizResult.id,
                    contextLabel: `Kiểm tra · ${lessonTitle}`,
                    defaultTitle: `Thắc mắc về bài kiểm tra ${lessonTitle}`,
                    suggestedWork: {
                      type: 'quiz_result',
                      referenceId: quizResult.id,
                      lessonId,
                      title: `Bài kiểm tra ${lessonTitle} (${quizResult.score}/10 điểm)`,
                      summary: `Đúng ${quizResult.correctCount}/${quizResult.totalQuestions} câu`,
                    },
                  })
                }
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareHeart className="w-4 h-4 shrink-0" />
                <span>Gửi thắc mắc</span>
              </button>
            ) : undefined
          }
          onSettingsResolved={setCanViewAnswers}
        />

        {/* Detailed Question Review List (shown when user clicks "Xem bài làm") */}
        {showSubmissionDetails && (
          <div ref={detailsSectionRef} className="space-y-4 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-bold text-[#64748B]">
                {!canViewAnswers
                  ? 'Bài làm đã nộp của bạn (Đáp án đang ẩn theo cài đặt giáo viên)'
                  : showWrongOnly
                  ? `Danh sách ${wrongQuestions.length} câu làm chưa đúng`
                  : 'Chi tiết bài làm, đáp án & lời giải'}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenSupportModal && currentUser.role !== 'admin' && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenSupportModal({
                        contextType: 'quiz',
                        contextLessonId: lessonId,
                        contextRefId: quizResult.id,
                        contextLabel: `Xem lại bài làm · ${lessonTitle}`,
                        defaultTitle: `Thắc mắc câu hỏi trong ${lessonTitle}`,
                        suggestedWork: {
                          type: 'quiz_result',
                          referenceId: quizResult.id,
                          lessonId,
                          title: `Bài kiểm tra ${lessonTitle} (${quizResult.score}/10 điểm)`,
                          summary: `Đúng ${quizResult.correctCount}/${quizResult.totalQuestions} câu`,
                        },
                      })
                    }
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <MessageSquareHeart className="w-4 h-4" />
                    <span>Gửi thắc mắc bài làm</span>
                  </button>
                )}

                {canViewAnswers && (
                  <button
                    type="button"
                    onClick={() => setShowWrongOnly((v) => !v)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                      showWrongOnly
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white border border-[#E2E8F0] hover:bg-[#F5F8FF] text-[#1E293B]'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>
                      {showWrongOnly
                        ? 'Xem tất cả câu hỏi'
                        : `Chỉ xem câu chưa đúng (${wrongQuestions.length})`}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {!canViewAnswers && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center gap-3 text-xs text-slate-600">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  Giáo viên đang tắt quyền xem đáp án và lời giải chi tiết. Dưới đây chỉ hiển thị các phương án bạn đã chọn.
                </span>
              </div>
            )}

            {displayedQuestions.map((q) => {
              const studentAns = quizResult.answers.find((a) => a.questionId === q.id);
              const isCorrect = studentAns?.isCorrect;
              const selectedOpt = studentAns?.selectedAnswer ?? -1;

              return (
                <div
                  key={q.id}
                  className={`lab-card p-5 transition-all ${
                    !canViewAnswers
                      ? 'border-[#E2E8F0]'
                      : isCorrect
                      ? 'border-[#99F6E4]'
                      : 'border-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="w-6 h-6 rounded-lg bg-[#EFF6FF] font-bold text-[#1D4ED8] flex items-center justify-center tabular-nums">
                        {questions.findIndex((orig) => orig.id === q.id) + 1}
                      </span>
                      <span className="font-bold text-[#2563EB]">{q.level}</span>
                    </div>

                    {canViewAnswers && (
                      <div className="flex items-center gap-1">
                        {isCorrect ? (
                          <span className="text-xs font-bold text-[#0F766E] flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Đúng (+1đ)
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                            <XCircle className="w-4 h-4" /> Chưa đúng (0đ)
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-[#1E293B] mb-3 leading-relaxed">
                    {q.question}
                  </div>

                  {/* Options Review */}
                  <div className="space-y-2 mb-4">
                    {q.options.map((opt, optIdx) => {
                      const isStudentPick = selectedOpt === optIdx;
                      const isRightAnswer = q.correctAnswer === optIdx;

                      let optStyle = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B]';
                      if (!canViewAnswers) {
                        if (isStudentPick) {
                          optStyle =
                            'bg-[#EFF6FF] border-[#93C5FD] text-[#1E293B] font-semibold';
                        }
                      } else if (isRightAnswer) {
                        optStyle =
                          'bg-[#F0FDFA] border-[#5EEAD4] text-[#0F766E] font-semibold ring-1 ring-[#0D9488]/30';
                      } else if (isStudentPick && !isCorrect) {
                        optStyle =
                          'bg-rose-50 border-rose-300 text-rose-900 line-through';
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${optStyle}`}
                        >
                          <span>{opt}</span>
                          {!canViewAnswers && isStudentPick && (
                            <span className="text-[11px] font-bold text-[#1D4ED8] shrink-0">
                              Phương án bạn chọn
                            </span>
                          )}
                          {canViewAnswers && isRightAnswer && (
                            <span className="text-[11px] font-bold text-[#0F766E] shrink-0">
                              ✓ Đáp án đúng
                            </span>
                          )}
                          {canViewAnswers && isStudentPick && !isRightAnswer && (
                            <span className="text-[11px] font-bold text-rose-700 shrink-0">
                              ✗ Em đã chọn
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Teacher Explanation (only when teacher permits viewing answers) */}
                  {canViewAnswers && (
                    <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs">
                      <div className="font-bold flex items-center gap-1.5 mb-1 text-[#1D4ED8]">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Lời giải chi tiết từ Thầy Khiêm:</span>
                      </div>
                      <p className="text-[#1E293B] leading-relaxed">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Active Quiz Answering Mode
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Save Failure Banner with Retry (preserves answers, never fakes success) */}
      {submitError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-950">Chưa thể lưu kết quả bài kiểm tra</p>
              <p className="text-rose-800 mt-0.5">{submitError}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={executeServerSubmit}
            className="min-h-10 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
            <span>Thử lại nộp bài</span>
          </button>
        </div>
      )}

      {/* Quiz Top Status Bar */}
      <div className="lab-card p-5 flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-[#2563EB]">
            Kiểm tra 10 câu cố định · {lessonTitle}
          </div>
          <h3 className="text-base font-bold text-[#1E293B] mt-0.5 tabular-nums">
            Câu {currentIdx + 1} / {questions.length}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#1D4ED8]">
            Mức độ: {currentQ.level}
          </span>
        </div>
      </div>

      {/* Progress Bar & Question Jump Grid */}
      <div className="lab-card p-4">
        <div className="flex items-center justify-between text-xs text-[#64748B] mb-2 tabular-nums">
          <span>
            Tiến độ làm bài: {answeredCount}/{questions.length} câu
          </span>
          <span>{Math.round((answeredCount / questions.length) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {questions.map((q, idx) => {
            const isAnswered = userAnswers[q.id] !== undefined;
            const isCurrent = currentIdx === idx;

            return (
              <button
                key={q.id}
                id={`btn-jump-q-${idx + 1}`}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`min-h-[40px] py-2 rounded-lg text-xs font-bold transition-all cursor-pointer tabular-nums ${
                  isCurrent
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : isAnswered
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                    : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:bg-slate-100'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Box */}
      <div className="lab-card p-6 md:p-8 space-y-6">
        <div className="text-base md:text-lg font-bold text-[#1E293B] leading-relaxed">
          {currentQ.question}
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQ.options.map((opt, optIdx) => {
            const isSelected = userAnswers[currentQ.id] === optIdx;

            return (
              <button
                key={optIdx}
                id={`btn-opt-${currentIdx}-${optIdx}`}
                type="button"
                onClick={() => handleSelectOption(optIdx)}
                className={`w-full min-h-[48px] p-4 rounded-2xl border text-left text-xs md:text-sm transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1E293B] font-semibold ring-2 ring-[#2563EB]/20 shadow-xs'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B] hover:bg-[#EFF6FF]/60 hover:border-[#93C5FD]'
                }`}
              >
                <span>{opt}</span>
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                    isSelected
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-slate-300'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Hints Accordion */}
        <div className="pt-2 border-t border-[#E2E8F0] flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleToggleHint(currentQ.id)}
              className="min-h-[40px] text-xs font-semibold text-[#92400E] hover:text-[#78350F] flex items-center gap-1.5 px-2 py-1 rounded-md cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
              <span>
                {showHintLevel[currentQ.id] === 1
                  ? 'Gợi ý 1 (Bấm để xem Gợi ý 2)'
                  : showHintLevel[currentQ.id] === 2
                  ? 'Gợi ý 2 (Bấm để ẩn)'
                  : 'Cần gợi ý tư duy?'}
              </span>
            </button>
          </div>

          {showHintLevel[currentQ.id] === 1 && (
            <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl text-xs text-[#78350F]">
              <span className="font-bold">Gợi ý 1: </span>
              {currentQ.hint1}
            </div>
          )}
          {showHintLevel[currentQ.id] === 2 && (
            <div className="p-3 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl text-xs text-[#78350F] space-y-1">
              <div>
                <span className="font-bold">Gợi ý 1: </span>
                {currentQ.hint1}
              </div>
              <div>
                <span className="font-bold">Gợi ý 2: </span>
                {currentQ.hint2}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Controls */}
        <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          <button
            id="btn-quiz-prev"
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:bg-[#F5F8FF] text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          {currentIdx < questions.length - 1 ? (
            <button
              id="btn-quiz-next"
              type="button"
              onClick={() => setCurrentIdx((prev) => Math.min(questions.length - 1, prev + 1))}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <span>Câu kế tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="btn-quiz-submit"
              type="button"
              disabled={isSubmitting}
              onClick={handleClickSubmit}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  <span>Đang chấm bài...</span>
                </>
              ) : (
                <>
                  <Award className="w-4 h-4" />
                  <span>NỘP BÀI KIỂM TRA</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Inline Submit Confirmation Modal (replaces window.confirm for iframe safety) */}
      {showConfirmSubmit && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận nộp bài kiểm tra"
          onClick={() => setShowConfirmSubmit(false)}
        >
          <div
            className="bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl w-full max-w-md p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-[#1E293B]">Xác nhận nộp bài?</h3>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Em mới chọn đáp án cho{' '}
              <strong className="text-[#1E293B] tabular-nums">
                {answeredCount}/{questions.length}
              </strong>{' '}
              câu hỏi. Các câu chưa trả lời sẽ tính 0 điểm. Em có chắc chắn muốn nộp bài ngay không?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmSubmit(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F5F8FF] text-xs font-bold text-[#1E293B] cursor-pointer"
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={executeServerSubmit}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
