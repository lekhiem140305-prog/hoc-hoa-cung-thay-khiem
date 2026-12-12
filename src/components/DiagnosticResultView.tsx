import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  HelpCircle,
  Layers,
  MessageSquareHeart,
  RotateCcw,
  Target,
  XCircle,
  CircleDashed,
  Eye,
  Check,
} from 'lucide-react';
import {
  DiagnosticAttemptClientView,
  DiagnosticAttemptLabel,
  DiagnosticSubmittedQuestionView,
  DiagnosticTestConfig,
  LearningGoalItem,
  StudyPlanItem,
  SupportLaunchContext,
  User,
} from '../types';
import { apiService } from '../services/api';
import { getAttemptLabelText } from '../utils/diagnosticEngine';
import { LearningGoalsPanel } from './LearningGoalsPanel';
import { LESSON_DETAILS } from '../data/lessonDetails';

interface DiagnosticResultViewProps {
  currentUser: User;
  lessonId: number;
  testConfig: DiagnosticTestConfig;
  submittedAttempts: DiagnosticAttemptClientView[];
  learningGoals: LearningGoalItem[];
  onGoalsChanged: (goals: LearningGoalItem[]) => void;
  onRefreshState: () => void;
  onContinueToLesson: (targetLessonId?: number, targetTab?: 'theory' | 'experiments' | 'quiz') => void;
  onStartRetake: (label: DiagnosticAttemptLabel) => void;
  onBackToCard: () => void;
  onOpenGoalPlanner?: (goal: LearningGoalItem, linkedPlan?: StudyPlanItem | null) => void;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

export const DiagnosticResultView: React.FC<DiagnosticResultViewProps> = ({
  currentUser,
  lessonId,
  testConfig,
  submittedAttempts,
  learningGoals,
  onGoalsChanged,
  onRefreshState,
  onContinueToLesson,
  onStartRetake,
  onBackToCard,
  onOpenGoalPlanner,
  onOpenSupportModal,
}) => {
  // Default to latest submitted attempt, while letting student switch to initial baseline anytime
  const [selectedAttemptId, setSelectedAttemptId] = useState<string>(() => {
    const last = submittedAttempts[submittedAttempts.length - 1];
    return last?.id || '';
  });
  const [showGoalSection, setShowGoalSection] = useState(true);
  const [showReviewSection, setShowReviewSection] = useState(true);
  const trackedResultIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (
      submittedAttempts.length > 0 &&
      !submittedAttempts.some((a) => a.id === selectedAttemptId)
    ) {
      setSelectedAttemptId(submittedAttempts[submittedAttempts.length - 1].id);
    }
  }, [submittedAttempts, selectedAttemptId]);

  const currentAttempt =
    submittedAttempts.find((a) => a.id === selectedAttemptId) ||
    submittedAttempts[submittedAttempts.length - 1];

  // Track result opened once per displayed attempt
  useEffect(() => {
    if (!currentAttempt) return;
    if (trackedResultIdsRef.current.has(currentAttempt.id)) return;
    trackedResultIdsRef.current.add(currentAttempt.id);
    void apiService.trackDiagnosticAction(currentUser.id, currentAttempt.id, {
      actionType: 'result_opened',
    });
  }, [currentAttempt, currentUser.id]);

  if (!currentAttempt || !currentAttempt.result) {
    return (
      <div className="lab-card p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#1E293B]">Chưa có kết quả bài kiểm tra ban đầu.</p>
        <button
          type="button"
          onClick={onBackToCard}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
        >
          Quay lại
        </button>
      </div>
    );
  }

  const result = currentAttempt.result;
  const questions = currentAttempt.questions as DiagnosticSubmittedQuestionView[];
  const openedIds = new Set(
    (currentAttempt.postActions?.openedResources || []).map((r) => r.resourceId)
  );
  const completedTaskIds = new Set(
    (currentAttempt.postActions?.taskCompletedResources || []).map((r) => r.resourceId)
  );

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenResource = async (res: {
    id: string;
    title: string;
    targetLessonId: number;
    targetTab: 'theory' | 'experiments' | 'quiz';
  }) => {
    await apiService.trackDiagnosticAction(currentUser.id, currentAttempt.id, {
      actionType: 'resource_opened',
      resourceId: res.id,
      resourceTitle: res.title,
    });
    onRefreshState();
    onContinueToLesson(res.targetLessonId, res.targetTab);
  };

  const handleMarkTaskCompleted = async (res: { id: string; title: string }) => {
    await apiService.trackDiagnosticAction(currentUser.id, currentAttempt.id, {
      actionType: 'resource_task_completed',
      resourceId: res.id,
      resourceTitle: res.title,
    });
    onRefreshState();
  };

  const handleNavigateGoal = async () => {
    setShowGoalSection(true);
    await apiService.trackDiagnosticAction(currentUser.id, currentAttempt.id, {
      actionType: 'goal_navigated',
    });
    setTimeout(() => scrollToElement('diag-goals-section'), 60);
  };

  const handleContinueLesson = async () => {
    await apiService.trackDiagnosticAction(currentUser.id, currentAttempt.id, {
      actionType: 'continued_to_lesson',
    });
    onContinueToLesson(lessonId, 'theory');
  };

  return (
    <div className="space-y-6">
      {/* Top Result Header & Attempt Switcher */}
      <section className="lab-card p-5 sm:p-7 space-y-5 border-[#99F6E4]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToCard}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] hover:text-[#1E293B] mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Thu gọn về thẻ bài học</span>
            </button>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Kết quả {testConfig.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#64748B]">
              <span className="text-[#0F766E] font-bold">
                Lượt {currentAttempt.attemptNumber}: {getAttemptLabelText(currentAttempt.attemptLabel)}
              </span>
              <span aria-hidden="true">·</span>
              <span>Đề v{currentAttempt.testVersion}</span>
              {currentAttempt.submittedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Nộp lúc {new Date(currentAttempt.submittedAt).toLocaleString('vi-VN')}
                  </span>
                </>
              )}
            </div>
          </div>

          {testConfig.allowRetake && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onStartRetake('retake_after_feedback')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại sau phản hồi</span>
              </button>
              <button
                type="button"
                onClick={() => onStartRetake('retest')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Kiểm tra lại (ưu tiên câu mới)</span>
              </button>
            </div>
          )}
        </div>

        {/* Attempt Switcher if student has retakes */}
        {submittedAttempts.length > 1 && (
          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <div className="text-xs font-bold text-[#475569]">
              Các lượt đã nộp (lượt đầu làm dữ liệu xuất phát luôn được giữ nguyên, không ghi đè):
            </div>
            <div className="flex flex-wrap gap-2">
              {submittedAttempts.map((att) => (
                <button
                  key={att.id}
                  type="button"
                  onClick={() => setSelectedAttemptId(att.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    att.id === currentAttempt.id
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:bg-[#EFF6FF]'
                  }`}
                >
                  Lượt {att.attemptNumber}: {getAttemptLabelText(att.attemptLabel)} (
                  {att.result?.correctCount ?? 0}/{att.questions.length})
                </button>
              ))}
            </div>
            {!currentAttempt.isInitialBaseline && (
              <p className="text-xs text-[#64748B]">
                Lưu ý: Lượt làm lại phản ánh câu trả lời sau khi đã xem phản hồi; việc tăng điểm ở câu hỏi quen không tự động kết luận em đã thành thạo toàn bộ chủ đề.
              </p>
            )}
          </div>
        )}

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
              <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
              <span>Số câu đúng</span>
            </div>
            <div className="text-2xl font-black text-[#0F766E] mt-1 tabular-nums">
              {result.correctCount}/{result.totalQuestions}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
              <XCircle className="w-4 h-4 text-rose-600" />
              <span>Số câu sai</span>
            </div>
            <div className="text-2xl font-black text-rose-800 mt-1 tabular-nums">
              {result.wrongCount}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
              <HelpCircle className="w-4 h-4 text-[#D97706]" />
              <span>&ldquo;Em chưa biết&rdquo;</span>
            </div>
            <div className="text-2xl font-black text-[#92400E] mt-1 tabular-nums">
              {result.dontKnowCount}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#475569]">
              <CircleDashed className="w-4 h-4 text-[#64748B]" />
              <span>Bỏ trống</span>
            </div>
            <div className="text-2xl font-black text-[#475569] mt-1 tabular-nums">
              {result.unansweredCount}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#64748B] leading-relaxed">
          Kết quả này phản ánh kiến thức tại thời điểm thực hiện trên bộ câu hỏi hiện tại; không dùng để đánh giá năng lực tự học hay xếp hạng học sinh.
        </p>

        {/* 4 Required Post-Result Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          <button
            id="btn-diag-view-remedial"
            type="button"
            onClick={() => scrollToElement('diag-remedial-section')}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Xem nội dung cần củng cố</span>
          </button>

          <button
            id="btn-diag-pick-goal"
            type="button"
            onClick={() => void handleNavigateGoal()}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4 shrink-0" />
            <span>Chọn mục tiêu học tập</span>
          </button>

          <button
            id="btn-diag-continue-lesson"
            type="button"
            onClick={() => void handleContinueLesson()}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Tiếp tục bài học</span>
          </button>

          <button
            id="btn-diag-review-answers"
            type="button"
            onClick={() => {
              setShowReviewSection(true);
              setTimeout(() => scrollToElement('diag-review-section'), 60);
            }}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ClipboardList className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>Xem lại bài làm</span>
          </button>
        </div>

        {onOpenSupportModal && currentUser.role !== 'admin' && (
          <div className="pt-1 flex justify-end">
            <button
              id="btn-diag-ask-support"
              type="button"
              onClick={() =>
                onOpenSupportModal({
                  contextType: 'diagnostic',
                  contextLessonId: lessonId,
                  contextRefId: currentAttempt.id,
                  contextLabel: `Kiểm tra ban đầu · ${testConfig.lessonTitle}`,
                  defaultTitle: `Thắc mắc sau bài kiểm tra ban đầu ${testConfig.lessonTitle}`,
                  suggestedWork: {
                    type: 'diagnostic_attempt',
                    referenceId: currentAttempt.id,
                    lessonId,
                    title: `${getAttemptLabelText(currentAttempt.attemptLabel)} (${result.correctCount}/${result.totalQuestions} câu đúng)`,
                    summary: `Bài làm kiểm tra kiến thức ban đầu · Đúng ${result.correctCount}/${result.totalQuestions}, Sai ${result.wrongCount}, Chưa biết ${result.dontKnowCount}`,
                  },
                })
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <MessageSquareHeart className="w-4 h-4 shrink-0" />
              <span>Gửi thắc mắc</span>
            </button>
          </div>
        )}
      </section>

      {/* Per Knowledge Group Breakdown + Gentle Feedback */}
      <section className="lab-card p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <h4 className="text-base sm:text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-[#2563EB]" />
            <span>Nhận xét theo từng nhóm kiến thức</span>
          </h4>
          {result.classificationNote && (
            <p className="text-xs text-[#64748B]">{result.classificationNote}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {result.knowledgeGroupStats.map((g) => (
            <div
              key={g.groupId}
              className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-extrabold text-[#1E293B]">{g.groupTitle}</div>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs font-extrabold text-[#1D4ED8] tabular-nums shrink-0">
                  {g.correct}/{g.total} đúng
                </span>
              </div>

              <div className="text-xs text-[#64748B] flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
                <span>Câu số: {g.questionNumbers.join(', ')}</span>
                {g.wrong > 0 && <span className="text-rose-700">Sai: {g.wrong}</span>}
                {g.dontKnow > 0 && <span className="text-[#92400E]">Chưa biết: {g.dontKnow}</span>}
                {g.unanswered > 0 && <span>Bỏ trống: {g.unanswered}</span>}
              </div>

              {g.classificationLabel && (
                <div className="p-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E293B] space-y-0.5">
                  <div className="font-bold text-[#1D4ED8]">{g.classificationLabel}</div>
                  {g.classificationBasis && (
                    <div className="text-[11px] text-[#475569]">{g.classificationBasis}</div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-[#EFF6FF]/70 border border-[#BFDBFE] space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8]">
            Gợi ý phản hồi cụ thể cho em
          </div>
          <ul className="space-y-1.5 text-sm text-[#1E293B] leading-relaxed">
            {result.feedbackMessages.map((msg, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" />
                <span>{msg}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Remedial Resources Section (Distinct "Opened" vs "Completed Task") */}
      <section id="diag-remedial-section" className="lab-card p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#E2E8F0] pb-3">
          <h4 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
            Nội dung &amp; Học liệu cần củng cố
          </h4>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Hệ thống tách riêng trạng thái &ldquo;Đã mở học liệu&rdquo; và &ldquo;Đã thực hiện nhiệm vụ&rdquo; — việc bấm mở liên kết không tự động đánh dấu đã hoàn thành.
          </p>
        </div>

        {result.recommendedResources.length === 0 ? (
          <div className="p-5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-sm text-[#0F766E]">
            Em đã trả lời đúng toàn bộ các câu hỏi trong lượt này. Em có thể chuyển thẳng sang phần Kiến thức cốt lõi và Thí nghiệm của bài học.
          </div>
        ) : (
          <div className="space-y-3">
            {result.recommendedResources.map((res) => {
              const isOpened = openedIds.has(res.id);
              const isTaskDone = completedTaskIds.has(res.id);
              const targetTitle = LESSON_DETAILS[res.targetLessonId]?.title || `Bài ${res.targetLessonId}`;

              return (
                <div
                  key={res.id}
                  className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="text-[#1D4ED8]">{res.title}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#64748B]">
                        Liên kết tới {targetTitle} ({res.targetTab === 'experiments' ? 'Thí nghiệm' : res.targetTab === 'quiz' ? 'Quiz' : 'Kiến thức cốt lõi'})
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {res.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border ${
                          isOpened
                            ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                            : 'bg-white text-[#64748B] border-[#E2E8F0]'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isOpened ? 'Đã mở học liệu' : 'Chưa mở học liệu'}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border ${
                          isTaskDone
                            ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
                            : 'bg-white text-[#64748B] border-[#E2E8F0]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isTaskDone ? 'Đã thực hiện nhiệm vụ' : 'Chưa xác nhận hoàn thành'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleOpenResource(res)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Mở học liệu củng cố</span>
                    </button>

                    {!isTaskDone && (
                      <button
                        type="button"
                        onClick={() => void handleMarkTaskCompleted(res)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F0FDFA] border border-[#0D9488] text-[#0F766E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Xác nhận đã ôn xong</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Learning Goals Panel */}
      {showGoalSection && (
        <LearningGoalsPanel
          currentUser={currentUser}
          lessonId={lessonId}
          attemptId={currentAttempt.id}
          recommendedGroups={result.knowledgeGroupStats}
          initialGoals={learningGoals}
          onGoalsChanged={onGoalsChanged}
          onOpenGoalPlanner={onOpenGoalPlanner}
        />
      )}

      {/* Question-by-Question Review */}
      {showReviewSection && (
        <section id="diag-review-section" className="lab-card p-5 sm:p-6 space-y-4">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h4 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
              Xem lại chi tiết từng câu hỏi
            </h4>
          </div>

          <div className="space-y-4">
            {questions.map((q, idx) => {
              const ans = currentAttempt.answers?.[q.id];
              const status = ans?.responseStatus || 'unanswered';
              const isCorrect = status === 'answered' && ans?.isCorrect === true;

              return (
                <div
                  key={q.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#64748B] flex flex-wrap items-center gap-2">
                      <span className="text-[#1E293B] font-extrabold tabular-nums">
                        Câu {idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.knowledgeGroupTitle}</span>
                      {ans && ans.changeCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">Đổi đáp án {ans.changeCount} lần</span>
                        </>
                      )}
                    </div>

                    {isCorrect ? (
                      <span className="px-2.5 py-1 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] text-xs font-bold text-[#0F766E]">
                        Đúng
                      </span>
                    ) : status === 'dont_know' ? (
                      <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs font-bold text-[#92400E]">
                        Em chưa biết
                      </span>
                    ) : status === 'unanswered' ? (
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs font-bold text-[#64748B]">
                        Bỏ trống
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800">
                        Chưa đúng
                      </span>
                    )}
                  </div>

                  <div className="text-sm sm:text-[15px] font-bold text-[#1E293B] leading-relaxed">
                    {q.content}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.displayOptions.map((opt, optIdx) => {
                      const isStudentPick =
                        status === 'answered' && ans?.selectedDisplayIndex === optIdx;
                      const isRightOpt = q.correctDisplayIndex === optIdx;

                      let cls = 'bg-white border-[#E2E8F0] text-[#475569]';
                      if (isRightOpt) {
                        cls = 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E] font-bold';
                      } else if (isStudentPick) {
                        cls = 'bg-rose-50 border-rose-300 text-rose-800 font-bold';
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${cls}`}
                        >
                          <span className="font-extrabold shrink-0">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span className="flex-1">{opt}</span>
                          {isRightOpt && (
                            <span className="text-[11px] font-extrabold shrink-0">Đáp án</span>
                          )}
                          {isStudentPick && !isRightOpt && (
                            <span className="text-[11px] font-extrabold shrink-0">Em chọn</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                      <strong className="text-[#1D4ED8]">Giải thích: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
