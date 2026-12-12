import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Download,
  Eye,
  FileSpreadsheet,
  Filter,
  History,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  LearningGoalItem,
  StudyArtifact,
  StudyPlanItem,
  StudyTaskItem,
  TeacherAssignment,
  User,
} from '../types';
import { CURRICULUM_DATA } from '../data/curriculum';
import { apiService } from '../services/api';
import {
  computePlanProgressMetrics,
  formatMinutesLabel,
  getLessonTitleById,
  getPlanStatusLabel,
  getSessionLabel,
  getTaskStatusLabel,
  toLocalDateKey,
} from '../utils/studyPlanEngine';

interface StudyPlanAdminPanelProps {
  currentUser: User;
}

const ALL_LESSONS = CURRICULUM_DATA.flatMap((ch) =>
  ch.lessons.map((l) => ({ id: l.id, title: `Bài ${l.lessonNumber}: ${l.title}` }))
);

export const StudyPlanAdminPanel: React.FC<StudyPlanAdminPanelProps> = ({ currentUser }) => {
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [students, setStudents] = useState<
    Array<{ id: string; fullName: string; className: string; username: string }>
  >([]);
  const [plans, setPlans] = useState<StudyPlanItem[]>([]);
  const [tasks, setTasks] = useState<StudyTaskItem[]>([]);
  const [artifacts, setArtifacts] = useState<StudyArtifact[]>([]);
  const [learningGoals, setLearningGoals] = useState<LearningGoalItem[]>([]);
  const [teacherAssignments, setTeacherAssignments] = useState<TeacherAssignment[]>([]);

  // Filters
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [lessonFilter, setLessonFilter] = useState<string>('ALL');
  const [scopeFilter, setScopeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [weekStartFilter, setWeekStartFilter] = useState<string>('');
  const [anonymizeExport, setAnonymizeExport] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Teacher Assignment creation form
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [assignLessonId, setAssignLessonId] = useState<number>(1);
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDesc, setAssignDesc] = useState('');
  const [assignClass, setAssignClass] = useState<string>('ALL');
  const [assignDate, setAssignDate] = useState<string>(toLocalDateKey(new Date()));
  const [assignTime, setAssignTime] = useState<string>('21:30');
  const [savingAssign, setSavingAssign] = useState(false);
  const [confirmDeleteAssignId, setConfirmDeleteAssignId] = useState<string | null>(null);

  // Inspector modal
  const [inspectedPlanId, setInspectedPlanId] = useState<string | null>(null);
  const [teacherCommentInput, setTeacherCommentInput] = useState('');
  const [taskNoteDrafts, setTaskNoteDrafts] = useState<Record<string, string>>({});
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<{ url: string; mime: string; name: string } | null>(
    null
  );

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getStudyPlanAdminOverview(currentUser.id, {
        className: classFilter,
        lessonId: lessonFilter !== 'ALL' ? Number(lessonFilter) : null,
        status: statusFilter,
        scope: scopeFilter,
        weekStartDate: weekStartFilter || undefined,
      });
      setAvailableClasses(data.availableClasses || []);
      setStudents(data.students || []);
      setPlans(data.plans || []);
      setTasks(data.tasks || []);
      setArtifacts(data.artifacts || []);
      setLearningGoals(data.learningGoals || []);
      setTeacherAssignments(data.teacherAssignments || []);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải dữ liệu kế hoạch tự học của học sinh.');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser.id, classFilter, lessonFilter, statusFilter, scopeFilter, weekStartFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const studentLookup = useMemo(() => {
    const map = new Map<string, { id: string; fullName: string; className: string; username: string }>();
    students.forEach((s) => map.set(s.id, s));
    return map;
  }, [students]);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim() || !assignDate) {
      setError('Vui lòng nhập tiêu đề và ngày hạn nộp của giáo viên.');
      return;
    }
    setSavingAssign(true);
    setError(null);
    try {
      const [y, m, d] = assignDate.split('-').map(Number);
      const [hh, mm] = assignTime.split(':').map(Number);
      const dueAt = new Date(y, (m || 1) - 1, d || 1, hh || 21, mm || 30, 0).toISOString();
      await apiService.createTeacherAssignment(currentUser.id, {
        lessonId: assignLessonId,
        title: assignTitle.trim(),
        description: assignDesc.trim(),
        targetClass: assignClass,
        dueAt,
      });
      setAssignTitle('');
      setAssignDesc('');
      setShowCreateAssignment(false);
      setNotice('Đã tạo mốc hạn nộp của giáo viên (học sinh chỉ xem, không thể tự sửa mốc này).');
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo mốc hạn nộp.');
    } finally {
      setSavingAssign(false);
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    try {
      await apiService.deleteTeacherAssignment(currentUser.id, id);
      setConfirmDeleteAssignId(null);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa hạn nộp.');
    }
  };

  const handleExportCsv = async () => {
    try {
      await apiService.downloadStudyPlanCsv(currentUser.id, {
        className: classFilter,
        lessonId: lessonFilter !== 'ALL' ? Number(lessonFilter) : null,
        anonymize: anonymizeExport,
      });
    } catch (err: any) {
      setError(err?.message || 'Không thể xuất CSV.');
    }
  };

  const handleExportExcel = async () => {
    try {
      const data = await apiService.getStudyPlanExportData(currentUser.id, {
        className: classFilter,
        lessonId: lessonFilter !== 'ALL' ? Number(lessonFilter) : null,
        anonymize: anonymizeExport,
      });
      const ws = XLSX.utils.json_to_sheet(data.rows || []);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'KeHoachTuHoc');
      XLSX.writeFile(
        wb,
        `KeHoachTuHoc_${anonymizeExport ? 'AnDanh_' : ''}${new Date().toISOString().slice(0, 10)}.xlsx`
      );
    } catch (err: any) {
      setError(err?.message || 'Không thể xuất Excel.');
    }
  };

  const inspectedPlan = plans.find((p) => p.id === inspectedPlanId) || null;
  const inspectedTasks = useMemo(
    () =>
      inspectedPlan
        ? tasks
            .filter((t) => t.planId === inspectedPlan.id)
            .sort((a, b) => a.orderIndex - b.orderIndex)
        : [],
    [inspectedPlan, tasks]
  );

  const handleSendPlanFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectedPlan || !teacherCommentInput.trim()) return;
    setSavingFeedback(true);
    try {
      await apiService.addStudyPlanTeacherFeedback(
        currentUser.id,
        inspectedPlan.id,
        teacherCommentInput.trim()
      );
      setTeacherCommentInput('');
      setNotice('Đã gửi nhận xét giáo viên cho kế hoạch.');
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Không thể gửi góp ý.');
    } finally {
      setSavingFeedback(false);
    }
  };

  const handleSaveTaskNote = async (task: StudyTaskItem) => {
    const note = (taskNoteDrafts[task.id] ?? task.teacherNote ?? '').trim();
    try {
      await apiService.updateStudyTask(currentUser.id, task.id, {
        action: 'teacher_review',
        teacherNote: note,
      });
      setNotice(`Đã lưu ghi chú giáo viên cho nhiệm vụ "${task.title}".`);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu ghi chú nhiệm vụ.');
    }
  };

  const handlePreviewArtifact = async (art: StudyArtifact) => {
    try {
      const url = await apiService.fetchStudyUploadBlobUrl(currentUser.id, art.id);
      setPreviewUrl({ url, mime: art.mimeType || '', name: art.fileName || art.title });
    } catch (err: any) {
      setError(err?.message || 'Không thể mở tệp đính kèm.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Research Export Bar */}
      <section className="lab-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
              Theo dõi Kế hoạch tự học &amp; Hướng dẫn của Giáo viên
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Quan sát bản gốc (v1) so với bản điều chỉnh, sản phẩm học tập, phần nhìn lại và góp ý hỗ trợ học sinh. Hệ thống không tự động chấm điểm năng lực lập kế hoạch.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] font-semibold text-[#1E293B] cursor-pointer">
              <input
                type="checkbox"
                checked={anonymizeExport}
                onChange={(e) => setAnonymizeExport(e.target.checked)}
              />
              <span>Ẩn danh khi xuất</span>
            </label>

            <button
              type="button"
              onClick={() => void handleExportCsv()}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#1E293B] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#2563EB]" />
              <span>Xuất CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportExcel()}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Xuất Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={() => void loadData()}
              aria-label="Làm mới dữ liệu"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#E2E8F0] text-[#475569] flex items-center justify-center cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Filter className="w-4 h-4 text-[#64748B]" />
          <select
            aria-label="Lọc lớp"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] font-semibold"
          >
            <option value="ALL">Tất cả lớp</option>
            {availableClasses.map((c) => (
              <option key={c} value={c}>
                Lớp {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc bài học"
            value={lessonFilter}
            onChange={(e) => setLessonFilter(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] font-semibold"
          >
            <option value="ALL">Tất cả bài học</option>
            {ALL_LESSONS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc phạm vi"
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] font-semibold"
          >
            <option value="ALL">Cả theo bài &amp; theo tuần</option>
            <option value="lesson">Theo bài học</option>
            <option value="week">Theo tuần</option>
          </select>

          <select
            aria-label="Lọc trạng thái kế hoạch"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] font-semibold"
          >
            <option value="ALL">Mọi trạng thái</option>
            <option value="draft">Bản nháp</option>
            <option value="in_progress">Đang thực hiện</option>
            <option value="completed">Đã hoàn thành</option>
          </select>

          <input
            type="date"
            aria-label="Lọc tuần bắt đầu"
            value={weekStartFilter}
            onChange={(e) => setWeekStartFilter(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] font-semibold"
          />
          {weekStartFilter && (
            <button
              type="button"
              onClick={() => setWeekStartFilter('')}
              className="text-[#2563EB] font-bold hover:underline cursor-pointer"
            >
              Xóa lọc tuần
            </button>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="p-3 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs text-[#0F766E] flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="font-bold underline cursor-pointer">
              Đóng
            </button>
          </div>
        )}
      </section>

      {/* Teacher Assignment Deadlines Manager */}
      <section className="lab-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm sm:text-base font-extrabold text-[#1E293B] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#D97706]" />
              <span>Quản lý mốc hạn nộp của giáo viên ({teacherAssignments.length})</span>
            </h4>
            <p className="text-xs text-[#64748B]">
              Học sinh có thể liên kết nhiệm vụ tự học vào các mốc hạn của giáo viên nhưng không thể tự sửa hoặc xóa hạn do giáo viên đặt.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateAssignment((v) => !v)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showCreateAssignment ? 'Đóng biểu mẫu' : 'Thêm hạn nộp giáo viên'}</span>
          </button>
        </div>

        {showCreateAssignment && (
          <form
            onSubmit={handleCreateAssignment}
            className="p-4 rounded-2xl bg-[#FFFBEB]/60 border border-[#FDE68A] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs"
          >
            <div>
              <label className="block font-bold text-[#1E293B] mb-1">Bài học</label>
              <select
                value={assignLessonId}
                onChange={(e) => setAssignLessonId(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              >
                {ALL_LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1E293B] mb-1">Lớp áp dụng</label>
              <select
                value={assignClass}
                onChange={(e) => setAssignClass(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              >
                <option value="ALL">Tất cả các lớp</option>
                {availableClasses.map((c) => (
                  <option key={c} value={c}>
                    Lớp {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1E293B] mb-1">Tiêu đề hạn nộp *</label>
              <input
                type="text"
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                placeholder="Ví dụ: Hoàn thành Quiz Bài 21 trước tiết ôn tập"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1E293B] mb-1">Ngày hạn nộp</label>
              <input
                type="date"
                value={assignDate}
                onChange={(e) => setAssignDate(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1E293B] mb-1">Giờ hạn nộp</label>
              <input
                type="time"
                value={assignTime}
                onChange={(e) => setAssignTime(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1E293B] mb-1">Mô tả thêm</label>
              <input
                type="text"
                value={assignDesc}
                onChange={(e) => setAssignDesc(e.target.value)}
                placeholder="Ghi chú yêu cầu..."
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <button
                type="submit"
                disabled={savingAssign}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D97706] text-white font-bold cursor-pointer"
              >
                {savingAssign ? 'Đang lưu...' : 'Lưu mốc hạn giáo viên'}
              </button>
            </div>
          </form>
        )}

        {teacherAssignments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {teacherAssignments.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#1E293B]">{a.title}</div>
                  <div className="text-[11px] text-[#64748B] tabular-nums">
                    {getLessonTitleById(a.lessonId)} ·{' '}
                    {a.targetClass === 'ALL' ? 'Mọi lớp' : `Lớp ${a.targetClass}`} · Hạn:{' '}
                    {new Date(a.dueAt).toLocaleString('vi-VN')}
                  </div>
                </div>
                {confirmDeleteAssignId === a.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleDeleteAssignment(a.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                    >
                      Xóa
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAssignId(null)}
                      className="px-2 py-1 rounded-lg border border-[#E2E8F0] font-bold text-[#64748B] cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAssignId(a.id)}
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-[#E2E8F0] text-rose-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Plans List */}
      <section className="lab-card p-5 space-y-3">
        <div className="text-sm font-extrabold text-[#1E293B]">
          Danh sách kế hoạch tự học của học sinh ({plans.length})
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-xs text-[#64748B]">Đang tải dữ liệu...</div>
        ) : plans.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#64748B] bg-[#F8FAFC] rounded-2xl border border-dashed border-[#CBD5E1]">
            Chưa có kế hoạch nào phù hợp bộ lọc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                  <th className="py-2.5 px-3 font-bold">Học sinh</th>
                  <th className="py-2.5 px-3 font-bold">Kế hoạch &amp; Phạm vi</th>
                  <th className="py-2.5 px-3 font-bold">Phiên bản</th>
                  <th className="py-2.5 px-3 font-bold">Tiến độ</th>
                  <th className="py-2.5 px-3 font-bold">Thời lượng</th>
                  <th className="py-2.5 px-3 font-bold">Nhìn lại</th>
                  <th className="py-2.5 px-3 font-bold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {plans.map((p) => {
                  const stu = studentLookup.get(p.userId);
                  const planTasks = tasks.filter((t) => t.planId === p.id);
                  const m = computePlanProgressMetrics(planTasks);
                  return (
                    <tr key={p.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#1E293B]">
                          {stu?.fullName || p.userId}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          Lớp {stu?.className || '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#1E293B]">{p.title}</div>
                        <div className="text-[11px] text-[#2563EB]">
                          {p.scope === 'week'
                            ? `Theo tuần (${p.weekStartDate} → ${p.weekEndDate})`
                            : getLessonTitleById(p.lessonId)}
                        </div>
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <div className="font-bold text-[#1E293B]">
                          v{p.version} ({getPlanStatusLabel(p.status)})
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {p.revisions.length} lần điều chỉnh
                        </div>
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <div className="font-bold text-[#0F766E]">
                          {m.progressLabel} ({m.percent}%)
                        </div>
                        {m.stoppedCount > 0 && (
                          <div className="text-[11px] text-[#64748B]">
                            Đã dừng: {m.stoppedCount}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <div>Dự kiến: {formatMinutesLabel(m.totalEstimatedMinutes)}</div>
                        <div className="text-[11px] text-[#64748B]">
                          Tự báo cáo:{' '}
                          {m.totalReportedActualMinutes > 0
                            ? formatMinutesLabel(m.totalReportedActualMinutes)
                            : 'Chưa ghi'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {p.reflection ? (
                          <span className="px-2 py-0.5 rounded-md bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] font-bold">
                            Đã nhìn lại
                          </span>
                        ) : (
                          <span className="text-[#64748B]">Chưa</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setInspectedPlanId(p.id)}
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem &amp; Góp ý</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Plan Inspector Modal */}
      {inspectedPlan && (
        <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="w-full max-w-4xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-h-[93vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#EFF6FF] flex items-center justify-between">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                  Chi tiết kế hoạch học sinh: {studentLookup.get(inspectedPlan.userId)?.fullName} (Lớp{' '}
                  {studentLookup.get(inspectedPlan.userId)?.className})
                </div>
                <h4 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
                  {inspectedPlan.title} · v{inspectedPlan.version}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setInspectedPlanId(null)}
                aria-label="Đóng"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto flex-1 text-xs sm:text-sm">
              {/* v1 vs Current Snapshot */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                  <div className="font-extrabold text-[#1E293B] flex items-center gap-1.5">
                    <History className="w-4 h-4 text-[#64748B]" />
                    <span>Bản gốc khi xác nhận (v1)</span>
                  </div>
                  {inspectedPlan.initialSnapshot ? (
                    <>
                      <div className="tabular-nums text-[#475569]">
                        {inspectedPlan.initialSnapshot.tasks.length} nhiệm vụ ·{' '}
                        {formatMinutesLabel(inspectedPlan.initialSnapshot.totalEstimatedMinutes)}
                      </div>
                      {inspectedPlan.initialSnapshot.tasks.map((t, i) => (
                        <div key={t.taskId} className="text-[11px] text-[#475569]">
                          {i + 1}. {t.title} ({t.estimatedMinutes}p · Lịch {t.scheduledDate} · Hạn {t.personalDueDate})
                        </div>
                      ))}
                    </>
                  ) : (
                    <p className="text-[#64748B]">Chưa xác nhận (đang ở bản nháp).</p>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FFFBEB]/60 border border-[#FDE68A] space-y-1.5">
                  <div className="font-extrabold text-[#92400E]">
                    Lịch sử điều chỉnh ({inspectedPlan.revisions.length})
                  </div>
                  {inspectedPlan.revisions.length === 0 ? (
                    <p className="text-[#78350F]">Chưa có điều chỉnh nào sau bản v1.</p>
                  ) : (
                    inspectedPlan.revisions.map((r) => (
                      <div key={r.newVersion} className="text-[11px] text-[#78350F]">
                        • v{r.previousVersion} → v{r.newVersion}: <strong>{r.reason}</strong> (
                        {r.changeSummary.join('; ')})
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Linked Goals Separation */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] text-xs space-y-1.5">
                <div className="font-extrabold text-[#1E293B] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0D9488]" />
                  <span>Mục tiêu liên kết (tách riêng với tiến độ kế hoạch)</span>
                </div>
                {learningGoals
                  .filter((g) => inspectedPlan.goalIds.includes(g.id))
                  .map((g) => (
                    <div key={g.id} className="text-[#334155]">
                      • <strong>{g.title}</strong> — Kiểm chứng:{' '}
                      {g.verificationResult?.status === 'verified_achieved'
                        ? 'Đã kiểm chứng đạt'
                        : 'Chưa kiểm chứng đạt'}
                    </div>
                  ))}
              </div>

              {/* Tasks + Artifacts + Per-task teacherNote */}
              <div className="space-y-2.5 text-xs">
                <div className="font-extrabold text-[#1E293B]">
                  Nhiệm vụ &amp; Sản phẩm học tập ({inspectedTasks.length})
                </div>
                {inspectedTasks.map((t) => {
                  const taskArts = artifacts.filter((a) => t.artifactIds.includes(a.id));
                  return (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-bold text-[#1E293B]">
                          {t.orderIndex + 1}. {t.title} ({getTaskStatusLabel(t.status)})
                        </div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">
                          Lịch {t.scheduledDate} ({getSessionLabel(t.scheduledSession)}
                          {t.startTime ? ` ${t.startTime}` : ''}) · Dự kiến {t.estimatedMinutes}p
                          {t.actualMinutes ? ` · Tự báo cáo ${t.actualMinutes}p` : ''}
                        </div>
                      </div>

                      <div className="text-[11px] text-[#475569]">
                        Học liệu: {t.material?.label} · Cách học: {t.studyMethod} · SP dự kiến: {t.expectedProduct}
                      </div>

                      {t.difficultyNote && (
                        <div className="text-[11px] text-[#92400E]">
                          <strong>Khó khăn HS ghi nhận:</strong> {t.difficultyNote}
                        </div>
                      )}

                      {taskArts.length > 0 && (
                        <div className="space-y-1">
                          {taskArts.map((a) => (
                            <div
                              key={a.id}
                              className="p-2 rounded-xl bg-white border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2"
                            >
                              <div>
                                <div className="font-bold text-[#0F766E]">{a.title}</div>
                                {a.textContent && (
                                  <div className="text-[11px] text-[#334155]">{a.textContent}</div>
                                )}
                              </div>
                              {a.type === 'uploaded_file' && (
                                <button
                                  type="button"
                                  onClick={() => void handlePreviewArtifact(a)}
                                  className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] font-bold cursor-pointer"
                                >
                                  Xem tệp
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          value={taskNoteDrafts[t.id] ?? t.teacherNote ?? ''}
                          onChange={(e) =>
                            setTaskNoteDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                          }
                          placeholder="Ghi chú hỗ trợ của giáo viên cho nhiệm vụ này..."
                          className="flex-1 min-h-[36px] px-3 py-1 rounded-xl bg-white border border-[#CBD5E1] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveTaskNote(t)}
                          className="min-h-[36px] px-3 py-1 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] font-bold cursor-pointer"
                        >
                          Lưu ghi chú nhiệm vụ
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Student Reflection */}
              {inspectedPlan.reflection && (
                <div className="p-4 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-xs space-y-1.5">
                  <div className="font-extrabold text-[#0F766E] flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    <span>Phần tự nhìn lại của học sinh</span>
                  </div>
                  <div>
                    <strong>1. Việc đã làm được:</strong> {inspectedPlan.reflection.completedSummary}
                  </div>
                  <div>
                    <strong>2. Việc chưa xong &amp; lí do:</strong>{' '}
                    {inspectedPlan.reflection.unfinishedReason || 'Không có'}
                  </div>
                  <div>
                    <strong>3. Thay đổi cho lần sau:</strong> {inspectedPlan.reflection.nextPlanChange}
                  </div>
                </div>
              )}

              {/* Plan-Level Teacher Feedback */}
              <form
                onSubmit={handleSendPlanFeedback}
                className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2 text-xs"
              >
                <div className="font-extrabold text-[#92400E] flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4" />
                  <span>Góp ý chung của giáo viên về kế hoạch</span>
                </div>
                {(inspectedPlan.teacherFeedback || []).map((fb) => (
                  <div key={fb.id} className="p-2 rounded-xl bg-white border border-[#FDE68A] text-[#1E293B]">
                    <strong>{fb.teacherName}:</strong> {fb.comment} (
                    {new Date(fb.createdAt).toLocaleString('vi-VN')})
                  </div>
                ))}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={teacherCommentInput}
                    onChange={(e) => setTeacherCommentInput(e.target.value)}
                    placeholder="Nhập góp ý hỗ trợ học sinh phân bổ thời gian, chọn học liệu hoặc điều chỉnh bước..."
                    className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1]"
                  />
                  <button
                    type="submit"
                    disabled={savingFeedback}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold cursor-pointer"
                  >
                    {savingFeedback ? 'Đang gửi...' : 'Gửi góp ý'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Authenticated File Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 bg-slate-900/65 flex items-center justify-center p-4 z-[70]">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#1E293B]">{previewUrl.name}</span>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewUrl.url);
                  setPreviewUrl(null);
                }}
                className="min-h-[36px] px-3 py-1 rounded-xl border border-[#E2E8F0] text-xs font-bold cursor-pointer"
              >
                Đóng
              </button>
            </div>
            {previewUrl.mime.startsWith('image/') ? (
              <img
                src={previewUrl.url}
                alt={previewUrl.name}
                className="max-h-[70vh] mx-auto rounded-xl border border-[#E2E8F0]"
              />
            ) : (
              <a
                href={previewUrl.url}
                download={previewUrl.name}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" />
                <span>Tải xuống tệp sản phẩm</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
