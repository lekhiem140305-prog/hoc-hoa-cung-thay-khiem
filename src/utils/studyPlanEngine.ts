import {
  StudyArtifact,
  StudyPlanItem,
  StudyPlanSnapshot,
  StudyPlanStatus,
  StudyPlanTaskSnapshot,
  StudyTaskItem,
  StudyTaskMaterial,
  StudyTaskSession,
  StudyTaskStatus,
  User,
} from '../types';
import { CURRICULUM_DATA } from '../data/curriculum';
import { LESSON_DETAILS } from '../data/lessonDetails';
import { HYDROCARBON_EXPERIMENTS } from '../data/hydrocarbonExperiments';
import { CHAPTER5_EXPERIMENTS } from '../data/chapter5Experiments';

export const APP_TIMEZONE_LABEL = 'Giờ địa phương (Việt Nam)';

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultWeekRange(baseDate: Date = new Date()): {
  weekStartDate: string;
  weekEndDate: string;
} {
  const day = baseDate.getDay(); // 0=Sun, 1=Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + diffToMon);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  return {
    weekStartDate: toLocalDateKey(mon),
    weekEndDate: toLocalDateKey(sun),
  };
}

export function buildLocalIsoTimestamp(dateStr: string, timeStr: string): string {
  if (!dateStr) return new Date().toISOString();
  const safeTime = /^\d{2}:\d{2}$/.test(timeStr || '') ? timeStr : '23:59';
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = safeTime.split(':').map(Number);
  if (!y || !m || !d) return new Date().toISOString();
  const dt = new Date(y, m - 1, d, Number.isFinite(hh) ? hh : 23, Number.isFinite(mm) ? mm : 59, 0, 0);
  if (Number.isNaN(dt.getTime())) return new Date().toISOString();
  return dt.toISOString();
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeTaskMaterial(input?: Partial<StudyTaskMaterial> | null): StudyTaskMaterial {
  if (!input || input.mode === 'none') {
    return { mode: 'none', label: 'Không cần học liệu' };
  }
  if (input.mode === 'app_resource') {
    const lid = Number(input.targetLessonId) || 1;
    const tab =
      input.targetTab === 'experiments' ||
      input.targetTab === 'quiz' ||
      input.targetTab === 'diagnostic' ||
      input.targetTab === 'practice'
        ? input.targetTab
        : 'theory';
    return {
      mode: 'app_resource',
      label: String(input.label || `Học liệu Bài ${lid}`).trim(),
      targetLessonId: lid,
      targetTab: tab,
    };
  }
  if (input.mode === 'book') {
    const bookName = String(input.bookName || 'SGK Hóa học 11 (KNTT)').trim();
    const pageRange = String(input.pageRange || '').trim();
    return {
      mode: 'book',
      label: pageRange ? `${bookName} · ${pageRange}` : bookName,
      bookName,
      pageRange,
    };
  }
  if (input.mode === 'external_link') {
    const sourceName = String(input.sourceName || 'Tài liệu tham khảo').trim();
    const rawUrl = String(input.url || '').trim();
    const safeUrl = isValidHttpUrl(rawUrl) ? rawUrl : '';
    return {
      mode: 'external_link',
      label: sourceName,
      sourceName,
      ...(safeUrl ? { url: safeUrl } : {}),
    };
  }
  return { mode: 'none', label: 'Không cần học liệu' };
}

export function getLessonTitleById(lessonId: number): string {
  for (const ch of CURRICULUM_DATA) {
    const found = ch.lessons.find((l) => l.id === lessonId);
    if (found) return `Bài ${found.lessonNumber}: ${found.title}`;
  }
  return `Bài ${lessonId}`;
}

export interface AppLessonResourceOption {
  id: string;
  label: string;
  targetLessonId: number;
  targetTab: 'theory' | 'experiments' | 'quiz' | 'diagnostic' | 'practice';
}

export function getLessonAppResources(lessonId: number): AppLessonResourceOption[] {
  const detail = LESSON_DETAILS[lessonId];
  const titlePrefix = detail ? `Bài ${detail.lessonNumber}` : `Bài ${lessonId}`;
  const list: AppLessonResourceOption[] = [
    {
      id: `app_diag_${lessonId}`,
      label: `${titlePrefix} · Kiểm tra kiến thức ban đầu & Phản hồi`,
      targetLessonId: lessonId,
      targetTab: 'diagnostic',
    },
    {
      id: `app_theory_${lessonId}`,
      label: `${titlePrefix} · 1. Kiến thức cốt lõi`,
      targetLessonId: lessonId,
      targetTab: 'theory',
    },
  ];

  const hydroCount = HYDROCARBON_EXPERIMENTS.filter((e) => e.lessonId === lessonId).length;
  const ch5Count = CHAPTER5_EXPERIMENTS.filter((e) => e.lessonId === lessonId).length;
  const inlineExpCount = detail?.experiments?.length || 0;
  if (hydroCount + ch5Count + inlineExpCount > 0) {
    list.push({
      id: `app_exp_${lessonId}`,
      label: `${titlePrefix} · 2. Thí nghiệm & Khám phá (${hydroCount + ch5Count || inlineExpCount} hoạt động)`,
      targetLessonId: lessonId,
      targetTab: 'experiments',
    });
  }

  if (detail?.quiz?.length) {
    list.push({
      id: `app_quiz_${lessonId}`,
      label: `${titlePrefix} · 3. Kiểm tra 10 câu (Quiz)`,
      targetLessonId: lessonId,
      targetTab: 'quiz',
    });
  }

  if (lessonId === 15) {
    list.push({
      id: `app_practice_alkane`,
      label: `Mục Luyện tập · Luyện thi chuyên đề Alkane (3 phần)`,
      targetLessonId: 15,
      targetTab: 'practice',
    });
  } else if (lessonId <= 3) {
    list.push({
      id: `app_practice_ch1`,
      label: `Mục Luyện tập · Bài tập tự luyện Chương 1`,
      targetLessonId: lessonId,
      targetTab: 'practice',
    });
  }

  return list;
}

export interface SuggestedStudyTaskTemplate {
  key: string;
  title: string;
  studyMethod: string;
  estimatedMinutes: number;
  expectedProduct: string;
  material: StudyTaskMaterial;
}

export function getLessonTaskSuggestions(lessonId: number): SuggestedStudyTaskTemplate[] {
  const detail = LESSON_DETAILS[lessonId];
  const shortName = detail ? detail.title : `Bài ${lessonId}`;
  const hasExperiments =
    HYDROCARBON_EXPERIMENTS.some((e) => e.lessonId === lessonId) ||
    CHAPTER5_EXPERIMENTS.some((e) => e.lessonId === lessonId) ||
    (detail?.experiments?.length || 0) > 0;

  const suggestions: SuggestedStudyTaskTemplate[] = [
    {
      key: `theory_${lessonId}`,
      title: `Đọc lý thuyết ${shortName} và ghi lại ý chính`,
      studyMethod: 'Đọc từng mục Kiến thức cốt lõi, gạch chân điều kiện phản ứng/công thức và tự tóm tắt ra vở hoặc ghi chú.',
      estimatedMinutes: 20,
      expectedProduct: 'Bản tóm tắt ý chính hoặc sơ đồ các tính chất trọng tâm.',
      material: {
        mode: 'app_resource',
        label: `Bài ${lessonId} · 1. Kiến thức cốt lõi`,
        targetLessonId: lessonId,
        targetTab: 'theory',
      },
    },
  ];

  if (hasExperiments) {
    suggestions.push({
      key: `exp_${lessonId}`,
      title: `Xem video thí nghiệm ${shortName}, ghi hiện tượng và giải thích`,
      studyMethod: 'Thực hiện đủ 4 bước trên thẻ Thí nghiệm: dự đoán trước khi xem, mô tả hiện tượng, đối chiếu SGK và rút ra PTHH.',
      estimatedMinutes: 20,
      expectedProduct: 'Phiếu quan sát hiện tượng & phương trình giải thích đã đối chiếu SGK.',
      material: {
        mode: 'app_resource',
        label: `Bài ${lessonId} · 2. Thí nghiệm & Khám phá`,
        targetLessonId: lessonId,
        targetTab: 'experiments',
      },
    });
  }

  suggestions.push(
    {
      key: `compare_${lessonId}`,
      title: `Lập bảng so sánh nội dung trọng tâm của ${shortName}`,
      studyMethod: 'Chọn 2–3 khái niệm/chất dễ nhầm lẫn để lập bảng đối chiếu cấu tạo, điều kiện phản ứng và dấu hiệu nhận biết.',
      estimatedMinutes: 15,
      expectedProduct: 'Bảng so sánh hoặc sơ đồ tư duy hoàn chỉnh.',
      material: {
        mode: 'book',
        label: `SGK Hóa học 11 (KNTT) · ${shortName}`,
        bookName: 'SGK Hóa học 11 (Kết nối tri thức)',
        pageRange: '',
      },
    },
    {
      key: `exercise_${lessonId}`,
      title: `Giải bài tập vận dụng về ${shortName}`,
      studyMethod: 'Tự làm trước không nhìn đáp án, sau đó đối chiếu lời giải, ghi rõ nguyên nhân sai và sửa lại bài.',
      estimatedMinutes: 25,
      expectedProduct: 'Bài giải chi tiết kèm ghi chú sửa lỗi sai.',
      material:
        lessonId === 15 || lessonId <= 3
          ? {
              mode: 'app_resource',
              label: `Mục Luyện tập · Bài tập ${shortName}`,
              targetLessonId: lessonId,
              targetTab: 'practice',
            }
          : {
              mode: 'app_resource',
              label: `Bài ${lessonId} · 1. Kiến thức cốt lõi`,
              targetLessonId: lessonId,
              targetTab: 'theory',
            },
    },
    {
      key: `quiz_${lessonId}`,
      title: `Làm bài kiểm tra ngắn 10 câu (Quiz) ${shortName}`,
      studyMethod: 'Làm bài tập trung trong một lượt, không mở tài liệu rồi kiểm tra lại các câu làm sai.',
      estimatedMinutes: 15,
      expectedProduct: 'Kết quả Quiz 10 câu được ghi nhận trên tài khoản.',
      material: {
        mode: 'app_resource',
        label: `Bài ${lessonId} · 3. Kiểm tra 10 câu (Quiz)`,
        targetLessonId: lessonId,
        targetTab: 'quiz',
      },
    },
    {
      key: `feedback_${lessonId}`,
      title: `Xem phản hồi kiểm tra và sửa các lỗi còn nhầm ở ${shortName}`,
      studyMethod: 'Mở lại kết quả kiểm tra ban đầu/Quiz, đọc giải thích từng câu sai hoặc "Em chưa biết" và viết lại cách làm đúng.',
      estimatedMinutes: 15,
      expectedProduct: 'Danh sách lỗi đã khắc phục và ghi chú rút kinh nghiệm.',
      material: {
        mode: 'app_resource',
        label: `Bài ${lessonId} · Kiểm tra kiến thức ban đầu & Phản hồi`,
        targetLessonId: lessonId,
        targetTab: 'diagnostic',
      },
    }
  );

  return suggestions;
}

export function getSessionLabel(session: StudyTaskSession): string {
  switch (session) {
    case 'morning':
      return 'Buổi sáng';
    case 'afternoon':
      return 'Buổi chiều';
    case 'evening':
      return 'Buổi tối';
    case 'specific_time':
      return 'Theo giờ cụ thể';
    default:
      return 'Buổi tối';
  }
}

export function getTaskStatusLabel(status: StudyTaskStatus): string {
  switch (status) {
    case 'not_started':
      return 'Chưa thực hiện';
    case 'in_progress':
      return 'Đang thực hiện';
    case 'completed':
      return 'Đã hoàn thành';
    case 'stopped':
      return 'Đã dừng';
    default:
      return status;
  }
}

export function getPlanStatusLabel(status: StudyPlanStatus): string {
  switch (status) {
    case 'draft':
      return 'Bản nháp';
    case 'in_progress':
      return 'Đang thực hiện';
    case 'completed':
      return 'Đã hoàn thành';
    case 'archived':
      return 'Đã lưu trữ';
    default:
      return status;
  }
}

export function formatMinutesLabel(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes || 0));
  if (safe < 60) return `${safe} phút`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return m === 0 ? `${h} giờ (${safe} phút)` : `${h} giờ ${m} phút (${safe} phút)`;
}

export function isTaskOverdue(task: StudyTaskItem, nowMs: number = Date.now()): boolean {
  if (task.status === 'completed' || task.status === 'stopped') return false;
  const dueMs = Date.parse(task.personalDueAt);
  if (!Number.isFinite(dueMs)) return false;
  return nowMs > dueMs;
}

export function isTaskPastTeacherDue(task: StudyTaskItem): boolean {
  if (!task.teacherDueAt) return false;
  const teacherMs = Date.parse(task.teacherDueAt);
  if (!Number.isFinite(teacherMs)) return false;
  const personalMs = Date.parse(task.personalDueAt);
  if (Number.isFinite(personalMs) && personalMs > teacherMs) return true;
  if (task.scheduledDate) {
    const startClock =
      task.startTime && /^\d{2}:\d{2}$/.test(task.startTime) ? task.startTime : '08:00';
    const schedMs = Date.parse(buildLocalIsoTimestamp(task.scheduledDate, startClock));
    if (Number.isFinite(schedMs) && schedMs > teacherMs) return true;
  }
  return false;
}

export function parseTimeToMinutes(hhmm?: string | null): number | null {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export interface PlanScheduleWarning {
  type: 'time_overlap' | 'budget_exceeded' | 'due_before_start' | 'past_teacher_due';
  severity: 'warning';
  message: string;
  taskIds: string[];
}

export function detectPlanScheduleWarnings(
  tasks: StudyTaskItem[],
  sessionTimeBudgets: Record<string, number> = {}
): PlanScheduleWarning[] {
  const warnings: PlanScheduleWarning[] = [];
  const activeTasks = tasks.filter((t) => t.status !== 'stopped');

  // 1. Check due_before_start & teacherDueAt exceedance per task
  for (const t of activeTasks) {
    const dueMs = Date.parse(t.personalDueAt);
    if (t.scheduledDate && Number.isFinite(dueMs)) {
      if (t.startTime && /^\d{2}:\d{2}$/.test(t.startTime)) {
        const startMs = Date.parse(buildLocalIsoTimestamp(t.scheduledDate, t.startTime));
        if (Number.isFinite(startMs) && dueMs < startMs) {
          warnings.push({
            type: 'due_before_start',
            severity: 'warning',
            message: `Nhiệm vụ "${t.title}": Hạn hoàn thành cá nhân đang sớm hơn giờ dự kiến bắt đầu (${t.scheduledDate} ${t.startTime}).`,
            taskIds: [t.id],
          });
        }
      } else {
        // Only session chosen (morning/afternoon/evening): compare date-only so we don't invent a start time!
        if (t.personalDueDate && t.personalDueDate < t.scheduledDate) {
          warnings.push({
            type: 'due_before_start',
            severity: 'warning',
            message: `Nhiệm vụ "${t.title}": Ngày hạn hoàn thành (${t.personalDueDate}) đang sớm hơn ngày dự kiến thực hiện (${t.scheduledDate}).`,
            taskIds: [t.id],
          });
        }
      }
    }

    if (isTaskPastTeacherDue(t) && t.teacherDueAt) {
      warnings.push({
        type: 'past_teacher_due',
        severity: 'warning',
        message: `Nhiệm vụ "${t.title}": Lịch hoặc hạn cá nhân đang vượt quá hạn nộp giáo viên quy định (${new Date(t.teacherDueAt).toLocaleString('vi-VN')}).`,
        taskIds: [t.id],
      });
    }
  }

  // 2. Check explicit time overlap ONLY when BOTH tasks on the SAME scheduledDate have explicit startTime & estimatedMinutes > 0
  const byDate = new Map<string, StudyTaskItem[]>();
  for (const t of activeTasks) {
    if (!t.scheduledDate) continue;
    const list = byDate.get(t.scheduledDate) || [];
    list.push(t);
    byDate.set(t.scheduledDate, list);
  }

  for (const [dateKey, dayTasks] of byDate.entries()) {
    const timed = dayTasks
      .map((t) => ({
        task: t,
        startMin: parseTimeToMinutes(t.startTime),
        dur: Number(t.estimatedMinutes) || 0,
      }))
      .filter((x): x is { task: StudyTaskItem; startMin: number; dur: number } =>
        x.startMin !== null && x.dur > 0
      )
      .sort((a, b) => a.startMin - b.startMin);

    for (let i = 0; i < timed.length - 1; i++) {
      const a = timed[i];
      const b = timed[i + 1];
      const aEnd = a.startMin + a.dur;
      if (aEnd > b.startMin) {
        warnings.push({
          type: 'time_overlap',
          severity: 'warning',
          message: `Ngày ${dateKey}: "${a.task.title}" (${a.task.startTime}, ${a.dur} phút) bị trùng khung giờ với "${b.task.title}" (${b.task.startTime}).`,
          taskIds: [a.task.id, b.task.id],
        });
      }
    }
  }

  // 3. Check student-entered time budgets per date (`YYYY-MM-DD`) or date+session (`YYYY-MM-DD|evening`)
  for (const [budgetKey, limitMinutes] of Object.entries(sessionTimeBudgets || {})) {
    const limit = Number(limitMinutes);
    if (!Number.isFinite(limit) || limit <= 0) continue;

    if (budgetKey.includes('|')) {
      const [dateKey, sessionKey] = budgetKey.split('|');
      const matching = activeTasks.filter(
        (t) => t.scheduledDate === dateKey && t.scheduledSession === sessionKey
      );
      const sum = matching.reduce((acc, t) => acc + (Number(t.estimatedMinutes) || 0), 0);
      if (sum > limit) {
        warnings.push({
          type: 'budget_exceeded',
          severity: 'warning',
          message: `Ngày ${dateKey} (${getSessionLabel(sessionKey as StudyTaskSession)}): Tổng thời lượng dự kiến (${sum} phút) vượt quá thời gian em dành cho buổi học (${limit} phút).`,
          taskIds: matching.map((t) => t.id),
        });
      }
    } else {
      const matching = activeTasks.filter((t) => t.scheduledDate === budgetKey);
      const sum = matching.reduce((acc, t) => acc + (Number(t.estimatedMinutes) || 0), 0);
      if (sum > limit) {
        warnings.push({
          type: 'budget_exceeded',
          severity: 'warning',
          message: `Ngày ${budgetKey}: Tổng thời lượng dự kiến (${sum} phút) vượt quá quỹ thời gian trong ngày (${limit} phút).`,
          taskIds: matching.map((t) => t.id),
        });
      }
    }
  }

  return warnings;
}

export function buildTaskSnapshot(task: StudyTaskItem): StudyPlanTaskSnapshot {
  return {
    taskId: task.id,
    title: task.title,
    lessonId: task.lessonId,
    goalId: task.goalId,
    goalTitle: task.goalTitle,
    materialLabel: task.material?.label || 'Không cần học liệu',
    studyMethod: task.studyMethod || '',
    estimatedMinutes: Number(task.estimatedMinutes) || 0,
    scheduledDate: task.scheduledDate || '',
    scheduledSession: task.scheduledSession || 'evening',
    startTime: task.startTime || null,
    personalDueAt: task.personalDueAt || '',
    teacherDueAt: task.teacherDueAt || null,
    expectedProduct: task.expectedProduct || '',
    orderIndex: task.orderIndex,
    status: task.status,
  };
}

export function buildPlanSnapshot(
  plan: Pick<
    StudyPlanItem,
    'version' | 'scope' | 'lessonId' | 'weekStartDate' | 'weekEndDate' | 'title' | 'goalIds' | 'sessionTimeBudgets'
  >,
  tasks: StudyTaskItem[]
): StudyPlanSnapshot {
  const ordered = [...tasks].sort((a, b) => a.orderIndex - b.orderIndex);
  const totalEstimatedMinutes = ordered
    .filter((t) => t.status !== 'stopped')
    .reduce((acc, t) => acc + (Number(t.estimatedMinutes) || 0), 0);
  return {
    version: plan.version,
    scope: plan.scope,
    ...(plan.lessonId ? { lessonId: plan.lessonId } : {}),
    ...(plan.weekStartDate ? { weekStartDate: plan.weekStartDate } : {}),
    ...(plan.weekEndDate ? { weekEndDate: plan.weekEndDate } : {}),
    title: plan.title,
    goalIds: [...(plan.goalIds || [])],
    totalEstimatedMinutes,
    sessionTimeBudgets: { ...(plan.sessionTimeBudgets || {}) },
    tasks: ordered.map(buildTaskSnapshot),
    capturedAt: new Date().toISOString(),
  };
}

export function summarizeSnapshotDiff(
  prev: StudyPlanSnapshot,
  next: StudyPlanSnapshot
): string[] {
  const changes: string[] = [];
  if (prev.title !== next.title) {
    changes.push(`Đổi tên kế hoạch: "${prev.title}" → "${next.title}"`);
  }
  const prevMap = new Map(prev.tasks.map((t) => [t.taskId, t]));
  const nextMap = new Map(next.tasks.map((t) => [t.taskId, t]));

  for (const nt of next.tasks) {
    const pt = prevMap.get(nt.taskId);
    if (!pt) {
      changes.push(`Bổ sung nhiệm vụ mới: "${nt.title}" (${nt.estimatedMinutes} phút)`);
      continue;
    }
    if (pt.title !== nt.title) {
      changes.push(`Sửa tên nhiệm vụ "${pt.title}" → "${nt.title}"`);
    }
    if (pt.scheduledDate !== nt.scheduledDate || pt.scheduledSession !== nt.scheduledSession || (pt.startTime || '') !== (nt.startTime || '')) {
      changes.push(
        `Đổi lịch "${nt.title}": ${pt.scheduledDate} (${getSessionLabel(pt.scheduledSession)}${pt.startTime ? ` ${pt.startTime}` : ''}) → ${nt.scheduledDate} (${getSessionLabel(nt.scheduledSession)}${nt.startTime ? ` ${nt.startTime}` : ''})`
      );
    }
    if (pt.estimatedMinutes !== nt.estimatedMinutes) {
      changes.push(`Đổi thời lượng "${nt.title}": ${pt.estimatedMinutes} phút → ${nt.estimatedMinutes} phút`);
    }
    if (pt.personalDueAt !== nt.personalDueAt) {
      const oldDue = pt.personalDueAt ? new Date(pt.personalDueAt).toLocaleString('vi-VN') : 'chưa đặt';
      const newDue = nt.personalDueAt ? new Date(nt.personalDueAt).toLocaleString('vi-VN') : 'chưa đặt';
      changes.push(`Đổi hạn cá nhân "${nt.title}": giữ hạn cũ ${oldDue} → hạn mới ${newDue}`);
    }
    if (pt.materialLabel !== nt.materialLabel || pt.studyMethod !== nt.studyMethod) {
      changes.push(`Cập nhật học liệu/cách học cho "${nt.title}"`);
    }
    if (pt.orderIndex !== nt.orderIndex) {
      changes.push(`Đổi thứ tự "${nt.title}": bước ${pt.orderIndex + 1} → bước ${nt.orderIndex + 1}`);
    }
    if (pt.status !== 'stopped' && nt.status === 'stopped') {
      changes.push(`Dừng thực hiện nhiệm vụ "${nt.title}" (giữ nguyên lịch sử & sản phẩm đã có)`);
    }
  }

  for (const pt of prev.tasks) {
    if (!nextMap.has(pt.taskId)) {
      changes.push(`Chuyển hoặc gỡ khỏi danh sách hiện tại: "${pt.title}"`);
    }
  }

  if (changes.length === 0) {
    changes.push('Cập nhật cấu hình hoặc ghi chú kế hoạch');
  }
  return changes;
}

export function computePlanProgressMetrics(tasks: StudyTaskItem[], nowMs: number = Date.now()) {
  const stoppedTasks = tasks.filter((t) => t.status === 'stopped');
  const activeCountedTasks = tasks.filter((t) => t.status !== 'stopped');
  const completedTasks = activeCountedTasks.filter((t) => t.status === 'completed');
  const inProgressTasks = activeCountedTasks.filter((t) => t.status === 'in_progress');
  const notStartedTasks = activeCountedTasks.filter((t) => t.status === 'not_started');
  const overdueTasks = activeCountedTasks.filter((t) => isTaskOverdue(t, nowMs));
  const totalEstimatedMinutes = activeCountedTasks.reduce(
    (acc, t) => acc + (Number(t.estimatedMinutes) || 0),
    0
  );
  const totalReportedActualMinutes = tasks.reduce(
    (acc, t) => acc + (typeof t.actualMinutes === 'number' && t.actualMinutes > 0 ? t.actualMinutes : 0),
    0
  );
  const percent =
    activeCountedTasks.length > 0
      ? Math.round((completedTasks.length / activeCountedTasks.length) * 100)
      : 0;

  return {
    totalTasks: tasks.length,
    activeCount: activeCountedTasks.length,
    completedCount: completedTasks.length,
    inProgressCount: inProgressTasks.length,
    notStartedCount: notStartedTasks.length,
    stoppedCount: stoppedTasks.length,
    overdueCount: overdueTasks.length,
    totalEstimatedMinutes,
    totalReportedActualMinutes,
    percent,
    progressLabel: `${completedTasks.length}/${activeCountedTasks.length} nhiệm vụ đang tính`,
  };
}

export function normalizeStudyTask(raw: StudyTaskItem): StudyTaskItem {
  return {
    ...raw,
    originPlanId: raw.originPlanId || raw.planId,
    material: sanitizeTaskMaterial(raw.material),
    estimatedMinutes: Number(raw.estimatedMinutes) > 0 ? Number(raw.estimatedMinutes) : 15,
    scheduledSession: raw.scheduledSession || 'evening',
    startTime:
      raw.startTime && /^\d{2}:\d{2}$/.test(raw.startTime) ? raw.startTime : null,
    artifactIds: Array.isArray(raw.artifactIds) ? raw.artifactIds : [],
    planHistory: Array.isArray(raw.planHistory) ? raw.planHistory : [],
    version: typeof raw.version === 'number' && raw.version >= 1 ? raw.version : 1,
  };
}

export function normalizeStudyPlan(raw: StudyPlanItem): StudyPlanItem {
  return {
    ...raw,
    goalIds: Array.isArray(raw.goalIds) ? raw.goalIds : [],
    sessionTimeBudgets: raw.sessionTimeBudgets || {},
    revisions: Array.isArray(raw.revisions) ? raw.revisions : [],
    transferredOutTasks: Array.isArray(raw.transferredOutTasks) ? raw.transferredOutTasks : [],
    teacherFeedback: Array.isArray(raw.teacherFeedback) ? raw.teacherFeedback : [],
    version: typeof raw.version === 'number' && raw.version >= 1 ? raw.version : 1,
  };
}

export function buildStudyPlanExportRows(params: {
  plans: StudyPlanItem[];
  tasks: StudyTaskItem[];
  artifacts: StudyArtifact[];
  usersById: Record<string, User>;
  anonymizeNames: boolean;
}) {
  const { plans, tasks, artifacts, usersById, anonymizeNames } = params;
  const artifactsById = new Map(artifacts.map((a) => [a.id, a]));

  return plans.map((rawPlan) => {
    const plan = normalizeStudyPlan(rawPlan);
    const student = usersById[plan.userId];
    const studentCode = student?.id || plan.userId;
    const studentName = anonymizeNames
      ? `HS_${studentCode.slice(-6).toUpperCase()}`
      : student?.fullName || plan.userId;

    const planTasks = tasks
      .filter((t) => t.planId === plan.id)
      .sort((a, b) => a.orderIndex - b.orderIndex);
    const metrics = computePlanProgressMetrics(planTasks);

    const taskSummary = planTasks
      .map((t) => {
        const arts = (t.artifactIds || [])
          .map((aid) => artifactsById.get(aid)?.title || aid)
          .join(', ');
        return `[${t.id}] ${t.title} (${getTaskStatusLabel(t.status)} | ${t.scheduledDate} ${getSessionLabel(t.scheduledSession)}${t.startTime ? ` ${t.startTime}` : ''} | DK:${t.estimatedMinutes}p${t.actualMinutes ? ` TT:${t.actualMinutes}p` : ''}${arts ? ` | SP:${arts}` : ''})`;
      })
      .join(' ; ');

    const revisionsSummary = (plan.revisions || [])
      .map(
        (r) =>
          `v${r.previousVersion}->v${r.newVersion} (${r.changedAt}): [${r.reason}] ${r.changeSummary.join(', ')}`
      )
      .join(' | ');

    return {
      'Mã kế hoạch': plan.id,
      'Mã học sinh': studentCode,
      ...(anonymizeNames ? {} : { 'Họ và tên': studentName }),
      'Tên hiển thị nghiên cứu': studentName,
      'Lớp': student?.className || '',
      'Phạm vi': plan.scope === 'week' ? 'Theo tuần' : 'Theo bài học',
      'Bài học / Tuần':
        plan.scope === 'week'
          ? `${plan.weekStartDate || ''} -> ${plan.weekEndDate || ''}`
          : getLessonTitleById(plan.lessonId || 1),
      'Tên kế hoạch': plan.title,
      'Trạng thái': getPlanStatusLabel(plan.status),
      'Phiên bản': `v${plan.version}`,
      'Số mục tiêu liên kết': plan.goalIds.length,
      'Thời điểm tạo': plan.createdAt,
      'Thời điểm xác nhận': plan.confirmedAt || '',
      'Tiến độ nhiệm vụ': metrics.progressLabel,
      'Số nhiệm vụ đã dừng': metrics.stoppedCount,
      'Tổng thời gian dự kiến (phút)': metrics.totalEstimatedMinutes,
      'Tổng thời gian tự báo cáo (phút)': metrics.totalReportedActualMinutes,
      'Số lần điều chỉnh': plan.revisions.length,
      'Lịch sử điều chỉnh': revisionsSummary,
      'Chi tiết nhiệm vụ & sản phẩm': taskSummary,
      'Nhìn lại - Đã làm được': plan.reflection?.completedSummary || '',
      'Nhìn lại - Chưa làm & lí do': plan.reflection?.unfinishedReason || '',
      'Nhìn lại - Thay đổi kế tiếp': plan.reflection?.nextPlanChange || '',
      'Số góp ý giáo viên': (plan.teacherFeedback || []).length,
    };
  });
}
