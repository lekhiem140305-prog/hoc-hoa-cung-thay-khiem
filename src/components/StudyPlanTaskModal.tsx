import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  Link2,
  Save,
  Target,
  X,
} from 'lucide-react';
import {
  LearningGoalItem,
  StudyMaterialMode,
  StudyTaskItem,
  StudyTaskSession,
  TeacherAssignment,
} from '../types';
import { CURRICULUM_DATA } from '../data/curriculum';
import {
  buildLocalIsoTimestamp,
  getLessonAppResources,
  getLessonTitleById,
  isValidHttpUrl,
  sanitizeTaskMaterial,
  toLocalDateKey,
} from '../utils/studyPlanEngine';

const ALL_LESSONS = CURRICULUM_DATA.flatMap((ch) =>
  ch.lessons.map((l) => ({ id: l.id, title: `Bài ${l.lessonNumber}: ${l.title}` }))
);

interface StudyPlanTaskModalProps {
  isOpen: boolean;
  initialTask?: Partial<StudyTaskItem> | null;
  goals: LearningGoalItem[];
  teacherAssignments: TeacherAssignment[];
  defaultLessonId?: number;
  defaultGoalId?: string;
  onClose: () => void;
  onSave: (taskDraft: Partial<StudyTaskItem>) => void;
}

export const StudyPlanTaskModal: React.FC<StudyPlanTaskModalProps> = ({
  isOpen,
  initialTask,
  goals,
  teacherAssignments,
  defaultLessonId,
  defaultGoalId,
  onClose,
  onSave,
}) => {
  const activeGoals = useMemo(
    () => goals.filter((g) => g.status !== 'stopped'),
    [goals]
  );

  const initialGoal =
    activeGoals.find((g) => g.id === (initialTask?.goalId || defaultGoalId)) ||
    activeGoals[0] ||
    goals[0];

  const [lessonId, setLessonId] = useState<number>(
    initialTask?.lessonId || initialGoal?.lessonId || defaultLessonId || 1
  );
  const [goalId, setGoalId] = useState<string>(
    initialTask?.goalId || defaultGoalId || initialGoal?.id || ''
  );
  const [title, setTitle] = useState<string>(initialTask?.title || '');

  const initMat = sanitizeTaskMaterial(initialTask?.material);
  const [materialMode, setMaterialMode] = useState<StudyMaterialMode>(initMat.mode);
  const appResources = useMemo(() => getLessonAppResources(lessonId), [lessonId]);
  const [appResourceTab, setAppResourceTab] = useState<
    'theory' | 'experiments' | 'quiz' | 'diagnostic' | 'practice'
  >(initMat.targetTab || 'theory');
  const [bookName, setBookName] = useState<string>(
    initMat.bookName || 'SGK Hóa học 11 (Kết nối tri thức)'
  );
  const [pageRange, setPageRange] = useState<string>(initMat.pageRange || '');
  const [extSourceName, setExtSourceName] = useState<string>(initMat.sourceName || '');
  const [extUrl, setExtUrl] = useState<string>(initMat.url || '');

  const [studyMethod, setStudyMethod] = useState<string>(initialTask?.studyMethod || '');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(
    initialTask?.estimatedMinutes || 20
  );

  const todayStr = toLocalDateKey(new Date());
  const [scheduledDate, setScheduledDate] = useState<string>(
    initialTask?.scheduledDate || todayStr
  );
  const [scheduledSession, setScheduledSession] = useState<StudyTaskSession>(
    initialTask?.scheduledSession || 'evening'
  );
  const [startTime, setStartTime] = useState<string>(
    initialTask?.scheduledSession === 'specific_time' && initialTask?.startTime
      ? initialTask.startTime
      : '19:30'
  );
  const [personalDueDate, setPersonalDueDate] = useState<string>(
    initialTask?.personalDueDate || initialTask?.scheduledDate || todayStr
  );
  const [personalDueTime, setPersonalDueTime] = useState<string>(
    initialTask?.personalDueTime || '21:30'
  );
  const [teacherAssignmentId, setTeacherAssignmentId] = useState<string>(
    initialTask?.teacherAssignmentId || ''
  );
  const [expectedProduct, setExpectedProduct] = useState<string>(
    initialTask?.expectedProduct || ''
  );
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedGoal = goals.find((g) => g.id === goalId);
  const selectedAssignment = teacherAssignments.find((a) => a.id === teacherAssignmentId);
  const resolvedTeacherDueAt =
    selectedAssignment?.dueAt || initialTask?.teacherDueAt || null;

  const personalDueAtPreview = personalDueDate
    ? buildLocalIsoTimestamp(personalDueDate, personalDueTime)
    : '';
  const isPastTeacherDue =
    Boolean(resolvedTeacherDueAt) &&
    Boolean(personalDueAtPreview) &&
    Date.parse(personalDueAtPreview) > Date.parse(resolvedTeacherDueAt!);

  const isDueBeforeScheduled =
    scheduledDate &&
    personalDueDate &&
    (scheduledSession === 'specific_time' && startTime
      ? Date.parse(personalDueAtPreview) <
        Date.parse(buildLocalIsoTimestamp(scheduledDate, startTime))
      : personalDueDate < scheduledDate);

  const handleGoalChange = (nextGoalId: string) => {
    setGoalId(nextGoalId);
    const matched = goals.find((g) => g.id === nextGoalId);
    if (matched) {
      setLessonId(matched.lessonId);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Em hãy nhập nội dung công việc ("Em sẽ làm việc gì?").');
      return;
    }
    if (!goalId) {
      setFormError('Mỗi nhiệm vụ cần gắn với ít nhất 1 mục tiêu học tập.');
      return;
    }
    if (materialMode === 'book' && !bookName.trim()) {
      setFormError('Vui lòng nhập tên sách hoặc tài liệu.');
      return;
    }
    if (materialMode === 'external_link') {
      if (!extSourceName.trim()) {
        setFormError('Vui lòng nhập tên nguồn tài liệu ngoài.');
        return;
      }
      if (!isValidHttpUrl(extUrl)) {
        setFormError('Liên kết ngoài phải là địa chỉ web hợp lệ bắt đầu bằng http:// hoặc https://.');
        return;
      }
    }
    if (!studyMethod.trim()) {
      setFormError('Em hãy mô tả cách thực hiện ("Em sẽ thực hiện như thế nào?").');
      return;
    }
    if (!(Number(estimatedMinutes) > 0)) {
      setFormError('Thời gian dự kiến phải lớn hơn 0 phút.');
      return;
    }
    if (!scheduledDate) {
      setFormError('Vui lòng chọn ngày dự kiến thực hiện.');
      return;
    }
    if (scheduledSession === 'specific_time' && !/^\d{2}:\d{2}$/.test(startTime)) {
      setFormError('Vui lòng chọn giờ bắt đầu cụ thể (HH:mm).');
      return;
    }
    if (!personalDueDate) {
      setFormError('Vui lòng chọn hạn hoàn thành cá nhân.');
      return;
    }
    if (!expectedProduct.trim()) {
      setFormError('Em hãy ghi rõ sản phẩm dự kiến sẽ có sau khi làm xong.');
      return;
    }

    const matchedAppOpt = appResources.find((r) => r.targetTab === appResourceTab) || appResources[0];
    const material =
      materialMode === 'app_resource'
        ? sanitizeTaskMaterial({
            mode: 'app_resource',
            label: matchedAppOpt?.label || `${getLessonTitleById(lessonId)}`,
            targetLessonId: matchedAppOpt?.targetLessonId || lessonId,
            targetTab: matchedAppOpt?.targetTab || appResourceTab,
          })
        : materialMode === 'book'
        ? sanitizeTaskMaterial({
            mode: 'book',
            bookName: bookName.trim(),
            pageRange: pageRange.trim(),
          })
        : materialMode === 'external_link'
        ? sanitizeTaskMaterial({
            mode: 'external_link',
            sourceName: extSourceName.trim(),
            url: extUrl.trim(),
          })
        : sanitizeTaskMaterial({ mode: 'none' });

    onSave({
      ...(initialTask?.id ? { id: initialTask.id } : {}),
      lessonId,
      goalId,
      goalTitle: selectedGoal?.title || initialTask?.goalTitle || '',
      title: title.trim(),
      material,
      studyMethod: studyMethod.trim(),
      estimatedMinutes: Math.round(Number(estimatedMinutes)),
      scheduledDate,
      scheduledSession,
      startTime: scheduledSession === 'specific_time' ? startTime : null,
      personalDueDate,
      personalDueTime,
      personalDueAt: buildLocalIsoTimestamp(personalDueDate, personalDueTime),
      teacherAssignmentId: teacherAssignmentId || null,
      teacherAssignmentTitle:
        selectedAssignment?.title || initialTask?.teacherAssignmentTitle || null,
      teacherDueAt: resolvedTeacherDueAt,
      expectedProduct: expectedProduct.trim(),
      status: initialTask?.status || 'not_started',
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-[60]">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
              Thiết lập nhiệm vụ tự học (A–H)
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
              {initialTask?.id ? 'Chỉnh sửa nhiệm vụ' : 'Thêm nhiệm vụ vào kế hoạch'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng biểu mẫu nhiệm vụ"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#1E293B] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto text-xs sm:text-sm">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* A. Em sẽ làm việc gì? */}
          <div>
            <label htmlFor="task-title-input" className="block text-xs font-extrabold text-[#1E293B] mb-1">
              A. Em sẽ làm việc gì? *
            </label>
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Đọc lại phần tính chất hóa học của alcohol và lập bảng so sánh bậc I, II, III"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-medium text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {/* B. Gắn với mục tiêu & bài học nào? */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <label htmlFor="task-goal-select" className="block text-xs font-extrabold text-[#1E293B] mb-1 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>B. Gắn với mục tiêu nào? *</span>
              </label>
              <select
                id="task-goal-select"
                value={goalId}
                onChange={(e) => handleGoalChange(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#1E293B]"
              >
                {activeGoals.length === 0 && <option value="">Chưa có mục tiêu học tập</option>}
                {activeGoals.map((g) => (
                  <option key={g.id} value={g.id}>
                    [Bài {g.lessonId}] {g.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-lesson-select" className="block text-xs font-extrabold text-[#1E293B] mb-1 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Thuộc bài học</span>
              </label>
              <select
                id="task-lesson-select"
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
          </div>

          {/* C. Em sử dụng tài liệu nào? */}
          <div className="p-3.5 rounded-2xl bg-[#EFF6FF]/60 border border-[#BFDBFE] space-y-2.5">
            <div className="text-xs font-extrabold text-[#1D4ED8] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>C. Em sử dụng tài liệu nào? *</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'app_resource', label: 'Học liệu trên app' },
                  { id: 'book', label: 'Sách / Tài liệu' },
                  { id: 'external_link', label: 'Liên kết ngoài' },
                  { id: 'none', label: 'Không cần học liệu' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMaterialMode(m.id)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    materialMode === m.id
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#475569] border-[#E2E8F0]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {materialMode === 'app_resource' && (
              <select
                aria-label="Chọn học liệu trong bài"
                value={appResourceTab}
                onChange={(e) => setAppResourceTab(e.target.value as any)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BFDBFE] text-xs font-semibold text-[#1E293B]"
              >
                {appResources.map((res) => (
                  <option key={res.id} value={res.targetTab}>
                    {res.label}
                  </option>
                ))}
              </select>
            )}

            {materialMode === 'book' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={bookName}
                  onChange={(e) => setBookName(e.target.value)}
                  placeholder="Tên sách (ví dụ: SGK Hóa 11 KNTT)"
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                />
                <input
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="Trang / Mục (ví dụ: Trang 124–127)"
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                />
              </div>
            )}

            {materialMode === 'external_link' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={extSourceName}
                  onChange={(e) => setExtSourceName(e.target.value)}
                  placeholder="Tên nguồn (ví dụ: Video thí nghiệm SGK)"
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                />
                <div className="relative">
                  <Link2 className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-3" />
                  <input
                    type="url"
                    value={extUrl}
                    onChange={(e) => setExtUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full min-h-[40px] pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* D. Em sẽ thực hiện như thế nào? */}
          <div>
            <label htmlFor="task-method-input" className="block text-xs font-extrabold text-[#1E293B] mb-1">
              D. Em sẽ thực hiện như thế nào? *
            </label>
            <textarea
              id="task-method-input"
              rows={2}
              value={studyMethod}
              onChange={(e) => setStudyMethod(e.target.value)}
              placeholder="Ví dụ: Đọc từng mục, tự viết lại PTHH ra nháp không nhìn sách, rồi đối chiếu SGK để sửa chỗ nhầm."
              className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {/* E + F: Estimated Minutes + Scheduled Date & Session */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="task-minutes-input" className="block text-xs font-extrabold text-[#1E293B] mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>E. Thời gian dự kiến (phút) *</span>
              </label>
              <input
                id="task-minutes-input"
                type="number"
                min={5}
                max={300}
                step={5}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm font-bold tabular-nums text-[#1E293B]"
              />
            </div>

            <div>
              <label htmlFor="task-sched-date" className="block text-xs font-extrabold text-[#1E293B] mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>F. Ngày dự kiến học *</span>
              </label>
              <input
                id="task-sched-date"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold tabular-nums text-[#1E293B]"
              />
            </div>

            <div>
              <label htmlFor="task-sched-session" className="block text-xs font-extrabold text-[#1E293B] mb-1">
                Buổi hoặc giờ cụ thể *
              </label>
              <select
                id="task-sched-session"
                value={scheduledSession}
                onChange={(e) => setScheduledSession(e.target.value as StudyTaskSession)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#1E293B]"
              >
                <option value="morning">Buổi sáng</option>
                <option value="afternoon">Buổi chiều</option>
                <option value="evening">Buổi tối</option>
                <option value="specific_time">Theo giờ cụ thể</option>
              </select>
            </div>
          </div>

          {scheduledSession === 'specific_time' && (
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center gap-3">
              <label htmlFor="task-start-time" className="text-xs font-bold text-[#1E293B]">
                Giờ bắt đầu cụ thể (không tự suy diễn nếu em chọn theo buổi):
              </label>
              <input
                id="task-start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="min-h-[38px] px-3 py-1 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold tabular-nums"
              />
            </div>
          )}

          {/* G. Personal Due Date + Optional Teacher Assignment Deadline (Read-only for student) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#FFFBEB]/60 border border-[#FDE68A]">
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-[#92400E]">
                G. Hạn hoàn thành cá nhân *
              </label>
              <div className="flex gap-2">
                <input
                  id="task-due-date"
                  type="date"
                  value={personalDueDate}
                  onChange={(e) => setPersonalDueDate(e.target.value)}
                  className="flex-1 min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white border border-[#FDE68A] text-xs font-semibold tabular-nums"
                />
                <input
                  id="task-due-time"
                  type="time"
                  value={personalDueTime}
                  onChange={(e) => setPersonalDueTime(e.target.value)}
                  className="w-28 min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white border border-[#FDE68A] text-xs font-semibold tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-teacher-assign" className="block text-xs font-extrabold text-[#1E293B]">
                Gắn nhiệm vụ giao bởi giáo viên (tùy chọn)
              </label>
              <select
                id="task-teacher-assign"
                value={teacherAssignmentId}
                onChange={(e) => setTeacherAssignmentId(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#1E293B]"
              >
                <option value="">Không gắn hạn nộp giáo viên</option>
                {teacherAssignments.map((ta) => (
                  <option key={ta.id} value={ta.id}>
                    {ta.title} (Hạn GV: {new Date(ta.dueAt).toLocaleString('vi-VN')})
                  </option>
                ))}
              </select>
              {resolvedTeacherDueAt && (
                <div className="text-[11px] font-semibold text-[#475569] tabular-nums">
                  Hạn giáo viên (chỉ đọc):{' '}
                  <strong>{new Date(resolvedTeacherDueAt).toLocaleString('vi-VN')}</strong>
                </div>
              )}
            </div>
          </div>

          {(isDueBeforeScheduled || isPastTeacherDue) && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#F59E0B] text-xs text-[#92400E] space-y-1">
              {isDueBeforeScheduled && (
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>Lưu ý: Hạn hoàn thành cá nhân đang sớm hơn ngày/giờ dự kiến bắt đầu.</span>
                </div>
              )}
              {isPastTeacherDue && (
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>Cảnh báo: Hạn cá nhân đang vượt quá hạn nộp giáo viên quy định.</span>
                </div>
              )}
            </div>
          )}

          {/* H. Em sẽ có sản phẩm gì sau khi làm? */}
          <div>
            <label htmlFor="task-product-input" className="block text-xs font-extrabold text-[#1E293B] mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>H. Em sẽ có sản phẩm gì sau khi làm? *</span>
            </label>
            <input
              id="task-product-input"
              type="text"
              value={expectedProduct}
              onChange={(e) => setExpectedProduct(e.target.value)}
              placeholder="Ví dụ: Ảnh chụp bảng so sánh 3 loại alcohol hoặc kết quả Quiz đạt ≥ 8/10"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm text-[#1E293B]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#64748B] text-xs font-bold cursor-pointer"
            >
              Hủy
            </button>
            <button
              id="btn-save-task-modal"
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{initialTask?.id ? 'Lưu thay đổi nhiệm vụ' : 'Thêm vào kế hoạch'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
