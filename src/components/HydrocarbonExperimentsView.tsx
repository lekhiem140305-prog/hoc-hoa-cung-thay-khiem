import React, { useState, useEffect, useRef } from 'react';
import {
  FlaskConical,
  Eye,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Save,
  CircleDashed,
  AlertCircle,
  Compass,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Info,
  Video,
} from 'lucide-react';
import {
  HYDROCARBON_EXPERIMENTS,
  HYDROCARBON_COMPARISON_TABLE,
  HydrocarbonExperimentCard,
  getExperimentCardsForLesson,
} from '../data/hydrocarbonExperiments';
import { Card8TableObservation, StudentExperimentProgress, User } from '../types';
import { apiService } from '../services/api';
import { ChemistryClickToLoadVideo } from './ChemistryLabVectors';

interface HydrocarbonExperimentsViewProps {
  lessonId: number;
  currentUser: User;
  focusedCardId?: string | null;
  onJumpToLessonExperiments?: (targetLessonId: number) => void;
}

const EMPTY_TABLE_OBS: Card8TableObservation = {
  beforeHeat: { benzene: '', toluene: '' },
  afterHeat: { benzene: '', toluene: '' },
};

function createEmptyProgress(cardId: string): StudentExperimentProgress {
  return {
    cardId,
    prediction: '',
    observation: '',
    tableObservation: {
      beforeHeat: { benzene: '', toluene: '' },
      afterHeat: { benzene: '', toluene: '' },
    },
    hasCompared: false,
    revisionNote: '',
    isCompleted: false,
    updatedAt: new Date().toISOString(),
  };
}

function hasRecordedObservation(
  card: HydrocarbonExperimentCard,
  progress?: StudentExperimentProgress
): boolean {
  if (!progress) return false;
  if (card.hasTwoRowTable) {
    const t = progress.tableObservation;
    const hasTableInput = Boolean(
      t &&
        (t.beforeHeat.benzene.trim() ||
          t.beforeHeat.toluene.trim() ||
          t.afterHeat.benzene.trim() ||
          t.afterHeat.toluene.trim())
    );
    return hasTableInput || progress.observation.trim().length > 0;
  }
  return progress.observation.trim().length > 0;
}

interface ExperimentCardItemProps {
  card: HydrocarbonExperimentCard;
  progress: StudentExperimentProgress;
  saveStatus: 'idle' | 'saving' | 'saved';
  onUpdateProgress: (cardId: string, updater: (prev: StudentExperimentProgress) => StudentExperimentProgress, immediate?: boolean) => void;
}

const ExperimentCardItem: React.FC<ExperimentCardItemProps> = ({
  card,
  progress,
  saveStatus,
  onUpdateProgress,
}) => {
  const [isComparisonVisible, setIsComparisonVisible] = useState<boolean>(progress.hasCompared);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  // Sync visibility when progress loads asynchronously after mount
  useEffect(() => {
    if (progress.hasCompared) {
      setIsComparisonVisible(true);
    }
  }, [progress.hasCompared]);

  const observationReady = hasRecordedObservation(card, progress);
  const isCompleted = observationReady && progress.hasCompared;

  const handlePredictionChange = (val: string) => {
    onUpdateProgress(card.id, (prev) => ({
      ...prev,
      prediction: val,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleObservationChange = (val: string) => {
    if (validationNotice) setValidationNotice(null);
    onUpdateProgress(card.id, (prev) => {
      const next: StudentExperimentProgress = {
        ...prev,
        observation: val,
        updatedAt: new Date().toISOString(),
      };
      const obsNow = hasRecordedObservation(card, next);
      next.isCompleted = obsNow && next.hasCompared;
      return next;
    });
  };

  const handleTableCellChange = (
    row: 'beforeHeat' | 'afterHeat',
    col: 'benzene' | 'toluene',
    val: string
  ) => {
    if (validationNotice) setValidationNotice(null);
    onUpdateProgress(card.id, (prev) => {
      const baseTable = prev.tableObservation || EMPTY_TABLE_OBS;
      const nextTable: Card8TableObservation = {
        beforeHeat: { ...baseTable.beforeHeat },
        afterHeat: { ...baseTable.afterHeat },
      };
      nextTable[row][col] = val;
      const next: StudentExperimentProgress = {
        ...prev,
        tableObservation: nextTable,
        updatedAt: new Date().toISOString(),
      };
      const obsNow = hasRecordedObservation(card, next);
      next.isCompleted = obsNow && next.hasCompared;
      return next;
    });
  };

  const handleRevisionChange = (val: string) => {
    onUpdateProgress(card.id, (prev) => ({
      ...prev,
      revisionNote: val,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleCompareClick = () => {
    if (!observationReady) {
      setValidationNotice(
        card.hasTwoRowTable
          ? 'Em hãy điền kết quả vào bảng hai hàng (hoặc ô nhận xét) ở mục "Em quan sát được gì?" trước khi đối chiếu với SGK.'
          : 'Em hãy ghi lại nhận xét ở mục "Em quan sát được gì?" trước khi mở đáp án đối chiếu với SGK.'
      );
      return;
    }

    setValidationNotice(null);
    if (!progress.hasCompared) {
      onUpdateProgress(
        card.id,
        (prev) => ({
          ...prev,
          hasCompared: true,
          isCompleted: true,
          updatedAt: new Date().toISOString(),
        }),
        true
      );
      setIsComparisonVisible(true);
    } else {
      setIsComparisonVisible((v) => !v);
    }
  };

  const handleManualSave = () => {
    onUpdateProgress(card.id, (prev) => ({ ...prev, updatedAt: new Date().toISOString() }), true);
  };

  return (
    <article
      id={`experiment-card-${card.cardNumber}`}
      data-card-id={card.id}
      className="p-5 sm:p-6 md:p-8 lab-card space-y-6 scroll-mt-24"
    >
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] font-medium">
              <span className="font-bold text-[#0D9488]">Thẻ thí nghiệm {card.cardNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{card.pageRef}</span>
              {card.isVideoObservationOnly && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#92400E] inline-flex items-center gap-1">
                    <Video className="w-3.5 h-3.5 text-[#D97706]" />
                    Quan sát qua video
                  </span>
                </>
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] leading-snug">
              {card.cardNumber}. {card.title}
            </h3>
          </div>
        </div>

        {/* Completion Status (icon + text, never hue-only) */}
        <div className="flex items-center gap-2.5 shrink-0 self-start">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border ${
              isCompleted
                ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Đã hoàn thành</span>
              </>
            ) : (
              <>
                <CircleDashed className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Chưa hoàn thành</span>
              </>
            )}
          </span>
        </div>
      </div>

      {/* Safety note for Lesson 17 (Video Observation Only) */}
      {card.isVideoObservationOnly && card.safetyNote && (
        <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#78350F] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Lưu ý an toàn (Quan sát qua video): </span>
            <span>{card.safetyNote}</span>
          </div>
        </div>
      )}

      {/* BƯỚC 1: DỰ ĐOÁN (Before Watching) */}
      <div className="p-4 md:p-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[11px] font-extrabold uppercase tracking-wide">
            Bước 1 · Dự đoán
          </span>
          <label
            htmlFor={`prediction-${card.id}`}
            className="text-xs font-bold text-[#1E3A8A]"
          >
            Câu hỏi dự đoán (trước khi xem video)
          </label>
        </div>
        <p className="text-sm font-bold text-[#1E293B] leading-relaxed">
          {card.predictionQuestion}
        </p>
        <textarea
          id={`prediction-${card.id}`}
          rows={2}
          value={progress.prediction}
          onChange={(e) => handlePredictionChange(e.target.value)}
          onBlur={handleManualSave}
          placeholder="Ghi dự đoán ban đầu của em tại đây (có thể chỉnh sửa trước hoặc sau khi xem)..."
          className="w-full rounded-xl bg-white border border-[#BFDBFE] px-3.5 py-2.5 text-xs sm:text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB] transition-colors"
        />
      </div>

      {/* Dụng cụ & hóa chất */}
      <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm">
        <span className="font-bold text-[#1E293B]">Dụng cụ &amp; hóa chất: </span>
        <span className="text-[#475569] leading-relaxed">{card.setup}</span>
      </div>

      {/* Các bước tiến hành & quan sát */}
      <div className="space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
          Các bước quan sát
        </div>
        <div className="space-y-2">
          {card.observationSteps.map((step, sIdx) => (
            <div
              key={sIdx}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm"
            >
              <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {sIdx + 1}
              </span>
              <span className="text-[#334155] leading-relaxed">{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Video 16:9 Click-to-Load Poster */}
      <ChemistryClickToLoadVideo
        youtubeId={card.youtubeId}
        youtubeUrl={card.youtubeUrl}
        title={`Thí nghiệm ${card.cardNumber}: ${card.title}`}
        mediaLabel="Video thí nghiệm"
        note={card.videoSourceNote}
      />

      {/* BƯỚC 2: QUAN SÁT (Student input + SGK comparison toggle) */}
      <div className="p-4 md:p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[#F59E0B] text-white text-[11px] font-extrabold uppercase tracking-wide">
              Bước 2 · Quan sát
            </span>
            <label
              htmlFor={`observation-${card.id}`}
              className="text-xs font-bold uppercase tracking-wider text-[#1E293B] flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4 text-[#D97706]" />
              <span>Em quan sát được gì?</span>
            </label>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
            <span>
              {saveStatus === 'saving'
                ? 'Đang lưu...'
                : saveStatus === 'saved'
                ? 'Đã lưu'
                : 'Tự động lưu'}
            </span>
            <button
              type="button"
              onClick={handleManualSave}
              className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-[#E2E8F0] hover:bg-slate-100 text-[#1E293B] font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-3 h-3" />
              <span>Lưu</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">{card.observationPrompt}</p>

        {/* Special 2-row comparison table for Card 8 (Benzene vs Toluene + KMnO4) */}
        {card.hasTwoRowTable && (
          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-[#EFF6FF] text-[#1E3A8A] border-b border-[#E2E8F0]">
                  <th className="py-2.5 px-3 font-bold w-36">Thời điểm</th>
                  <th className="py-2.5 px-3 font-bold">Ống 1: Benzene + KMnO₄ (H₂SO₄ loãng)</th>
                  <th className="py-2.5 px-3 font-bold">Ống 2: Toluene + KMnO₄ (H₂SO₄ loãng)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-[#1E293B] bg-[#F8FAFC] align-top">
                    Trước khi đun nóng
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      aria-label="Ống benzene trước khi đun nóng"
                      value={progress.tableObservation?.beforeHeat.benzene || ''}
                      onChange={(e) =>
                        handleTableCellChange('beforeHeat', 'benzene', e.target.value)
                      }
                      onBlur={handleManualSave}
                      placeholder="Ghi màu sắc trước khi đun..."
                      className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      aria-label="Ống toluene trước khi đun nóng"
                      value={progress.tableObservation?.beforeHeat.toluene || ''}
                      onChange={(e) =>
                        handleTableCellChange('beforeHeat', 'toluene', e.target.value)
                      }
                      onBlur={handleManualSave}
                      placeholder="Ghi màu sắc trước khi đun..."
                      className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-[#1E293B] bg-[#F8FAFC] align-top">
                    Sau khi đun nóng
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      aria-label="Ống benzene sau khi đun nóng"
                      value={progress.tableObservation?.afterHeat.benzene || ''}
                      onChange={(e) =>
                        handleTableCellChange('afterHeat', 'benzene', e.target.value)
                      }
                      onBlur={handleManualSave}
                      placeholder="Ghi màu sắc sau khi đun..."
                      className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      aria-label="Ống toluene sau khi đun nóng"
                      value={progress.tableObservation?.afterHeat.toluene || ''}
                      onChange={(e) =>
                        handleTableCellChange('afterHeat', 'toluene', e.target.value)
                      }
                      onBlur={handleManualSave}
                      placeholder="Ghi màu sắc sau khi đun..."
                      className="w-full min-h-[38px] rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <textarea
          id={`observation-${card.id}`}
          rows={card.hasTwoRowTable ? 2 : 3}
          value={progress.observation}
          onChange={(e) => handleObservationChange(e.target.value)}
          onBlur={handleManualSave}
          placeholder={
            card.hasTwoRowTable
              ? 'Ghi thêm nhận xét tổng quát của em (tùy chọn)...'
              : 'Mô tả hiện tượng em quan sát được trong video...'
          }
          className="w-full rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-xs sm:text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB] transition-colors"
        />

        {/* Button: Đối chiếu với SGK */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            id={`btn-compare-${card.id}`}
            onClick={handleCompareClick}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              observationReady
                ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-xs'
                : 'bg-slate-200 text-[#475569] hover:bg-slate-300'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {progress.hasCompared
                ? isComparisonVisible
                  ? 'Ẩn phần đối chiếu với SGK'
                  : 'Xem lại đối chiếu với SGK'
                : 'Đối chiếu với SGK'}
            </span>
            {progress.hasCompared &&
              (isComparisonVisible ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              ))}
          </button>

          {!observationReady && (
            <span className="text-[11px] text-[#64748B]">
              Ghi nhận xét ở trên để mở đáp án gợi ý đối chiếu với SGK.
            </span>
          )}
        </div>

        {validationNotice && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{validationNotice}</span>
          </div>
        )}
      </div>

      {/* BƯỚC 2 REVEAL (Vàng nhạt #FFFBEB) + BƯỚC 3 GIẢI THÍCH (#EFF6FF) + BƯỚC 4 KẾT LUẬN (#F0FDFA) */}
      {progress.hasCompared && isComparisonVisible && (
        <div className="space-y-4 pt-2 border-t border-[#E2E8F0]">
          {/* Two side-by-side boxes on desktop, stacked 1 column on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bước 2: Hiện tượng quan sát (vàng nhạt #FFFBEB, chữ nâu đậm dễ đọc) */}
            <div className="p-4 md:p-5 rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] text-xs sm:text-sm space-y-2">
              <div className="font-bold text-[#78350F] flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>2. Hiện tượng quan sát</span>
              </div>
              <p className="text-[#78350F] leading-relaxed">{card.comparison.sgkObservation}</p>
              {card.comparison.clipNote && (
                <p className="text-xs text-[#92400E] bg-white/75 rounded-xl p-2.5 border border-[#FDE68A] leading-relaxed">
                  <strong>Tách biệt clip &amp; SGK: </strong>
                  {card.comparison.clipNote}
                </p>
              )}
            </div>

            {/* Bước 3: Giải thích khoa học (#EFF6FF) */}
            <div className="p-4 md:p-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs sm:text-sm space-y-2.5">
              <div className="font-bold text-[#1D4ED8] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>3. Giải thích khoa học</span>
              </div>
              <p className="text-[#1E293B] leading-relaxed">{card.comparison.explanation}</p>

              {card.comparison.equations.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-bold text-[#1D4ED8] uppercase tracking-wider">
                    Phương trình hoá học:
                  </div>
                  <div className="space-y-1.5">
                    {card.comparison.equations.map((eq, eIdx) => (
                      <div
                        key={eIdx}
                        className="p-2.5 rounded-xl bg-white border border-[#BFDBFE] font-mono text-xs text-[#1E293B] overflow-x-auto"
                      >
                        {eq}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {card.comparison.equationNote && (
                <div className="p-2.5 rounded-xl bg-white/85 border border-[#BFDBFE] text-xs text-[#1E3A8A] italic">
                  {card.comparison.equationNote}
                </div>
              )}
            </div>
          </div>

          {/* Bước 4: Kết luận rút ra (#F0FDFA + #0D9488) */}
          <div className="p-4 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-xs sm:text-sm text-[#115E59] flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#0F766E]">4. Kết luận rút ra: </span>
              <span className="leading-relaxed">{card.comparison.takeaway}</span>
            </div>
          </div>

          {/* Optional "Khám phá thêm" box (Card 5 AgNO3/NH3 page 98) */}
          {card.comparison.exploreMore && (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#BFDBFE] text-xs space-y-1.5">
              <div className="font-bold text-[#1D4ED8] flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>
                  {card.comparison.exploreMore.label} · {card.comparison.exploreMore.pageRef}
                </span>
              </div>
              <p className="text-[#1E293B] leading-relaxed">
                {card.comparison.exploreMore.content}
              </p>
              <p className="text-[11px] font-semibold text-[#64748B]">
                {card.comparison.exploreMore.disclaimer}
              </p>
            </div>
          )}

          {/* Post-comparison reflection question */}
          <div className="p-4 md:p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <label
              htmlFor={`revision-${card.id}`}
              className="block text-xs font-bold text-[#1E293B]"
            >
              Sau khi đối chiếu, em muốn sửa ý nào? Vì sao?
            </label>
            <textarea
              id={`revision-${card.id}`}
              rows={2}
              value={progress.revisionNote}
              onChange={(e) => handleRevisionChange(e.target.value)}
              onBlur={handleManualSave}
              placeholder="Ghi lại điểm em muốn điều chỉnh hoặc bổ sung sau khi đối chiếu với đáp án SGK..."
              className="w-full rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-xs sm:text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB] transition-colors"
            />
          </div>
        </div>
      )}
    </article>
  );
};

export const HydrocarbonExperimentsView: React.FC<HydrocarbonExperimentsViewProps> = ({
  lessonId,
  currentUser,
  focusedCardId,
  onJumpToLessonExperiments,
}) => {
  const [progressMap, setProgressMap] = useState<Record<string, StudentExperimentProgress>>({});
  const [saveStatuses, setSaveStatuses] = useState<Record<string, 'idle' | 'saving' | 'saved'>>({});
  const [isDeviceOnly, setIsDeviceOnly] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const debounceTimers = useRef<Record<string, number>>({});
  const latestMapRef = useRef<Record<string, StudentExperimentProgress>>({});

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    apiService
      .getExperimentProgress(currentUser.id)
      .then(({ progress, isDeviceOnly: deviceOnly }) => {
        if (cancelled) return;
        latestMapRef.current = progress;
        setProgressMap(progress);
        setIsDeviceOnly(deviceOnly);
        setIsLoading(false);
      })
      .catch(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser.id, lessonId]);

  useEffect(() => {
    if (!isLoading && focusedCardId) {
      const targetEl = document.querySelector(`[data-card-id="${focusedCardId}"]`);
      if (targetEl) {
        window.setTimeout(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }, [isLoading, focusedCardId, lessonId]);

  useEffect(() => {
    return () => {
      (Object.values(debounceTimers.current) as number[]).forEach((timer) =>
        window.clearTimeout(timer)
      );
    };
  }, []);

  const persistCard = async (cardId: string, data: StudentExperimentProgress) => {
    setSaveStatuses((prev) => ({ ...prev, [cardId]: 'saving' }));
    const result = await apiService.saveExperimentCardProgress(currentUser.id, cardId, data);
    setIsDeviceOnly(result.isDeviceOnly);
    setSaveStatuses((prev) => ({ ...prev, [cardId]: 'saved' }));
  };

  const handleUpdateProgress = (
    cardId: string,
    updater: (prev: StudentExperimentProgress) => StudentExperimentProgress,
    immediate: boolean = false
  ) => {
    const prevEntry = latestMapRef.current[cardId] || createEmptyProgress(cardId);
    const nextEntry = updater(prevEntry);
    const updatedMap = {
      ...latestMapRef.current,
      [cardId]: nextEntry,
    };
    latestMapRef.current = updatedMap;
    setProgressMap(updatedMap);
    setSaveStatuses((prev) => ({ ...prev, [cardId]: 'saving' }));

    if (debounceTimers.current[cardId]) {
      window.clearTimeout(debounceTimers.current[cardId]);
    }

    if (immediate) {
      persistCard(cardId, nextEntry);
    } else {
      debounceTimers.current[cardId] = window.setTimeout(() => {
        persistCard(cardId, latestMapRef.current[cardId] || nextEntry);
      }, 350);
    }
  };

  // LESSON 18: COMPARISON TABLE LINKING ALL 8 CARDS
  if (lessonId === 18) {
    const completedCount = HYDROCARBON_EXPERIMENTS.filter((c) => {
      const p = progressMap[c.id];
      return Boolean(p && p.hasCompared && hasRecordedObservation(c, p));
    }).length;

    return (
      <div className="space-y-6 animate-in fade-in">
        {/* Progress & Storage Banner */}
        <div className="p-5 lab-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Bảng tổng hợp &amp; so sánh hiện tượng 8 thí nghiệm Chương 4
            </h3>
            <p className="text-xs text-[#64748B] mt-1">
              Liên kết trực tiếp 8 thẻ thí nghiệm từ Bài 15 (Alkane), Bài 16 (Hydrocarbon không no) và Bài 17 (Arene).
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] px-3.5 py-2 rounded-xl shrink-0 tabular-nums">
            <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
            <span>Đã hoàn thành: {completedCount} / 8 thẻ</span>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="lab-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#EFF6FF] border-b border-[#E2E8F0] text-[#1E3A8A]">
                  <th className="py-3.5 px-4 font-bold whitespace-nowrap">Thẻ &amp; Bài học</th>
                  <th className="py-3.5 px-4 font-bold">Thí nghiệm &amp; Thuốc thử</th>
                  <th className="py-3.5 px-4 font-bold">Hiện tượng quan sát</th>
                  <th className="py-3.5 px-4 font-bold">Phương trình / Kết quả cốt lõi</th>
                  <th className="py-3.5 px-4 font-bold whitespace-nowrap">Trạng thái tự học</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {HYDROCARBON_COMPARISON_TABLE.map((row) => {
                  const cardObj = HYDROCARBON_EXPERIMENTS.find((c) => c.id === row.cardId);
                  const p = progressMap[row.cardId];
                  const done = Boolean(
                    cardObj && p && p.hasCompared && hasRecordedObservation(cardObj, p)
                  );

                  return (
                    <tr key={row.cardId} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-[#1E293B] tabular-nums">{row.lessonLabel}</div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">{row.pageRef}</div>
                        {onJumpToLessonExperiments && (
                          <button
                            type="button"
                            onClick={() => onJumpToLessonExperiments(row.lessonId)}
                            className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer"
                          >
                            <span>Mở Bài {row.lessonId}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 px-4 align-top space-y-1">
                        <div className="font-bold text-[#1E293B]">{row.experimentName}</div>
                        <div className="text-[#475569]">{row.hydrocarbonClass}</div>
                        <div className="text-[11px] text-[#64748B]">
                          <strong>Điều kiện:</strong> {row.reagentAndCondition}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top text-[#334155] leading-relaxed max-w-xs">
                        {row.observedPhenomenon}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-mono text-[11px] text-[#1E293B] bg-[#F8FAFC] p-2 rounded-lg border border-[#E2E8F0] leading-relaxed">
                          {row.keyEquationOrResult}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border whitespace-nowrap ${
                            done
                              ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                          }`}
                        >
                          {done ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />
                              <span>Đã hoàn thành</span>
                            </>
                          ) : (
                            <>
                              <CircleDashed className="w-3.5 h-3.5 text-[#64748B]" />
                              <span>Chưa hoàn thành</span>
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Storage Notice */}
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B] flex items-center gap-2">
          <Info className="w-4 h-4 text-[#64748B] shrink-0" />
          <span>
            {isDeviceOnly
              ? `Dữ liệu tự học của học sinh ${currentUser.fullName} hiện đang được lưu trên thiết bị này.`
              : `Dữ liệu tự học của học sinh ${currentUser.fullName} được lưu riêng cho từng thẻ trên hệ thống và thiết bị này.`}
          </span>
        </div>
      </div>
    );
  }

  // LESSONS 15, 16, 17: RENDER ONLY CARDS BELONGING TO THIS LESSON
  const lessonCards = getExperimentCardsForLesson(lessonId);
  const completedInLesson = lessonCards.filter((c) => {
    const p = progressMap[c.id];
    return Boolean(p && p.hasCompared && hasRecordedObservation(c, p));
  }).length;

  // Group logic for Lesson 15 (Card 1 standalone, Cards 2 & 3 inside "Phản ứng oxi hoá hexane")
  const standaloneCards = lessonCards.filter((c) => !c.groupId);
  const groupedSections: { groupId: string; groupTitle: string; cards: HydrocarbonExperimentCard[] }[] = [];
  lessonCards.forEach((c) => {
    if (c.groupId && c.groupTitle) {
      let existing = groupedSections.find((g) => g.groupId === c.groupId);
      if (!existing) {
        existing = { groupId: c.groupId, groupTitle: c.groupTitle, cards: [] };
        groupedSections.push(existing);
      }
      existing.cards.push(c);
    }
  });

  if (isLoading) {
    return (
      <div className="p-8 lab-card text-center text-xs text-[#64748B]">
        Đang tải dữ liệu thí nghiệm và bài làm đã lưu của em...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Summary & Storage Mechanism Info Bar */}
      <div className="p-4 md:p-5 lab-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-extrabold text-[#1E293B]">
            Hoạt động tự học thí nghiệm · Bài {lessonId} ({lessonCards.length} thẻ)
          </div>
          <p className="text-xs text-[#64748B]">
            {isDeviceOnly
              ? `Lưu ý: Câu trả lời (dự đoán, quan sát, ý sửa) của em (${currentUser.fullName}) hiện chỉ lưu trên thiết bị này.`
              : `Dự đoán, quan sát và ý sửa của em (${currentUser.fullName}) được lưu tự động theo từng thẻ trên hệ thống và thiết bị này.`}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] shrink-0 tabular-nums">
          <FlaskConical className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>Hoàn thành: {completedInLesson} / {lessonCards.length} thẻ</span>
        </div>
      </div>

      {/* Standalone cards for this lesson */}
      {standaloneCards.map((card) => (
        <ExperimentCardItem
          key={card.id}
          card={card}
          progress={progressMap[card.id] || createEmptyProgress(card.id)}
          saveStatus={saveStatuses[card.id] || 'idle'}
          onUpdateProgress={handleUpdateProgress}
        />
      ))}

      {/* Grouped cards (e.g., Lesson 15: "Phản ứng oxi hoá hexane" containing Cards 2 and 3) */}
      {groupedSections.map((group) => (
        <section
          key={group.groupId}
          className="p-4 md:p-6 rounded-3xl bg-slate-50/90 border border-slate-200 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h3 className="text-base md:text-lg font-bold text-slate-900">
              {group.groupTitle}
            </h3>
            <span className="text-xs font-medium text-slate-500">
              Gồm thẻ {group.cards.map((c) => c.cardNumber).join(' và ')}
            </span>
          </div>

          <div className="space-y-6">
            {group.cards.map((card) => (
              <ExperimentCardItem
                key={card.id}
                card={card}
                progress={progressMap[card.id] || createEmptyProgress(card.id)}
                saveStatus={saveStatuses[card.id] || 'idle'}
                onUpdateProgress={handleUpdateProgress}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
