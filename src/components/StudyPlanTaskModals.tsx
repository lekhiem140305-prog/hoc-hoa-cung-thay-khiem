import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  FileCheck2,
  History,
  Link2,
  MessageSquareHeart,
  Paperclip,
  Play,
  Plus,
  Save,
  ShieldCheck,
  StopCircle,
  Upload,
  X,
} from 'lucide-react';
import {
  LearningGoalItem,
  StudyArtifact,
  StudyPlanAvailableLinkSource,
  StudyPlanItem,
  StudyPlanScope,
  StudyTaskItem,
  SupportLaunchContext,
  TeacherAssignment,
  User,
} from '../types';
import { apiService } from '../services/api';
import {
  computePlanProgressMetrics,
  detectPlanScheduleWarnings,
  formatMinutesLabel,
  getDefaultWeekRange,
  getLessonTitleById,
  getPlanStatusLabel,
  getSessionLabel,
  getTaskStatusLabel,
  isTaskOverdue,
  isTaskPastTeacherDue,
  toLocalDateKey,
} from '../utils/studyPlanEngine';
import { StudyPlanTaskModal } from './StudyPlanTaskModal';

// ================= 1. TASK DETAIL MODAL =================
interface StudyTaskDetailModalProps {
  task: StudyTaskItem;
  artifacts: StudyArtifact[];
  currentUser: User;
  onClose: () => void;
  onStartTask: (task: StudyTaskItem) => Promise<void>;
  onOpenComplete: (task: StudyTaskItem) => void;
  onStopTask: (task: StudyTaskItem, reason: string) => Promise<void>;
  onOpenAppResource: (lessonId: number, tab: 'theory' | 'experiments' | 'quiz' | 'diagnostic' | 'practice') => void;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

export const StudyTaskDetailModal: React.FC<StudyTaskDetailModalProps> = ({
  task,
  artifacts,
  currentUser,
  onClose,
  onStartTask,
  onOpenComplete,
  onStopTask,
  onOpenAppResource,
  onOpenSupportModal,
}) => {
  const [showStopBox, setShowStopBox] = useState(false);
  const [stopReason, setStopReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string>('');

  const taskArtifacts = artifacts.filter((a) => task.artifactIds.includes(a.id));
  const overdue = isTaskOverdue(task);
  const pastTeacher = isTaskPastTeacherDue(task);

  const handleOpenUpload = async (art: StudyArtifact) => {
    try {
      const url = await apiService.fetchStudyUploadBlobUrl(currentUser.id, art.id);
      setPreviewUrl(url);
      setPreviewMime(art.mimeType || '');
    } catch (err: any) {
      setErrMsg(err?.message || 'Không thể mở tệp đính kèm.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B]">
              <span className="text-[#2563EB]">{getLessonTitleById(task.lessonId)}</span>
              <span aria-hidden="true">·</span>
              <span>{getTaskStatusLabel(task.status)}</span>
              {overdue && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-700 font-extrabold">Quá hạn cá nhân</span>
                </>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B]">{task.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết nhiệm vụ"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#E2E8F0] text-[#64748B] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-xs sm:text-sm">
          {errMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {errMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
            <div>
              <span className="font-bold text-[#1E293B]">Mục tiêu liên kết: </span>
              <span className="text-[#475569]">{task.goalTitle || task.goalId}</span>
            </div>
            <div>
              <span className="font-bold text-[#1E293B]">Thời lượng dự kiến: </span>
              <span className="text-[#2563EB] font-bold tabular-nums">{task.estimatedMinutes} phút</span>
            </div>
            <div>
              <span className="font-bold text-[#1E293B]">Lịch dự kiến: </span>
              <span className="text-[#475569] tabular-nums">
                {task.scheduledDate} · {getSessionLabel(task.scheduledSession)}
                {task.scheduledSession === 'specific_time' && task.startTime ? ` (${task.startTime})` : ''}
              </span>
            </div>
            <div>
              <span className="font-bold text-[#92400E]">Hạn cá nhân: </span>
              <span className="text-[#92400E] font-bold tabular-nums">
                {task.personalDueDate} {task.personalDueTime}
              </span>
            </div>
            {task.teacherDueAt && (
              <div className="sm:col-span-2 pt-1 border-t border-[#E2E8F0]">
                <span className="font-bold text-[#1E293B]">
                  Hạn nộp giáo viên ({task.teacherAssignmentTitle || 'Nhiệm vụ lớp'} · chỉ đọc):{' '}
                </span>
                <span className={`font-bold tabular-nums ${pastTeacher ? 'text-rose-700' : 'text-[#0F766E]'}`}>
                  {new Date(task.teacherDueAt).toLocaleString('vi-VN')}
                </span>
              </div>
            )}
            <div className="sm:col-span-2">
              <span className="font-bold text-[#1E293B]">Cách thực hiện: </span>
              <span className="text-[#475569]">{task.studyMethod}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="font-bold text-[#0F766E]">Sản phẩm dự kiến: </span>
              <span className="text-[#334155]">{task.expectedProduct}</span>
            </div>
          </div>

          {/* Material + Open Resource Action (explicitly does NOT auto-complete) */}
          <div className="p-3.5 rounded-2xl bg-[#EFF6FF]/60 border border-[#BFDBFE] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <div className="font-extrabold text-[#1D4ED8]">Học liệu sử dụng</div>
              <div className="text-[#1E293B] mt-0.5">{task.material.label}</div>
              <div className="text-[11px] text-[#64748B] mt-0.5">
                Việc mở học liệu không tự động đánh dấu hoàn thành nhiệm vụ.
              </div>
            </div>

            {task.material.mode === 'app_resource' && task.material.targetLessonId && (
              <button
                type="button"
                onClick={() =>
                  onOpenAppResource(
                    task.material.targetLessonId!,
                    task.material.targetTab || 'theory'
                  )
                }
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Mở học liệu trong app</span>
              </button>
            )}

            {task.material.mode === 'external_link' && task.material.url && (
              <a
                href={task.material.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#2563EB] text-[#2563EB] font-bold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Mở liên kết ngoài</span>
              </a>
            )}
          </div>

          {/* Execution Timestamps & Self-Report */}
          <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-1.5 text-xs">
            <div className="font-extrabold text-[#1E293B]">Ghi nhận thực hiện</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#475569] tabular-nums">
              <span>Bắt đầu: {task.startedAt ? new Date(task.startedAt).toLocaleString('vi-VN') : 'Chưa bắt đầu'}</span>
              <span>Hoàn thành: {task.completedAt ? new Date(task.completedAt).toLocaleString('vi-VN') : 'Chưa hoàn thành'}</span>
              {typeof task.actualMinutes === 'number' && task.actualMinutes > 0 && (
                <span className="font-bold text-[#0F766E]">
                  Thời gian học sinh tự ghi nhận: {task.actualMinutes} phút
                </span>
              )}
            </div>
            {task.completionConfirmedByRole === 'student' && (
              <div className="text-[11px] font-bold text-[#0F766E]">
                Trạng thái xác nhận: Học sinh tự xác nhận hoàn thành
              </div>
            )}
            {task.difficultyNote && (
              <div className="text-[#475569]">
                <strong>Khó khăn / Ghi chú của học sinh:</strong> {task.difficultyNote}
              </div>
            )}
            {task.status === 'stopped' && (
              <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569]">
                <strong>Đã dừng thực hiện:</strong> {task.stopReason || 'Không có lí do'} (
                {task.stoppedAt ? new Date(task.stoppedAt).toLocaleString('vi-VN') : ''}) — vẫn lưu toàn bộ sản phẩm và lịch sử.
              </div>
            )}
            {task.teacherNote && (
              <div className="p-2.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]">
                <strong>Nhận xét của giáo viên ({task.teacherReviewedBy || 'GV'}):</strong>{' '}
                {task.teacherNote}
              </div>
            )}
          </div>

          {/* Attached Artifacts */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-[#1E293B]">
              Sản phẩm / Minh chứng đã đính kèm ({taskArtifacts.length})
            </div>
            {taskArtifacts.length === 0 ? (
              <p className="text-xs text-[#64748B]">Chưa có sản phẩm nào gắn với nhiệm vụ này.</p>
            ) : (
              <div className="space-y-2">
                {taskArtifacts.map((art) => (
                  <div
                    key={art.id}
                    className="p-3 rounded-xl bg-[#F0FDFA]/70 border border-[#99F6E4] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0F766E]">{art.title}</span>
                      <span className="text-[11px] text-[#64748B] tabular-nums">
                        {new Date(art.createdAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    {art.textContent && (
                      <p className="text-[#1E293B] whitespace-pre-wrap">{art.textContent}</p>
                    )}
                    {art.type === 'uploaded_file' && (
                      <button
                        type="button"
                        onClick={() => void handleOpenUpload(art)}
                        className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Paperclip className="w-3.5 h-3.5" />
                        <span>Xem tệp: {art.fileName}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {previewUrl && (
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Xem nhanh tệp đính kèm</span>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(previewUrl);
                      setPreviewUrl(null);
                    }}
                    className="text-[#64748B] hover:text-[#1E293B] cursor-pointer"
                  >
                    Đóng xem trước
                  </button>
                </div>
                {previewMime.startsWith('image/') ? (
                  <img src={previewUrl} alt="Sản phẩm học sinh" className="max-h-64 rounded-xl border" />
                ) : (
                  <a
                    href={previewUrl}
                    download="san-pham-hoc-tap"
                    className="text-xs font-bold text-[#2563EB] underline"
                  >
                    Tải tệp sản phẩm về máy
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Plan History if carried over */}
          {task.planHistory && task.planHistory.length > 0 && (
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1">
              <div className="font-bold text-[#1E293B]">Lịch sử chuyển tiếp nhiệm vụ</div>
              {task.planHistory.map((mv, i) => (
                <div key={i} className="text-[11px] text-[#64748B]">
                  • {new Date(mv.movedAt).toLocaleString('vi-VN')}: {mv.note || `${mv.fromPlanId} → ${mv.toPlanId}`}
                </div>
              ))}
            </div>
          )}

          {showStopBox && (
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2 text-xs">
              <div className="font-bold text-[#1E293B]">
                Dừng nhiệm vụ (giữ nguyên toàn bộ lịch sử và sản phẩm đã có)
              </div>
              <input
                type="text"
                value={stopReason}
                onChange={(e) => setStopReason(e.target.value)}
                placeholder="Ghi ngắn gọn lí do dừng thực hiện..."
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!stopReason.trim()) {
                      setErrMsg('Vui lòng nhập lí do dừng thực hiện.');
                      return;
                    }
                    setBusy(true);
                    try {
                      await onStopTask(task, stopReason.trim());
                      onClose();
                    } catch (e: any) {
                      setErrMsg(e?.message || 'Không thể dừng nhiệm vụ.');
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#475569] text-white font-bold cursor-pointer"
                >
                  Xác nhận dừng
                </button>
                <button
                  type="button"
                  onClick={() => setShowStopBox(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] font-bold cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
          <div>
            {task.status !== 'stopped' && task.status !== 'completed' && (
              <button
                type="button"
                onClick={() => setShowStopBox((v) => !v)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-[#475569] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <StopCircle className="w-4 h-4" />
                <span>Dừng nhiệm vụ</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenSupportModal && currentUser.role !== 'admin' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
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
                  });
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <MessageSquareHeart className="w-4 h-4 shrink-0" />
                <span>Gửi thắc mắc</span>
              </button>
            )}
            {task.status === 'not_started' && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onStartTask(task);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Bắt đầu thực hiện</span>
              </button>
            )}
            {task.status !== 'stopped' && task.status !== 'completed' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenComplete(task);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Hoàn thành &amp; Nộp sản phẩm</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ================= 2. COMPLETE TASK + ARTIFACT MODAL =================
interface CompleteTaskModalProps {
  task: StudyTaskItem;
  currentUser: User;
  existingArtifacts: StudyArtifact[];
  availableSources: StudyPlanAvailableLinkSource[];
  onClose: () => void;
  onCompleted: () => Promise<void>;
}

export const CompleteTaskModal: React.FC<CompleteTaskModalProps> = ({
  task,
  currentUser,
  existingArtifacts,
  availableSources,
  onClose,
  onCompleted,
}) => {
  const [tab, setTab] = useState<'text' | 'link' | 'upload' | 'reuse'>('text');
  const [textTitle, setTextTitle] = useState(`Sản phẩm: ${task.title}`);
  const [textContent, setTextContent] = useState('');
  const [selectedSourceRef, setSelectedSourceRef] = useState<string>('');
  const [selectedReuseArtifactId, setSelectedReuseArtifactId] = useState<string>('');
  const [uploadFile, setUploadFile] = useState<{
    fileName: string;
    mimeType: string;
    fileBase64: string;
    size: number;
  } | null>(null);
  const [difficultyNote, setDifficultyNote] = useState('');
  const [actualMinutes, setActualMinutes] = useState<string>(String(task.estimatedMinutes || ''));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqIdRef = useRef<string>(`req_art_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`);

  const alreadyHasArtifacts = task.artifactIds.length > 0;
  const linkableRecords = useMemo(
    () =>
      availableSources.filter((s) => s.type !== 'existing_artifact'),
    [availableSources]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setError('Tệp vượt quá giới hạn 2,5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUploadFile({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        fileBase64: String(reader.result || ''),
        size: file.size,
      });
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      let inlineTextArtifact: { title?: string; textContent: string } | undefined;

      if (tab === 'text' && textContent.trim()) {
        inlineTextArtifact = { title: textTitle.trim(), textContent: textContent.trim() };
      } else if (tab === 'link' && selectedSourceRef) {
        const src = linkableRecords.find(
          (s) => `${s.type}:${s.referenceId}` === selectedSourceRef
        );
        if (!src) {
          throw new Error('Vui lòng chọn kết quả/ghi chú hợp lệ từ tài khoản.');
        }
        await apiService.createStudyArtifact(currentUser.id, {
          userId: currentUser.id,
          type: src.type as any,
          title: src.title,
          lessonId: src.lessonId || task.lessonId,
          referenceId: src.referenceId,
          textContent: src.summary,
          taskIds: [task.id],
          clientRequestId: `${reqIdRef.current}_link`,
        });
      } else if (tab === 'reuse' && selectedReuseArtifactId) {
        await apiService.linkExistingStudyArtifact(
          currentUser.id,
          selectedReuseArtifactId,
          [task.id]
        );
      } else if (tab === 'upload' && uploadFile) {
        await apiService.createStudyArtifact(currentUser.id, {
          userId: currentUser.id,
          type: 'uploaded_file',
          title: `Tệp: ${uploadFile.fileName}`,
          lessonId: task.lessonId,
          fileName: uploadFile.fileName,
          mimeType: uploadFile.mimeType,
          fileBase64: uploadFile.fileBase64,
          taskIds: [task.id],
          clientRequestId: `${reqIdRef.current}_file`,
        });
      } else if (!alreadyHasArtifacts) {
        throw new Error(
          'Để hoàn thành nhiệm vụ, em cần đính kèm ít nhất 1 sản phẩm (ghi chú ngắn, tệp ảnh/PDF hoặc liên kết kết quả đã có).'
        );
      }

      const parsedMins = Number(actualMinutes);
      await apiService.updateStudyTask(currentUser.id, task.id, {
        action: 'complete',
        expectedVersion: task.version,
        difficultyNote: difficultyNote.trim() || undefined,
        actualMinutes: Number.isFinite(parsedMins) && parsedMins > 0 ? Math.round(parsedMins) : null,
        inlineTextArtifact,
      });

      await onCompleted();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Không thể hoàn thành nhiệm vụ.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-[60]">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#F0FDFA] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
              Học sinh tự xác nhận hoàn thành nhiệm vụ
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B]">{task.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#99F6E4] text-[#0F766E] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirmComplete} className="p-5 space-y-4 overflow-y-auto text-xs sm:text-sm">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E293B]">
            <strong>Sản phẩm dự kiến ban đầu:</strong> {task.expectedProduct}
            {alreadyHasArtifacts && (
              <div className="text-[#0F766E] font-bold mt-1">
                Nhiệm vụ này đã có {task.artifactIds.length} sản phẩm đính kèm; em có thể bổ sung thêm hoặc xác nhận hoàn thành ngay.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                { id: 'text', label: 'Viết sản phẩm ngắn' },
                { id: 'link', label: 'Liên kết KQ trên app' },
                { id: 'upload', label: 'Tải ảnh / PDF / TXT' },
                { id: 'reuse', label: `Dùng lại SP (${existingArtifacts.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#0D9488] text-white border-[#0D9488]'
                    : 'bg-white text-[#475569] border-[#E2E8F0]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'text' && (
            <div className="space-y-2">
              <input
                type="text"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
                placeholder="Tiêu đề sản phẩm..."
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs font-bold"
              />
              <textarea
                rows={3}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Ghi tóm tắt kiến thức, phương trình đã viết, hoặc bài học rút ra..."
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm"
              />
            </div>
          )}

          {tab === 'link' && (
            <div className="space-y-2">
              {linkableRecords.length === 0 ? (
                <p className="text-xs text-[#64748B] p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  Chưa có kết quả Quiz, Kiểm tra ban đầu, Thí nghiệm hoặc Ghi chú nào trên tài khoản để liên kết.
                </p>
              ) : (
                <select
                  aria-label="Chọn kết quả có sẵn"
                  value={selectedSourceRef}
                  onChange={(e) => setSelectedSourceRef(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold"
                >
                  <option value="">-- Chọn kết quả học tập / ghi chú từ tài khoản --</option>
                  {linkableRecords.map((src) => (
                    <option key={`${src.type}:${src.referenceId}`} value={`${src.type}:${src.referenceId}`}>
                      {src.title} — {src.summary}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {tab === 'upload' && (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#94A3B8] space-y-2 text-xs">
              <label className="flex items-center gap-2 font-bold text-[#1E293B] cursor-pointer">
                <Upload className="w-4 h-4 text-[#2563EB]" />
                <span>Chọn tệp ảnh (PNG, JPG, WEBP), PDF hoặc văn bản (tối đa 2,5 MB)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,application/pdf,.txt,.md"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {uploadFile && (
                <div className="text-[#0F766E] font-bold">
                  Đã chọn: {uploadFile.fileName} ({Math.round(uploadFile.size / 1024)} KB)
                </div>
              )}
            </div>
          )}

          {tab === 'reuse' && (
            <div className="space-y-2">
              {existingArtifacts.length === 0 ? (
                <p className="text-xs text-[#64748B]">Chưa có sản phẩm nào được tải/lưu trước đó.</p>
              ) : (
                <select
                  aria-label="Chọn sản phẩm đã lưu để dùng lại"
                  value={selectedReuseArtifactId}
                  onChange={(e) => setSelectedReuseArtifactId(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold"
                >
                  <option value="">-- Chọn sản phẩm đã có để gắn thêm cho nhiệm vụ này --</option>
                  {existingArtifacts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({new Date(a.createdAt).toLocaleDateString('vi-VN')})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Thời gian thực tế em tự ước lượng đã học (phút · tùy chọn)
              </label>
              <input
                type="number"
                min={1}
                max={600}
                value={actualMinutes}
                onChange={(e) => setActualMinutes(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">
                Khó khăn gặp phải / Điều rút ra (tùy chọn)
              </label>
              <input
                type="text"
                value={difficultyNote}
                onChange={(e) => setDifficultyNote(e.target.value)}
                placeholder="Ví dụ: Vẫn còn chậm ở bước cân bằng phản ứng oxi hóa..."
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#64748B] text-xs font-bold cursor-pointer"
            >
              Hủy
            </button>
            <button
              id="btn-confirm-complete-task"
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Đang lưu...' : 'Tự xác nhận hoàn thành'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ================= 3. ADJUST CONFIRMED PLAN MODAL =================
interface AdjustPlanModalProps {
  plan: StudyPlanItem;
  tasks: StudyTaskItem[];
  goals: LearningGoalItem[];
  teacherAssignments: TeacherAssignment[];
  currentUser: User;
  onClose: () => void;
  onAdjusted: (plan: StudyPlanItem, tasks: StudyTaskItem[]) => void;
}

const PRESET_ADJUST_REASONS = [
  'Sắp xếp lại lịch cho phù hợp lịch học trên lớp',
  'Chia nhỏ hoặc tăng thời lượng vì nội dung cần ôn kỹ hơn',
  'Bổ sung thêm nhiệm vụ củng cố sau khi làm bài tập',
  'Dừng nhiệm vụ không còn phù hợp để chuyển sang mục tiêu ưu tiên',
];

export const AdjustPlanModal: React.FC<AdjustPlanModalProps> = ({
  plan,
  tasks,
  goals,
  teacherAssignments,
  currentUser,
  onClose,
  onAdjusted,
}) => {
  const [title, setTitle] = useState(plan.title);
  const [editableTasks, setEditableTasks] = useState<StudyTaskItem[]>(() =>
    [...tasks].sort((a, b) => a.orderIndex - b.orderIndex)
  );
  const [reason, setReason] = useState('');
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const warnings = useMemo(
    () => detectPlanScheduleWarnings(editableTasks, plan.sessionTimeBudgets),
    [editableTasks, plan.sessionTimeBudgets]
  );

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= editableTasks.length) return;
    setEditableTasks((prev) => {
      const next = [...prev];
      const tmp = next[idx];
      next[idx] = next[target];
      next[target] = tmp;
      return next;
    });
  };

  const handleToggleStop = (idx: number) => {
    setEditableTasks((prev) =>
      prev.map((t, i) => {
        if (i !== idx) return t;
        if (t.status === 'stopped') {
          return { ...t, status: t.startedAt ? 'in_progress' : 'not_started', stoppedAt: null };
        }
        return {
          ...t,
          status: 'stopped',
          stoppedAt: new Date().toISOString(),
          stopReason: reason.trim() || 'Dừng thực hiện khi điều chỉnh kế hoạch',
        };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!reason.trim()) {
      setError('Khi điều chỉnh kế hoạch đã xác nhận, em cần chọn hoặc ghi ngắn gọn lí do để lưu lịch sử phiên bản.');
      return;
    }
    setIsSaving(true);
    try {
      const res = await apiService.updateStudyPlan(currentUser.id, plan.id, {
        mode: 'adjust',
        expectedVersion: plan.version,
        expectedUpdatedAt: plan.updatedAt,
        title: title.trim(),
        tasks: editableTasks.map((t, idx) => ({ ...t, orderIndex: idx })),
        reason: reason.trim(),
      });
      onAdjusted(res.plan, res.tasks);
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu điều chỉnh kế hoạch.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-h-[93vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#FFFBEB] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#92400E]">
              Điều chỉnh kế hoạch (hiện tại v{plan.version} → sẽ lưu bản v{plan.version + 1})
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
              Cập nhật lịch, thời lượng, thứ tự hoặc dừng nhiệm vụ
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#FDE68A] text-[#92400E] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs sm:text-sm">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E293B]">
            <strong>Bảo toàn lịch sử:</strong> Bản gốc v1 lúc xác nhận, các mốc hạn cũ và toàn bộ sản phẩm của nhiệm vụ đã dừng đều được giữ nguyên trong lịch sử điều chỉnh.
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">Tên kế hoạch</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#CBD5E1] font-bold text-[#1E293B]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#1E293B]">
                Danh sách nhiệm vụ ({editableTasks.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditingIdx(null);
                  setIsTaskModalOpen(true);
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm nhiệm vụ mới</span>
              </button>
            </div>

            {editableTasks.map((t, idx) => (
              <div
                key={t.id}
                className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
                  t.status === 'stopped'
                    ? 'bg-[#F8FAFC] border-[#CBD5E1] opacity-85'
                    : 'bg-white border-[#E2E8F0]'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-bold text-[#1E293B]">
                    {idx + 1}. {t.title}{' '}
                    <span className="text-[#64748B] font-normal">({getTaskStatusLabel(t.status)})</span>
                  </div>
                  <div className="text-[11px] text-[#475569] tabular-nums">
                    Lịch: {t.scheduledDate} · {getSessionLabel(t.scheduledSession)}
                    {t.startTime ? ` ${t.startTime}` : ''} · {t.estimatedMinutes} phút · Hạn cá nhân: {t.personalDueDate} {t.personalDueTime}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-[#E2E8F0] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === editableTasks.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-[#E2E8F0] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIdx(idx);
                      setIsTaskModalOpen(true);
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E2E8F0] text-[#2563EB] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Sửa</span>
                  </button>
                  {t.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => handleToggleStop(idx)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#CBD5E1] text-[#475569] font-bold cursor-pointer"
                    >
                      {t.status === 'stopped' ? 'Mở lại' : 'Dừng'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {warnings.length > 0 && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#F59E0B] text-xs text-[#92400E] space-y-1">
              {warnings.map((w, i) => (
                <div key={i}>• {w.message}</div>
              ))}
            </div>
          )}

          {/* Mandatory Reason */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <label htmlFor="adjust-reason-input" className="block text-xs font-extrabold text-[#1E293B]">
              Lí do điều chỉnh kế hoạch (bắt buộc) *
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_ADJUST_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#CBD5E1] text-[11px] font-semibold text-[#475569] hover:border-[#2563EB] cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              id="adjust-reason-input"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Hoặc tự nhập ngắn gọn lí do điều chỉnh..."
              className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#64748B] text-xs font-bold cursor-pointer"
            >
              Hủy
            </button>
            <button
              id="btn-save-plan-adjustment"
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Đang lưu...' : `Lưu phiên bản v${plan.version + 1}`}</span>
            </button>
          </div>
        </form>
      </div>

      {isTaskModalOpen && (
        <StudyPlanTaskModal
          isOpen={isTaskModalOpen}
          initialTask={editingIdx !== null ? editableTasks[editingIdx] : null}
          goals={goals}
          teacherAssignments={teacherAssignments}
          defaultLessonId={plan.lessonId}
          defaultGoalId={plan.goalIds[0]}
          onClose={() => {
            setIsTaskModalOpen(false);
            setEditingIdx(null);
          }}
          onSave={(draft) => {
            if (editingIdx !== null) {
              setEditableTasks((prev) =>
                prev.map((t, i) => (i === editingIdx ? ({ ...t, ...draft } as StudyTaskItem) : t))
              );
            } else {
              const newItem: StudyTaskItem = {
                id: `stask_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                userId: currentUser.id,
                planId: plan.id,
                originPlanId: plan.id,
                lessonId: draft.lessonId || plan.lessonId || 1,
                goalId: draft.goalId || plan.goalIds[0] || '',
                goalTitle: draft.goalTitle || '',
                title: draft.title || '',
                material: draft.material || { mode: 'none', label: 'Không cần học liệu' },
                studyMethod: draft.studyMethod || '',
                estimatedMinutes: draft.estimatedMinutes || 20,
                scheduledDate: draft.scheduledDate || toLocalDateKey(new Date()),
                scheduledSession: draft.scheduledSession || 'evening',
                startTime: draft.startTime || null,
                personalDueDate: draft.personalDueDate || toLocalDateKey(new Date()),
                personalDueTime: draft.personalDueTime || '21:30',
                personalDueAt: draft.personalDueAt || new Date().toISOString(),
                teacherAssignmentId: draft.teacherAssignmentId || null,
                teacherAssignmentTitle: draft.teacherAssignmentTitle || null,
                teacherDueAt: draft.teacherDueAt || null,
                expectedProduct: draft.expectedProduct || '',
                orderIndex: editableTasks.length,
                status: 'not_started',
                artifactIds: [],
                version: 1,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              };
              setEditableTasks((prev) => [...prev, newItem]);
            }
            setIsTaskModalOpen(false);
            setEditingIdx(null);
          }}
        />
      )}
    </div>
  );
};

// ================= 4. REFLECT & CARRY-OVER MODAL =================
interface ReflectPlanModalProps {
  plan: StudyPlanItem;
  tasks: StudyTaskItem[];
  allPlans: StudyPlanItem[];
  artifacts: StudyArtifact[];
  goals: LearningGoalItem[];
  currentUser: User;
  onClose: () => void;
  onNavigateToGoalCheck: () => void;
  onSaved: () => Promise<void>;
}

export const ReflectPlanModal: React.FC<ReflectPlanModalProps> = ({
  plan,
  tasks,
  allPlans,
  artifacts,
  goals,
  currentUser,
  onClose,
  onNavigateToGoalCheck,
  onSaved,
}) => {
  const metrics = useMemo(() => computePlanProgressMetrics(tasks), [tasks]);
  const linkedGoals = goals.filter((g) => plan.goalIds.includes(g.id));
  const incompleteTasks = tasks.filter(
    (t) => t.status === 'not_started' || t.status === 'in_progress'
  );
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const [completedSummary, setCompletedSummary] = useState(
    plan.reflection?.completedSummary || ''
  );
  const [unfinishedReason, setUnfinishedReason] = useState(
    plan.reflection?.unfinishedReason || ''
  );
  const [nextPlanChange, setNextPlanChange] = useState(
    plan.reflection?.nextPlanChange || ''
  );
  const [carryIds, setCarryIds] = useState<string[]>(
    incompleteTasks.map((t) => t.id)
  );
  const [carryTargetMode, setCarryTargetMode] = useState<'new' | 'existing'>('new');
  const [targetPlanId, setTargetPlanId] = useState<string>(
    allPlans.find((p) => p.id !== plan.id && p.status !== 'archived')?.id || ''
  );
  const defWeek = useMemo(() => getDefaultWeekRange(), []);
  const [newPlanTitle, setNewPlanTitle] = useState(`${plan.title} (Kế tiếp)`);
  const [newPlanScope, setNewPlanScope] = useState<StudyPlanScope>(plan.scope);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const otherActivePlans = allPlans.filter((p) => p.id !== plan.id && p.status !== 'archived');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!completedSummary.trim() || !nextPlanChange.trim()) {
      setError('Em hãy trả lời câu hỏi về việc đã làm được và điều sẽ thay đổi ở kế hoạch tiếp theo.');
      return;
    }

    setIsSaving(true);
    try {
      await apiService.saveStudyPlanReflection(currentUser.id, plan.id, {
        completedSummary: completedSummary.trim(),
        unfinishedReason: unfinishedReason.trim(),
        nextPlanChange: nextPlanChange.trim(),
        carryOverTaskIds: carryIds,
        ...(carryIds.length > 0 && carryTargetMode === 'existing' && targetPlanId
          ? { targetPlanId }
          : carryIds.length > 0
          ? {
              createNewPlan: {
                scope: newPlanScope,
                title: newPlanTitle.trim() || `${plan.title} (Kế tiếp)`,
                lessonId: plan.lessonId,
                weekStartDate: defWeek.weekStartDate,
                weekEndDate: defWeek.weekEndDate,
              },
            }
          : {}),
      });
      await onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu phần nhìn lại kế hoạch.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl max-h-[93vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#EFF6FF] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              Nhìn lại kế hoạch &amp; Chuyển tiếp nhiệm vụ
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
              {plan.title} (v{plan.version} · {getPlanStatusLabel(plan.status)})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto flex-1 text-xs sm:text-sm">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          {/* Side-by-Side Initial vs Current Plan + Time Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="font-extrabold text-[#1E293B] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#64748B]" />
                <span>Kế hoạch ban đầu (v1)</span>
              </div>
              {plan.initialSnapshot ? (
                <>
                  <div className="text-[#475569] tabular-nums">
                    {plan.initialSnapshot.tasks.length} nhiệm vụ · Tổng dự kiến ban đầu:{' '}
                    <strong>{formatMinutesLabel(plan.initialSnapshot.totalEstimatedMinutes)}</strong>
                  </div>
                  <ul className="space-y-1 text-[11px] text-[#475569]">
                    {plan.initialSnapshot.tasks.map((st, idx) => (
                      <li key={st.taskId}>
                        {idx + 1}. {st.title} ({st.estimatedMinutes}p · {st.scheduledDate})
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-[#64748B]">Kế hoạch đang ở bản nháp, chưa chốt bản v1.</p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[#F0FDFA]/70 border border-[#99F6E4] space-y-2">
              <div className="font-extrabold text-[#0F766E] flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4" />
                <span>Thực tế thực hiện (v{plan.version})</span>
              </div>
              <div className="text-[#1E293B] tabular-nums space-y-0.5">
                <div>
                  Hoàn thành: <strong>{metrics.progressLabel}</strong> ({metrics.percent}%)
                  {metrics.stoppedCount > 0 ? ` · Đã dừng riêng: ${metrics.stoppedCount}` : ''}
                </div>
                <div>
                  Dự kiến hiện tại: <strong>{formatMinutesLabel(metrics.totalEstimatedMinutes)}</strong> · Tự báo cáo thực tế:{' '}
                  <strong>
                    {metrics.totalReportedActualMinutes > 0
                      ? formatMinutesLabel(metrics.totalReportedActualMinutes)
                      : 'Chưa ghi'}
                  </strong>
                </div>
                <div>Số lần điều chỉnh: {plan.revisions.length}</div>
              </div>
              {plan.revisions.length > 0 && (
                <div className="pt-1 border-t border-[#99F6E4] space-y-1 text-[11px] text-[#334155]">
                  {plan.revisions.map((r) => (
                    <div key={r.newVersion}>
                      • v{r.previousVersion}→v{r.newVersion}: {r.reason} ({r.changeSummary.join('; ')})
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Separate Distinction: Plan Execution vs Goal Verification */}
          <div className="p-4 rounded-2xl bg-[#FFFBEB]/70 border border-[#FDE68A] space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-extrabold text-[#92400E] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D97706]" />
                <span>Tách riêng: Mức độ thực hiện kế hoạch &amp; Kết quả mục tiêu học tập</span>
              </div>
              <button
                type="button"
                onClick={onNavigateToGoalCheck}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-white border border-[#F59E0B] text-[#92400E] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Mở kiểm chứng mục tiêu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[#78350F]">
              Hoàn thành các việc trong kế hoạch (<strong>{metrics.progressLabel}</strong>) chưa tự động đồng nghĩa mục tiêu đã đạt — em hãy đối chiếu minh chứng thực tế của từng mục tiêu:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {linkedGoals.map((g) => (
                <div key={g.id} className="p-2.5 rounded-xl bg-white border border-[#FDE68A]">
                  <div className="font-bold text-[#1E293B]">{g.title}</div>
                  <div className="text-[11px] text-[#64748B] mt-0.5">
                    Kiểm chứng mục tiêu:{' '}
                    <strong className="text-[#0F766E]">
                      {g.verificationResult?.status === 'verified_achieved'
                        ? 'Đã kiểm chứng đạt'
                        : g.verificationResult?.status === 'not_yet_verified'
                        ? 'Chưa đủ tiêu chí kiểm chứng'
                        : 'Chưa đối chiếu'}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Completed vs Remaining & Artifacts Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-1.5">
              <div className="font-bold text-[#0F766E]">Đã hoàn thành ({completedTasks.length})</div>
              {completedTasks.length === 0 ? (
                <p className="text-[#64748B]">Chưa có nhiệm vụ hoàn thành.</p>
              ) : (
                completedTasks.map((t) => (
                  <div key={t.id} className="text-[#334155]">
                    • {t.title} ({t.artifactIds.length} SP:{' '}
                    {t.artifactIds
                      .map((id) => artifacts.find((a) => a.id === id)?.title)
                      .filter(Boolean)
                      .join(', ')}
                    )
                  </div>
                ))
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-1.5">
              <div className="font-bold text-[#92400E]">Chưa xong ({incompleteTasks.length})</div>
              {incompleteTasks.length === 0 ? (
                <p className="text-[#64748B]">Không còn nhiệm vụ dang dở.</p>
              ) : (
                incompleteTasks.map((t) => (
                  <div key={t.id} className="text-[#475569]">
                    • {t.title} ({t.scheduledDate})
                  </div>
                ))
              )}
              {(plan.transferredOutTasks || []).length > 0 && (
                <div className="pt-1 border-t border-[#E2E8F0] text-[11px] text-[#2563EB]">
                  Đã chuyển sang kế hoạch sau: {plan.transferredOutTasks!.map((m) => m.title).join(', ')}
                </div>
              )}
            </div>
          </div>

          {/* 3 Reflection Questions */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-extrabold text-[#1E293B] mb-1">
                1. Em đã làm được những việc nào theo kế hoạch? *
              </label>
              <textarea
                rows={2}
                value={completedSummary}
                onChange={(e) => setCompletedSummary(e.target.value)}
                placeholder="Nêu ngắn gọn những việc đã làm được và sản phẩm cụ thể..."
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#1E293B] mb-1">
                2. Việc nào chưa làm được và vì sao?
              </label>
              <textarea
                rows={2}
                value={unfinishedReason}
                onChange={(e) => setUnfinishedReason(e.target.value)}
                placeholder="Ghi rõ lí do khách quan/chủ quan nếu còn việc chưa xong hoặc quá hạn..."
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#1E293B] mb-1">
                3. Ở lần lập kế hoạch tiếp theo, em cần giữ hoặc thay đổi điều gì? *
              </label>
              <textarea
                rows={2}
                value={nextPlanChange}
                onChange={(e) => setNextPlanChange(e.target.value)}
                placeholder="Ví dụ: Chia nhỏ bài tập lớn thành 2 buổi 20 phút thay vì dồn một buổi..."
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Carry-Over Incomplete Tasks (Preserves same task.id) */}
          {incompleteTasks.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#EFF6FF]/70 border border-[#BFDBFE] space-y-3 text-xs">
              <div className="font-extrabold text-[#1D4ED8]">
                Chuyển các việc chưa hoàn thành sang kế hoạch tiếp theo (giữ nguyên mã nhiệm vụ, không nhân bản tiến độ)
              </div>
              <div className="space-y-1.5">
                {incompleteTasks.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={carryIds.includes(t.id)}
                      onChange={() =>
                        setCarryIds((prev) =>
                          prev.includes(t.id) ? prev.filter((id) => id !== t.id) : [...prev, t.id]
                        )
                      }
                    />
                    <span className="font-semibold text-[#1E293B]">{t.title}</span>
                  </label>
                ))}
              </div>

              {carryIds.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#BFDBFE]">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCarryTargetMode('new')}
                      className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                        carryTargetMode === 'new'
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white text-[#475569] border-[#E2E8F0]'
                      }`}
                    >
                      Tạo kế hoạch mới để chuyển vào
                    </button>
                    {otherActivePlans.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setCarryTargetMode('existing')}
                        className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                          carryTargetMode === 'existing'
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'bg-white text-[#475569] border-[#E2E8F0]'
                        }`}
                      >
                        Chuyển vào kế hoạch đang có
                      </button>
                    )}
                  </div>

                  {carryTargetMode === 'new' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={newPlanTitle}
                        onChange={(e) => setNewPlanTitle(e.target.value)}
                        className="sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#BFDBFE]"
                        placeholder="Tên kế hoạch tiếp theo..."
                      />
                      <select
                        value={newPlanScope}
                        onChange={(e) => setNewPlanScope(e.target.value as StudyPlanScope)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#BFDBFE]"
                      >
                        <option value="lesson">Theo bài học</option>
                        <option value="week">Theo tuần</option>
                      </select>
                    </div>
                  ) : (
                    <select
                      value={targetPlanId}
                      onChange={(e) => setTargetPlanId(e.target.value)}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#BFDBFE]"
                    >
                      {otherActivePlans.map((op) => (
                        <option key={op.id} value={op.id}>
                          {op.title} ({getPlanStatusLabel(op.status)})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#64748B] text-xs font-bold cursor-pointer"
            >
              Đóng
            </button>
            <button
              id="btn-save-reflection"
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu nhìn lại & cập nhật kế hoạch'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
