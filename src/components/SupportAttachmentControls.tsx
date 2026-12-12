import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Image as ImageIcon,
  Paperclip,
  RefreshCw,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import { SupportAttachment, SupportUploadConfig } from '../types';
import { apiService } from '../services/api';

export interface StagedSupportFile {
  localId: string;
  file: File;
  kind: 'image' | 'word';
  previewUrl?: string;
  status: 'queued' | 'uploading' | 'uploaded' | 'error';
  progress: number;
  error?: string;
  uploadedAttachment?: SupportAttachment;
}

export const DEFAULT_SUPPORT_UPLOAD_CONFIG: SupportUploadConfig = {
  maxFilesPerMessage: 5,
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'],
  allowedMimeTypes: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

export function formatFileSizeVi(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

export function validateClientSupportFile(
  file: File,
  config: SupportUploadConfig
): { ok: true; kind: 'image' | 'word' } | { ok: false; error: string } {
  const lowerName = file.name.toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : '';

  if (!config.allowedExtensions.includes(ext)) {
    return {
      ok: false,
      error: `Tệp "${file.name}" không đúng định dạng. Chỉ hỗ trợ ảnh (JPG, JPEG, PNG, WEBP) hoặc file Word (.doc, .docx).`,
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: `Tệp "${file.name}" đang trống (0 byte).`,
    };
  }

  if (file.size > config.maxFileSizeBytes) {
    const maxMb = Math.round(config.maxFileSizeBytes / (1024 * 1024));
    return {
      ok: false,
      error: `Tệp "${file.name}" (${formatFileSizeVi(file.size)}) vượt quá giới hạn ${maxMb} MB mỗi tệp.`,
    };
  }

  const kind: 'image' | 'word' = ext === '.doc' || ext === '.docx' ? 'word' : 'image';
  return { ok: true, kind };
}

export function getSupportStatusMeta(status: string): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'waiting_reply':
      return {
        label: 'Chờ phản hồi',
        className: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      };
    case 'discussing':
      return {
        label: 'Đang trao đổi',
        className: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
      };
    case 'resolved_by_student':
      return {
        label: 'Đã giải đáp — học sinh xác nhận',
        className: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
      };
    case 'reopened':
      return {
        label: 'Đã mở lại',
        className: 'bg-rose-50 text-rose-800 border-rose-200',
      };
    default:
      return {
        label: status,
        className: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
      };
  }
}

interface SupportAttachmentPickerProps {
  stagedFiles: StagedSupportFile[];
  onAddFiles: (files: FileList | File[]) => void;
  onRemoveFile: (localId: string) => void;
  onRetryFile?: (localId: string) => void;
  config?: SupportUploadConfig;
  errorMsg?: string | null;
  disabled?: boolean;
  compact?: boolean;
}

export const SupportAttachmentPicker: React.FC<SupportAttachmentPickerProps> = ({
  stagedFiles,
  onAddFiles,
  onRemoveFile,
  onRetryFile,
  config = DEFAULT_SUPPORT_UPLOAD_CONFIG,
  errorMsg,
  disabled = false,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const maxMb = Math.round(config.maxFileSizeBytes / (1024 * 1024));

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-2.5">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp,.doc,.docx,image/jpeg,image/png,image/webp,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />

      {/* Dropzone & Actions */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border border-dashed transition-colors ${
          compact ? 'p-3' : 'p-4'
        } ${
          isDragging
            ? 'border-[#2563EB] bg-[#EFF6FF]'
            : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#93C5FD]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs text-[#475569] space-y-0.5">
            <div className="font-bold text-[#1E293B] flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Kéo thả tệp vào đây hoặc chọn từ thiết bị</span>
            </div>
            <div className="text-[11px] text-[#64748B] tabular-nums">
              Ảnh (JPG, PNG, WEBP) hoặc Word (.doc, .docx) · Tối đa {config.maxFilesPerMessage} tệp/tin nhắn · {maxMb} MB/tệp
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={disabled || stagedFiles.length >= config.maxFilesPerMessage}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] text-xs font-bold text-[#1E293B] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Paperclip className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Chọn ảnh / Word</span>
            </button>

            <button
              type="button"
              disabled={disabled || stagedFiles.length >= config.maxFilesPerMessage}
              onClick={() => cameraInputRef.current?.click()}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F0FDFA] border border-[#E2E8F0] text-xs font-bold text-[#0F766E] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Chụp ảnh bài làm</span>
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Staged Queue */}
      {stagedFiles.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[#64748B] tabular-nums">
            Tệp chuẩn bị gửi ({stagedFiles.length}/{config.maxFilesPerMessage}):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {stagedFiles.map((item) => (
              <div
                key={item.localId}
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
                  item.status === 'error'
                    ? 'bg-rose-50/70 border-rose-200'
                    : item.status === 'uploaded'
                    ? 'bg-[#F0FDFA] border-[#99F6E4]'
                    : 'bg-white border-[#E2E8F0]'
                }`}
              >
                {item.kind === 'image' && item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="w-11 h-11 rounded-lg object-cover border border-[#E2E8F0] shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                    {item.kind === 'word' ? (
                      <FileText className="w-5 h-5" />
                    ) : (
                      <ImageIcon className="w-5 h-5" />
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#1E293B] truncate" title={item.file.name}>
                    {item.file.name}
                  </div>
                  <div className="text-[11px] text-[#64748B] flex flex-wrap items-center gap-1.5 tabular-nums">
                    <span>{item.kind === 'word' ? 'Word' : 'Ảnh'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatFileSizeVi(item.file.size)}</span>
                    {item.status === 'uploading' && (
                      <span className="text-[#2563EB] font-bold">· Đang tải {item.progress}%</span>
                    )}
                    {item.status === 'uploaded' && (
                      <span className="text-[#0F766E] font-bold inline-flex items-center gap-0.5">
                        · <CheckCircle2 className="w-3 h-3" /> Đã tải lên
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="text-rose-700 font-bold">· Lỗi tải tệp</span>
                    )}
                  </div>
                  {item.error && (
                    <div className="text-[11px] text-rose-700 mt-0.5 leading-snug">{item.error}</div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {item.status === 'error' && onRetryFile && (
                    <button
                      type="button"
                      onClick={() => onRetryFile(item.localId)}
                      title="Thử tải lại tệp này"
                      aria-label="Thử tải lại"
                      className="min-h-[34px] min-w-[34px] rounded-lg bg-white border border-rose-200 text-rose-700 flex items-center justify-center cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={disabled && item.status === 'uploading'}
                    onClick={() => onRemoveFile(item.localId)}
                    title="Gỡ tệp này"
                    aria-label={`Gỡ ${item.file.name}`}
                    className="min-h-[34px] min-w-[34px] rounded-lg hover:bg-rose-50 text-[#64748B] hover:text-rose-600 flex items-center justify-center cursor-pointer disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface SupportAttachmentGalleryProps {
  attachments: SupportAttachment[];
  actorId: string;
}

export const SupportAttachmentGallery: React.FC<SupportAttachmentGalleryProps> = ({
  attachments,
  actorId,
}) => {
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadErr, setDownloadErr] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState<{ url: string; name: string } | null>(null);

  const imageAtts = attachments.filter((a) => a.kind === 'image');
  const wordAtts = attachments.filter((a) => a.kind === 'word');

  useEffect(() => {
    let cancelled = false;
    const created: string[] = [];

    const loadImages = async () => {
      for (const img of imageAtts) {
        if (blobUrls[img.id] || failedIds[img.id]) continue;
        try {
          const url = await apiService.fetchSupportAttachmentBlobUrl(actorId, img.id);
          if (cancelled) {
            URL.revokeObjectURL(url);
            return;
          }
          created.push(url);
          setBlobUrls((prev) => ({ ...prev, [img.id]: url }));
        } catch {
          if (!cancelled) {
            setFailedIds((prev) => ({ ...prev, [img.id]: true }));
          }
        }
      }
    };

    if (imageAtts.length > 0 && actorId) {
      void loadImages();
    }

    return () => {
      cancelled = true;
      for (const u of created) {
        URL.revokeObjectURL(u);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actorId, imageAtts.map((a) => a.id).join(',')]);

  const handleDownloadWord = async (att: SupportAttachment) => {
    setDownloadingId(att.id);
    setDownloadErr(null);
    try {
      await apiService.downloadSupportAttachment(actorId, att);
    } catch (err: any) {
      setDownloadErr(err?.message || 'Không thể tải tệp xuống.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (attachments.length === 0) return null;

  return (
    <div className="space-y-2 mt-2">
      {/* Inline Image Previews */}
      {imageAtts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {imageAtts.map((att) => {
            const url = blobUrls[att.id];
            const failed = failedIds[att.id];
            return (
              <div
                key={att.id}
                className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden max-w-[220px]"
              >
                {url ? (
                  <button
                    type="button"
                    onClick={() => setZoomed({ url, name: att.originalName })}
                    className="block relative group cursor-pointer"
                    title="Bấm để phóng to ảnh"
                  >
                    <img
                      src={url}
                      alt={att.originalName}
                      className="max-h-40 w-auto object-cover"
                    />
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-lg bg-slate-900/70 text-white text-[10px] font-bold inline-flex items-center gap-1 opacity-90 group-hover:opacity-100">
                      <ZoomIn className="w-3 h-3" />
                      <span>Phóng to</span>
                    </span>
                  </button>
                ) : failed ? (
                  <div className="px-3 py-2 text-[11px] text-rose-700">
                    Không tải được ảnh: {att.originalName}
                  </div>
                ) : (
                  <div className="w-36 h-24 bg-[#F8FAFC] flex items-center justify-center text-[11px] text-[#64748B]">
                    Đang tải ảnh...
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Word Document Cards (Genuine Download Only — no broken fake preview button) */}
      {wordAtts.length > 0 && (
        <div className="space-y-1.5">
          {wordAtts.map((att) => (
            <div
              key={att.id}
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1E293B] truncate" title={att.originalName}>
                    {att.originalName}
                  </div>
                  <div className="text-[11px] text-[#64748B] tabular-nums">
                    Tài liệu Word · {formatFileSizeVi(att.fileSize)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={downloadingId === att.id}
                onClick={() => void handleDownloadWord(att)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{downloadingId === att.id ? 'Đang tải...' : 'Tải xuống'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {downloadErr && (
        <div className="text-xs text-rose-700 font-semibold">{downloadErr}</div>
      )}

      {/* Image Lightbox Modal */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[70] bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh phóng to"
          onClick={() => setZoomed(null)}
        >
          <div
            className="max-w-4xl max-h-[90vh] bg-white rounded-2xl p-3 space-y-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-1">
              <span className="text-xs font-bold text-[#1E293B] truncate">{zoomed.name}</span>
              <button
                type="button"
                onClick={() => setZoomed(null)}
                aria-label="Đóng ảnh phóng to"
                className="min-h-[36px] min-w-[36px] rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#1E293B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomed.url}
              alt={zoomed.name}
              className="max-h-[78vh] w-auto mx-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
