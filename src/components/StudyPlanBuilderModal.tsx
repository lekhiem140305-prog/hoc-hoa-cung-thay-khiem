import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  Save,
  Scissors,
  Sparkles,
  Target,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  LearningGoalItem,
  StudyPlanItem,
  StudyPlanScope,
  StudyPlanSelfCheck,
  StudyTaskItem,
  TeacherAssignment,
  User,
} from '../types';
import { CURRICULUM_DATA } from '../data/curriculum';
import { apiService } from '../services/api';
import {
  buildLocalIsoTimestamp,
  detectPlanScheduleWarnings,
  formatMinutesLabel,
  getDefaultWeekRange,
  getLessonTaskSuggestions,
  getLessonTitleById,
  getSessionLabel,
  toLocalDateKey,
} from '../utils/studyPlanEngine';
import { StudyPlanTaskModal } from './StudyPlanTaskModal';

const ALL_LESSONS = CURRICULUM_DATA.flatMap((ch) =>
  ch.lessons.map((l) => ({ id: l.id, title: `Bài ${l.lessonNumber}: ${l.title}` }))
);

interface StudyPlanBuilderModalProps {
  isOpen: boolean;
  currentUser: User;
  goals: LearningGoalItem[];
  teacherAssignments: TeacherAssignment[];
  existingDraftPlan?: StudyPlanItem | null;
  existingDraftTasks?: StudyTaskItem[];
  seedGoal?: LearningGoalItem | null;
  seedScope?: StudyPlanScope;
  seedLessonId?: number;
  onClose: () => void;
  onSaved: (plan: StudyPlanItem, tasks: StudyTaskItem[], confirmed: boolean) => void;
}

export const StudyPlanBuilderModal: React.FC<StudyPlanBuilderModalProps> = ({
  isOpen,
  currentUser,
  goals,
  teacherAssignments,
  existingDraftPlan,
  existingDraftTasks = [],
  seedGoal,
  seedScope = 'lesson',
  seedLessonId,
  onClose,
  onSaved,
}) => {
  const defaultWeek = useMemo(() => getDefaultWeekRange(), []);
  const draftStorageKey = existingDraftPlan?.id || `new_${seedGoal?.id || seedScope}`;

  const [scope, setScope] = useState<StudyPlanScope>(
    existingDraftPlan?.scope || seedScope
  );
  const [lessonId, setLessonId] = useState<number>(
    existingDraftPlan?.lessonId || seedGoal?.lessonId || seedLessonId || 1
  );
  const [weekStartDate, setWeekStartDate] = useState<string>(
    existingDraftPlan?.weekStartDate || defaultWeek.weekStartDate
  );
  const [weekEndDate, setWeekEndDate] = useState<string>(
    existingDraftPlan?.weekEndDate || defaultWeek.weekEndDate
  );

  const activeGoals = useMemo(
    () => goals.filter((g) => g.status !== 'stopped'),
    [goals]
  );

  const [selectedGoalIds, setSelectedGoalIds] = useState<string[]>(() => {
    if (existingDraftPlan?.goalIds?.length) return existingDraftPlan.goalIds;
    if (seedGoal?.id) return [seedGoal.id];
    return activeGoals[0]?.id ? [activeGoals[0].id] : [];
  });

  const [title, setTitle] = useState<string>(() => {
    if (existingDraftPlan?.title) return existingDraftPlan.title;
    if (seedGoal) return `Kế hoạch thực hiện: ${seedGoal.title}`;
    return seedScope === 'week'
      ? `Kế hoạch tuần ${defaultWeek.weekStartDate} → ${defaultWeek.weekEndDate}`
      : `Kế hoạch tự học ${getLessonTitleById(seedLessonId || 1)}`;
  });

  const [draftTasks, setDraftTasks] = useState<Partial<StudyTaskItem>[]>(() =>
    existingDraftTasks.length > 0
      ? [...existingDraftTasks].sort((a, b) => a.orderIndex - b.orderIndex)
      : []
  );

  const [sessionTimeBudgets, setSessionTimeBudgets] = useState<Record<string, number>>(
    existingDraftPlan?.sessionTimeBudgets || {}
  );
  const [budgetDateInput, setBudgetDateInput] = useState<string>(toLocalDateKey(new Date()));
  const [budgetMinutesInput, setBudgetMinutesInput] = useState<number>(90);

  const [selfCheck, setSelfCheck] = useState<StudyPlanSelfCheck>(
    existingDraftPlan?.selfCheck || {
      helpsReachGoal: false,
      orderIsLogical: false,
      timeFitsSchedule: false,
    }
  );

  const [editingTaskIdx, setEditingTaskIdx] = useState<number | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showReviewPanel, setShowReviewPanel] = useState(false);
  const [localSyncNote, setLocalSyncNote] = useState<string>('Tự động lưu nháp trên thiết bị');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflictPlan, setConflictPlan] = useState<StudyPlanItem | null>(null);
  const clientRequestIdRef = useRef<string>(
    `req_plan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
  );

  // Restore local draft if newer or for unsaved new draft
  useEffect(() => {
    if (!isOpen || existingDraftPlan) return;
    const saved = apiService.readStudyPlanLocalDraft(currentUser.id, draftStorageKey);
    if (saved && Array.isArray(saved.draftTasks) && saved.draftTasks.length > 0) {
      setTitle(saved.title || title);
      setScope(saved.scope || scope);
      if (saved.lessonId) setLessonId(saved.lessonId);
      if (saved.weekStartDate) setWeekStartDate(saved.weekStartDate);
      if (saved.weekEndDate) setWeekEndDate(saved.weekEndDate);
      if (Array.isArray(saved.selectedGoalIds)) setSelectedGoalIds(saved.selectedGoalIds);
      setDraftTasks(saved.draftTasks);
      if (saved.sessionTimeBudgets) setSessionTimeBudgets(saved.sessionTimeBudgets);
      setLocalSyncNote(
        `Đã khôi phục bản nháp lưu trên thiết bị (${new Date(saved.localSavedAt).toLocaleTimeString('vi-VN')})`
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Auto-save local draft while typing
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      apiService.writeStudyPlanLocalDraft(currentUser.id, draftStorageKey, {
        title,
        scope,
        lessonId,
        weekStartDate,
        weekEndDate,
        selectedGoalIds,
        draftTasks,
        sessionTimeBudgets,
        selfCheck,
      });
      setLocalSyncNote(
        typeof navigator !== 'undefined' && navigator.onLine === false
          ? 'Đang ngoại tuyến — đã lưu nháp cục bộ trên thiết bị'
          : `Đã lưu nháp cục bộ lúc ${new Date().toLocaleTimeString('vi-VN')}`
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [
    isOpen,
    currentUser.id,
    draftStorageKey,
    title,
    scope,
    lessonId,
    weekStartDate,
    weekEndDate,
    selectedGoalIds,
    draftTasks,
    sessionTimeBudgets,
    selfCheck,
  ]);

  const primaryGoal =
    goals.find((g) => g.id === seedGoal?.id) ||
    goals.find((g) => selectedGoalIds.includes(g.id)) ||
    activeGoals[0] ||
    null;

  const normalizedForCheck = useMemo<StudyTaskItem[]>(() => {
    return draftTasks.map((dt, idx) => ({
      id: dt.id || `tmp_${idx}`,
      userId: currentUser.id,
      planId: existingDraftPlan?.id || 'tmp_plan',
      originPlanId: existingDraftPlan?.id || 'tmp_plan',
      lessonId: dt.lessonId || lessonId,
      goalId: dt.goalId || primaryGoal?.id || '',
      goalTitle: dt.goalTitle || primaryGoal?.title || '',
      title: dt.title || '',
      material: dt.material || { mode: 'none', label: 'Không cần học liệu' },
      studyMethod: dt.studyMethod || '',
      estimatedMinutes: Number(dt.estimatedMinutes) || 0,
      scheduledDate: dt.scheduledDate || toLocalDateKey(new Date()),
      scheduledSession: dt.scheduledSession || 'evening',
      startTime: dt.startTime || null,
      personalDueDate: dt.personalDueDate || dt.scheduledDate || toLocalDateKey(new Date()),
      personalDueTime: dt.personalDueTime || '21:30',
      personalDueAt:
        dt.personalDueAt ||
        buildLocalIsoTimestamp(
          dt.personalDueDate || dt.scheduledDate || toLocalDateKey(new Date()),
          dt.personalDueTime || '21:30'
        ),
      teacherAssignmentId: dt.teacherAssignmentId || null,
      teacherAssignmentTitle: dt.teacherAssignmentTitle || null,
      teacherDueAt: dt.teacherDueAt || null,
      expectedProduct: dt.expectedProduct || '',
      orderIndex: idx,
      status: dt.status || 'not_started',
      artifactIds: dt.artifactIds || [],
      version: dt.version || 1,
      createdAt: dt.createdAt || new Date().toISOString(),
      updatedAt: dt.updatedAt || new Date().toISOString(),
    }));
  }, [draftTasks, currentUser.id, existingDraftPlan?.id, lessonId, primaryGoal]);

  const scheduleWarnings = useMemo(
    () => detectPlanScheduleWarnings(normalizedForCheck, sessionTimeBudgets),
    [normalizedForCheck, sessionTimeBudgets]
  );

  const totalEstimatedMinutes = useMemo(
    () =>
      normalizedForCheck
        .filter((t) => t.status !== 'stopped')
        .reduce((acc, t) => acc + (Number(t.estimatedMinutes) || 0), 0),
    [normalizedForCheck]
  );

  const lessonSuggestions = useMemo(
    () => getLessonTaskSuggestions(lessonId),
    [lessonId]
  );

  if (!isOpen) return null;

  const toggleGoalSelection = (gid: string) => {
    setSelectedGoalIds((prev) =>
      prev.includes(gid) ? prev.filter((id) => id !== gid) : [...prev, gid]
    );
  };

  const handleApplyGoalActionPlanAsSteps = () => {
    if (!primaryGoal?.actionPlan?.trim()) return;
    const rawParts = primaryGoal.actionPlan
      .split(/[,;.\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 4);
    const parts = rawParts.length > 0 ? rawParts : [primaryGoal.actionPlan.trim()];
    const today = toLocalDateKey(new Date());
    const added: Partial<StudyTaskItem>[] = parts.map((part, idx) => ({
      id: `stask_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 5)}`,
      lessonId: primaryGoal.lessonId,
      goalId: primaryGoal.id,
      goalTitle: primaryGoal.title,
      title: part.charAt(0).toUpperCase() + part.slice(1),
      material: {
        mode: 'app_resource',
        label: `Bài ${primaryGoal.lessonId} · 1. Kiến thức cốt lõi`,
        targetLessonId: primaryGoal.lessonId,
        targetTab: 'theory',
      },
      studyMethod: `Thực hiện bước ${idx + 1} theo định hướng mục tiêu "${primaryGoal.title}".`,
      estimatedMinutes: 20,
      scheduledDate: today,
      scheduledSession: 'evening',
      startTime: null,
      personalDueDate: today,
      personalDueTime: '21:30',
      personalDueAt: buildLocalIsoTimestamp(today, '21:30'),
      expectedProduct: 'Ghi chú tóm tắt hoặc kết quả bài làm đã đối chiếu.',
      status: 'not_started',
    }));
    setDraftTasks((prev) => [...prev, ...added]);
    if (!selectedGoalIds.includes(primaryGoal.id)) {
      setSelectedGoalIds((prev) => [...prev, primaryGoal.id]);
    }
  };

  const handleAddSuggestion = (sug: ReturnType<typeof getLessonTaskSuggestions>[number]) => {
    const targetGoal =
      goals.find((g) => selectedGoalIds.includes(g.id)) || primaryGoal;
    if (!targetGoal) {
      setError('Em hãy tạo hoặc chọn ít nhất 1 mục tiêu học tập trước khi gắn nhiệm vụ.');
      return;
    }
    const today = toLocalDateKey(new Date());
    const newTask: Partial<StudyTaskItem> = {
      id: `stask_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      lessonId,
      goalId: targetGoal.id,
      goalTitle: targetGoal.title,
      title: sug.title,
      material: sug.material,
      studyMethod: sug.studyMethod,
      estimatedMinutes: sug.estimatedMinutes,
      scheduledDate: today,
      scheduledSession: 'evening',
      startTime: null,
      personalDueDate: today,
      personalDueTime: '21:30',
      personalDueAt: buildLocalIsoTimestamp(today, '21:30'),
      expectedProduct: sug.expectedProduct,
      status: 'not_started',
    };
    setDraftTasks((prev) => [...prev, newTask]);
  };

  const handleSplitTask = (idx: number) => {
    const task = draftTasks[idx];
    if (!task) return;
    const halfMin = Math.max(10, Math.round((Number(task.estimatedMinutes) || 20) / 2));
    const part1: Partial<StudyTaskItem> = {
      ...task,
      title: `${task.title} (Phần 1)`,
      estimatedMinutes: halfMin,
    };
    const part2: Partial<StudyTaskItem> = {
      ...task,
      id: `stask_${Date.now()}_split_${Math.random().toString(36).substring(2, 5)}`,
      title: `${task.title} (Phần 2 - kiểm tra & ghi sản phẩm)`,
      estimatedMinutes: halfMin,
    };
    setDraftTasks((prev) => [
      ...prev.slice(0, idx),
      part1,
      part2,
      ...prev.slice(idx + 1),
    ]);
  };

  const handleMoveTask = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= draftTasks.length) return;
    setDraftTasks((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const handleAddBudget = () => {
    if (!budgetDateInput || !(budgetMinutesInput > 0)) return;
    setSessionTimeBudgets((prev) => ({
      ...prev,
      [budgetDateInput]: Math.round(budgetMinutesInput),
    }));
  };

  const handleSavePlan = async (confirm: boolean) => {
    setError(null);
    setConflictPlan(null);

    if (confirm) {
      if (!title.trim()) {
        setError('Vui lòng nhập tên kế hoạch trước khi xác nhận.');
        return;
      }
      if (draftTasks.length === 0) {
        setError('Kế hoạch cần ít nhất 1 nhiệm vụ cụ thể trước khi xác nhận.');
        return;
      }
    }

    setIsSaving(true);
    try {
      const orderedTasks = draftTasks.map((t, idx) => ({ ...t, orderIndex: idx }));
      if (existingDraftPlan) {
        const res = await apiService.updateStudyPlan(currentUser.id, existingDraftPlan.id, {
          mode: confirm ? 'confirm' : 'draft_save',
          expectedVersion: existingDraftPlan.version,
          expectedUpdatedAt: existingDraftPlan.updatedAt,
          scope,
          lessonId: scope === 'lesson' ? lessonId : undefined,
          weekStartDate: scope === 'week' ? weekStartDate : undefined,
          weekEndDate: scope === 'week' ? weekEndDate : undefined,
          title: title.trim(),
          goalIds: selectedGoalIds,
          sessionTimeBudgets,
          selfCheck,
          tasks: orderedTasks,
        });
        apiService.clearStudyPlanLocalDraft(currentUser.id, draftStorageKey);
        onSaved(res.plan, res.tasks, confirm);
      } else {
        const res = await apiService.createStudyPlan(currentUser.id, {
          userId: currentUser.id,
          scope,
          lessonId: scope === 'lesson' ? lessonId : undefined,
          weekStartDate: scope === 'week' ? weekStartDate : undefined,
          weekEndDate: scope === 'week' ? weekEndDate : undefined,
          title: title.trim(),
          goalIds: selectedGoalIds,
          sessionTimeBudgets,
          selfCheck,
          tasks: orderedTasks,
          confirm,
          clientRequestId: clientRequestIdRef.current,
        });
        apiService.clearStudyPlanLocalDraft(currentUser.id, draftStorageKey);
        onSaved(res.plan, res.tasks, confirm);
      }
    } catch (err: any) {
      if (err?.conflict && err.latestPlan) {
        setConflictPlan(err.latestPlan);
      }
      setError(err?.message || 'Không thể lưu kế hoạch lên máy chủ. Bản nháp vẫn được giữ trên thiết bị.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 z-50">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
              Lập kế hoạch tự học · {existingDraftPlan ? 'Chỉnh sửa bản nháp' : 'Khởi tạo mới'}
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
              Biến mục tiêu học tập thành kế hoạch cụ thể
            </h3>
            <div className="text-[11px] text-[#64748B] mt-0.5 flex items-center gap-1.5">
              {typeof navigator !== 'undefined' && navigator.onLine === false && (
                <WifiOff className="w-3.5 h-3.5 text-[#D97706]" />
              )}
              <span>{localSyncNote}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ lập kế hoạch"
            className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#1E293B] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
              {conflictPlan && (
                <p className="text-[11px] text-rose-700">
                  Phiên bản mới nhất trên máy chủ: v{conflictPlan.version} ({conflictPlan.title}) cập nhật lúc{' '}
                  {new Date(conflictPlan.updatedAt).toLocaleString('vi-VN')}. Hãy đóng cửa sổ này và mở lại bản mới nhất để tránh ghi đè.
                </p>
              )}
            </div>
          )}

          {/* 1. Scope & Plan Title */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <label className="block text-xs font-extrabold text-[#1E293B] mb-1.5">
                Phạm vi lập kế hoạch
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setScope('lesson')}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    scope === 'lesson'
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#475569] border-[#E2E8F0]'
                  }`}
                >
                  Theo bài học
                </button>
                <button
                  type="button"
                  onClick={() => setScope('week')}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    scope === 'week'
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#475569] border-[#E2E8F0]'
                  }`}
                >
                  Theo tuần
                </button>
              </div>
            </div>

            {scope === 'lesson' ? (
              <div>
                <label htmlFor="plan-lesson-select" className="block text-xs font-extrabold text-[#1E293B] mb-1.5">
                  Bài học trọng tâm
                </label>
                <select
                  id="plan-lesson-select"
                  value={lessonId}
                  onChange={(e) => setLessonId(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#1E293B]"
                >
                  {ALL_LESSONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="plan-week-start" className="block text-xs font-extrabold text-[#1E293B] mb-1.5">
                    Từ ngày
                  </label>
                  <input
                    id="plan-week-start"
                    type="date"
                    value={weekStartDate}
                    onChange={(e) => setWeekStartDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="plan-week-end" className="block text-xs font-extrabold text-[#1E293B] mb-1.5">
                    Đến ngày
                  </label>
                  <input
                    id="plan-week-end"
                    type="date"
                    value={weekEndDate}
                    onChange={(e) => setWeekEndDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold tabular-nums"
                  />
                </div>
              </div>
            )}

            <div className="md:col-span-2">
              <label htmlFor="plan-title-input" className="block text-xs font-extrabold text-[#1E293B] mb-1">
                Tên kế hoạch *
              </label>
              <input
                id="plan-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Kế hoạch củng cố phản ứng của Alcohol & Phenol"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-sm font-bold text-[#1E293B]"
              />
            </div>
          </div>

          {/* 2. Linked Goals + Action Plan Suggestion */}
          <div className="p-4 rounded-2xl bg-[#EFF6FF]/70 border border-[#BFDBFE] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8] flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                <span>Mục tiêu học tập liên kết (không cần nhập lại)</span>
              </div>
              {primaryGoal?.actionPlan && (
                <button
                  type="button"
                  onClick={handleApplyGoalActionPlanAsSteps}
                  className="min-h-[36px] px-3 py-1 rounded-xl bg-white hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gợi ý tách từ &ldquo;Cách thực hiện&rdquo; của mục tiêu</span>
                </button>
              )}
            </div>

            {activeGoals.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                Em chưa có mục tiêu học tập nào đang theo dõi. Hãy tạo mục tiêu trong phần &ldquo;Mục tiêu học tập của em&rdquo; trước để liên kết chặt chẽ.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeGoals.map((g) => {
                  const isPicked = selectedGoalIds.includes(g.id);
                  return (
                    <label
                      key={g.id}
                      className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 cursor-pointer transition-colors ${
                        isPicked
                          ? 'bg-white border-[#2563EB] text-[#1E293B]'
                          : 'bg-white/60 border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isPicked}
                        onChange={() => toggleGoalSelection(g.id)}
                        className="mt-0.5 rounded border-[#CBD5E1]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[#1E293B]">
                          Bài {g.lessonId} · {g.title}
                        </div>
                        {g.actionPlan && (
                          <div className="text-[11px] text-[#475569] mt-0.5">
                            Cách thực hiện: {g.actionPlan}
                          </div>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Prompt & Task List */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm sm:text-base font-extrabold text-[#1E293B]">
                  Để đạt mục tiêu này, em dự định thực hiện những việc nào?
                </h4>
                <p className="text-xs text-[#64748B]">
                  Tổng thời lượng dự kiến hiện tại:{' '}
                  <strong className="text-[#1D4ED8] tabular-nums">
                    {formatMinutesLabel(totalEstimatedMinutes)}
                  </strong>{' '}
                  · {draftTasks.length} nhiệm vụ
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSuggestions((v) => !v)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
                  <span>{showSuggestions ? 'Ẩn gợi ý bài học' : 'Chọn từ gợi ý bài học'}</span>
                </button>
                <button
                  id="btn-add-plan-task"
                  type="button"
                  onClick={() => {
                    setEditingTaskIdx(null);
                    setIsTaskModalOpen(true);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm nhiệm vụ</span>
                </button>
              </div>
            </div>

            {showSuggestions && (
              <div className="p-4 rounded-2xl bg-[#F0FDFA]/80 border border-[#99F6E4] space-y-2.5">
                <div className="text-xs font-extrabold text-[#0F766E]">
                  Gợi ý nhiệm vụ cho {getLessonTitleById(lessonId)} (chỉ thêm khi em chủ động bấm chọn):
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {lessonSuggestions.map((sug) => (
                    <div
                      key={sug.key}
                      className="p-3 rounded-xl bg-white border border-[#CCFBF1] flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="font-bold text-[#1E293B]">{sug.title}</div>
                        <div className="text-[11px] text-[#64748B]">
                          {sug.estimatedMinutes} phút · SP: {sug.expectedProduct}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddSuggestion(sug)}
                        className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        + Chọn
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {draftTasks.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-center text-xs sm:text-sm text-[#64748B]">
                Chưa có nhiệm vụ nào. Bấm <strong>&ldquo;Thêm nhiệm vụ&rdquo;</strong> để tự nhập hoặc chọn từ gợi ý bài học để chỉnh sửa.
              </div>
            ) : (
              <div className="space-y-2.5">
                {draftTasks.map((task, idx) => (
                  <div
                    key={task.id || idx}
                    className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1D4ED8] font-extrabold tabular-nums">
                          Bước {idx + 1}
                        </span>
                        <span className="font-bold text-[#0D9488] tabular-nums">
                          {task.estimatedMinutes} phút
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#475569] tabular-nums">
                          {task.scheduledDate}{' '}
                          ({getSessionLabel(task.scheduledSession || 'evening')}
                          {task.scheduledSession === 'specific_time' && task.startTime
                            ? ` ${task.startTime}`
                            : ''})
                        </span>
                      </div>
                      <div className="text-sm font-extrabold text-[#1E293B]">{task.title}</div>
                      <div className="text-xs text-[#475569]">
                        <strong>Học liệu:</strong> {task.material?.label || 'Không cần học liệu'} ·{' '}
                        <strong>Cách học:</strong> {task.studyMethod}
                      </div>
                      <div className="text-xs text-[#0F766E]">
                        <strong>Sản phẩm dự kiến:</strong> {task.expectedProduct} ·{' '}
                        <span className="text-[#92400E] tabular-nums">
                          Hạn cá nhân: {task.personalDueDate} {task.personalDueTime}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-1.5 shrink-0">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveTask(idx, -1)}
                          aria-label="Đưa lên trước"
                          className="min-h-[36px] min-w-[36px] rounded-lg border border-[#E2E8F0] text-[#475569] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draftTasks.length - 1}
                          onClick={() => handleMoveTask(idx, 1)}
                          aria-label="Đưa xuống sau"
                          className="min-h-[36px] min-w-[36px] rounded-lg border border-[#E2E8F0] text-[#475569] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSplitTask(idx)}
                          title="Chia nhỏ nhiệm vụ thành 2 bước"
                          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E2E8F0] text-xs font-bold text-[#475569] hover:bg-[#F8FAFC] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Scissors className="w-3.5 h-3.5" />
                          <span>Chia nhỏ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTaskIdx(idx);
                            setIsTaskModalOpen(true);
                          }}
                          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E2E8F0] text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftTasks((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Xóa nhiệm vụ khỏi bản nháp"
                          className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E2E8F0] text-xs font-bold text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Optional Daily Study Time Budget & Schedule Warnings */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold text-[#1E293B] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#2563EB]" />
                  <span>Quỹ thời gian tự học trong ngày (tùy chọn để kiểm tra quá tải)</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="date"
                  value={budgetDateInput}
                  onChange={(e) => setBudgetDateInput(e.target.value)}
                  className="min-h-[38px] px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] tabular-nums"
                />
                <input
                  type="number"
                  min={15}
                  max={480}
                  step={15}
                  value={budgetMinutesInput}
                  onChange={(e) => setBudgetMinutesInput(Number(e.target.value))}
                  className="w-24 min-h-[38px] px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] font-bold tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleAddBudget}
                  className="min-h-[38px] px-3 py-1 rounded-xl bg-white border border-[#2563EB] text-[#2563EB] font-bold cursor-pointer"
                >
                  Đặt mức tối đa/ngày
                </button>
              </div>
            </div>

            {Object.keys(sessionTimeBudgets).length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs">
                {Object.entries(sessionTimeBudgets).map(([k, mins]) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] font-semibold tabular-nums"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#0D9488]" />
                    <span>
                      {k}: tối đa {mins} phút
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSessionTimeBudgets((prev) => {
                          const copy = { ...prev };
                          delete copy[k];
                          return copy;
                        })
                      }
                      className="text-[#64748B] hover:text-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {scheduleWarnings.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B] space-y-1.5 text-xs text-[#92400E]">
                <div className="font-extrabold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>Cảnh báo lịch &amp; thời lượng dựa trên dữ liệu em vừa đặt:</span>
                </div>
                <ul className="space-y-1 pl-5 list-disc">
                  {scheduleWarnings.map((w, i) => (
                    <li key={i}>{w.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 5. Review & 3 Self-Check Questions */}
          <div className="p-4 rounded-2xl bg-[#F0FDFA]/70 border border-[#99F6E4] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[#0F766E]">
                Rà soát trước khi xác nhận kế hoạch
              </div>
              <button
                type="button"
                onClick={() => setShowReviewPanel((v) => !v)}
                className="text-xs font-bold text-[#0F766E] underline cursor-pointer"
              >
                {showReviewPanel ? 'Thu gọn tóm tắt' : 'Xem tóm tắt toàn kế hoạch'}
              </button>
            </div>

            {showReviewPanel && (
              <div className="p-3 rounded-xl bg-white border border-[#CCFBF1] text-xs space-y-1.5">
                <div>
                  <strong>Mục tiêu:</strong>{' '}
                  {goals
                    .filter((g) => selectedGoalIds.includes(g.id))
                    .map((g) => g.title)
                    .join(' · ') || 'Chưa chọn'}
                </div>
                <div>
                  <strong>Tổng thời lượng dự kiến:</strong>{' '}
                  <span className="tabular-nums">{formatMinutesLabel(totalEstimatedMinutes)}</span>
                </div>
                <div>
                  <strong>Các sản phẩm đầu ra dự kiến:</strong>{' '}
                  {draftTasks.map((t) => t.expectedProduct).filter(Boolean).join('; ') || 'Chưa có'}
                </div>
              </div>
            )}

            <div className="space-y-2 text-xs text-[#1E293B]">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selfCheck.helpsReachGoal}
                  onChange={(e) =>
                    setSelfCheck((s) => ({ ...s, helpsReachGoal: e.target.checked }))
                  }
                />
                <span>1. Các việc này có giúp đạt mục tiêu đã chọn không?</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selfCheck.orderIsLogical}
                  onChange={(e) =>
                    setSelfCheck((s) => ({ ...s, orderIsLogical: e.target.checked }))
                  }
                />
                <span>2. Thứ tự thực hiện các nhiệm vụ có hợp lí không?</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selfCheck.timeFitsSchedule}
                  onChange={(e) =>
                    setSelfCheck((s) => ({ ...s, timeFitsSchedule: e.target.checked }))
                  }
                />
                <span>3. Thời gian dự kiến có phù hợp với lịch học trong tuần/ngày của em không?</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-5 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] text-xs font-bold cursor-pointer"
          >
            Đóng
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-save-plan-draft"
              type="button"
              disabled={isSaving}
              onClick={() => void handleSavePlan(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu nháp'}</span>
            </button>

            <button
              id="btn-confirm-plan"
              type="button"
              disabled={isSaving}
              onClick={() => void handleSavePlan(true)}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSaving ? 'Đang xác nhận...' : 'Xác nhận kế hoạch'}</span>
            </button>
          </div>
        </div>
      </div>

      {isTaskModalOpen && (
        <StudyPlanTaskModal
          isOpen={isTaskModalOpen}
          initialTask={editingTaskIdx !== null ? draftTasks[editingTaskIdx] : null}
          goals={goals}
          teacherAssignments={teacherAssignments}
          defaultLessonId={lessonId}
          defaultGoalId={primaryGoal?.id}
          onClose={() => {
            setIsTaskModalOpen(false);
            setEditingTaskIdx(null);
          }}
          onSave={(taskDraft) => {
            if (editingTaskIdx !== null) {
              setDraftTasks((prev) =>
                prev.map((t, i) => (i === editingTaskIdx ? { ...t, ...taskDraft } : t))
              );
            } else {
              setDraftTasks((prev) => [
                ...prev,
                {
                  ...taskDraft,
                  id: `stask_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                },
              ]);
            }
            if (taskDraft.goalId && !selectedGoalIds.includes(taskDraft.goalId)) {
              setSelectedGoalIds((prev) => [...prev, taskDraft.goalId!]);
            }
            setIsTaskModalOpen(false);
            setEditingTaskIdx(null);
          }}
        />
      )}
    </div>
  );
};
