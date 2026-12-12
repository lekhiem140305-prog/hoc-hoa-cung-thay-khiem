import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Link2,
  MessageSquarePlus,
  Send,
  WifiOff,
  X,
} from 'lucide-react';
import {
  SupportLaunchContext,
  SupportLinkedResource,
  SupportThread,
  SupportTriedMode,
  SupportUploadConfig,
  User,
} from '../types';
import { apiService } from '../services/api';
import {
  DEFAULT_SUPPORT_UPLOAD_CONFIG,
  getSupportStatusMeta,
  StagedSupportFile,
  SupportAttachmentPicker,
  validateClientSupportFile,
} from './SupportAttachmentControls';
import { SupportThreadView } from './SupportThreadView';

interface SupportThreadModalProps {
  currentUser: User;
  launchContext: SupportLaunchContext;
  onClose: () => void;
  onThreadChanged?: () => void;
  onOpenAppResource?: (lessonId: number, tab?: 'theory' | 'experiments' | 'quiz') => void;
  liveTick?: number;
}

export const SupportThreadModal: React.FC<SupportThreadModalProps> = ({
  currentUser,
  launchContext,
  onClose,
  onThreadChanged,
  onOpenAppResource,
  liveTick = 0,
}) => {
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    launchContext.initialThreadId || null
  );
  const [existingThreads, setExistingThreads] = useState<SupportThread[]>([]);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(!launchContext.initialThreadId);
  const [loadingExisting, setLoadingExisting] = useState<boolean>(!launchContext.initialThreadId);

  const [uploadConfig, setUploadConfig] = useState<SupportUploadConfig>(DEFAULT_SUPPORT_UPLOAD_CONFIG);
  const [linkableWorks, setLinkableWorks] = useState<SupportLinkedResource[]>([]);

  const draftKey = `new_${launchContext.contextType}_${launchContext.contextLessonId || 0}_${
    launchContext.contextRefId || 'root'
  }`;

  const [title, setTitle] = useState(
    launchContext.defaultTitle || `Thắc mắc về ${launchContext.contextLabel}`
  );
  const [whatIsStuck, setWhatIsStuck] = useState('');
  const [triedMode, setTriedMode] = useState<SupportTriedMode>(
    launchContext.suggestedWork ? 'linked_work' : 'written'
  );
  const [whatTried, setWhatTried] = useState('');
  const [selectedWorkId, setSelectedWorkId] = useState<string>(
    launchContext.suggestedWork?.referenceId || ''
  );
  const [hadDraftFileNotice, setHadDraftFileNotice] = useState(false);

  const [stagedFiles, setStagedFiles] = useState<StagedSupportFile[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<'idle' | 'uploading' | 'sending' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingReqId, setPendingReqId] = useState<string | null>(null);
  const submitLockRef = useRef(false);
  const stagedFilesRef = useRef<StagedSupportFile[]>([]);
  stagedFilesRef.current = stagedFiles;

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    return () => {
      for (const f of stagedFilesRef.current) {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      }
    };
  }, []);

  // Load draft & existing threads for this context
  useEffect(() => {
    if (launchContext.initialThreadId) {
      setActiveThreadId(launchContext.initialThreadId);
      setShowCreateForm(false);
      setLoadingExisting(false);
      return;
    }

    const saved = apiService.loadSupportDraft<{
      title?: string;
      whatIsStuck?: string;
      triedMode?: SupportTriedMode;
      whatTried?: string;
      hadPendingFiles?: boolean;
    }>(currentUser.id, draftKey);
    if (saved) {
      if (saved.title) setTitle(saved.title);
      if (saved.whatIsStuck) setWhatIsStuck(saved.whatIsStuck);
      if (saved.triedMode) setTriedMode(saved.triedMode);
      if (saved.whatTried) setWhatTried(saved.whatTried);
      if (saved.hadPendingFiles) setHadDraftFileNotice(true);
    }

    let cancelled = false;
    setLoadingExisting(true);
    Promise.all([
      apiService.getSupportUploadConfig(),
      apiService.getSupportLinkableWorks(currentUser.id).catch(() => []),
      apiService
        .getSupportThreads(currentUser.id, {
          contextType: launchContext.contextType,
          ...(launchContext.contextLessonId ? { lessonId: launchContext.contextLessonId } : {}),
          ...(launchContext.contextRefId ? { contextRefId: launchContext.contextRefId } : {}),
        })
        .catch(() => ({ threads: [], unreadCount: 0, availableClasses: [] })),
    ])
      .then(([cfg, works, threadList]) => {
        if (cancelled) return;
        setUploadConfig(cfg);
        const mergedWorks = [...works];
        if (
          launchContext.suggestedWork &&
          !mergedWorks.some((w) => w.referenceId === launchContext.suggestedWork!.referenceId)
        ) {
          mergedWorks.unshift(launchContext.suggestedWork);
        }
        setLinkableWorks(mergedWorks);
        setExistingThreads(threadList.threads || []);
        setLoadingExisting(false);
      })
      .catch(() => {
        if (!cancelled) setLoadingExisting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser.id, draftKey, launchContext]);

  // Save draft changes
  useEffect(() => {
    if (activeThreadId) return;
    const hasPendingFiles = stagedFiles.some((f) => f.status !== 'uploaded');
    if (whatIsStuck.trim() || whatTried.trim() || hasPendingFiles) {
      apiService.saveSupportDraft(currentUser.id, draftKey, {
        title,
        whatIsStuck,
        triedMode,
        whatTried,
        hadPendingFiles: hasPendingFiles,
      });
    } else {
      apiService.clearSupportDraft(currentUser.id, draftKey);
    }
  }, [activeThreadId, currentUser.id, draftKey, title, whatIsStuck, triedMode, whatTried, stagedFiles]);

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
        localId: `init_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        file,
        kind: check.kind,
        previewUrl: check.kind === 'image' ? URL.createObjectURL(file) : undefined,
        status: 'queued',
        progress: 0,
      });
    }

    if (incoming.length > remainingSlots) {
      setFileError(`Đã đạt giới hạn tối đa ${uploadConfig.maxFilesPerMessage} tệp.`);
    }
    if (accepted.length > 0) {
      setStagedFiles((prev) => [...prev, ...accepted]);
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

  const uploadSingleStagedFile = async (localId: string) => {
    const current = stagedFilesRef.current.find((f) => f.localId === localId);
    if (!current) throw new Error('Tệp không còn trong hàng chờ.');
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

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    if (!title.trim()) {
      setSubmitError('Vui lòng nhập tiêu đề ngắn cho thắc mắc.');
      return;
    }
    if (!whatIsStuck.trim()) {
      setSubmitError('Vui lòng nêu ngắn gọn phần em chưa hiểu hoặc nội dung cần hỗ trợ.');
      return;
    }
    const pickedWork = linkableWorks.find((w) => w.referenceId === selectedWorkId) || null;
    if (triedMode === 'written' && !whatTried.trim() && !pickedWork) {
      setSubmitError(
        'Vui lòng ghi ngắn cách em đã thử, đính kèm bài làm, hoặc chọn "Em chưa biết bắt đầu từ đâu".'
      );
      return;
    }
    if (triedMode === 'linked_work' && !pickedWork && !whatTried.trim()) {
      setSubmitError('Vui lòng chọn một bài làm / ghi chú đã có hoặc mô tả ngắn cách em đã thử.');
      return;
    }
    if (!isOnline) {
      setSubmitError('Hiện đang ngoại tuyến. Bản nháp đã lưu trên thiết bị, vui lòng gửi lại khi có mạng.');
      return;
    }

    submitLockRef.current = true;
    setSubmitError(null);
    const reqId = pendingReqId || `supnew_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    setPendingReqId(reqId);

    try {
      const attachmentIds: string[] = [];
      if (stagedFiles.length > 0) {
        setSubmitState('uploading');
        for (const item of stagedFiles) {
          const att = await uploadSingleStagedFile(item.localId);
          attachmentIds.push(att.id);
        }
      }

      setSubmitState('sending');
      const finalWhatTried =
        triedMode === 'not_sure_where_to_start'
          ? 'Em chưa biết bắt đầu từ đâu'
          : whatTried.trim() || (pickedWork ? `Đã thực hiện: ${pickedWork.title}` : '');

      const res = await apiService.createSupportThread(currentUser.id, {
        title: title.trim(),
        contextType: launchContext.contextType,
        contextLessonId: launchContext.contextLessonId,
        contextRefId: launchContext.contextRefId,
        contextLabel: launchContext.contextLabel,
        whatIsStuck: whatIsStuck.trim(),
        whatTried: finalWhatTried,
        triedMode,
        linkedInitialWork: pickedWork,
        attachmentIds,
        clientRequestId: reqId,
      });

      for (const f of stagedFilesRef.current) {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      }
      setStagedFiles([]);
      setPendingReqId(null);
      apiService.clearSupportDraft(currentUser.id, draftKey);
      setSubmitState('idle');
      setActiveThreadId(res.thread.id);
      setShowCreateForm(false);
      onThreadChanged?.();
    } catch (err: any) {
      setSubmitState('error');
      setSubmitError(
        err?.message ||
          'Chưa thể gửi thắc mắc. Nội dung và tệp của em vẫn được giữ nguyên để thử lại.'
      );
    } finally {
      submitLockRef.current = false;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Trao đổi với giáo viên"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[92vh] bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {activeThreadId ? (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="px-4 py-2 border-b border-[#E2E8F0] bg-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                {!launchContext.initialThreadId && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveThreadId(null);
                      setShowCreateForm(true);
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg hover:bg-[#F5F8FF] text-[#2563EB] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Gửi thắc mắc khác</span>
                  </button>
                )}
                <span>Riêng tư · Chỉ em và giáo viên phụ trách xem được</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng khung trao đổi"
                className="min-h-[36px] min-w-[36px] rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#1E293B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SupportThreadView
                threadId={activeThreadId}
                currentUser={currentUser}
                onBack={onClose}
                backLabel="Quay lại nội dung đang học"
                onThreadUpdated={() => onThreadChanged?.()}
                onOpenAppResource={(lessonId, tab) => {
                  onClose();
                  onOpenAppResource?.(lessonId, tab);
                }}
                liveTick={liveTick}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Modal Top Header */}
            <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Trao đổi với giáo viên
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B] truncate">
                  {launchContext.contextLabel}
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Chế độ riêng tư: Chỉ em và giáo viên phụ trách lớp xem được nội dung và tệp đính kèm.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] text-xs font-bold text-[#1E293B] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Quay lại</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Existing threads on same context if any */}
              {!loadingExisting && existingThreads.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#F5F8FF] border border-[#BFDBFE] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-[#1D4ED8]">
                      Em đã có {existingThreads.length} luồng trao đổi gắn với nội dung này:
                    </div>
                    {!showCreateForm && (
                      <button
                        type="button"
                        onClick={() => setShowCreateForm(true)}
                        className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        <span>Tạo thắc mắc mới</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {existingThreads.map((thr) => {
                      const st = getSupportStatusMeta(thr.status);
                      return (
                        <button
                          key={thr.id}
                          type="button"
                          onClick={() => setActiveThreadId(thr.id)}
                          className="w-full text-left p-3 rounded-xl bg-white hover:bg-[#EFF6FF]/60 border border-[#E2E8F0] flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-[#1E293B] truncate">
                              {thr.title}
                            </div>
                            <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                              {thr.lastMessagePreview || thr.whatIsStuck}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {thr.hasUnreadForStudent && (
                              <span className="px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold">
                                Mới
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border ${st.className}`}
                            >
                              {st.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Short Initial Creation Form (4 fields A-D) */}
              {showCreateForm && (
                <form onSubmit={handleCreateSubmit} className="space-y-4">
                  {!isOnline && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                      <WifiOff className="w-4 h-4 shrink-0" />
                      <span>Hiện mất kết nối mạng. Nội dung đang nhập đã được lưu nháp trên thiết bị.</span>
                    </div>
                  )}

                  {hadDraftFileNotice && (
                    <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs flex items-center justify-between gap-2">
                      <span>
                        Đã khôi phục nội dung văn bản em soạn trước đó. Nếu có tệp chưa gửi, vui lòng chọn lại tệp.
                      </span>
                      <button
                        type="button"
                        onClick={() => setHadDraftFileNotice(false)}
                        className="font-bold cursor-pointer shrink-0"
                      >
                        Đóng
                      </button>
                    </div>
                  )}

                  {/* A. Short Title */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold text-[#1E293B]">
                      A. Tiêu đề ngắn *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ví dụ: Em chưa hiểu cơ chế thế gốc halogen..."
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {/* B. What is stuck */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold text-[#1E293B]">
                      B. Em chưa hiểu phần nào hoặc cần giáo viên hỗ trợ điều gì? *
                    </label>
                    <p className="text-[11px] text-[#64748B]">
                      Nếu câu hỏi nằm trong ảnh chụp hoặc file Word, em chỉ cần ghi ngắn gọn vị trí cần hỏi (ví dụ: &ldquo;Câu 3 trong ảnh em gửi&rdquo;).
                    </p>
                    <textarea
                      rows={3}
                      value={whatIsStuck}
                      onChange={(e) => setWhatIsStuck(e.target.value)}
                      placeholder="Nêu ngắn gọn chỗ em đang vướng hoặc bước tính bị kẹt..."
                      className="w-full p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  {/* C. What tried */}
                  <div className="space-y-2">
                    <label className="block text-xs font-extrabold text-[#1E293B]">
                      C. Em đã đọc, làm hoặc thử cách nào? *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { id: 'written' as const, label: 'Viết ngắn cách đã thử' },
                        { id: 'linked_work' as const, label: 'Đính kèm bài làm đã có' },
                        {
                          id: 'not_sure_where_to_start' as const,
                          label: 'Em chưa biết bắt đầu từ đâu',
                        },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setTriedMode(mode.id)}
                          className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-bold text-left transition-colors cursor-pointer ${
                            triedMode === mode.id
                              ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                              : 'bg-white border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    {triedMode !== 'not_sure_where_to_start' && (
                      <textarea
                        rows={2}
                        value={whatTried}
                        onChange={(e) => setWhatTried(e.target.value)}
                        placeholder={
                          triedMode === 'linked_work'
                            ? 'Ghi chú thêm phần em đã làm trong bài đính kèm bên dưới...'
                            : 'Ví dụ: Em đã đọc mục I, thử viết phương trình theo tỉ lệ 1:1 nhưng chưa ra đúng sản phẩm...'
                        }
                        className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    )}

                    {/* Attach existing submission/note */}
                    {(triedMode === 'linked_work' || linkableWorks.length > 0) && (
                      <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                        <div className="text-[11px] font-bold text-[#1E293B] flex items-center gap-1.5">
                          <Link2 className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span>
                            Chọn bài làm / ghi chú trên hệ thống để đính kèm{' '}
                            {triedMode === 'linked_work' ? '' : '(không bắt buộc)'}
                          </span>
                        </div>
                        {linkableWorks.length === 0 ? (
                          <p className="text-[11px] text-[#64748B]">
                            Chưa có bài làm hoặc ghi chú nào được lưu. Em có thể chụp ảnh bài làm ở mục D bên dưới.
                          </p>
                        ) : (
                          <select
                            value={selectedWorkId}
                            onChange={(e) => setSelectedWorkId(e.target.value)}
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#1E293B]"
                          >
                            <option value="">-- Không gắn bài làm sẵn --</option>
                            {linkableWorks.map((w) => (
                              <option key={w.referenceId} value={w.referenceId}>
                                {w.title} ({w.summary})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    )}
                  </div>

                  {/* D. Initial Attachments */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold text-[#1E293B]">
                      D. Đính kèm hình ảnh hoặc file Word (nếu có)
                    </label>
                    <SupportAttachmentPicker
                      stagedFiles={stagedFiles}
                      onAddFiles={handleAddFiles}
                      onRemoveFile={handleRemoveStagedFile}
                      onRetryFile={(id) => void uploadSingleStagedFile(id)}
                      config={uploadConfig}
                      errorMsg={fileError}
                      disabled={submitState === 'uploading' || submitState === 'sending'}
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-[11px] text-[#64748B]">
                      {submitState === 'uploading' && (
                        <span className="text-[#2563EB] font-bold inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 animate-spin" />
                          Đang tải tệp đính kèm...
                        </span>
                      )}
                      {submitState === 'sending' && (
                        <span className="text-[#2563EB] font-bold inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 animate-spin" />
                          Đang gửi thắc mắc lên giáo viên...
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={onClose}
                        className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-bold text-[#475569] cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={submitState === 'uploading' || submitState === 'sending'}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <Send className="w-4 h-4" />
                        <span>
                          {submitState === 'uploading'
                            ? 'Đang tải tệp...'
                            : submitState === 'sending'
                            ? 'Đang gửi...'
                            : 'Gửi thắc mắc cho giáo viên'}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
