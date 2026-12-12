import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  History,
  MessageSquare,
  MessageSquareHeart,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  StickyNote,
  Target,
  Trash2,
} from 'lucide-react';
import {
  LearningGoalItem,
  StudyArtifact,
  StudyNoteItem,
  StudyPlanAvailableLinkSource,
  StudyPlanItem,
  StudyPlanScope,
  StudyTaskItem,
  StudyTaskStatus,
  SupportLaunchContext,
  TeacherAssignment,
  User,
} from '../types';
import { CURRICULUM_DATA } from '../data/curriculum';
import { apiService } from '../services/api';
import {
  computePlanProgressMetrics,
  formatMinutesLabel,
  getDefaultWeekRange,
  getLessonTitleById,
  getPlanStatusLabel,
  getSessionLabel,
  getTaskStatusLabel,
  isTaskOverdue,
  isTaskPastTeacherDue,
  isValidHttpUrl,
  toLocalDateKey,
} from '../utils/studyPlanEngine';
import { StudyPlanBuilderModal } from './StudyPlanBuilderModal';
import {
  AdjustPlanModal,
  CompleteTaskModal,
  ReflectPlanModal,
  StudyTaskDetailModal,
} from './StudyPlanTaskModals';

interface StudyPlannerViewProps {
  currentUser: User;
  seedGoal?: LearningGoalItem | null;
  seedPlanId?: string | null;
  seedNonce?: number;
  onClearSeed?: () => void;
  onOpenAppResource: (
    lessonId: number,
    tab: 'theory' | 'experiments' | 'quiz' | 'diagnostic' | 'practice'
  ) => void;
  onNavigateToProfileGoals: () => void;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

const ALL_LESSONS = CURRICULUM_DATA.flatMap((ch) =>
  ch.lessons.map((l) => ({ id: l.id, title: `Bài ${l.lessonNumber}: ${l.title}` }))
);

function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return toLocalDateKey(dt);
}

function getWeekDaysFromStart(weekStartDate: string): Array<{ dateKey: string; label: string }> {
  const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
  return dayNames.map((name, idx) => {
    const dateKey = addDaysToDateKey(weekStartDate, idx);
    const [, m, d] = dateKey.split('-');
    return { dateKey, label: `${name} (${d}/${m})` };
  });
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  currentUser,
  seedGoal,
  seedPlanId,
  seedNonce,
  onClearSeed,
  onOpenAppResource,
  onNavigateToProfileGoals,
  onOpenSupportModal,
}) => {
  const [plans, setPlans] = useState<StudyPlanItem[]>([]);
  const [tasks, setTasks] = useState<StudyTaskItem[]>([]);
  const [artifacts, setArtifacts] = useState<StudyArtifact[]>([]);
  const [notes, setNotes] = useState<StudyNoteItem[]>([]);
  const [teacherAssignments, setTeacherAssignments] = useState<TeacherAssignment[]>([]);
  const [goals, setGoals] = useState<LearningGoalItem[]>([]);
  const [availableSources, setAvailableSources] = useState<StudyPlanAvailableLinkSource[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // View & Filters (single source of truth `tasks` rendered by Lesson OR by Week)
  const [viewMode, setViewMode] = useState<'lesson' | 'week'>('lesson');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('ALL');
  const [lessonFilter, setLessonFilter] = useState<number | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<StudyTaskStatus | 'ALL'>('ALL');
  const [todayOnly, setTodayOnly] = useState(false);

  const defaultWeek = useMemo(() => getDefaultWeekRange(), []);
  const [weekStartDate, setWeekStartDate] = useState<string>(defaultWeek.weekStartDate);
  const weekEndDate = useMemo(() => addDaysToDateKey(weekStartDate, 6), [weekStartDate]);
  const weekDays = useMemo(() => getWeekDaysFromStart(weekStartDate), [weekStartDate]);

  // Modals
  const [builderState, setBuilderState] = useState<{
    open: boolean;
    existingDraftPlan?: StudyPlanItem | null;
    seedGoal?: LearningGoalItem | null;
    seedScope?: StudyPlanScope;
    seedLessonId?: number;
  }>({ open: false });

  const [detailTask, setDetailTask] = useState<StudyTaskItem | null>(null);
  const [completeTask, setCompleteTask] = useState<StudyTaskItem | null>(null);
  const [adjustPlan, setAdjustPlan] = useState<StudyPlanItem | null>(null);
  const [reflectPlan, setReflectPlan] = useState<StudyPlanItem | null>(null);

  // Plan expansion panels & delete confirmation
  const [expandedPlanHistory, setExpandedPlanHistory] = useState<Record<string, boolean>>({});
  const [confirmDeletePlanId, setConfirmDeletePlanId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Notes section
  const [showNotesPanel, setShowNotesPanel] = useState(false);
  const [noteLessonId, setNoteLessonId] = useState<number>(1);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const todayKey = toLocalDateKey(new Date());

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getStudyPlanOverview(currentUser.id);
      setPlans(data.plans || []);
      setTasks(data.tasks || []);
      setArtifacts(data.artifacts || []);
      setNotes(data.notes || []);
      setTeacherAssignments(data.teacherAssignments || []);
      setGoals(data.learningGoals || []);
      setAvailableSources(data.availableSources || []);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải dữ liệu Kế hoạch của tôi.');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser.id]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  // Handle seedGoal or seedPlanId sent from LearningGoalsPanel
  useEffect(() => {
    if (isLoading) return;
    if (!seedGoal && !seedPlanId) return;

    if (seedPlanId) {
      const target = plans.find((p) => p.id === seedPlanId);
      if (target) {
        if (target.status === 'draft') {
          setBuilderState({
            open: true,
            existingDraftPlan: target,
            seedGoal: seedGoal || null,
          });
        } else {
          setSelectedPlanId(target.id);
          if (target.scope === 'week' && target.weekStartDate) {
            setViewMode('week');
            setWeekStartDate(target.weekStartDate);
          } else {
            setViewMode('lesson');
            if (target.lessonId) setLessonFilter(target.lessonId);
          }
        }
      }
      onClearSeed?.();
      return;
    }

    if (seedGoal) {
      const existing = plans.find(
        (p) => p.status !== 'archived' && p.goalIds.includes(seedGoal.id)
      );
      if (existing) {
        if (existing.status === 'draft') {
          setBuilderState({
            open: true,
            existingDraftPlan: existing,
            seedGoal,
          });
        } else {
          setSelectedPlanId(existing.id);
          setNotice(`Đang hiển thị kế hoạch đã liên kết với mục tiêu "${seedGoal.title}".`);
        }
      } else {
        setBuilderState({
          open: true,
          seedGoal,
          seedScope: 'lesson',
          seedLessonId: seedGoal.lessonId,
        });
      }
      onClearSeed?.();
    }
  }, [isLoading, seedGoal, seedPlanId, seedNonce, plans, onClearSeed]);

  const activePlans = useMemo(
    () => plans.filter((p) => p.status !== 'archived'),
    [plans]
  );

  const visibleTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        if (selectedPlanId !== 'ALL' && t.planId !== selectedPlanId) return false;
        if (lessonFilter !== 'ALL' && t.lessonId !== lessonFilter) return false;
        if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
        if (todayOnly && t.scheduledDate !== todayKey) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.scheduledDate !== b.scheduledDate) {
          return a.scheduledDate.localeCompare(b.scheduledDate);
        }
        return a.orderIndex - b.orderIndex;
      });
  }, [tasks, selectedPlanId, lessonFilter, statusFilter, todayOnly, todayKey]);

  const lessonGroups = useMemo(() => {
    const map = new Map<number, StudyTaskItem[]>();
    visibleTasks.forEach((t) => {
      const arr = map.get(t.lessonId) || [];
      arr.push(t);
      map.set(t.lessonId, arr);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [visibleTasks]);

  const summaryStats = useMemo(() => {
    const inProgressPlans = activePlans.filter((p) => p.status === 'in_progress').length;
    const todayTasks = tasks.filter(
      (t) => t.scheduledDate === todayKey && t.status !== 'stopped'
    );
    const overdueTasks = tasks.filter((t) => isTaskOverdue(t));
    const activeEstimatedMinutes = tasks
      .filter((t) => t.status !== 'stopped')
      .reduce((sum, t) => sum + (Number(t.estimatedMinutes) || 0), 0);
    return {
      inProgressPlans,
      todayCount: todayTasks.length,
      overdueCount: overdueTasks.length,
      activeEstimatedMinutes,
    };
  }, [activePlans, tasks, todayKey]);

  const handleStartTask = async (task: StudyTaskItem) => {
    setBusyId(task.id);
    setError(null);
    try {
      await apiService.updateStudyTask(currentUser.id, task.id, {
        action: 'start',
        expectedVersion: task.version,
      });
      setNotice(`Đã bắt đầu nhiệm vụ "${task.title}".`);
      await loadOverview();
      if (detailTask?.id === task.id) {
        setDetailTask(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật trạng thái bắt đầu.');
    } finally {
      setBusyId(null);
    }
  };

  const handleStopTaskFromDetail = async (task: StudyTaskItem, reason: string) => {
    setBusyId(task.id);
    setError(null);
    try {
      await apiService.updateStudyTask(currentUser.id, task.id, {
        action: 'stop',
        expectedVersion: task.version,
        stopReason: reason,
      });
      setNotice(`Đã chuyển nhiệm vụ "${task.title}" sang trạng thái Đã dừng (vẫn giữ sản phẩm & lịch sử).`);
      await loadOverview();
      setDetailTask(null);
    } catch (err: any) {
      setError(err?.message || 'Không thể dừng nhiệm vụ.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteDraftPlan = async (planId: string) => {
    setBusyId(planId);
    setError(null);
    try {
      await apiService.deleteStudyPlan(currentUser.id, planId);
      setConfirmDeletePlanId(null);
      if (selectedPlanId === planId) setSelectedPlanId('ALL');
      setNotice('Đã xóa bản nháp kế hoạch.');
      await loadOverview();
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa bản nháp.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) {
      setError('Vui lòng nhập tiêu đề và nội dung ghi chú.');
      return;
    }
    setSavingNote(true);
    setError(null);
    try {
      await apiService.createStudyNote(currentUser.id, {
        userId: currentUser.id,
        lessonId: noteLessonId,
        title: noteTitle.trim(),
        content: noteContent.trim(),
      });
      setNoteTitle('');
      setNoteContent('');
      setNotice('Đã lưu ghi chú tự học. Em có thể gắn ghi chú này làm sản phẩm khi hoàn thành nhiệm vụ.');
      await loadOverview();
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu ghi chú.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    setBusyId(noteId);
    try {
      await apiService.deleteStudyNote(currentUser.id, noteId);
      await loadOverview();
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa ghi chú.');
    } finally {
      setBusyId(null);
    }
  };

  const renderTaskCard = (task: StudyTaskItem, compact = false) => {
    const overdue = isTaskOverdue(task);
    const pastTeacher = isTaskPastTeacherDue(task);
    const taskPlan = plans.find((p) => p.id === task.planId);
    const safeExternalUrl =
      task.material?.mode === 'external_link' && isValidHttpUrl(task.material.url)
        ? task.material.url
        : null;

    const statusBadgeClass =
      task.status === 'completed'
        ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
        : task.status === 'in_progress'
        ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
        : task.status === 'stopped'
        ? 'bg-[#F8FAFC] text-[#64748B] border-[#CBD5E1]'
        : 'bg-white text-[#475569] border-[#E2E8F0]';

    return (
      <article
        key={task.id}
        data-task-id={task.id}
        className={`rounded-2xl border p-3.5 sm:p-4 space-y-2.5 transition-colors ${
          task.status === 'stopped'
            ? 'bg-[#F8FAFC] border-[#CBD5E1] opacity-85'
            : overdue
            ? 'bg-rose-50/40 border-rose-200'
            : 'bg-white border-[#E2E8F0] hover:border-[#BFDBFE]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#64748B]">
              <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1D4ED8] tabular-nums">
                Bước {task.orderIndex + 1}
              </span>
              {!compact && (
                <span className="text-[#2563EB]">{getLessonTitleById(task.lessonId)}</span>
              )}
              {taskPlan && (
                <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#475569] truncate max-w-[200px]">
                  {taskPlan.scope === 'week' ? 'Theo tuần' : 'Theo bài'}: {taskPlan.title}
                </span>
              )}
              {overdue && (
                <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200 font-extrabold">
                  Quá hạn cá nhân
                </span>
              )}
              {pastTeacher && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] font-extrabold">
                  Quá hạn GV
                </span>
              )}
            </div>
            <h4 className="text-sm sm:text-[15px] font-extrabold text-[#1E293B] leading-snug">
              {task.title}
            </h4>
          </div>

          <span
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border shrink-0 whitespace-nowrap ${statusBadgeClass}`}
          >
            {getTaskStatusLabel(task.status)}
          </span>
        </div>

        {/* Core Metadata A-H Summary */}
        <div className="text-xs text-[#475569] space-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#1E293B]">
              <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
              {task.scheduledDate} · {getSessionLabel(task.scheduledSession)}
              {task.scheduledSession === 'specific_time' && task.startTime ? ` ${task.startTime}` : ''}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
              <Clock className="w-3.5 h-3.5" />
              Dự kiến {task.estimatedMinutes} phút
              {task.actualMinutes ? ` (Thực tế: ${task.actualMinutes}p)` : ''}
            </span>
            <span>
              Hạn cá nhân: <strong>{task.personalDueDate} {task.personalDueTime}</strong>
            </span>
          </div>

          {task.teacherDueAt && (
            <div className="text-[11px] font-bold text-[#92400E] tabular-nums">
              Hạn GV ({task.teacherAssignmentTitle}):{' '}
              {new Date(task.teacherDueAt).toLocaleString('vi-VN')} (chỉ xem)
            </div>
          )}

          {!compact && (
            <>
              <div>
                <strong className="text-[#1E293B]">Học liệu:</strong> {task.material?.label} ·{' '}
                <strong className="text-[#1E293B]">Cách học:</strong> {task.studyMethod}
              </div>
              <div>
                <strong className="text-[#0F766E]">Sản phẩm dự kiến:</strong> {task.expectedProduct}
              </div>
            </>
          )}

          {task.goalTitle && (
            <div className="text-[11px] text-[#1D4ED8] flex items-center gap-1">
              <Target className="w-3 h-3 shrink-0" />
              <span className="truncate">Mục tiêu: {task.goalTitle}</span>
            </div>
          )}

          {task.status === 'completed' && (
            <div className="text-[11px] font-bold text-[#0F766E] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>
                Học sinh tự xác nhận hoàn thành · {task.artifactIds.length} sản phẩm đính kèm
              </span>
            </div>
          )}

          {task.teacherNote && (
            <div className="p-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#78350F]">
              <strong>Ghi chú giáo viên:</strong> {task.teacherNote}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => setDetailTask(task)}
            className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#1E293B] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Chi tiết</span>
          </button>

          {task.material?.mode === 'app_resource' && task.material.targetTab && (
            <button
              type="button"
              onClick={() =>
                onOpenAppResource(
                  task.material.targetLessonId || task.lessonId,
                  task.material.targetTab || 'theory'
                )
              }
              className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Mở học liệu</span>
            </button>
          )}

          {safeExternalUrl && (
            <a
              href={safeExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Mở liên kết</span>
            </a>
          )}

          {task.status === 'not_started' && taskPlan?.status !== 'draft' && (
            <button
              type="button"
              disabled={busyId === task.id}
              onClick={() => void handleStartTask(task)}
              className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Bắt đầu</span>
            </button>
          )}

          {(task.status === 'not_started' || task.status === 'in_progress') &&
            taskPlan?.status !== 'draft' && (
              <button
                type="button"
                onClick={() => setCompleteTask(task)}
                className="min-h-[36px] px-3 py-1 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Hoàn thành</span>
              </button>
            )}

          {onOpenSupportModal && currentUser.role !== 'admin' && (
            <button
              type="button"
              onClick={() =>
                onOpenSupportModal({
                  contextType: 'study_task',
                  contextLessonId: task.lessonId,
                  contextRefId: task.id,
                  contextLabel: `Nhiệm vụ tự học · ${task.title}`,
                  defaultTitle: `Thắc mắc khi thực hiện: ${task.title}`,
                  suggestedWork: {
                    type: 'study_task',
                    referenceId: task.id,
                    lessonId: task.lessonId,
                    title: task.title,
                    summary: `${getLessonTitleById(task.lessonId)} · ${getTaskStatusLabel(task.status)}`,
                  },
                })
              }
              className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <MessageSquareHeart className="w-3.5 h-3.5" />
              <span>Gửi thắc mắc</span>
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Page Header */}
      <section className="lab-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <CalendarCheck2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
                Kế hoạch tự học của tôi
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5 leading-relaxed">
                Biến mục tiêu học tập thành nhiệm vụ cụ thể theo bài hoặc theo tuần, gắn học liệu, sản phẩm cần nộp, điều chỉnh có lưu phiên bản và nhìn lại quá trình thực hiện.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="btn-new-lesson-plan"
              type="button"
              onClick={() =>
                setBuilderState({
                  open: true,
                  seedScope: 'lesson',
                  seedLessonId: lessonFilter === 'ALL' ? 1 : lessonFilter,
                })
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo kế hoạch theo bài</span>
            </button>

            <button
              id="btn-new-week-plan"
              type="button"
              onClick={() =>
                setBuilderState({
                  open: true,
                  seedScope: 'week',
                  seedLessonId: lessonFilter === 'ALL' ? 1 : lessonFilter,
                })
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Tạo kế hoạch theo tuần</span>
            </button>

            <button
              type="button"
              onClick={() => setShowNotesPanel((v) => !v)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#1E293B] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <StickyNote className="w-4 h-4 text-[#D97706]" />
              <span>Ghi chú ({notes.length})</span>
            </button>

            <button
              type="button"
              onClick={() => void loadOverview()}
              aria-label="Tải lại kế hoạch"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] flex items-center justify-center cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs tabular-nums">
          <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
            <div className="text-[#1D4ED8] font-bold">Kế hoạch đang thực hiện</div>
            <div className="text-2xl font-black text-[#1E293B] mt-1">
              {summaryStats.inProgressPlans}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]">
            <div className="text-[#0F766E] font-bold">Việc cần làm hôm nay</div>
            <div className="text-2xl font-black text-[#0F766E] mt-1">
              {summaryStats.todayCount}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200">
            <div className="text-rose-800 font-bold">Nhiệm vụ quá hạn (nhắc ôn)</div>
            <div className="text-2xl font-black text-rose-800 mt-1">
              {summaryStats.overdueCount}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[#475569] font-bold">Tổng thời lượng dự kiến</div>
            <div className="text-2xl font-black text-[#1E293B] mt-1">
              {formatMinutesLabel(summaryStats.activeEstimatedMinutes)}
            </div>
          </div>
        </div>

        {goals.filter((g) => g.status !== 'stopped').length === 0 && (
          <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex flex-wrap items-center justify-between gap-2">
            <span>
              Em chưa có mục tiêu học tập nào đang theo dõi. Em có thể đặt mục tiêu trước trong Hồ sơ cá nhân hoặc Bài học để liên kết trực tiếp vào kế hoạch.
            </span>
            <button
              type="button"
              onClick={onNavigateToProfileGoals}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-[#F59E0B] text-[#92400E] font-bold cursor-pointer"
            >
              Mở Mục tiêu học tập
            </button>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="p-3.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs text-[#0F766E] flex items-center justify-between gap-2">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="font-bold underline cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}
      </section>

      {/* Reusable Study Notes Drawer */}
      {showNotesPanel && (
        <section className="lab-card p-5 space-y-4 border-[#FDE68A]">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-[#D97706]" />
                <span>Ghi chú tự học của em</span>
              </h3>
              <p className="text-xs text-[#64748B]">
                Lưu tóm tắt bài học hoặc phương trình hóa học để sử dụng lại làm minh chứng hoàn thành nhiệm vụ.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateNote} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-[#1E293B] mb-1">Bài học</label>
              <select
                value={noteLessonId}
                onChange={(e) => setNoteLessonId(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              >
                {ALL_LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-[#1E293B] mb-1">Tiêu đề ghi chú *</label>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Ví dụ: Bảng so sánh Alcohol và Phenol"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block font-bold text-[#1E293B] mb-1">Nội dung ghi chú *</label>
              <textarea
                rows={2}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Viết tóm tắt kiến thức hoặc các phản ứng trọng tâm..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1]"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={savingNote}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold cursor-pointer"
              >
                {savingNote ? 'Đang lưu...' : 'Lưu ghi chú tự học'}
              </button>
            </div>
          </form>

          {notes.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              {notes.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#1E293B]">{n.title}</span>
                      <button
                        type="button"
                        disabled={busyId === n.id}
                        onClick={() => void handleDeleteNote(n.id)}
                        className="text-rose-600 hover:underline font-bold cursor-pointer"
                      >
                        Xóa
                      </button>
                    </div>
                    <div className="text-[11px] text-[#2563EB] font-semibold">
                      {getLessonTitleById(n.lessonId)} · {new Date(n.updatedAt).toLocaleDateString('vi-VN')}
                    </div>
                    <p className="text-[#475569] mt-1 whitespace-pre-wrap">{n.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Plans Cards Strip */}
      <section className="lab-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#2563EB]" />
            <span>Danh sách kế hoạch đã lưu ({activePlans.length})</span>
          </h3>
          {selectedPlanId !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedPlanId('ALL')}
              className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
            >
              Xem nhiệm vụ của tất cả kế hoạch
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-xs text-[#64748B]">Đang tải kế hoạch tự học...</div>
        ) : activePlans.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-center space-y-2 text-xs sm:text-sm text-[#64748B]">
            <p>Em chưa có kế hoạch tự học nào. Hãy bấm &ldquo;Tạo kế hoạch theo bài&rdquo; hoặc &ldquo;Tạo kế hoạch theo tuần&rdquo; để bắt đầu.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activePlans.map((plan) => {
              const planTasks = tasks.filter((t) => t.planId === plan.id);
              const metrics = computePlanProgressMetrics(planTasks);
              const linkedGoals = goals.filter((g) => plan.goalIds.includes(g.id));
              const isSelected = selectedPlanId === plan.id;
              const isHistoryOpen = Boolean(expandedPlanHistory[plan.id]);

              return (
                <div
                  key={plan.id}
                  className={`p-4 rounded-2xl border space-y-3 transition-all ${
                    isSelected
                      ? 'bg-[#EFF6FF]/60 border-[#2563EB] ring-1 ring-[#BFDBFE]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#1D4ED8]">
                          {plan.scope === 'week'
                            ? `Tuần ${plan.weekStartDate} → ${plan.weekEndDate}`
                            : getLessonTitleById(plan.lessonId)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#1E293B] tabular-nums">
                          v{plan.version}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md border ${
                            plan.status === 'completed'
                              ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
                              : plan.status === 'in_progress'
                              ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                              : 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                          }`}
                        >
                          {getPlanStatusLabel(plan.status)}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-extrabold text-[#1E293B]">
                        {plan.title}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedPlanId((prev) => (prev === plan.id ? 'ALL' : plan.id))
                      }
                      className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold border shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white text-[#1E293B] border-[#E2E8F0]'
                      }`}
                    >
                      {isSelected ? 'Đang lọc' : 'Lọc nhiệm vụ'}
                    </button>
                  </div>

                  {/* Progress & Linked Goals */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 tabular-nums">
                      <span className="font-bold text-[#0F766E]">
                        Tiến độ thực hiện: {metrics.progressLabel} ({metrics.percent}%)
                      </span>
                      <span className="text-[#64748B]">
                        Tổng dự kiến: {formatMinutesLabel(metrics.totalEstimatedMinutes)}
                        {metrics.stoppedCount > 0 && ` · Đã dừng riêng: ${metrics.stoppedCount}`}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white border border-[#E2E8F0] overflow-hidden">
                      <div
                        className="h-full bg-[#0D9488] transition-all"
                        style={{ width: `${metrics.percent}%` }}
                      />
                    </div>
                    {linkedGoals.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {linkedGoals.map((g) => (
                          <span
                            key={g.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-[#BFDBFE] text-[11px] font-semibold text-[#1D4ED8]"
                          >
                            <Target className="w-3 h-3" />
                            <span>{g.title}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Teacher Feedback (kept clearly separated from student reflection) */}
                  {(plan.teacherFeedback || []).length > 0 && (
                    <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs space-y-1">
                      <div className="font-extrabold text-[#92400E] flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Góp ý của giáo viên ({plan.teacherFeedback!.length})</span>
                      </div>
                      {plan.teacherFeedback!.map((fb) => (
                        <div key={fb.id} className="text-[#78350F]">
                          <strong>{fb.teacherName}:</strong> {fb.comment}{' '}
                          <span className="text-[11px] opacity-80">
                            ({new Date(fb.createdAt).toLocaleDateString('vi-VN')})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Plan Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#E2E8F0]">
                    {plan.status === 'draft' ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setBuilderState({
                              open: true,
                              existingDraftPlan: plan,
                            })
                          }
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Tiếp tục sửa / Xác nhận</span>
                        </button>

                        {confirmDeletePlanId === plan.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busyId === plan.id}
                              onClick={() => void handleDeleteDraftPlan(plan.id)}
                              className="min-h-[36px] px-2.5 py-1 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Xác nhận xóa nháp
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePlanId(null)}
                              className="min-h-[36px] px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] text-xs font-bold text-[#64748B] cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePlanId(plan.id)}
                            className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-rose-200 text-rose-600 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa nháp</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setAdjustPlan(plan)}
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Điều chỉnh kế hoạch</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setReflectPlan(plan)}
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{plan.reflection ? 'Xem nhìn lại' : 'Nhìn lại kế hoạch'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPlanHistory((prev) => ({
                              ...prev,
                              [plan.id]: !prev[plan.id],
                            }))
                          }
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Lịch sử ({plan.revisions.length})</span>
                        </button>
                      </>
                    )}
                  </div>

                  {isHistoryOpen && (
                    <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] text-xs space-y-1.5">
                      <div className="font-bold text-[#1E293B]">
                        Lịch sử phiên bản (bản gốc v1 được giữ nguyên)
                      </div>
                      {plan.initialSnapshot && (
                        <div className="text-[11px] text-[#475569]">
                          • v1 (Ban đầu): {plan.initialSnapshot.tasks.length} nhiệm vụ ·{' '}
                          {formatMinutesLabel(plan.initialSnapshot.totalEstimatedMinutes)} (chốt lúc{' '}
                          {new Date(plan.initialSnapshot.capturedAt).toLocaleString('vi-VN')})
                        </div>
                      )}
                      {plan.revisions.map((rev) => (
                        <div key={rev.newVersion} className="text-[11px] text-[#334155]">
                          • v{rev.previousVersion} → v{rev.newVersion}: <strong>{rev.reason}</strong> (
                          {rev.changeSummary.join('; ')})
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Single-Source-of-Truth Task Execution Workspace (By Lesson vs By Week) */}
      <section className="lab-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="inline-flex p-1 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] w-fit">
            <button
              id="btn-view-by-lesson"
              type="button"
              onClick={() => setViewMode('lesson')}
              className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                viewMode === 'lesson'
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              Theo bài học
            </button>
            <button
              id="btn-view-by-week"
              type="button"
              onClick={() => setViewMode('week')}
              className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              Theo tuần
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-[#64748B]" />

            <button
              type="button"
              onClick={() => setTodayOnly((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                todayOnly
                  ? 'bg-[#0D9488] text-white border-[#0D9488]'
                  : 'bg-white text-[#475569] border-[#E2E8F0]'
              }`}
            >
              Hôm nay ({summaryStats.todayCount})
            </button>

            <select
              aria-label="Lọc theo bài học"
              value={lessonFilter}
              onChange={(e) =>
                setLessonFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
              }
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] font-semibold text-[#1E293B]"
            >
              <option value="ALL">Tất cả bài học</option>
              {ALL_LESSONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo trạng thái nhiệm vụ"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StudyTaskStatus | 'ALL')}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] font-semibold text-[#1E293B]"
            >
              <option value="ALL">Mọi trạng thái</option>
              <option value="not_started">Chưa làm</option>
              <option value="in_progress">Đang làm</option>
              <option value="completed">Hoàn thành</option>
              <option value="stopped">Đã dừng</option>
            </select>
          </div>
        </div>

        {viewMode === 'lesson' ? (
          lessonGroups.length === 0 ? (
            <div className="p-8 text-center text-xs sm:text-sm text-[#64748B]">
              Không có nhiệm vụ nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <div className="space-y-5">
              {lessonGroups.map(([lId, groupTasks]) => (
                <div key={lId} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-extrabold text-[#1E293B]">
                      {getLessonTitleById(lId)}
                    </h4>
                    <span className="text-xs font-bold text-[#64748B] tabular-nums">
                      {groupTasks.length} nhiệm vụ
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {groupTasks.map((task) => renderTaskCard(task))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
              <div className="font-bold text-[#1E293B] tabular-nums">
                Lịch tuần: {weekStartDate} → {weekEndDate} (hiển thị mọi nhiệm vụ từ cả kế hoạch theo bài và theo tuần)
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setWeekStartDate((d) => addDaysToDateKey(d, -7))}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Tuần trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWeekStartDate(defaultWeek.weekStartDate)}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] font-bold cursor-pointer"
                >
                  Tuần này
                </button>
                <button
                  type="button"
                  onClick={() => setWeekStartDate((d) => addDaysToDateKey(d, 7))}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Tuần sau</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {weekDays.map((day) => {
                const dayTasks = visibleTasks.filter((t) => t.scheduledDate === day.dateKey);
                const dayMinutes = dayTasks
                  .filter((t) => t.status !== 'stopped')
                  .reduce((sum, t) => sum + (Number(t.estimatedMinutes) || 0), 0);
                const isToday = day.dateKey === todayKey;
                return (
                  <div
                    key={day.dateKey}
                    className={`p-3.5 rounded-2xl border space-y-2.5 ${
                      isToday
                        ? 'bg-[#EFF6FF]/60 border-[#2563EB]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#E2E8F0] text-xs">
                      <span className="font-extrabold text-[#1E293B]">
                        {day.label} {isToday ? '· Hôm nay' : ''}
                      </span>
                      <span className="font-bold text-[#64748B] tabular-nums">
                        {dayTasks.length} việc · {dayMinutes}p
                      </span>
                    </div>

                    {dayTasks.length === 0 ? (
                      <p className="text-[11px] text-[#64748B] py-3 text-center">
                        Chưa xếp nhiệm vụ vào ngày này
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {dayTasks.map((t) => renderTaskCard(t, true))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Builder Modal */}
      {builderState.open && (
        <StudyPlanBuilderModal
          isOpen={builderState.open}
          currentUser={currentUser}
          goals={goals}
          teacherAssignments={teacherAssignments}
          existingDraftPlan={builderState.existingDraftPlan}
          existingDraftTasks={
            builderState.existingDraftPlan
              ? tasks.filter((t) => t.planId === builderState.existingDraftPlan!.id)
              : []
          }
          seedGoal={builderState.seedGoal}
          seedScope={builderState.seedScope}
          seedLessonId={builderState.seedLessonId}
          onClose={() => setBuilderState({ open: false })}
          onSaved={async (_plan, _tasks, confirmed) => {
            setBuilderState({ open: false });
            setNotice(
              confirmed
                ? 'Đã xác nhận kế hoạch tự học (phiên bản gốc v1 đã được lưu).'
                : 'Đã lưu bản nháp kế hoạch.'
            );
            await loadOverview();
          }}
        />
      )}

      {/* Task Detail Modal */}
      {detailTask && (
        <StudyTaskDetailModal
          task={tasks.find((t) => t.id === detailTask.id) || detailTask}
          artifacts={artifacts}
          currentUser={currentUser}
          onClose={() => setDetailTask(null)}
          onStartTask={handleStartTask}
          onOpenComplete={(t) => {
            setDetailTask(null);
            setCompleteTask(t);
          }}
          onStopTask={handleStopTaskFromDetail}
          onOpenAppResource={onOpenAppResource}
          onOpenSupportModal={onOpenSupportModal}
        />
      )}

      {/* Complete Task Modal */}
      {completeTask && (
        <CompleteTaskModal
          task={tasks.find((t) => t.id === completeTask.id) || completeTask}
          currentUser={currentUser}
          existingArtifacts={artifacts}
          availableSources={availableSources}
          onClose={() => setCompleteTask(null)}
          onCompleted={async () => {
            setNotice('Đã lưu sản phẩm học tập và tự xác nhận hoàn thành nhiệm vụ.');
            await loadOverview();
          }}
        />
      )}

      {/* Adjust Plan Modal */}
      {adjustPlan && (
        <AdjustPlanModal
          plan={adjustPlan}
          tasks={tasks.filter((t) => t.planId === adjustPlan.id)}
          goals={goals}
          teacherAssignments={teacherAssignments}
          currentUser={currentUser}
          onClose={() => setAdjustPlan(null)}
          onAdjusted={async () => {
            setAdjustPlan(null);
            setNotice('Đã lưu điều chỉnh kế hoạch và ghi nhận vào lịch sử phiên bản.');
            await loadOverview();
          }}
        />
      )}

      {/* Reflect & Carry-Over Modal */}
      {reflectPlan && (
        <ReflectPlanModal
          plan={reflectPlan}
          tasks={tasks.filter((t) => t.planId === reflectPlan.id)}
          allPlans={plans}
          artifacts={artifacts}
          goals={goals}
          currentUser={currentUser}
          onClose={() => setReflectPlan(null)}
          onNavigateToGoalCheck={() => {
            setReflectPlan(null);
            onNavigateToProfileGoals();
          }}
          onSaved={async () => {
            setNotice('Đã lưu phần nhìn lại kế hoạch.');
            await loadOverview();
          }}
        />
      )}
    </div>
  );
};
