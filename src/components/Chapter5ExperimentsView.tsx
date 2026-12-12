import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Columns2,
  Eye,
  EyeOff,
  FlaskConical,
  HelpCircle,
  Layers,
  Maximize2,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  CHAPTER5_COMPARISON_ROWS,
  CHAPTER5_EXPERIMENTS,
  CHAPTER5_REVIEW_QUIZ,
  Chapter5ExperimentActivity,
  Chapter5VideoSource,
} from '../data/chapter5Experiments';
import { Chapter5ActivityEquations } from './Chapter5ExpEquations';
import { PhenolRingNumberingSvg } from './PhenolChemDiagrams';
import { apiService } from '../services/api';
import { StudentExperimentProgress, User } from '../types';
import { ChemistryClickToLoadVideo } from './ChemistryLabVectors';

interface Chapter5ExperimentsViewProps {
  lessonId: number;
  currentUser: User;
  focusedCardId?: string | null;
  onJumpToLessonExperiments?: (targetLessonId: number) => void;
}

type FilterKey = '19' | '20' | '21' | '22' | 'all';

const createEmptyProgress = (cardId: string): StudentExperimentProgress => ({
  cardId,
  prediction: '',
  observation: '',
  hasCompared: false,
  revisionNote: '',
  isCompleted: false,
  updatedAt: new Date().toISOString(),
});

const getInitialFilter = (lessonId: number): FilterKey => {
  if (lessonId === 19) return '19';
  if (lessonId === 20) return '20';
  if (lessonId === 21) return '21';
  if (lessonId === 22) return '22';
  return 'all';
};

interface VideoFrameCardProps {
  video: Chapter5VideoSource;
  compact?: boolean;
}

const VideoFrameCard: React.FC<VideoFrameCardProps> = ({ video, compact = false }) => {
  return (
    <ChemistryClickToLoadVideo
      youtubeId={video.youtubeId}
      youtubeUrl={video.youtubeUrl}
      title={video.videoTitle}
      channelName={video.channelName}
      mediaLabel={video.mediaLabel}
      branchTitle={video.branchTitle}
      note={video.note}
      compact={compact}
    />
  );
};

interface Chapter5ActivityCardProps {
  activity: Chapter5ExperimentActivity;
  progress: StudentExperimentProgress;
  isHighlighted: boolean;
  saveStatus: 'idle' | 'saving' | 'saved';
  onUpdateFields: (patch: Partial<StudentExperimentProgress>) => void;
  onManualSave: () => void;
  onToggleCompleted: () => void;
  onOpenZoom: (figure: { src: string; alt: string; caption: string; source: string }) => void;
}

const Chapter5ActivityCard: React.FC<Chapter5ActivityCardProps> = ({
  activity,
  progress,
  isHighlighted,
  saveStatus,
  onUpdateFields,
  onManualSave,
  onToggleCompleted,
  onOpenZoom,
}) => {
  const [showObservation, setShowObservation] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showDiscoveryAnswer, setShowDiscoveryAnswer] = useState(false);
  const [activeBranch, setActiveBranch] = useState<'A' | 'B'>('A');
  const [branchLayout, setBranchLayout] = useState<'tabs' | 'split'>('tabs');
  const [showRingNumbers, setShowRingNumbers] = useState(true);

  const isCompleted = progress.isCompleted;

  return (
    <article
      id={`ch5-activity-${activity.id}`}
      className={`rounded-[20px] bg-white border transition-all duration-300 ${
        isHighlighted
          ? 'border-[#2563EB] ring-4 ring-blue-100 shadow-md'
          : 'border-[#E2E8F0] shadow-xs'
      } p-5 sm:p-6 md:p-7 space-y-5 scroll-mt-24`}
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${
              activity.isKnowledgeExploration
                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                : 'bg-[#F0FDFA] border-[#99F6E4] text-[#0D9488]'
            }`}
          >
            {activity.isKnowledgeExploration ? (
              <BookOpen className="w-5 h-5" />
            ) : (
              <FlaskConical className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-[#2563EB]">
              <span>Hoạt động {activity.activityNumber}</span>
              <span className="text-slate-300">·</span>
              <span className="text-[#475569]">{activity.lessonTitle}</span>
              <span className="text-slate-300">·</span>
              <span className="text-[#64748B] font-semibold">{activity.pageRef}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-[#1E293B] tracking-tight leading-snug">
              {activity.activityNumber}. {activity.title}
            </h3>
          </div>
        </div>

        {/* Explicit user-controlled completion toggle */}
        <button
          type="button"
          onClick={onToggleCompleted}
          aria-pressed={isCompleted}
          className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all shrink-0 cursor-pointer ${
            isCompleted
              ? 'bg-[#0D9488] text-white border-[#0D9488] shadow-xs hover:bg-[#0F766E]'
              : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB] hover:text-[#2563EB]'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Đã hoàn thành</span>
            </>
          ) : (
            <>
              <Circle className="w-4 h-4 text-[#94A3B8]" />
              <span>Đánh dấu đã hoàn thành</span>
            </>
          )}
        </button>
      </div>

      {/* Mục tiêu & Dụng cụ/Hóa chất */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#64748B]">
            Mục tiêu quan sát
          </div>
          <p className="text-[14.5px] text-[#1E293B] leading-relaxed font-medium">
            {activity.objective}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#64748B]">
            {activity.setupLabel}
          </div>
          <p className="text-[14.5px] text-[#1E293B] leading-relaxed">
            {activity.setup}
          </p>
        </div>
      </div>

      {/* BƯỚC 1: DỰ ĐOÁN (trước khi xem) */}
      <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[11px] font-extrabold uppercase tracking-wide">
              Bước 1 · Dự đoán
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wide text-[#1E3A8A]">
              Câu hỏi dự đoán (trước khi xem)
            </span>
          </div>
          <span className="text-[11.5px] font-semibold text-[#64748B]">
            {saveStatus === 'saving'
              ? 'Đang lưu...'
              : saveStatus === 'saved'
              ? 'Đã lưu tự động'
              : 'Tự động lưu theo tài khoản'}
          </span>
        </div>
        <p className="text-[15px] font-bold text-[#1E293B] leading-relaxed">
          {activity.predictionQuestion}
        </p>
        <textarea
          rows={2}
          value={progress.prediction}
          onChange={(e) => onUpdateFields({ prediction: e.target.value })}
          placeholder="Ghi dự đoán ban đầu của em tại đây (em có thể chỉnh sửa lại sau khi quan sát)..."
          className="w-full rounded-xl bg-white border border-[#BFDBFE] px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] resize-y"
        />
      </div>

      {/* Các bước tiến hành / khám phá kiến thức */}
      <div className="space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
          {activity.stepsHeading}
        </div>
        <ol className="space-y-2">
          {activity.steps.map((step, index) => (
            <li
              key={index}
              className="flex items-start gap-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-3 text-[14.5px] text-[#1E293B] leading-relaxed"
            >
              <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Video / Bài giảng Section */}
      {activity.hasTwoBranches ? (
        <div className="space-y-3">
          {/* Branch Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]">
              {branchLayout === 'tabs' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveBranch('A')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeBranch === 'A'
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'text-[#1E293B] hover:bg-white'
                    }`}
                  >
                    Nhánh A: Phenol + NaOH
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveBranch('B')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeBranch === 'B'
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'text-[#1E293B] hover:bg-white'
                    }`}
                  >
                    Nhánh B: Phenol + Na₂CO₃
                  </button>
                </>
              ) : (
                <span className="px-2.5 py-1 text-xs font-bold text-[#1E293B]">
                  Đang xem song song cả 2 nhánh (NaOH &amp; Na₂CO₃)
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setBranchLayout((prev) => (prev === 'tabs' ? 'split' : 'tabs'))}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] text-xs font-bold text-[#1E293B] transition-colors cursor-pointer"
            >
              {branchLayout === 'tabs' ? (
                <>
                  <Columns2 className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>So sánh song song 2 nhánh</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Chuyển sang xem theo từng tab</span>
                </>
              )}
            </button>
          </div>

          {branchLayout === 'split' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activity.videos.map((vid) => (
                <VideoFrameCard key={vid.id} video={vid} compact />
              ))}
            </div>
          ) : (
            activity.videos
              .filter((vid) => vid.branchCode === activeBranch)
              .map((vid) => <VideoFrameCard key={vid.id} video={vid} />)
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {activity.videos.map((vid) => (
            <VideoFrameCard key={vid.id} video={vid} />
          ))}
        </div>
      )}

      {/* BƯỚC 2: QUAN SÁT (Ghi chú cá nhân + nút mở Hiện tượng / Giải thích) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[#F59E0B] text-white text-[11px] font-extrabold uppercase tracking-wide">
              Bước 2 · Quan sát
            </span>
            <label
              htmlFor={`obs-${activity.id}`}
              className="text-xs font-extrabold uppercase tracking-wide text-[#1E293B] flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4 text-[#D97706]" />
              <span>
                {activity.isKnowledgeExploration
                  ? 'Em ghi nhớ được điểm nào quan trọng?'
                  : 'Em quan sát được hiện tượng gì?'}
              </span>
            </label>
          </div>
          <button
            type="button"
            onClick={onManualSave}
            className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F1F5F9] hover:bg-slate-200 text-[#1E293B] text-xs font-bold transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu ghi chú</span>
          </button>
        </div>
        <textarea
          id={`obs-${activity.id}`}
          rows={2}
          value={progress.observation}
          onChange={(e) => onUpdateFields({ observation: e.target.value })}
          placeholder={
            activity.isKnowledgeExploration
              ? 'Ghi lại vị trí nhóm thế, tên sản phẩm và lưu ý an toàn mà em rút ra...'
              : 'Mô tả màu sắc, kết tủa, ngọn lửa hoặc sự thay đổi trạng thái em quan sát được...'
          }
          className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] resize-y"
        />
      </div>

      {/* Interactive Reveal Action Bar */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => setShowObservation((prev) => !prev)}
          className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
            showObservation
              ? 'bg-[#D97706] text-white border-[#D97706] shadow-xs'
              : 'bg-[#FFFBEB] text-[#78350F] border-[#FCD34D] hover:bg-amber-100'
          }`}
        >
          {showObservation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{showObservation ? 'Ẩn hiện tượng' : 'Xem hiện tượng'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowExplanation((prev) => !prev)}
          className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
            showExplanation
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
              : 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] hover:bg-blue-100'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{showExplanation ? 'Ẩn giải thích & kết luận' : 'Xem giải thích & kết luận'}</span>
        </button>
      </div>

      {/* Panel 1: Hiện tượng quan sát (#FFFBEB vàng nhạt, chữ nâu đậm dễ đọc) + Hình SGK */}
      {showObservation && (
        <div className="rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#78350F]">
            <Eye className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>
              {activity.isKnowledgeExploration
                ? '2. Thông tin sản phẩm theo SGK'
                : '2. Hiện tượng quan sát theo SGK'}
            </span>
          </div>

          <ul className="space-y-2 text-[15px] text-[#78350F] leading-relaxed">
            {activity.observationPoints.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-2.5 shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          {activity.observationDistinctionNote && (
            <div className="rounded-xl bg-white/90 border border-[#FCD34D] px-3.5 py-3 text-[13.5px] text-[#1E293B] leading-relaxed">
              <strong className="text-[#92400E]">Lưu ý khoa học: </strong>
              {activity.observationDistinctionNote}
            </div>
          )}

          {activity.sgkFigure && (
            <figure className="rounded-2xl bg-white border border-[#FDE68A] p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-[#64748B]">
                  Hình minh họa từ SGK Hóa học 11
                </span>
                <button
                  type="button"
                  onClick={() => onOpenZoom(activity.sgkFigure!)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F1F5F9] hover:bg-slate-200 text-xs font-bold text-[#1E293B] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Phóng to</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onOpenZoom(activity.sgkFigure!)}
                className="block mx-auto group relative rounded-xl overflow-hidden border border-[#E2E8F0] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-zoom-in"
                aria-label={`Phóng to ${activity.sgkFigure.caption}`}
              >
                <img
                  src={activity.sgkFigure.src}
                  alt={activity.sgkFigure.alt}
                  className="max-h-[340px] w-auto object-contain mx-auto transition-transform duration-200 group-hover:scale-[1.02]"
                  loading="lazy"
                />
              </button>
              <figcaption className="text-center space-y-0.5">
                <p className="text-xs sm:text-[13px] font-bold text-[#1E293B]">
                  {activity.sgkFigure.caption}
                </p>
                <p className="text-[11.5px] text-[#64748B]">{activity.sgkFigure.source}</p>
              </figcaption>
            </figure>
          )}
        </div>
      )}

      {/* BƯỚC 3 & BƯỚC 4: Giải thích & Phương trình (#EFF6FF) + Kết luận (#F0FDFA) */}
      {showExplanation && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8]">
              <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>3. Giải thích và phương trình hóa học</span>
            </div>

            <ul className="space-y-2 text-[15px] text-[#1E293B] leading-relaxed">
              {activity.explanationPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2.5 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <Chapter5ActivityEquations activityId={activity.id} />

            {/* Sơ đồ minh họa riêng cho HĐ 6 (Nitro hóa phenol) */}
            {activity.isKnowledgeExploration && (
              <div className="rounded-2xl bg-white border border-[#BFDBFE] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wide text-[#2563EB]">
                      Sơ đồ minh họa
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Minh họa vị trí nhóm –OH (số 1) và ba vị trí ưu tiên thế 2, 4, 6 trên vòng benzene của phenol.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRingNumbers((prev) => !prev)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-blue-100 border border-[#BFDBFE] text-xs font-bold text-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    <span>{showRingNumbers ? 'Ẩn số vị trí 1–6' : 'Hiện số vị trí 1–6'}</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <PhenolRingNumberingSvg showNumbers={showRingNumbers} />
                </div>
                <p className="text-[11.5px] font-semibold text-[#64748B] text-center">
                  Sơ đồ minh họa cấu tạo định hướng thế trên vòng benzene — không phải ảnh chụp thực nghiệm.
                </p>
              </div>
            )}
          </div>

          {/* Bước 4: Kết luận (#F0FDFA + #0D9488) */}
          <div className="rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] p-4 sm:p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[#0F766E]">
                4. Kết luận rút ra
              </div>
              <p className="text-[15px] font-semibold text-[#115E59] leading-relaxed">
                {activity.conclusion}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Câu hỏi khám phá (đóng/mở độc lập) */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 flex-1 min-w-[220px]">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#64748B]">
              <HelpCircle className="w-4 h-4 text-[#2563EB]" />
              <span>Câu hỏi khám phá</span>
            </div>
            <p className="text-[15px] font-bold text-[#1E293B] leading-relaxed">
              {activity.discoveryQuestion}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDiscoveryAnswer((prev) => !prev)}
            className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
              showDiscoveryAnswer
                ? 'bg-[#1E293B] text-white border-[#1E293B]'
                : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB] hover:text-[#2563EB]'
            }`}
          >
            {showDiscoveryAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showDiscoveryAnswer ? 'Ẩn giải thích' : 'Xem giải thích'}</span>
          </button>
        </div>

        {showDiscoveryAnswer && (
          <div className="rounded-xl bg-white border border-[#BFDBFE] p-3.5 text-[14.5px] text-[#1E293B] leading-relaxed">
            <strong className="text-[#1D4ED8]">Gợi ý giải thích: </strong>
            {activity.discoveryAnswer}
          </div>
        )}
      </div>

      {/* Lưu ý an toàn */}
      <div
        className={`rounded-2xl p-3.5 sm:p-4 flex items-start gap-3 border ${
          activity.isKnowledgeExploration
            ? 'bg-rose-50/90 border-rose-200 text-rose-950'
            : 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]'
        }`}
      >
        {activity.isKnowledgeExploration ? (
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        )}
        <div className="text-[13.5px] leading-relaxed">
          <span className="font-extrabold">Lưu ý an toàn: </span>
          <span>{activity.safetyNote}</span>
        </div>
      </div>

      {/* Card Footer Completion Toggle */}
      <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#64748B]">
          Trạng thái hoàn thành chỉ cập nhật khi em chủ động bấm xác nhận.
        </span>
        <button
          type="button"
          onClick={onToggleCompleted}
          className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            isCompleted
              ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4] hover:bg-teal-100'
              : 'bg-[#2563EB] text-white border-[#2563EB] hover:bg-[#1D4ED8]'
          }`}
        >
          <Check className="w-4 h-4" />
          <span>{isCompleted ? 'Đã hoàn thành hoạt động này' : 'Đánh dấu đã hoàn thành'}</span>
        </button>
      </div>
    </article>
  );
};

export const Chapter5ExperimentsView: React.FC<Chapter5ExperimentsViewProps> = ({
  lessonId,
  currentUser,
  focusedCardId,
}) => {
  const [filter, setFilter] = useState<FilterKey>(() => getInitialFilter(lessonId));
  const [progressMap, setProgressMap] = useState<Record<string, StudentExperimentProgress>>({});
  const [saveStatusMap, setSaveStatusMap] = useState<Record<string, 'idle' | 'saving' | 'saved'>>({});
  const [highlightedId, setHighlightedId] = useState<string | null>(focusedCardId ?? null);
  const [zoomFigure, setZoomFigure] = useState<{
    src: string;
    alt: string;
    caption: string;
    source: string;
  } | null>(null);

  // Review quiz state (Bài 22 — 3 câu củng cố)
  const [quizSelections, setQuizSelections] = useState<Record<string, string>>({});

  const saveTimersRef = useRef<Record<string, number>>({});

  // Sync filter when user navigates to another lesson in Chapter 5
  useEffect(() => {
    setFilter(getInitialFilter(lessonId));
  }, [lessonId]);

  // Load persisted per-student progress
  useEffect(() => {
    let active = true;
    apiService
      .getExperimentProgress(currentUser.id)
      .then((res) => {
        if (!active) return;
        setProgressMap(res.progress || {});
      })
      .catch(() => {
        // Keep empty state gracefully
      });

    return () => {
      active = false;
    };
  }, [currentUser.id]);

  // Cleanup pending debounce timers on unmount
  useEffect(() => {
    const timers = saveTimersRef.current;
    return () => {
      Object.keys(timers).forEach((key) => window.clearTimeout(timers[key]));
    };
  }, []);

  // Close lightbox on Escape
  useEffect(() => {
    if (!zoomFigure) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomFigure(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomFigure]);

  // Scroll to focused card if passed
  useEffect(() => {
    if (!focusedCardId) return;
    const target = CHAPTER5_EXPERIMENTS.find((item) => item.id === focusedCardId);
    if (!target) return;
    setFilter(String(target.lessonId) as FilterKey);
    setHighlightedId(target.id);
    window.setTimeout(() => {
      document.getElementById(`ch5-activity-${target.id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 120);
  }, [focusedCardId]);

  const persistCard = async (cardId: string, record: StudentExperimentProgress) => {
    setSaveStatusMap((prev) => ({ ...prev, [cardId]: 'saving' }));
    try {
      await apiService.saveExperimentCardProgress(currentUser.id, cardId, record);
      setSaveStatusMap((prev) => ({ ...prev, [cardId]: 'saved' }));
    } catch {
      setSaveStatusMap((prev) => ({ ...prev, [cardId]: 'idle' }));
    }
  };

  const handleUpdateFields = (cardId: string, patch: Partial<StudentExperimentProgress>) => {
    setProgressMap((prev) => {
      const current = prev[cardId] ?? createEmptyProgress(cardId);
      const next: StudentExperimentProgress = {
        ...current,
        ...patch,
        cardId,
        updatedAt: new Date().toISOString(),
      };

      if (saveTimersRef.current[cardId]) {
        window.clearTimeout(saveTimersRef.current[cardId]);
      }
      setSaveStatusMap((st) => ({ ...st, [cardId]: 'saving' }));
      saveTimersRef.current[cardId] = window.setTimeout(() => {
        void persistCard(cardId, next);
      }, 450);

      return { ...prev, [cardId]: next };
    });
  };

  const handleManualSave = (cardId: string) => {
    if (saveTimersRef.current[cardId]) {
      window.clearTimeout(saveTimersRef.current[cardId]);
    }
    const current = progressMap[cardId] ?? createEmptyProgress(cardId);
    const next: StudentExperimentProgress = {
      ...current,
      updatedAt: new Date().toISOString(),
    };
    setProgressMap((prev) => ({ ...prev, [cardId]: next }));
    void persistCard(cardId, next);
  };

  const handleToggleCompleted = (cardId: string) => {
    if (saveTimersRef.current[cardId]) {
      window.clearTimeout(saveTimersRef.current[cardId]);
    }
    setProgressMap((prev) => {
      const current = prev[cardId] ?? createEmptyProgress(cardId);
      const next: StudentExperimentProgress = {
        ...current,
        isCompleted: !current.isCompleted,
        updatedAt: new Date().toISOString(),
      };
      void persistCard(cardId, next);
      return { ...prev, [cardId]: next };
    });
  };

  const handleJumpToActivity = (activity: Chapter5ExperimentActivity) => {
    const needsSwitch = filter !== 'all' && filter !== String(activity.lessonId);
    if (needsSwitch) {
      setFilter(String(activity.lessonId) as FilterKey);
    }
    setHighlightedId(activity.id);
    window.setTimeout(() => {
      document.getElementById(`ch5-activity-${activity.id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, needsSwitch ? 120 : 20);
    window.setTimeout(() => {
      setHighlightedId((prev) => (prev === activity.id ? null : prev));
    }, 2400);
  };

  const completedCount = useMemo(
    () => CHAPTER5_EXPERIMENTS.filter((act) => progressMap[act.id]?.isCompleted).length,
    [progressMap]
  );

  const visibleActivities = useMemo(() => {
    if (filter === 'all') return CHAPTER5_EXPERIMENTS;
    if (filter === '22') return [];
    const targetLesson = Number(filter);
    return CHAPTER5_EXPERIMENTS.filter((act) => act.lessonId === targetLesson);
  }, [filter]);

  const quizStats = useMemo(() => {
    const answered = Object.keys(quizSelections).length;
    const correct = CHAPTER5_REVIEW_QUIZ.filter(
      (q) => quizSelections[q.id] && quizSelections[q.id] === q.correctKey
    ).length;
    return { answered, correct, total: CHAPTER5_REVIEW_QUIZ.length };
  }, [quizSelections]);

  const filterOptions: { key: FilterKey; label: string }[] = [
    { key: '19', label: 'Bài 19 (1)' },
    { key: '20', label: 'Bài 20 (2)' },
    { key: '21', label: 'Bài 21 (3)' },
    { key: '22', label: 'Ôn tập chương 5' },
    { key: 'all', label: 'Tất cả (6)' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header & Progress Bar & Filter Controls */}
      <section className="lab-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
              Chương 5 · Dẫn xuất halogen – Alcohol – Phenol · Hóa học 11 (KNTT)
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E293B] tracking-tight">
              Thí nghiệm &amp; Khám phá
            </h2>
            <p className="text-sm text-[#64748B]">
              1. Dự đoán – 2. Quan sát hiện tượng – 3. Giải thích bằng hóa học – 4. Rút ra kết luận
            </p>
          </div>

          <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 min-w-[230px] space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs font-bold text-[#1E3A8A]">
              <span>Tiến độ hoàn thành</span>
              <span className="text-sm font-black text-[#2563EB]">
                {completedCount} / {CHAPTER5_EXPERIMENTS.length} hoạt động
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-blue-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                style={{ width: `${(completedCount / CHAPTER5_EXPERIMENTS.length) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-[#64748B]">
              Ghi chú lưu riêng cho <strong className="text-[#1E293B]">{currentUser.fullName}</strong>
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {filterOptions.map((opt) => {
            const isActive = filter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                    : 'bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Quick-jump list for all 6 SGK activities */}
        <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
          <div className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#64748B]">
            Chuyển nhanh đến 6 hoạt động SGK (Hoạt động 4 gồm 2 nhánh NaOH và Na₂CO₃):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {CHAPTER5_EXPERIMENTS.map((act) => {
              const done = Boolean(progressMap[act.id]?.isCompleted);
              const isInView =
                filter === 'all' || filter === String(act.lessonId);
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => handleJumpToActivity(act)}
                  className={`min-h-[42px] flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    done
                      ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E] hover:bg-teal-50'
                      : isInView
                      ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E293B] hover:border-[#2563EB]'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-slate-300 hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="truncate">{act.shortTitle}</span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                  ) : (
                    <span className="text-[11px] font-bold text-[#64748B] shrink-0">
                      Bài {act.lessonId}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Activity Cards (Bài 19, 20, 21, or Tất cả) */}
      {filter !== '22' && (
        <div className="space-y-6">
          {visibleActivities.map((activity) => (
            <Chapter5ActivityCard
              key={activity.id}
              activity={activity}
              progress={progressMap[activity.id] ?? createEmptyProgress(activity.id)}
              isHighlighted={highlightedId === activity.id}
              saveStatus={saveStatusMap[activity.id] ?? 'idle'}
              onUpdateFields={(patch) => handleUpdateFields(activity.id, patch)}
              onManualSave={() => handleManualSave(activity.id)}
              onToggleCompleted={() => handleToggleCompleted(activity.id)}
              onOpenZoom={(fig) => setZoomFigure(fig)}
            />
          ))}
        </div>
      )}

      {/* Bài 22: Ôn tập Chương 5 — Bảng so sánh 6 hoạt động + 3 câu hỏi củng cố */}
      {filter === '22' && (
        <div className="space-y-6">
          {/* 1. Bảng so sánh tổng hợp 6 hoạt động */}
          <section className="lab-card p-5 sm:p-6 md:p-7 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                Bài 22 · Ôn tập chương 5
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#1E293B]">
                Bảng tổng hợp &amp; so sánh 6 hoạt động thí nghiệm – khám phá
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Đối chiếu nhanh hiện tượng và dấu hiệu nhận biết cốt lõi của 6 hoạt động trong Chương 5. Bấm{' '}
                <strong className="text-[#1E293B]">Về thí nghiệm</strong> ở mỗi dòng để mở lại hoạt động tương ứng.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#EFF6FF] border-b border-[#E2E8F0] text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8]">
                    <th className="py-3.5 px-4 w-[210px]">Hoạt động</th>
                    <th className="py-3.5 px-4 w-[165px]">Bài học · SGK</th>
                    <th className="py-3.5 px-4">Dấu hiệu / Kiến thức trọng tâm</th>
                    <th className="py-3.5 px-4 w-[145px] text-right">Liên kết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {CHAPTER5_COMPARISON_ROWS.map((row) => {
                    const targetAct = CHAPTER5_EXPERIMENTS.find((a) => a.id === row.activityId);
                    const isDone = Boolean(progressMap[row.activityId]?.isCompleted);

                    return (
                      <tr key={row.activityId} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-start gap-2">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                            ) : (
                              <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                {row.activityNumber}
                              </span>
                            )}
                            <span className="font-bold text-[#1E293B] leading-snug">{row.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top text-xs text-[#64748B]">
                          <div className="font-bold text-[#1E293B]">{row.lessonLabel}</div>
                          <div className="text-[#64748B] mt-0.5">{row.pageRef}</div>
                        </td>
                        <td className="py-3.5 px-4 align-top text-[14px] text-[#334155] leading-relaxed">
                          {row.keySign}
                        </td>
                        <td className="py-3.5 px-4 align-top text-right">
                          {targetAct && (
                            <button
                              type="button"
                              onClick={() => handleJumpToActivity(targetAct)}
                              className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#2563EB] text-[#1D4ED8] hover:text-white text-xs font-bold border border-[#BFDBFE] hover:border-[#2563EB] transition-colors cursor-pointer"
                            >
                              <span>Về thí nghiệm</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. 3 câu hỏi củng cố tương tác */}
          <section className="lab-card p-5 sm:p-6 md:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div className="space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
                  Củng cố nhanh sau khi ôn bảng
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#1E293B]">
                  3 câu hỏi kiểm tra nhận biết hiện tượng Chương 5
                </h3>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#1E293B]">
                  Kết quả:{' '}
                  <span className="text-[#2563EB] font-black">
                    {quizStats.correct} / {quizStats.total} câu đúng
                  </span>
                </div>
                {quizStats.answered > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuizSelections({})}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#1E293B] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm lại</span>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {CHAPTER5_REVIEW_QUIZ.map((item, qIdx) => {
                const chosen = quizSelections[item.id];
                const isAnswered = Boolean(chosen);
                const isCorrect = chosen === item.correctKey;

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-[#2563EB] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        {qIdx + 1}
                      </span>
                      <p className="text-[15.5px] font-bold text-[#1E293B] leading-relaxed">
                        {item.question}
                      </p>
                    </div>

                    <div
                      className={`grid gap-2.5 ${
                        item.type === 'true_false'
                          ? 'grid-cols-2 max-w-sm'
                          : 'grid-cols-1 sm:grid-cols-2'
                      }`}
                    >
                      {item.options.map((opt) => {
                        const isPicked = chosen === opt.key;
                        const isRightOpt = opt.key === item.correctKey;

                        let optionClasses =
                          'bg-white border-[#E2E8F0] text-[#1E293B] hover:border-[#2563EB] hover:bg-[#EFF6FF]';
                        if (isAnswered) {
                          if (isRightOpt) {
                            optionClasses =
                              'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E] font-bold';
                          } else if (isPicked && !isRightOpt) {
                            optionClasses = 'bg-rose-50 border-rose-400 text-rose-950 font-bold';
                          } else {
                            optionClasses = 'bg-white/60 border-[#E2E8F0] text-[#64748B]';
                          }
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() =>
                              setQuizSelections((prev) => ({ ...prev, [item.id]: opt.key }))
                            }
                            className={`min-h-[44px] flex items-center justify-between gap-2 text-left px-4 py-3 rounded-xl border text-sm transition-all cursor-pointer ${optionClasses}`}
                          >
                            <span>{opt.label}</span>
                            {isAnswered && isRightOpt && (
                              <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                            )}
                            {isAnswered && isPicked && !isRightOpt && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`rounded-xl p-3.5 border text-[14px] leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50/90 border-rose-200 text-rose-950'
                        }`}
                      >
                        <div className="font-extrabold mb-1">
                          {isCorrect ? 'Chính xác!' : 'Chưa chính xác — xem lại giải thích:'}
                        </div>
                        <p>{item.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Lightbox Modal để phóng to hình minh họa SGK */}
      {zoomFigure && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomFigure(null)}
          role="dialog"
          aria-modal="true"
          aria-label={zoomFigure.caption}
        >
          <div
            className="relative max-w-3xl w-full rounded-3xl bg-white p-4 sm:p-6 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-extrabold text-slate-900">{zoomFigure.caption}</div>
              <button
                type="button"
                onClick={() => setZoomFigure(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Đóng</span>
              </button>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-center max-h-[72vh] overflow-auto">
              <img
                src={zoomFigure.src}
                alt={zoomFigure.alt}
                className="max-h-[66vh] w-auto object-contain rounded-lg"
              />
            </div>
            <p className="text-xs text-slate-500 text-center">{zoomFigure.source}</p>
          </div>
        </div>
      )}
    </div>
  );
};
