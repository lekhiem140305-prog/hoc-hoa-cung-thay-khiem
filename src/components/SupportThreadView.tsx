import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  CornerUpLeft,
  Edit3,
  ExternalLink,
  History,
  Link2,
  Paperclip,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  SupportAttachment,
  SupportLinkedResource,
  SupportMessage,
  SupportThread,
  SupportThreadEvent,
  SupportUploadConfig,
  User,
} from '../types';
import { apiService } from '../services/api';
import { LESSON_DETAILS } from '../data/lessonDetails';
import {
  DEFAULT_SUPPORT_UPLOAD_CONFIG,
  getSupportStatusMeta,
  StagedSupportFile,
  SupportAttachmentGallery,
  SupportAttachmentPicker,
  validateClientSupportFile,
} from './SupportAttachmentControls';
import { UserAvatar } from './UserAvatar';

interface SupportThreadViewProps {
  threadId: string;
  currentUser: User;
  onBack?: () => void;
  backLabel?: string;
  onThreadUpdated?: (thread: SupportThread) => void;
  onOpenAppResource?: (lessonId: number, tab?: 'theory' | 'experiments' | 'quiz') => void;
  liveTick?: number;
}

function formatDateTimeVi(iso?: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return String(iso);
  }
}

export const SupportThreadView: React.FC<SupportThreadViewProps> = ({
  threadId,
  currentUser,
  onBack,
  backLabel = 'Quay lại',
  onThreadUpdated,
  onOpenAppResource,
  liveTick = 0,
}) => {
  const isTeacher = currentUser.role === 'admin';
  const [thread, setThread] = useState<SupportThread | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [attachments, setAttachments] = useState<SupportAttachment[]>([]);
  const [events, setEvents] = useState<SupportThreadEvent[]>([]);
  const [uploadConfig, setUploadConfig] = useState<SupportUploadConfig>(DEFAULT_SUPPORT_UPLOAD_CONFIG);
  const [linkableWorks, setLinkableWorks] = useState<SupportLinkedResource[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Composer state
  const draftKey = `reply_${threadId}`;
  const [draftText, setDraftText] = useState('');
  const [hadDraftFileNotice, setHadDraftFileNotice] = useState(false);
  const [quotedMsg, setQuotedMsg] = useState<SupportMessage | null>(null);
  const [stagedFiles, setStagedFiles] = useState<StagedSupportFile[]>([]);
  const [selectedResources, setSelectedResources] = useState<SupportLinkedResource[]>([]);
  const [showAttachPanel, setShowAttachPanel] = useState(false);
  const [showResourcePicker, setShowResourcePicker] = useState(false);
  const [teacherLessonPick, setTeacherLessonPick] = useState<number>(15);
  const [teacherTabPick, setTeacherTabPick] = useState<'theory' | 'experiments' | 'quiz'>('theory');

  const [fileError, setFileError] = useState<string | null>(null);
  const [sendState, setSendState] = useState<'idle' | 'uploading' | 'sending' | 'sent' | 'error'>('idle');
  const [sendError, setSendError] = useState<string | null>(null);
  const [pendingClientReqId, setPendingClientReqId] = useState<string | null>(null);
  const sendLockRef = useRef(false);

  // Edit own message state
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<Record<string, boolean>>({});

  // Resolve ("Em đã hiểu") state
  const [showResolveBox, setShowResolveBox] = useState(false);
  const [resolveNote, setResolveNote] = useState('');
  const [resolveLinkedWorkId, setResolveLinkedWorkId] = useState('');
  const [resolveBusy, setResolveBusy] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);

  // Timeline & scroll preservation state
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const prevMessageCountRef = useRef(0);
  const [hasNewMessageBelow, setHasNewMessageBelow] = useState(false);
  const [showActivityLog, setShowActivityLog] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );

  // Track online/offline status
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Load saved text draft per thread
  useEffect(() => {
    const saved = apiService.loadSupportDraft<{
      text?: string;
      hadPendingFiles?: boolean;
    }>(currentUser.id, draftKey);
    if (saved) {
      if (saved.text) setDraftText(saved.text);
      if (saved.hadPendingFiles) setHadDraftFileNotice(true);
    } else {
      setDraftText('');
      setHadDraftFileNotice(false);
    }
    setQuotedMsg(null);
    setSelectedResources([]);
    setShowResolveBox(false);
    setResolveNote('');
    setPendingClientReqId(null);
    setSendError(null);
    setSendState('idle');
    prevMessageCountRef.current = 0;
    isNearBottomRef.current = true;
    setHasNewMessageBelow(false);
  }, [currentUser.id, draftKey]);

  // Persist draft automatically
  useEffect(() => {
    const hasPendingLocalFiles = stagedFiles.some((f) => f.status !== 'uploaded');
    if (draftText.trim() || hasPendingLocalFiles) {
      apiService.saveSupportDraft(currentUser.id, draftKey, {
        text: draftText,
        hadPendingFiles: hasPendingLocalFiles,
      });
    } else {
      apiService.clearSupportDraft(currentUser.id, draftKey);
    }
  }, [currentUser.id, draftKey, draftText, stagedFiles]);

  // Revoke object URLs on unmount
  const stagedFilesRef = useRef<StagedSupportFile[]>([]);
  stagedFilesRef.current = stagedFiles;
  useEffect(() => {
    return () => {
      for (const f of stagedFilesRef.current) {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      }
    };
  }, [threadId]);

  const loadThread = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setLoadError(null);
    try {
      const [detail, cfg] = await Promise.all([
        apiService.getSupportThreadDetail(currentUser.id, threadId),
        apiService.getSupportUploadConfig(),
      ]);
      setThread(detail.thread);
      setMessages(detail.messages);
      setAttachments(detail.attachments);
      setEvents(detail.events || []);
      setUploadConfig(cfg);
      if (detail.thread.contextLessonId) {
        setTeacherLessonPick(detail.thread.contextLessonId);
      }
      onThreadUpdated?.(detail.thread);

      const targetStudentId =
        currentUser.role === 'admin' ? detail.thread.studentId : currentUser.id;
      apiService
        .getSupportLinkableWorks(currentUser.id, targetStudentId)
        .then(setLinkableWorks)
        .catch(() => setLinkableWorks([]));
    } catch (err: any) {
      setLoadError(err?.message || 'Không thể tải nội dung trao đổi.');
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadThread(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId, currentUser.id]);

  // Real-time refresh when WebSocket event arrives
  useEffect(() => {
    if (liveTick > 0) {
      void loadThread(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveTick]);

  // Scroll preservation when new messages arrive
  useEffect(() => {
    const el = timelineRef.current;
    const prevCount = prevMessageCountRef.current;
    const nextCount = messages.length;
    prevMessageCountRef.current = nextCount;

    if (!el || nextCount === 0) return;
    if (prevCount === 0 || isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
      setHasNewMessageBelow(false);
    } else if (nextCount > prevCount) {
      setHasNewMessageBelow(true);
    }
  }, [messages.length]);

  const handleTimelineScroll = () => {
    const el = timelineRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 80;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) {
      setHasNewMessageBelow(false);
    }
  };

  const scrollToBottom = () => {
    const el = timelineRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    isNearBottomRef.current = true;
    setHasNewMessageBelow(false);
  };

  const attachmentsById = useMemo(() => {
    const map: Record<string, SupportAttachment> = {};
    for (const a of attachments) map[a.id] = a;
    return map;
  }, [attachments]);

  const handleAddFiles = (filesInput: FileList | File[]) => {
    setFileError(null);
    const incoming = Array.from(filesInput);
    const remainingSlots = uploadConfig.maxFilesPerMessage - stagedFiles.length;
    if (remainingSlots <= 0) {
      setFileError(`Mỗi tin nhắn chỉ đính kèm tối đa ${uploadConfig.maxFilesPerMessage} tệp.`);
      return;
    }

    const accepted: StagedSupportFile[] = [];
    for (const file of incoming.slice(0, remainingSlots)) {
      const check = validateClientSupportFile(file, uploadConfig);
      if ('error' in check) {
        setFileError(check.error);
        continue;
      }
      accepted.push({
        localId: `staged_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        file,
        kind: check.kind,
        previewUrl: check.kind === 'image' ? URL.createObjectURL(file) : undefined,
        status: 'queued',
        progress: 0,
      });
    }

    if (incoming.length > remainingSlots) {
      setFileError(
        `Đã đạt giới hạn tối đa ${uploadConfig.maxFilesPerMessage} tệp cho mỗi tin nhắn.`
      );
    }
    if (accepted.length > 0) {
      setStagedFiles((prev) => [...prev, ...accepted]);
      setShowAttachPanel(true);
    }
  };

  const handleRemoveStagedFile = (localId: string) => {
    setStagedFiles((prev) => {
      const target = prev.find((f) => f.localId === localId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.localId !== localId);
    });
    setFileError(null);
  };

  const uploadSingleStagedFile = async (localId: string): Promise<SupportAttachment> => {
    const current = stagedFilesRef.current.find((f) => f.localId === localId);
    if (!current) throw new Error('Tệp không còn trong danh sách.');
    if (current.status === 'uploaded' && current.uploadedAttachment) {
      return current.uploadedAttachment;
    }

    setStagedFiles((prev) =>
      prev.map((f) =>
        f.localId === localId ? { ...f, status: 'uploading', progress: 5, error: undefined } : f
      )
    );

    try {
      const uploaded = await apiService.uploadSupportAttachment(currentUser.id, current.file, {
        threadId,
        onProgress: (pct) => {
          setStagedFiles((prev) =>
            prev.map((f) => (f.localId === localId ? { ...f, progress: pct } : f))
          );
        },
      });
      setStagedFiles((prev) =>
        prev.map((f) =>
          f.localId === localId
            ? { ...f, status: 'uploaded', progress: 100, uploadedAttachment: uploaded, error: undefined }
            : f
        )
      );
      return uploaded;
    } catch (err: any) {
      const msg = err?.message || 'Tải tệp thất bại.';
      setStagedFiles((prev) =>
        prev.map((f) => (f.localId === localId ? { ...f, status: 'error', error: msg } : f))
      );
      throw new Error(msg);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (sendLockRef.current) return;

    const cleanText = draftText.trim();
    if (!cleanText && stagedFiles.length === 0 && selectedResources.length === 0) {
      setSendError('Vui lòng nhập nội dung tin nhắn hoặc chọn tệp / tài nguyên đính kèm.');
      return;
    }
    if (!isOnline) {
      setSendError('Hiện đang mất kết nối mạng. Bản nháp văn bản của bạn vẫn được giữ nguyên.');
      return;
    }

    sendLockRef.current = true;
    setSendError(null);
    const reqId =
      pendingClientReqId || `supreq_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    setPendingClientReqId(reqId);

    try {
      // Step 1: Upload ALL staged files first — never send message with missing files
      const uploadedAttachmentIds: string[] = [];
      if (stagedFiles.length > 0) {
        setSendState('uploading');
        for (const item of stagedFiles) {
          const att = await uploadSingleStagedFile(item.localId);
          uploadedAttachmentIds.push(att.id);
        }
      }

      // Step 2: Post message atomically with all uploaded attachmentIds
      setSendState('sending');
      const res = await apiService.postSupportMessage(currentUser.id, threadId, {
        content: cleanText,
        quotedMessageId: quotedMsg?.id || null,
        attachmentIds: uploadedAttachmentIds,
        linkedResources: selectedResources,
        clientRequestId: reqId,
      });

      // Success: clear draft & staged files
      for (const f of stagedFilesRef.current) {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      }
      setStagedFiles([]);
      setDraftText('');
      setHadDraftFileNotice(false);
      setQuotedMsg(null);
      setSelectedResources([]);
      setShowAttachPanel(false);
      setShowResourcePicker(false);
      setPendingClientReqId(null);
      apiService.clearSupportDraft(currentUser.id, draftKey);

      setThread(res.thread);
      setMessages((prev) =>
        prev.some((m) => m.id === res.message.id) ? prev : [...prev, res.message]
      );
      if (res.attachments?.length) {
        setAttachments((prev) => {
          const ids = new Set(prev.map((a) => a.id));
          return [...prev, ...res.attachments.filter((a) => !ids.has(a.id))];
        });
      }
      onThreadUpdated?.(res.thread);
      setSendState('sent');
      isNearBottomRef.current = true;
      setTimeout(() => {
        if (timelineRef.current) {
          timelineRef.current.scrollTop = timelineRef.current.scrollHeight;
        }
      }, 40);
      setTimeout(() => setSendState((s) => (s === 'sent' ? 'idle' : s)), 2500);
    } catch (err: any) {
      setSendState('error');
      setSendError(
        err?.message ||
          'Gửi tin nhắn thất bại. Nội dung và tệp bạn đã chọn vẫn được giữ nguyên để thử lại.'
      );
    } finally {
      sendLockRef.current = false;
    }
  };

  const handleSaveEdit = async (messageId: string) => {
    if (!editingText.trim()) return;
    setEditSaving(true);
    try {
      const res = await apiService.editSupportMessage(currentUser.id, messageId, editingText.trim());
      setMessages((prev) => prev.map((m) => (m.id === messageId ? res.message : m)));
      setThread(res.thread);
      setEditingMsgId(null);
      setEditingText('');
      onThreadUpdated?.(res.thread);
    } catch (err: any) {
      setSendError(err?.message || 'Không thể lưu chỉnh sửa.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleConfirmResolved = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveNote.trim()) {
      setResolveError('Em hãy ghi ngắn điều em đã hiểu thêm hoặc phần đã sửa được nhé.');
      return;
    }
    setResolveBusy(true);
    setResolveError(null);
    try {
      const pickedWork = linkableWorks.find((w) => w.referenceId === resolveLinkedWorkId) || null;
      const res = await apiService.resolveSupportThread(currentUser.id, threadId, {
        resolutionNote: resolveNote.trim(),
        linkedWork: pickedWork,
      });
      setThread(res.thread);
      setMessages((prev) =>
        prev.some((m) => m.id === res.message.id) ? prev : [...prev, res.message]
      );
      setShowResolveBox(false);
      setResolveNote('');
      setResolveLinkedWorkId('');
      onThreadUpdated?.(res.thread);
    } catch (err: any) {
      setResolveError(err?.message || 'Không thể xác nhận đã hiểu.');
    } finally {
      setResolveBusy(false);
    }
  };

  const handleAddAppLessonResource = () => {
    const lesson = LESSON_DETAILS[teacherLessonPick];
    if (!lesson) return;
    const tabLabel =
      teacherTabPick === 'experiments'
        ? 'Thí nghiệm & Khám phá'
        : teacherTabPick === 'quiz'
        ? 'Kiểm tra 10 câu'
        : 'Kiến thức cốt lõi';
    const resource: SupportLinkedResource = {
      type: 'lesson',
      referenceId: `lesson_${lesson.id}_${teacherTabPick}`,
      lessonId: lesson.id,
      lessonTab: teacherTabPick,
      title: `Bài ${lesson.lessonNumber}: ${lesson.title} (${tabLabel})`,
      summary: 'Mở trực tiếp mục học liệu gợi ý từ giáo viên',
    };
    setSelectedResources((prev) =>
      prev.some((r) => r.referenceId === resource.referenceId) ? prev : [...prev, resource]
    );
  };

  const handleToggleStudentWorkResource = (work: SupportLinkedResource) => {
    setSelectedResources((prev) =>
      prev.some((r) => r.referenceId === work.referenceId)
        ? prev.filter((r) => r.referenceId !== work.referenceId)
        : [...prev, work]
    );
  };

  if (isLoading && !thread) {
    return (
      <div className="p-8 text-center text-sm text-[#64748B]">
        Đang tải nội dung trao đổi với giáo viên...
      </div>
    );
  }

  if (loadError && !thread) {
    return (
      <div className="p-6 text-center space-y-3">
        <div className="text-sm font-bold text-rose-700">{loadError}</div>
        <div className="flex justify-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#1E293B] cursor-pointer"
            >
              {backLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadThread(false)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (!thread) return null;

  const statusMeta = getSupportStatusMeta(thread.status);

  return (
    <div className="flex flex-col h-full min-h-0 bg-white">
      {/* A. HEADER */}
      <header className="px-4 sm:px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] space-y-2.5 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] text-xs font-bold text-[#1E293B] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>{backLabel}</span>
              </button>
            )}
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
              Trao đổi với giáo viên
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-xl text-xs font-bold border whitespace-nowrap ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
            <button
              type="button"
              onClick={() => setShowActivityLog((v) => !v)}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-[11px] font-bold text-[#64748B] hover:text-[#1E293B] inline-flex items-center gap-1 cursor-pointer"
            >
              <History className="w-3 h-3" />
              <span>Lịch sử ({events.length})</span>
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B] leading-snug">
            {thread.title}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B]">
            <span className="font-semibold text-[#1E293B]">{thread.contextLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              Học sinh: <strong className="text-[#1E293B]">{thread.studentName}</strong> ({thread.studentClassName})
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Gửi lúc {formatDateTimeVi(thread.createdAt)}</span>
          </div>

          {/* Read receipts explicitly separate from "Đã hiểu" */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B] tabular-nums">
            <span>
              Trạng thái đọc của GV:{' '}
              <strong className="text-[#1E293B]">
                {thread.teacherLastReadAt
                  ? `Đã đọc (${formatDateTimeVi(thread.teacherLastReadAt)})`
                  : 'Chưa đọc'}
              </strong>
            </span>
            {thread.studentLastReadAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Học sinh mở xem gần nhất: {formatDateTimeVi(thread.studentLastReadAt)} (tách riêng với xác nhận đã hiểu)
                </span>
              </>
            )}
          </div>
        </div>

        {/* Initial context summary card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
          <div className="p-3 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="font-bold text-[#1D4ED8] mb-0.5">Phần em đang vướng mắc</div>
            <p className="text-[#1E293B] whitespace-pre-wrap leading-relaxed">{thread.whatIsStuck}</p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="font-bold text-[#0F766E] mb-0.5">Em đã đọc / làm / thử trước</div>
            <p className="text-[#1E293B] whitespace-pre-wrap leading-relaxed">
              {thread.triedMode === 'not_sure_where_to_start'
                ? 'Em chưa biết bắt đầu từ đâu'
                : thread.whatTried}
            </p>
            {thread.linkedInitialWork && (
              <div className="mt-1.5 pt-1.5 border-t border-[#F1F5F9] text-[11px] font-bold text-[#2563EB]">
                Bài làm gắn kèm: {thread.linkedInitialWork.title}
                {thread.linkedInitialWork.summary ? ` (${thread.linkedInitialWork.summary})` : ''}
              </div>
            )}
          </div>
        </div>

        {showActivityLog && events.length > 0 && (
          <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] space-y-1 max-h-36 overflow-y-auto text-[11px]">
            <div className="font-extrabold text-[#1E293B] mb-1">Nhật ký trao đổi (dữ liệu thực)</div>
            {events.map((ev) => (
              <div key={ev.id} className="text-[#475569] flex items-center justify-between gap-2">
                <span>• {ev.summary}</span>
                <span className="text-[#94A3B8] tabular-nums shrink-0">
                  {formatDateTimeVi(ev.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* B. MESSAGE TIMELINE */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={timelineRef}
          onScroll={handleTimelineScroll}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F5F8FF]/55"
        >
          {messages.map((msg) => {
            const isMine = msg.senderId === currentUser.id;
            const isTeacherMsg = msg.senderRole === 'admin';
            const msgAtts = msg.attachmentIds
              .map((id) => attachmentsById[id])
              .filter(Boolean);
            const isEditing = editingMsgId === msg.id;
            const historyExpanded = expandedHistoryIds[msg.id] ?? false;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[82%] rounded-2xl p-3.5 sm:p-4 border space-y-2 shadow-2xs ${
                    isTeacherMsg
                      ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#1E293B]'
                      : isMine
                      ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E293B]'
                      : 'bg-white border-[#E2E8F0] text-[#1E293B]'
                  }`}
                >
                  {/* Sender Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <UserAvatar
                        fullName={msg.senderName}
                        role={msg.senderRole}
                        avatarUrl={
                          isMine ? currentUser.avatarUrl || msg.senderAvatarUrl : msg.senderAvatarUrl
                        }
                        avatarConfig={
                          isMine
                            ? currentUser.avatarConfig || msg.senderAvatarConfig
                            : msg.senderAvatarConfig
                        }
                        teacherStatus={
                          isMine && isTeacher
                            ? currentUser.teacherStatus || msg.senderTeacherStatus
                            : msg.senderTeacherStatus
                        }
                        size="xs"
                      />
                      <span
                        className={`font-extrabold ${
                          isTeacherMsg ? 'text-[#0F766E]' : 'text-[#1D4ED8]'
                        }`}
                      >
                        {msg.senderName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          isTeacherMsg
                            ? 'bg-white text-[#0F766E] border-[#99F6E4]'
                            : 'bg-white text-[#1D4ED8] border-[#BFDBFE]'
                        }`}
                      >
                        {isTeacherMsg ? 'Giáo viên' : 'Học sinh'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-[#64748B] tabular-nums">
                      {msg.editedAt && <span className="italic">Đã chỉnh sửa</span>}
                      <span>{formatDateTimeVi(msg.createdAt)}</span>
                    </div>
                  </div>

                  {/* Single-level Quoted Reply */}
                  {msg.quotedPreview && (
                    <div className="p-2.5 rounded-xl bg-white/90 border border-[#CBD5E1] text-xs space-y-0.5">
                      <div className="font-bold text-[#475569] flex items-center gap-1">
                        <CornerUpLeft className="w-3 h-3" />
                        <span>Trả lời {msg.quotedPreview.senderName}</span>
                      </div>
                      <p className="text-[#64748B] line-clamp-2">{msg.quotedPreview.excerpt}</p>
                    </div>
                  )}

                  {/* Message Body or Inline Edit */}
                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#93C5FD] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <div className="text-[11px] text-[#64748B]">
                        Lưu ý: Lịch sử nội dung trước khi chỉnh sửa vẫn được lưu lại để phục vụ theo dõi học tập.
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={editSaving}
                          onClick={() => void handleSaveEdit(msg.id)}
                          className="min-h-[34px] px-3 py-1 rounded-lg bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
                        >
                          {editSaving ? 'Đang lưu...' : 'Lưu chỉnh sửa'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMsgId(null);
                            setEditingText('');
                          }}
                          className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs font-bold text-[#64748B] cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    msg.content && (
                      <div className="text-xs sm:text-sm text-[#1E293B] whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </div>
                    )
                  )}

                  {/* Attachments (Images + Word Download) */}
                  {msgAtts.length > 0 && (
                    <SupportAttachmentGallery attachments={msgAtts} actorId={currentUser.id} />
                  )}

                  {/* Linked App Resources / Submissions */}
                  {msg.linkedResources && msg.linkedResources.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {msg.linkedResources.map((res, idx) => (
                        <div
                          key={`${res.referenceId}_${idx}`}
                          className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#1D4ED8] flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{res.title}</span>
                            </div>
                            {res.summary && (
                              <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                                {res.summary}
                              </div>
                            )}
                          </div>
                          {res.lessonId && onOpenAppResource && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenAppResource(res.lessonId!, res.lessonTab || 'theory')
                              }
                              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Mở bài</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Message Actions: Reply & Edit / Edit History */}
                  <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-200/60 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setQuotedMsg(msg)}
                      className="font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CornerUpLeft className="w-3 h-3" />
                      <span>Trả lời</span>
                    </button>

                    {isMine && !isEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMsgId(msg.id);
                          setEditingText(msg.content);
                        }}
                        className="font-bold text-[#64748B] hover:text-[#1E293B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Chỉnh sửa</span>
                      </button>
                    )}

                    {msg.editHistory && msg.editHistory.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedHistoryIds((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        className="font-bold text-[#92400E] hover:underline cursor-pointer"
                      >
                        {historyExpanded
                          ? 'Ẩn lịch sử sửa'
                          : `Xem lịch sử sửa (${msg.editHistory.length})`}
                      </button>
                    )}
                  </div>

                  {historyExpanded && msg.editHistory && msg.editHistory.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-white border border-[#FDE68A] space-y-1.5 text-[11px]">
                      <div className="font-bold text-[#92400E]">Các phiên bản trước khi sửa:</div>
                      {msg.editHistory.map((h, i) => (
                        <div key={i} className="text-[#475569] border-t border-slate-100 pt-1">
                          <div className="text-[10px] text-[#94A3B8] tabular-nums">
                            Lưu trước khi sửa lúc {formatDateTimeVi(h.editedAt)}:
                          </div>
                          <div className="whitespace-pre-wrap">{h.previousContent}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Student Resolution Confirmation Banner / Trigger */}
          {!isTeacher && thread.status !== 'resolved_by_student' && (
            <div className="p-4 rounded-2xl bg-white border border-[#99F6E4] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs text-[#1E293B]">
                  <span className="font-extrabold text-[#0F766E]">Sau khi xem phản hồi của giáo viên:</span>{' '}
                  Nếu đã rõ cách làm, em hãy xác nhận để hoàn tất luồng trao đổi này. Nếu còn vướng mắc, em có thể tiếp tục nhắn bên dưới.
                </div>
                <button
                  type="button"
                  onClick={() => setShowResolveBox((v) => !v)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Em đã hiểu và có thể tiếp tục</span>
                </button>
              </div>

              {showResolveBox && (
                <form
                  onSubmit={handleConfirmResolved}
                  className="pt-3 border-t border-[#E2E8F0] space-y-2.5"
                >
                  <label className="block text-xs font-bold text-[#1E293B]">
                    Em đã hiểu thêm hoặc sửa được điều gì? *
                  </label>
                  <textarea
                    rows={2}
                    value={resolveNote}
                    onChange={(e) => setResolveNote(e.target.value)}
                    placeholder="Ví dụ: Em đã hiểu cách áp dụng quy tắc Markovnikov khi cộng HBr vào propene và đã làm lại bài..."
                    className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />

                  {linkableWorks.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                        Gắn bài làm / ghi chú đã sửa (không bắt buộc)
                      </label>
                      <select
                        value={resolveLinkedWorkId}
                        onChange={(e) => setResolveLinkedWorkId(e.target.value)}
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#1E293B]"
                      >
                        <option value="">-- Không gắn thêm --</option>
                        {linkableWorks.map((w) => (
                          <option key={w.referenceId} value={w.referenceId}>
                            {w.title} ({w.summary})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {resolveError && (
                    <div className="text-xs font-semibold text-rose-700">{resolveError}</div>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowResolveBox(false)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-bold text-[#64748B] cursor-pointer"
                    >
                      Để sau
                    </button>
                    <button
                      type="submit"
                      disabled={resolveBusy}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {resolveBusy ? 'Đang ghi nhận...' : 'Xác nhận đã hiểu'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {thread.status === 'resolved_by_student' && (
            <div className="p-3.5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-xs text-[#0F766E] space-y-1">
              <div className="font-extrabold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Học sinh đã xác nhận hiểu bài lúc {formatDateTimeVi(thread.resolvedAt)}
                </span>
              </div>
              {thread.studentResolutionNote && (
                <p className="text-[#1E293B]">
                  <strong>Nội dung đã rút ra:</strong> {thread.studentResolutionNote}
                </p>
              )}
              {!isTeacher && (
                <p className="text-[11px] text-[#475569]">
                  Nếu gặp lại vướng mắc mới ở phần này, em chỉ cần gửi tin nhắn tiếp — luồng trao đổi sẽ tự động chuyển sang trạng thái &ldquo;Đã mở lại&rdquo;.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Scroll to newest message pill when user scrolled up reading history */}
        {hasNewMessageBelow && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
            <button
              type="button"
              onClick={scrollToBottom}
              className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Có tin nhắn mới</span>
            </button>
          </div>
        )}
      </div>

      {/* C. COMPOSER */}
      <form
        onSubmit={handleSend}
        className="px-4 sm:px-6 py-3.5 border-t border-[#E2E8F0] bg-white space-y-2.5 shrink-0"
      >
        {!isOnline && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              Đang mất kết nối mạng. Văn bản đang soạn đã được lưu nháp tự động trên thiết bị.
            </span>
          </div>
        )}

        {hadDraftFileNotice && (
          <div className="p-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs flex items-center justify-between gap-2">
            <span>
              Đã khôi phục nội dung nháp trước khi tải lại trang. Nếu trước đó có tệp chưa gửi, vui lòng chọn lại tệp để đính kèm.
            </span>
            <button
              type="button"
              onClick={() => setHadDraftFileNotice(false)}
              className="text-[#1D4ED8] font-bold cursor-pointer shrink-0"
            >
              Đã rõ
            </button>
          </div>
        )}

        {isTeacher && (
          <div className="p-2.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs text-[#0F766E] flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Thầy/cô có thể chỉ ra điểm cần xem lại, gợi ý bước tiếp theo hoặc giao một câu tương tự để học sinh tự kiểm tra.
            </span>
          </div>
        )}

        {quotedMsg && (
          <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] flex items-start justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="font-bold text-[#2563EB] flex items-center gap-1">
                <CornerUpLeft className="w-3.5 h-3.5" />
                <span>Đang trả lời tin nhắn của {quotedMsg.senderName}</span>
              </div>
              <div className="text-[#64748B] truncate">
                {quotedMsg.content || '[Tệp đính kèm]'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setQuotedMsg(null)}
              aria-label="Hủy trích dẫn trả lời"
              className="p-1 rounded-lg hover:bg-slate-200 text-[#64748B] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {selectedResources.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedResources.map((r) => (
              <div
                key={r.referenceId}
                className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-bold text-[#1D4ED8] inline-flex items-center gap-1.5"
              >
                <Link2 className="w-3 h-3" />
                <span className="truncate max-w-[220px]">{r.title}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedResources((prev) =>
                      prev.filter((item) => item.referenceId !== r.referenceId)
                    )
                  }
                  className="hover:text-rose-600 cursor-pointer"
                  aria-label="Bỏ liên kết"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {showAttachPanel && (
          <SupportAttachmentPicker
            stagedFiles={stagedFiles}
            onAddFiles={handleAddFiles}
            onRemoveFile={handleRemoveStagedFile}
            onRetryFile={(id) => void uploadSingleStagedFile(id)}
            config={uploadConfig}
            errorMsg={fileError}
            disabled={sendState === 'uploading' || sendState === 'sending'}
            compact
          />
        )}

        {showResourcePicker && (
          <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#1E293B]">
                {isTeacher
                  ? 'Gắn bài học / mục cần xem lại trong app'
                  : 'Đính kèm bài làm / ghi chú đã lưu của em'}
              </span>
              <button
                type="button"
                onClick={() => setShowResourcePicker(false)}
                className="text-[#64748B] hover:text-[#1E293B] font-bold cursor-pointer"
              >
                Đóng
              </button>
            </div>

            {isTeacher ? (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={teacherLessonPick}
                  onChange={(e) => setTeacherLessonPick(Number(e.target.value))}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#1E293B] flex-1 min-w-[200px]"
                >
                  {Object.values(LESSON_DETAILS).map((l) => (
                    <option key={l.id} value={l.id}>
                      Bài {l.lessonNumber}: {l.title}
                    </option>
                  ))}
                </select>
                <select
                  value={teacherTabPick}
                  onChange={(e) => setTeacherTabPick(e.target.value as any)}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#1E293B]"
                >
                  <option value="theory">Kiến thức cốt lõi</option>
                  <option value="experiments">Thí nghiệm &amp; Khám phá</option>
                  <option value="quiz">Kiểm tra 10 câu</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddAppLessonResource}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#2563EB] text-white font-bold cursor-pointer"
                >
                  Gắn vào phản hồi
                </button>
              </div>
            ) : linkableWorks.length === 0 ? (
              <p className="text-[#64748B]">
                Chưa có bài làm hoặc ghi chú tự học nào được lưu trong tài khoản.
              </p>
            ) : (
              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {linkableWorks.map((work) => {
                  const chosen = selectedResources.some(
                    (r) => r.referenceId === work.referenceId
                  );
                  return (
                    <button
                      key={work.referenceId}
                      type="button"
                      onClick={() => handleToggleStudentWorkResource(work)}
                      className={`w-full text-left p-2 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        chosen
                          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                          : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate">{work.title}</div>
                        {work.summary && (
                          <div className="text-[11px] text-[#64748B] truncate">{work.summary}</div>
                        )}
                      </div>
                      <span className="text-[11px] font-bold shrink-0">
                        {chosen ? '✓ Đã chọn' : 'Chọn'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {sendError && (
          <div
            role="alert"
            className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start justify-between gap-2"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{sendError}</span>
            </div>
            <button
              type="button"
              onClick={() => void handleSend()}
              className="font-bold text-rose-700 underline shrink-0 cursor-pointer inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Thử lại</span>
            </button>
          </div>
        )}

        {/* Composer Input Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
          <textarea
            rows={2}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            placeholder={
              isTeacher
                ? 'Nhập phản hồi, gợi ý hướng giải hoặc bước cần xem lại cho học sinh...'
                : 'Nhập câu hỏi tiếp theo hoặc gửi bài đã sửa để thầy/cô xem...'
            }
            className="flex-1 min-h-[52px] max-h-40 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB] resize-y"
          />

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAttachPanel((v) => !v)}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                showAttachPanel || stagedFiles.length > 0
                  ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]'
                  : 'bg-white border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
              }`}
              title="Đính kèm ảnh hoặc file Word"
            >
              <Paperclip className="w-4 h-4" />
              <span>
                Đính kèm{stagedFiles.length > 0 ? ` (${stagedFiles.length})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowResourcePicker((v) => !v)}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                showResourcePicker || selectedResources.length > 0
                  ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                  : 'bg-white border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
              }`}
              title={isTeacher ? 'Gắn bài học gợi ý' : 'Đính kèm bài làm / ghi chú'}
            >
              <Link2 className="w-4 h-4" />
              <span className="hidden md:inline">
                {isTeacher ? 'Học liệu' : 'Bài làm'}
              </span>
            </button>

            <button
              type="submit"
              disabled={sendState === 'uploading' || sendState === 'sending'}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>
                {sendState === 'uploading'
                  ? 'Đang tải tệp...'
                  : sendState === 'sending'
                  ? 'Đang gửi...'
                  : 'Gửi'}
              </span>
            </button>
          </div>
        </div>

        {/* Send Status Bar */}
        {sendState !== 'idle' && (
          <div className="flex items-center gap-2 text-[11px] font-bold">
            {sendState === 'uploading' && (
              <span className="text-[#2563EB] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                Đang tải tệp đính kèm lên máy chủ...
              </span>
            )}
            {sendState === 'sending' && (
              <span className="text-[#2563EB] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                Đang gửi tin nhắn...
              </span>
            )}
            {sendState === 'sent' && (
              <span className="text-[#0F766E] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Đã gửi
              </span>
            )}
            {sendState === 'error' && (
              <span className="text-rose-700 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                Gửi thất bại — vui lòng thử lại
              </span>
            )}
          </div>
        )}
      </form>
    </div>
  );
};
