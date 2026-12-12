import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  BookOpen, 
  FlaskConical, 
  Sparkles, 
  Award, 
  Eye,
  MessageSquareHeart,
} from 'lucide-react';
import { LESSON_DETAILS } from '../data/lessonDetails';
import { QuizEngine } from './QuizEngine';
import { HydrocarbonExperimentsView } from './HydrocarbonExperimentsView';
import { Chapter5ExperimentsView } from './Chapter5ExperimentsView';
import { AlkaneTheoryView } from './AlkaneTheoryView';
import { UnsaturatedHydrocarbonTheoryView } from './UnsaturatedHydrocarbonTheoryView';
import { AreneTheoryView } from './AreneTheoryView';
import { Chapter4ReviewTheoryView } from './Chapter4ReviewTheoryView';
import { HalogenDerivativeTheoryView } from './HalogenDerivativeTheoryView';
import { AlcoholTheoryView } from './AlcoholTheoryView';
import { PhenolTheoryView } from './PhenolTheoryView';
import { Chapter5ReviewTheoryView } from './Chapter5ReviewTheoryView';
import {
  DiagnosticAttemptClientView,
  DiagnosticAttemptLabel,
  DiagnosticLessonStateResponse,
  LearningGoalItem,
  QuizResult,
  StudyPlanItem,
  SupportLaunchContext,
  User,
} from '../types';
import { LessonTopicSvg } from './ChemistryLabVectors';
import { apiService } from '../services/api';
import { DiagnosticCard } from './DiagnosticCard';
import { DiagnosticTestRunner } from './DiagnosticTestRunner';
import { DiagnosticResultView } from './DiagnosticResultView';

export type LessonTab = 'theory' | 'experiments' | 'quiz';

export const sanitizeLessonTab = (tab: unknown): LessonTab =>
  tab === 'theory' || tab === 'experiments' || tab === 'quiz' ? tab : 'theory';

interface LessonDetailViewProps {
  lessonId: number;
  currentUser: User;
  initialTab?: LessonTab | string;
  onTabChange?: (tab: LessonTab) => void;
  onBackToCatalog: () => void;
  onQuizCompleted: (result: QuizResult, updatedUser: Partial<User>) => void;
  onNavigateToLessonExperiments?: (targetLessonId: number) => void;
  onNavigateToLessonTab?: (targetLessonId: number, tab: LessonTab) => void;
  onOpenGoalPlanner?: (goal: LearningGoalItem, linkedPlan?: StudyPlanItem | null) => void;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

export const LessonDetailView: React.FC<LessonDetailViewProps> = ({
  lessonId,
  currentUser,
  initialTab = 'theory',
  onTabChange,
  onBackToCatalog,
  onQuizCompleted,
  onNavigateToLessonExperiments,
  onNavigateToLessonTab,
  onOpenGoalPlanner,
  onOpenSupportModal,
}) => {
  const [activeTab, setActiveTab] = useState<LessonTab>(() => sanitizeLessonTab(initialTab));
  const [focusedExperimentCardId, setFocusedExperimentCardId] = useState<string | null>(null);

  // Diagnostic Initial Knowledge Check state (never blocks lesson tabs)
  const [diagState, setDiagState] = useState<DiagnosticLessonStateResponse | null>(null);
  const [isLoadingDiag, setIsLoadingDiag] = useState(true);
  const [isStartingDiag, setIsStartingDiag] = useState(false);
  const [diagError, setDiagError] = useState<string | null>(null);
  const [diagViewMode, setDiagViewMode] = useState<'card' | 'running' | 'result'>('card');

  const loadDiagnosticState = React.useCallback(async () => {
    setIsLoadingDiag(true);
    setDiagError(null);
    try {
      const state = await apiService.getDiagnosticLessonState(lessonId, currentUser.id);
      setDiagState(state);
    } catch (err: any) {
      setDiagError(err?.message || 'Không thể tải kiểm tra kiến thức ban đầu.');
    } finally {
      setIsLoadingDiag(false);
    }
  }, [lessonId, currentUser.id]);

  useEffect(() => {
    setDiagViewMode('card');
    void loadDiagnosticState();
  }, [loadDiagnosticState]);

  useEffect(() => {
    const safeTab = sanitizeLessonTab(initialTab);
    setActiveTab(safeTab);
    if (initialTab !== safeTab) {
      onTabChange?.(safeTab);
    }
    setFocusedExperimentCardId(null);
  }, [lessonId, initialTab, onTabChange]);

  const handleStartDiagnostic = async (attemptLabel?: DiagnosticAttemptLabel) => {
    setIsStartingDiag(true);
    setDiagError(null);
    try {
      const res = await apiService.startDiagnosticAttempt(currentUser.id, lessonId, attemptLabel);
      setDiagState((prev) =>
        prev
          ? {
              ...prev,
              overallStatus: 'in_progress',
              activeAttempt: res.attempt,
            }
          : prev
      );
      setDiagViewMode('running');
      void loadDiagnosticState();
    } catch (err: any) {
      setDiagError(err?.message || 'Không thể khởi tạo bài kiểm tra.');
    } finally {
      setIsStartingDiag(false);
    }
  };

  const handleDiagAttemptUpdated = React.useCallback((updated: DiagnosticAttemptClientView) => {
    setDiagState((prev) => (prev ? { ...prev, activeAttempt: updated } : prev));
  }, []);

  const handleDiagPaused = (pausedAttempt: DiagnosticAttemptClientView) => {
    setDiagState((prev) =>
      prev
        ? {
            ...prev,
            overallStatus: 'in_progress',
            activeAttempt: pausedAttempt,
          }
        : prev
    );
    setDiagViewMode('card');
  };

  const handleDiagSubmitted = (submittedAttempt: DiagnosticAttemptClientView) => {
    setDiagState((prev) => {
      if (!prev) return prev;
      const others = prev.submittedAttempts.filter((a) => a.id !== submittedAttempt.id);
      return {
        ...prev,
        overallStatus: 'submitted',
        activeAttempt: null,
        submittedAttempts: [...others, submittedAttempt].sort(
          (a, b) => a.attemptNumber - b.attemptNumber
        ),
      };
    });
    setDiagViewMode('result');
    void loadDiagnosticState();
  };

  const handleDiagGoalsChanged = (goals: LearningGoalItem[]) => {
    setDiagState((prev) => (prev ? { ...prev, learningGoals: goals } : prev));
  };

  const handleContinueFromDiagnostic = (
    targetLessonId?: number,
    targetTab: LessonTab = 'theory'
  ) => {
    if (targetLessonId && targetLessonId !== lessonId && onNavigateToLessonTab) {
      onNavigateToLessonTab(targetLessonId, targetTab);
      return;
    }
    setDiagViewMode('card');
    handleTabSwitch(targetTab);
  };

  const handleTabSwitch = (tab: LessonTab) => {
    const safeTab = sanitizeLessonTab(tab);
    setActiveTab(safeTab);
    onTabChange?.(safeTab);
  };

  const handleOpenExperimentCard = (cardId: string) => {
    setFocusedExperimentCardId(cardId);
    handleTabSwitch('experiments');
  };

  const lesson = LESSON_DETAILS[lessonId];
  const isCompleted = currentUser.completedLessons?.includes(lessonId);

  if (!lesson) {
    return (
      <div className="lab-card p-8 text-center">
        <h3 className="text-lg font-bold text-[#1E293B]">Bài học chưa hoàn thiện nội dung</h3>
        <p className="text-sm text-[#64748B] mt-2">
          Vui lòng quay lại danh mục để chọn bài học đang mở.
        </p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="mt-4 min-h-[44px] px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
        >
          Quay lại danh mục bài
        </button>
      </div>
    );
  }

  return (
    <div className={`space-y-6 mx-auto ${[17, 18, 19, 20, 21, 22].includes(lesson.id) ? 'max-w-6xl' : 'max-w-5xl'}`}>
      {/* Top Breadcrumb & Title Bar */}
      <div className="lab-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <button
            id="btn-back-to-catalog"
            type="button"
            onClick={onBackToCatalog}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F5F8FF] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#1E293B] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#2563EB]" />
            <span>Quay lại danh mục</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenSupportModal && currentUser.role !== 'admin' && (
              <button
                id="btn-lesson-ask-support"
                type="button"
                onClick={() => {
                  const lessonLabel = lesson.title.startsWith('Bài')
                    ? lesson.title
                    : `Bài ${lesson.lessonNumber}. ${lesson.title}`;
                  onOpenSupportModal({
                    contextType: 'lesson',
                    contextLessonId: lesson.id,
                    contextRefId: String(lesson.id),
                    contextLabel: `${lesson.chapterTitle} · ${lessonLabel}`,
                    defaultTitle: `Thắc mắc ${lessonLabel}`,
                  });
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <MessageSquareHeart className="w-4 h-4 shrink-0" />
                <span>Gửi thắc mắc</span>
              </button>
            )}
            {isCompleted ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
                <span>Đã hoàn thành bài này</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Đang học</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB] mb-1">
              {lesson.id === 20
                ? 'Chương 5 → Bài 20 · DẪN XUẤT HALOGEN – ALCOHOL – PHENOL'
                : lesson.id === 21
                ? 'Chương 5 → Bài 21 · DẪN XUẤT HALOGEN – ALCOHOL – PHENOL'
                : lesson.id === 19 || lesson.id === 22
                ? lesson.chapterTitle
                : `${lesson.chapterTitle} · BÀI ${lesson.lessonNumber}`}
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#1E293B] tracking-tight leading-snug">
              {lesson.id === 15 || lesson.id === 16
                ? `Bài ${lesson.lessonNumber}. ${lesson.title}`
                : lesson.title}
            </h2>
            {lesson.id === 22 && (
              <p className="mt-1.5 text-sm md:text-[15px] font-medium text-[#64748B] leading-relaxed">
                Hệ thống hóa kiến thức – So sánh cấu tạo và tính chất – Vận dụng phương trình hóa học
              </p>
            )}
          </div>

          <LessonTopicSvg lessonId={lesson.id} className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 hidden xs:block sm:block" />
        </div>

        {/* Objectives Box */}
        <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8] mb-2 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#2563EB]" />
            <span>{[17, 19, 20, 21, 22].includes(lesson.id) ? 'Mục tiêu bài học:' : 'Mục tiêu bài học cần đạt:'}</span>
          </div>
          <ul className="space-y-1.5 text-sm text-[#1E293B] leading-relaxed">
            {lesson.objectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Diagnostic Initial Knowledge Check (Card / Runner / Result — Never blocks lesson tabs) */}
      {diagViewMode === 'running' && diagState?.activeAttempt ? (
        <DiagnosticTestRunner
          currentUser={currentUser}
          testConfig={diagState.testConfig}
          attempt={diagState.activeAttempt}
          onAttemptUpdated={handleDiagAttemptUpdated}
          onPaused={handleDiagPaused}
          onSubmitted={handleDiagSubmitted}
          onExitToCard={() => setDiagViewMode('card')}
        />
      ) : diagViewMode === 'result' && diagState && diagState.submittedAttempts.length > 0 ? (
        <DiagnosticResultView
          currentUser={currentUser}
          lessonId={lesson.id}
          testConfig={diagState.testConfig}
          submittedAttempts={diagState.submittedAttempts}
          learningGoals={diagState.learningGoals}
          onGoalsChanged={handleDiagGoalsChanged}
          onRefreshState={() => void loadDiagnosticState()}
          onContinueToLesson={handleContinueFromDiagnostic}
          onStartRetake={(label) => void handleStartDiagnostic(label)}
          onBackToCard={() => setDiagViewMode('card')}
          onOpenGoalPlanner={onOpenGoalPlanner}
          onOpenSupportModal={onOpenSupportModal}
        />
      ) : (
        <DiagnosticCard
          lessonId={lesson.id}
          lessonTitle={lesson.title}
          state={diagState}
          isLoading={isLoadingDiag}
          isStarting={isStartingDiag}
          error={diagError}
          onStart={(label) => void handleStartDiagnostic(label)}
          onResume={() => setDiagViewMode('running')}
          onViewResult={() => setDiagViewMode('result')}
          onRetryLoad={() => void loadDiagnosticState()}
        />
      )}

      {/* Lesson Navigation Tabs (3 balanced tabs across all lessons) */}
      <div
        role="tablist"
        aria-label="Mục bài học"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-white rounded-[20px] border border-[#E2E8F0] shadow-xs"
      >
        <button
          id="tab-lesson-theory"
          type="button"
          role="tab"
          aria-selected={activeTab === 'theory'}
          onClick={() => handleTabSwitch('theory')}
          className={`min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-center leading-snug transition-colors cursor-pointer ${
            activeTab === 'theory'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-[#F8FAFC] text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]'
          }`}
        >
          <BookOpen className={`w-4 h-4 shrink-0 ${activeTab === 'theory' ? 'text-white' : 'text-[#2563EB]'}`} />
          <span>1. Kiến thức cốt lõi</span>
        </button>

        <button
          id="tab-lesson-experiments"
          type="button"
          role="tab"
          aria-selected={activeTab === 'experiments'}
          onClick={() => handleTabSwitch('experiments')}
          className={`min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-center leading-snug transition-colors cursor-pointer ${
            activeTab === 'experiments'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-[#F8FAFC] text-[#1E293B] hover:bg-[#F0FDFA] hover:text-[#0F766E]'
          }`}
        >
          <FlaskConical className={`w-4 h-4 shrink-0 ${activeTab === 'experiments' ? 'text-white' : 'text-[#0D9488]'}`} />
          <span>2. Thí nghiệm &amp; Khám phá</span>
        </button>

        <button
          id="tab-lesson-quiz"
          type="button"
          role="tab"
          aria-selected={activeTab === 'quiz'}
          onClick={() => handleTabSwitch('quiz')}
          className={`min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-center leading-snug transition-colors cursor-pointer ${
            activeTab === 'quiz'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-[#F8FAFC] text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]'
          }`}
        >
          <Award className={`w-4 h-4 shrink-0 ${activeTab === 'quiz' ? 'text-white' : 'text-[#0D9488]'}`} />
          <span>3. Kiểm tra 10 câu (Quiz)</span>
        </button>
      </div>

      {/* TAB 1: CORE THEORY */}
      {activeTab === 'theory' && (
        lesson.id === 15 ? (
          <AlkaneTheoryView onOpenExperimentCard={handleOpenExperimentCard} />
        ) : lesson.id === 16 ? (
          <UnsaturatedHydrocarbonTheoryView onOpenExperimentCard={handleOpenExperimentCard} />
        ) : lesson.id === 17 ? (
          <AreneTheoryView
            userId={currentUser.id}
            onOpenExperimentCard={handleOpenExperimentCard}
          />
        ) : lesson.id === 18 ? (
          <Chapter4ReviewTheoryView
            userId={currentUser.id}
            onOpenExperimentsTab={() => handleTabSwitch('experiments')}
          />
        ) : lesson.id === 19 ? (
          <HalogenDerivativeTheoryView userId={currentUser.id} />
        ) : lesson.id === 20 ? (
          <AlcoholTheoryView userId={currentUser.id} />
        ) : lesson.id === 21 ? (
          <PhenolTheoryView userId={currentUser.id} />
        ) : lesson.id === 22 ? (
          <Chapter5ReviewTheoryView userId={currentUser.id} />
        ) : (
        <div className="space-y-6 animate-in fade-in">
          {lesson.coreKnowledge.map((sec, idx) => (
            <section key={idx} className="lab-card p-5 sm:p-7 space-y-4">
              <h3 className="text-xl font-extrabold text-[#1E293B] border-b border-[#E2E8F0] pb-3 leading-snug">
                {sec.heading}
              </h3>
              <p className="text-[15.5px] sm:text-base text-[#1E293B] leading-[1.7] font-normal">
                {sec.content}
              </p>

              {sec.formula && (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] overflow-x-auto">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8] block mb-1.5">
                    Công thức / Phương trình hóa học
                  </span>
                  <div className="font-mono text-[15px] sm:text-base font-bold text-[#1E293B] whitespace-pre-wrap break-words">
                    {sec.formula}
                  </div>
                </div>
              )}

              {sec.points && (
                <div className="space-y-2.5 pt-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                    Điểm cần ghi nhớ
                  </div>
                  <ul className="space-y-2 text-[15px] text-[#1E293B]">
                    {sec.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]/80">
                        <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-1" />
                        <span className="leading-[1.65]">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          ))}

          {/* Real-life examples */}
          <section className="rounded-[20px] p-5 sm:p-7 bg-gradient-to-br from-[#EFF6FF] to-[#F0FDFA] border border-[#BFDBFE] shadow-xs space-y-4">
            <h3 className="text-xl font-extrabold text-[#1E293B] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#2563EB]" />
              <span>Ứng dụng thực tế &amp; Hiện tượng đời sống</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lesson.realLifeExamples.map((ex, i) => (
                <div key={i} className="p-5 rounded-2xl bg-white border border-[#E2E8F0] space-y-2.5">
                  <h4 className="text-base font-bold text-[#1E293B]">{ex.title}</h4>
                  <p className="text-sm text-[#64748B] leading-relaxed">{ex.context}</p>
                  <div className="p-3.5 bg-[#EFF6FF] rounded-xl text-sm text-[#1E293B] border border-[#BFDBFE]">
                    <span className="font-bold text-[#1D4ED8]">Bản chất hóa học: </span>
                    {ex.scientificReason}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        )
      )}

      {/* TAB 2: EXPERIMENTS & PHENOMENA */}
      {activeTab === 'experiments' && (
        [15, 16, 17, 18].includes(lesson.id) ? (
          <HydrocarbonExperimentsView
            lessonId={lesson.id}
            currentUser={currentUser}
            focusedCardId={focusedExperimentCardId}
            onJumpToLessonExperiments={onNavigateToLessonExperiments}
          />
        ) : [19, 20, 21, 22].includes(lesson.id) ? (
          <Chapter5ExperimentsView
            lessonId={lesson.id}
            currentUser={currentUser}
            focusedCardId={focusedExperimentCardId}
            onJumpToLessonExperiments={onNavigateToLessonExperiments}
          />
        ) : (
        <div className="space-y-6 animate-in fade-in">
          {lesson.experiments.map((exp, idx) => (
            <article key={idx} className="lab-card p-5 sm:p-7 space-y-5">
              <div className="flex items-start gap-3.5 pb-4 border-b border-[#E2E8F0]">
                <div className="w-11 h-11 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] flex items-center justify-center shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
                    Thí nghiệm thực nghiệm #{idx + 1}
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] mt-0.5">
                    {exp.title}
                  </h3>
                </div>
              </div>

              {/* Bước 1: Chuẩn bị & Dự đoán */}
              <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8]">
                  Bước 1 · Dự đoán &amp; Chuẩn bị thí nghiệm
                </div>
                <div className="text-sm text-[#1E293B] leading-relaxed">
                  <strong className="font-bold">Dụng cụ &amp; Hóa chất: </strong>
                  {exp.setup}
                </div>
                <div className="space-y-2 pt-1">
                  {exp.procedure.map((step, sIdx) => (
                    <div key={sIdx} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0] text-sm">
                      <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {sIdx + 1}
                      </span>
                      <span className="text-[#1E293B] leading-relaxed">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bước 2 & 3: Quan sát (Vàng nhạt) & Giải thích (Xanh dương nhạt) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-sm space-y-2">
                  <div className="font-extrabold text-[#78350F] flex items-center gap-2">
                    <Eye className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>Bước 2 · Hiện tượng quan sát</span>
                  </div>
                  <p className="text-[#78350F] leading-[1.65]">{exp.observation}</p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-sm space-y-2">
                  <div className="font-extrabold text-[#1D4ED8] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span>Bước 3 · Giải thích khoa học</span>
                  </div>
                  <p className="text-[#1E293B] leading-[1.65]">{exp.explanation}</p>
                </div>
              </div>

              {/* Bước 4: Kết luận (Xanh ngọc nhạt) */}
              <div className="p-4 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-sm text-[#1E293B] flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
                <div>
                  <strong className="font-extrabold text-[#0F766E]">Bước 4 · Kết luận rút ra: </strong>
                  <span className="leading-relaxed">{exp.takeaway}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
        )
      )}

      {/* TAB 3: QUIZ ENGINE (10 CÂU CỐ ĐỊNH) */}
      {activeTab === 'quiz' && (
        <div className="animate-in fade-in">
          <QuizEngine
            lessonId={lesson.id}
            lessonTitle={lesson.title}
            questions={lesson.quiz}
            currentUser={currentUser}
            onQuizCompleted={onQuizCompleted}
            onBackToLesson={() => setActiveTab('theory')}
            onOpenSupportModal={onOpenSupportModal}
          />
        </div>
      )}
    </div>
  );
};
