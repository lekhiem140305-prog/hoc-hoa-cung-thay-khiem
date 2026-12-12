import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Lock,
  RefreshCw,
  RotateCcw,
  Search,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  GradingStatus,
  LeaderboardEntry,
  LeaderboardResponse,
  User,
} from '../types';
import { apiService } from '../services/api';
import {
  formatDurationClock,
  formatOfficialScoreVi,
} from '../utils/leaderboardRanking';
import { StudentAvatar, TrophySvg } from './TrophySvg';

export interface PersonalResultSummary {
  submissionId: string;
  studentName: string;
  className: string;
  examTitle: string;
  score: number;
  maxScore: number;
  correctCount?: number;
  totalQuestions?: number;
  correctCountLabel?: string;
  durationSeconds?: number | null;
  completedAt: string;
  status: GradingStatus;
  justSubmitted?: boolean;
}

interface HonorBoardSectionProps {
  examKey: string;
  currentUser: User;
  initialLeaderboard?: LeaderboardResponse | null;
  compact?: boolean;
  onLeaderboardLoaded?: (data: LeaderboardResponse) => void;
  externalModalOpen?: boolean;
  onExternalModalClose?: () => void;
}

function formatDateTimeVi(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Vừa hoàn thành';
  return d.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getRankLabel(rank: number, isTied: boolean): string {
  return isTied ? `Đồng hạng ${rank}` : `Hạng ${rank}`;
}

export const HonorBoardSection: React.FC<HonorBoardSectionProps> = ({
  examKey,
  currentUser,
  initialLeaderboard = null,
  compact = false,
  onLeaderboardLoaded,
  externalModalOpen = false,
  onExternalModalClose,
}) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardResponse | null>(initialLeaderboard);
  const [isLoading, setIsLoading] = useState<boolean>(!initialLeaderboard);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>(
    initialLeaderboard?.selectedClass || (currentUser.role === 'admin' ? 'ALL' : currentUser.className || 'ALL')
  );
  const [isFullModalOpen, setIsFullModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const modalVisible = isFullModalOpen || externalModalOpen;

  const closeModal = () => {
    setIsFullModalOpen(false);
    onExternalModalClose?.();
  };

  useEffect(() => {
    if (initialLeaderboard && initialLeaderboard.examKey === examKey) {
      setLeaderboard(initialLeaderboard);
      setSelectedClass(initialLeaderboard.selectedClass);
      setIsLoading(false);
      setErrorMsg(null);
      onLeaderboardLoaded?.(initialLeaderboard);
    }
  }, [initialLeaderboard, examKey]);

  const fetchLeaderboard = async (classOverride?: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await apiService.getLeaderboard({
        examKey,
        viewerId: currentUser.id,
        className: classOverride ?? (currentUser.role === 'admin' ? selectedClass : undefined),
      });
      setLeaderboard(data);
      setSelectedClass(data.selectedClass);
      onLeaderboardLoaded?.(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Không thể tải dữ liệu bảng xếp hạng.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!initialLeaderboard || initialLeaderboard.examKey !== examKey) {
      fetchLeaderboard(currentUser.role === 'admin' ? 'ALL' : undefined);
    }
  }, [examKey, currentUser.id]);

  // Close modal with Escape key
  useEffect(() => {
    if (!modalVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalVisible]);

  const handleClassFilterChange = (nextClass: string) => {
    setSelectedClass(nextClass);
    fetchLeaderboard(nextClass);
  };

  const tier1Entries = useMemo(
    () => (leaderboard?.entries || []).filter((e) => e.rank === 1),
    [leaderboard]
  );
  const tier2Entries = useMemo(
    () => (leaderboard?.entries || []).filter((e) => e.rank === 2),
    [leaderboard]
  );
  const tier3Entries = useMemo(
    () => (leaderboard?.entries || []).filter((e) => e.rank === 3),
    [leaderboard]
  );

  // Ordered podium rows for mobile/compact (Rank 1 -> Rank 2 -> Rank 3, including ties within rank)
  const top3Rows = useMemo(
    () => (leaderboard?.entries || []).filter((e) => e.rank >= 1 && e.rank <= 3),
    [leaderboard]
  );

  const recentPreview = useMemo(
    () => (leaderboard?.recentCompleted || []).slice(0, 3),
    [leaderboard]
  );
  const remainingCount = Math.max(
    0,
    (leaderboard?.totalCompletedStudents || 0) - recentPreview.length
  );

  const filteredModalEntries = useMemo(() => {
    const list = leaderboard?.entries || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.fullName.toLowerCase().includes(q) ||
        item.className.toLowerCase().includes(q)
    );
  }, [leaderboard, searchQuery]);

  // Loading Skeleton (no layout jump)
  if (isLoading && !leaderboard) {
    return (
      <div className="space-y-4">
        <div
          className="lab-card border-[#FCD34D]/60 bg-[#FFFEFA] p-5 sm:p-6 animate-pulse space-y-5"
          aria-busy="true"
          aria-label="Đang tải bảng vinh danh"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFFBEB]" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-44 rounded bg-slate-200" />
              <div className="h-3 w-56 rounded bg-slate-100" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="h-44 rounded-2xl bg-slate-100" />
            <div className="h-52 rounded-2xl bg-[#FFFBEB]" />
            <div className="h-40 rounded-2xl bg-slate-100" />
          </div>
        </div>
        <div className="lab-card p-5 animate-pulse space-y-3">
          <div className="h-4 w-48 rounded bg-slate-200" />
          <div className="h-10 rounded-xl bg-slate-100" />
          <div className="h-10 rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  // Error state with Retry button
  if (errorMsg && !leaderboard) {
    return (
      <div className="rounded-[22px] border border-rose-200 bg-white p-6 text-center space-y-3 shadow-xs">
        <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-slate-900">Không tải được bảng xếp hạng</h4>
          <p className="text-xs text-slate-600 max-w-md mx-auto">{errorMsg}</p>
        </div>
        <button
          type="button"
          onClick={() => fetchLeaderboard()}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Thử lại</span>
        </button>
      </div>
    );
  }

  // Hidden by teacher privacy setting
  if (leaderboard?.hiddenByTeacher) {
    return (
      <div className="rounded-[22px] border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
          <EyeOff className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-slate-900">
            Bảng vinh danh đang tạm ẩn theo cài đặt của giáo viên
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Điểm số cá nhân của bạn đã được lưu an toàn. Khi giáo viên bật tùy chọn “Cho học sinh xem bảng xếp hạng”, bảng vinh danh của lớp sẽ hiển thị tại đây.
          </p>
        </div>
      </div>
    );
  }

  const totalCompleted = leaderboard?.totalCompletedStudents || 0;
  const hasEntries = totalCompleted > 0;

  const renderPodiumColumn = (
    tier: 1 | 2 | 3,
    entries: LeaderboardEntry[]
  ) => {
    if (entries.length === 0) return null;

    const config = {
      1: {
        cardBg: 'bg-gradient-to-b from-[#FFFDF2] to-[#FFF6D6] border-[#E6C86E]',
        pedestalBg: 'bg-[#F5E1A4]/75 text-[#7A5B0B]',
        pedestalHeight: 'pt-6 pb-5',
        trophySize: 46,
        scoreColor: 'text-[#8C6407]',
        rankTextColor: 'text-[#8C6407]',
        avatarSize: 'lg' as const,
      },
      2: {
        cardBg: 'bg-gradient-to-b from-[#FFFFFF] to-[#F3F6FA] border-[#CFD6E2]',
        pedestalBg: 'bg-[#E3E8F0]/80 text-[#495362]',
        pedestalHeight: 'pt-5 pb-4',
        trophySize: 38,
        scoreColor: 'text-slate-800',
        rankTextColor: 'text-slate-600',
        avatarSize: 'md' as const,
      },
      3: {
        cardBg: 'bg-gradient-to-b from-[#FFFFFF] to-[#FCF3EA] border-[#E4BE99]',
        pedestalBg: 'bg-[#F3D7BA]/70 text-[#7A4414]',
        pedestalHeight: 'pt-4 pb-4',
        trophySize: 36,
        scoreColor: 'text-[#7C4718]',
        rankTextColor: 'text-[#8C511E]',
        avatarSize: 'md' as const,
      },
    }[tier];

    const isTiedGroup = entries.length > 1 || entries[0].isTied;
    const rankHeading = getRankLabel(tier, isTiedGroup);

    return (
      <div
        className={`rounded-2xl border ${config.cardBg} ${config.pedestalHeight} px-4 flex flex-col items-center text-center shadow-2xs transition-transform ${
          tier === 1 ? 'md:-mt-4 md:shadow-md md:shadow-amber-900/5' : ''
        }`}
      >
        <TrophySvg tier={tier} size={config.trophySize} className="mb-1.5 shrink-0" />
        <div className={`text-xs font-extrabold tracking-wide ${config.rankTextColor}`}>
          {rankHeading}
        </div>

        <div className="w-full mt-3 space-y-3">
          {entries.map((entry, idx) => (
            <div
              key={entry.userId}
              className={`flex flex-col items-center ${
                idx > 0 ? 'pt-3 border-t border-slate-200/70' : ''
              }`}
            >
              <StudentAvatar
                fullName={entry.fullName}
                avatarUrl={entry.avatarUrl}
                avatarConfig={entry.avatarConfig}
                role={entry.role}
                tier={tier}
                size={entries.length > 1 ? 'sm' : config.avatarSize}
              />

              <div className="mt-2.5 w-full min-w-0">
                <div className="text-sm font-bold text-slate-900 leading-snug break-words">
                  {entry.fullName}
                  {entry.isCurrentUser && (
                    <span className="ml-1.5 text-[11px] font-bold text-blue-700">
                      (Bạn)
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 break-words">
                  Lớp {entry.className.replace(/^Lớp\s+/i, '')}
                </div>
              </div>

              <div
                className={`mt-2.5 px-3 py-1 rounded-xl ${config.pedestalBg} font-black tabular-nums ${
                  tier === 1 ? 'text-lg' : 'text-base'
                }`}
              >
                {formatOfficialScoreVi(entry.score)}/{formatOfficialScoreVi(entry.maxScore)} điểm
              </div>

              {entry.durationSeconds !== null && (
                <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                  {formatDurationClock(entry.durationSeconds)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMobileRow = (entry: LeaderboardEntry) => {
    const tier = (entry.rank <= 3 ? entry.rank : 3) as 1 | 2 | 3;
    const rowTone =
      tier === 1
        ? 'bg-[#FFF9E6] border-[#F0D996]'
        : tier === 2
        ? 'bg-[#F4F6FA] border-[#D5DCE6]'
        : 'bg-[#FDF4EC] border-[#E8C5A5]';

    const scoreTone =
      tier === 1
        ? 'text-[#8C6407] bg-[#F7E5AC]/70'
        : tier === 2
        ? 'text-slate-800 bg-[#E3E8F0]/80'
        : 'text-[#7C4718] bg-[#F3D7BA]/70';

    return (
      <div
        key={entry.userId}
        className={`rounded-2xl border ${rowTone} px-3.5 py-3 flex items-center gap-3`}
      >
        <div className="flex flex-col items-center shrink-0 w-12">
          <TrophySvg tier={tier} size={30} />
          <span className="text-[10px] font-extrabold text-slate-700 mt-0.5 text-center leading-tight">
            {getRankLabel(entry.rank, entry.isTied)}
          </span>
        </div>

        <StudentAvatar
          fullName={entry.fullName}
          avatarUrl={entry.avatarUrl}
          avatarConfig={entry.avatarConfig}
          role={entry.role}
          tier={tier}
          size="sm"
        />

        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-slate-900 leading-snug break-words">
            {entry.fullName}
            {entry.isCurrentUser && (
              <span className="ml-1.5 text-[11px] font-bold text-blue-700">(Bạn)</span>
            )}
          </div>
          <div className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-1.5">
            <span>Lớp {entry.className.replace(/^Lớp\s+/i, '')}</span>
            {entry.durationSeconds !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatDurationClock(entry.durationSeconds)}</span>
              </>
            )}
          </div>
        </div>

        <div
          className={`shrink-0 px-2.5 py-1.5 rounded-xl font-black text-sm tabular-nums ${scoreTone}`}
        >
          {formatOfficialScoreVi(entry.score)}/{formatOfficialScoreVi(entry.maxScore)}
        </div>
      </div>
    );
  };

  // Determine desktop grid columns cleanly when only 1 or 2 tiers have real students
  const activeTierCount =
    (tier1Entries.length > 0 ? 1 : 0) +
    (tier2Entries.length > 0 ? 1 : 0) +
    (tier3Entries.length > 0 ? 1 : 0);

  return (
    <div className="space-y-4">
      {/* CARD 2: BẢNG VINH DANH TOP 3 */}
      <section
        aria-label="Bảng vinh danh Top 3"
        className="lab-card border-[#EAD59B] bg-[#FFFEFA] p-5 sm:p-6 space-y-5"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#F2E5BC]">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-[#ECD38B] flex items-center justify-center shrink-0">
              <TrophySvg tier={1} size={30} />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-black text-[#1E293B] tracking-tight">
                BẢNG VINH DANH
              </h3>
              <p className="text-xs sm:text-sm font-medium text-[#64748B] mt-0.5">
                Top 3 học sinh có điểm cao nhất
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                <span className="font-semibold text-[#2563EB] break-words">
                  {leaderboard?.examTitle}
                </span>
                <span aria-hidden="true">·</span>
                <span>Phạm vi: {leaderboard?.scopeLabel}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {leaderboard?.canFilterClasses && (leaderboard.availableClasses.length > 0) && (
              <select
                aria-label="Chọn phạm vi lớp xếp hạng"
                value={selectedClass}
                onChange={(e) => handleClassFilterChange(e.target.value)}
                className="min-h-[44px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="ALL">Tất cả các lớp</option>
                {leaderboard.availableClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls.toLowerCase().startsWith('lớp') || cls === 'Giáo viên'
                      ? cls
                      : `Lớp ${cls}`}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => fetchLeaderboard()}
              disabled={isLoading}
              className="min-h-[44px] min-w-[44px] p-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F5F8FF] text-[#64748B] transition-colors cursor-pointer disabled:opacity-50"
              title="Cập nhật bảng vinh danh"
              aria-label="Cập nhật bảng vinh danh"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Inline refresh warning if stale */}
        {errorMsg && leaderboard && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-amber-900">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => fetchLeaderboard()}
              className="font-bold underline shrink-0 cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Content: Empty vs Real Top 3 */}
        {!hasEntries ? (
          <div className="py-8 px-4 text-center space-y-2.5">
            <TrophySvg tier="empty" size={56} className="mx-auto opacity-80" />
            <p className="text-sm font-bold text-slate-700">
              Bảng vinh danh sẽ xuất hiện khi có bài được chấm
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Chưa có học sinh nào có điểm chính thức trong phạm vi {leaderboard?.scopeLabel}.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Podium Layout (Rank 2 - Rank 1 - Rank 3) */}
            {!compact && (
              <div
                className={`hidden md:grid gap-4 items-end pt-3 ${
                  activeTierCount === 1
                    ? 'md:grid-cols-1 max-w-sm mx-auto'
                    : activeTierCount === 2
                    ? 'md:grid-cols-2 max-w-2xl mx-auto'
                    : 'md:grid-cols-3'
                }`}
              >
                {tier2Entries.length > 0 && renderPodiumColumn(2, tier2Entries)}
                {tier1Entries.length > 0 && renderPodiumColumn(1, tier1Entries)}
                {tier3Entries.length > 0 && renderPodiumColumn(3, tier3Entries)}
              </div>
            )}

            {/* Mobile / Narrow Card Rows (Rank 1 -> Rank 2 -> Rank 3) */}
            <div className={`${compact ? 'space-y-2.5' : 'md:hidden space-y-2.5'}`}>
              {top3Rows.map((entry) => renderMobileRow(entry))}
            </div>

            {/* Footer: Policy note + "Xem toàn bộ bảng xếp hạng" button */}
            <div className="pt-3 border-t border-[#F2E5BC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-[11.5px] text-slate-500 leading-relaxed space-y-0.5">
                <p className="font-semibold text-slate-600">
                  {leaderboard?.rankingPolicyNote}
                </p>
                <p>{leaderboard?.tieBreakerNote}</p>
              </div>

              <button
                type="button"
                onClick={() => setIsFullModalOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer self-start sm:self-center"
              >
                Xem toàn bộ bảng xếp hạng
              </button>
            </div>
          </>
        )}
      </section>

      {/* CARD 3: DANH SÁCH HỌC SINH ĐÃ HOÀN THÀNH */}
      <section
        aria-label="Danh sách học sinh đã hoàn thành"
        className="lab-card p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
            <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
            <span>Đã hoàn thành: {totalCompleted} học sinh</span>
          </div>

          <button
            type="button"
            onClick={() => setIsFullModalOpen(true)}
            className="inline-flex items-center gap-1 min-h-[36px] text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Danh sách học sinh ({totalCompleted}) →</span>
          </button>
        </div>

        {recentPreview.length === 0 ? (
          <p className="text-xs text-[#64748B] py-2">
            Chưa có học sinh nào hoàn thành và được chấm điểm trong phạm vi này.
          </p>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {recentPreview.map((item) => (
              <div
                key={item.userId}
                className={`py-2.5 flex items-center justify-between gap-3 ${
                  item.isCurrentUser ? 'bg-[#EFF6FF] -mx-2 px-2 rounded-xl' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#1E293B] break-words leading-snug">
                    {item.fullName}
                    {item.isCurrentUser && (
                      <span className="ml-1.5 text-[11px] font-bold text-[#2563EB]">
                        · Bạn
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    Lớp {item.className.replace(/^Lớp\s+/i, '')}
                  </div>
                </div>

                <div className="shrink-0 min-w-[78px] text-right">
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-[#F5F8FF] border border-[#E2E8F0] text-[#1E293B] text-xs font-extrabold tabular-nums">
                    {formatOfficialScoreVi(item.score)}/{formatOfficialScoreVi(item.maxScore)} đ
                  </span>
                </div>
              </div>
            ))}

            {remainingCount > 0 && (
              <div className="pt-2.5">
                <button
                  type="button"
                  onClick={() => setIsFullModalOpen(true)}
                  className="w-full min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF] transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>+ {remainingCount} bạn</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* MODAL: FULL LEADERBOARD & COMPLETED LIST */}
      {modalVisible && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Toàn bộ bảng xếp hạng học sinh"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#B88B14] shrink-0" />
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    Bảng xếp hạng &amp; Danh sách hoàn thành
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {leaderboard?.examTitle} · Phạm vi: {leaderboard?.scopeLabel} · {totalCompleted} học sinh
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="min-h-10 min-w-10 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shrink-0"
                aria-label="Đóng bảng xếp hạng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Class Filter Bar */}
            <div className="px-5 py-3 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo họ tên học sinh..."
                  className="w-full min-h-10 pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {leaderboard?.canFilterClasses && leaderboard.availableClasses.length > 0 && (
                <select
                  aria-label="Lọc theo lớp"
                  value={selectedClass}
                  onChange={(e) => handleClassFilterChange(e.target.value)}
                  className="min-h-10 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Tất cả các lớp</option>
                  {leaderboard.availableClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls.toLowerCase().startsWith('lớp') || cls === 'Giáo viên'
                        ? cls
                        : `Lớp ${cls}`}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Table Body */}
            <div className="flex-1 overflow-auto">
              {filteredModalEntries.length === 0 ? (
                <div className="py-12 px-6 text-center space-y-2">
                  <Users className="w-9 h-9 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600">
                    {totalCompleted === 0
                      ? 'Chưa có học sinh nào có điểm chính thức.'
                      : 'Không tìm thấy học sinh phù hợp với từ khóa tìm kiếm.'}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-600 font-bold sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">Thứ hạng</th>
                      <th className="py-3 px-4">Họ và tên</th>
                      <th className="py-3 px-4 whitespace-nowrap">Lớp</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Điểm</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Thời gian làm bài</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredModalEntries.map((row) => (
                      <tr
                        key={row.userId}
                        className={
                          row.isCurrentUser
                            ? 'bg-blue-50/75 font-semibold'
                            : 'hover:bg-slate-50/70'
                        }
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {row.rank <= 3 ? (
                              <TrophySvg tier={row.rank as 1 | 2 | 3} size={22} />
                            ) : (
                              <span className="w-[22px] text-center font-bold text-slate-500 tabular-nums">
                                #{row.rank}
                              </span>
                            )}
                            <span
                              className={`text-xs font-bold tabular-nums ${
                                row.rank === 1
                                  ? 'text-[#8C6407]'
                                  : row.rank === 2
                                  ? 'text-slate-600'
                                  : row.rank === 3
                                  ? 'text-[#8C511E]'
                                  : 'text-slate-600'
                              }`}
                            >
                              {getRankLabel(row.rank, row.isTied)}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <StudentAvatar
                              fullName={row.fullName}
                              avatarUrl={row.avatarUrl}
                              avatarConfig={row.avatarConfig}
                              role={row.role}
                              tier={row.rank <= 3 ? (row.rank as 1 | 2 | 3) : null}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 break-words leading-snug">
                                {row.fullName}
                                {row.isCurrentUser && (
                                  <span className="ml-1.5 text-xs font-extrabold text-blue-700">
                                    (Bạn)
                                  </span>
                                )}
                              </div>
                              {row.attemptsCount > 1 && (
                                <div className="text-[11px] text-slate-500">
                                  {row.attemptsCount} lượt làm bài
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-700">
                          {row.className}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <span className="font-black text-slate-900 tabular-nums">
                            {formatOfficialScoreVi(row.score)}/{formatOfficialScoreVi(row.maxScore)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap text-slate-600 tabular-nums">
                          {formatDurationClock(row.durationSeconds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-[11.5px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>
                {leaderboard?.rankingPolicyNote} {leaderboard?.tieBreakerNote}
              </span>
              <button
                type="button"
                onClick={closeModal}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface QuizResultHonorBoardProps {
  examKey: string;
  currentUser: User;
  summary: PersonalResultSummary;
  initialLeaderboard?: LeaderboardResponse | null;
  breakdownSlot?: React.ReactNode;
  onViewSubmission: () => void;
  onReviewWrongQuestions?: () => void;
  wrongQuestionsCount?: number;
  onBackToLesson: () => void;
  backButtonLabel?: string;
  onRetake?: () => void;
  retakeButtonLabel?: string;
  extraActions?: React.ReactNode;
  onSettingsResolved?: (canViewAnswers: boolean) => void;
}

export const QuizResultHonorBoard: React.FC<QuizResultHonorBoardProps> = ({
  examKey,
  currentUser,
  summary,
  initialLeaderboard = null,
  breakdownSlot,
  onViewSubmission,
  onReviewWrongQuestions,
  wrongQuestionsCount = 0,
  onBackToLesson,
  backButtonLabel = 'Về bài học',
  onRetake,
  retakeButtonLabel = 'Làm lại bài kiểm tra',
  extraActions,
  onSettingsResolved,
}) => {
  const [resolvedLeaderboard, setResolvedLeaderboard] = useState<LeaderboardResponse | null>(
    initialLeaderboard
  );
  const [openModalFromButton, setOpenModalFromButton] = useState(false);
  const honorSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialLeaderboard) {
      setResolvedLeaderboard(initialLeaderboard);
    }
  }, [initialLeaderboard]);

  const canViewAnswers =
    currentUser.role === 'admin' ||
    (resolvedLeaderboard?.settings?.showAnswersAfterSubmit ?? true);

  useEffect(() => {
    onSettingsResolved?.(canViewAnswers);
  }, [canViewAnswers, onSettingsResolved]);

  const myRank = resolvedLeaderboard?.currentUserEntry?.rank ?? null;
  const isPendingReview = summary.status === 'pending_review';
  const isTop3 =
    !isPendingReview &&
    !resolvedLeaderboard?.hiddenByTeacher &&
    myRank !== null &&
    myRank >= 1 &&
    myRank <= 3;

  // One-time subtle celebration confetti (1-2s, no audio, respects prefers-reduced-motion, no replay on reload)
  useEffect(() => {
    if (!summary.justSubmitted || !isTop3 || !summary.submissionId) return;

    const celebratedKey = `chem_celebrated_${summary.submissionId}`;
    try {
      if (sessionStorage.getItem(celebratedKey)) return;
      sessionStorage.setItem(celebratedKey, '1');
    } catch {
      // Ignore storage errors
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const colors =
      myRank === 1
        ? ['#D4AF37', '#F5D67B', '#2563EB']
        : myRank === 2
        ? ['#A7AFBC', '#CBD5E1', '#2563EB']
        : ['#B87333', '#E2A46B', '#2563EB'];

    confetti({
      particleCount: myRank === 1 ? 55 : 38,
      spread: 62,
      startVelocity: 28,
      ticks: 110,
      origin: { y: 0.58 },
      colors,
      disableForReducedMotion: true,
    });
  }, [summary.justSubmitted, summary.submissionId, isTop3, myRank]);

  const handleOpenLeaderboard = () => {
    if (resolvedLeaderboard?.hiddenByTeacher) {
      honorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setOpenModalFromButton(true);
  };

  return (
    <div className="space-y-6">
      {/* CARD 1: KẾT QUẢ CÁ NHÂN SAU KHI NỘP BÀI */}
      <section
        aria-label="Kết quả kiểm tra cá nhân"
        className="lab-card p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
          {/* Left: Student identity + Exam title + Completion metadata */}
          <div className="space-y-2.5 min-w-0 flex-1">
            <div className="text-xs font-bold text-[#2563EB]">
              {isPendingReview ? 'Đã nộp bài kiểm tra' : 'Kết quả bài kiểm tra'}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1E293B] tracking-tight break-words">
              {summary.examTitle}
            </h2>

            {/* Clean inline metadata without static pill clutter */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#1E293B]">
              <span className="font-bold text-[#1E293B]">{summary.studentName}</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-[#64748B]">
                {summary.className
                  ? summary.className.toLowerCase().startsWith('lớp') ||
                    summary.className === 'Giáo viên'
                    ? summary.className
                    : `Lớp ${summary.className}`
                  : 'Chưa cập nhật lớp'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Hoàn thành lúc {formatDateTimeVi(summary.completedAt)}</span>
              </span>
              {summary.durationSeconds !== undefined && summary.durationSeconds !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Thời gian làm bài: {formatDurationClock(summary.durationSeconds)}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right: Prominent Official Score Block */}
          <div
            className={`shrink-0 rounded-2xl px-6 py-4 text-center border ${
              isPendingReview
                ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]'
                : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E293B]'
            }`}
          >
            {isPendingReview ? (
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#92400E]">
                  Trạng thái chấm điểm
                </div>
                <div className="text-lg sm:text-xl font-black text-[#78350F]">
                  Đã nộp – Chờ chấm
                </div>
                <div className="text-xs text-[#92400E]">
                  Sẽ cập nhật vào bảng xếp hạng sau khi giáo viên chấm xong.
                </div>
              </div>
            ) : (
              <div>
                <div className="text-xs font-bold text-[#1D4ED8]">
                  Điểm chính thức
                </div>
                <div className="mt-1 flex items-baseline justify-center gap-1 tabular-nums">
                  <span className="text-3xl sm:text-4xl font-black text-[#2563EB] tracking-tight">
                    {formatOfficialScoreVi(summary.score)}/{formatOfficialScoreVi(summary.maxScore)}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#64748B]">điểm</span>
                </div>
                {(summary.correctCountLabel ||
                  (summary.correctCount !== undefined && summary.totalQuestions !== undefined)) && (
                  <div className="mt-1 text-xs font-semibold text-[#1E293B] tabular-nums">
                    {summary.correctCountLabel ||
                      `Đúng ${summary.correctCount}/${summary.totalQuestions} câu`}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Celebration or Neutral Encouragement Message */}
        {!isPendingReview && (
          <div
            className={`rounded-2xl px-4 py-3.5 border text-sm flex items-start gap-3 ${
              isTop3
                ? 'bg-[#FFFBEB] border-[#EAD59B] text-[#1E293B]'
                : 'bg-[#F0FDFA] border-[#99F6E4] text-[#1E293B]'
            }`}
          >
            {isTop3 ? (
              <TrophySvg tier={myRank as 1 | 2 | 3} size={28} className="shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
            )}
            <div className="leading-relaxed">
              {myRank === 1 && !resolvedLeaderboard?.hiddenByTeacher ? (
                <p className="font-bold text-[#1E293B]">
                  Chúc mừng! Bạn đang ở vị trí thứ 1.
                </p>
              ) : isTop3 ? (
                <p className="font-bold text-[#1E293B]">
                  Bạn đã vào top 3 của bài kiểm tra!
                </p>
              ) : (
                <p className="font-medium text-[#1E293B]">
                  Bạn đã hoàn thành bài kiểm tra. Hãy xem lại bài làm để củng cố kiến thức.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Optional Breakdown Slot (NB/TH/VD or Alkane Part I/II/III) */}
        {breakdownSlot}

        {/* Teacher Answer-Hide Info Note */}
        {!canViewAnswers && (
          <div className="rounded-xl bg-[#F5F8FF] border border-[#E2E8F0] px-4 py-3 flex items-center gap-2.5 text-xs text-[#64748B]">
            <Lock className="w-4 h-4 text-[#64748B] shrink-0" />
            <span>
              Giáo viên hiện đang tạm khóa chế độ xem đáp án và lời giải chi tiết cho bài kiểm tra này.
            </span>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onViewSubmission}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {canViewAnswers ? <Eye className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
            <span>Xem bài làm</span>
          </button>

          {canViewAnswers && onReviewWrongQuestions && wrongQuestionsCount > 0 && (
            <button
              type="button"
              onClick={onReviewWrongQuestions}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FCD34D] text-[#78350F] text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <AlertCircle className="w-4 h-4 text-[#D97706]" />
              <span>Xem lại câu sai ({wrongQuestionsCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenLeaderboard}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFF6D6] hover:bg-[#FDECB3] border border-[#E6C86E] text-[#7A5B0B] text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
            <span>Xem bảng xếp hạng</span>
          </button>

          <button
            type="button"
            onClick={onBackToLesson}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5F8FF] border border-[#E2E8F0] text-[#1E293B] text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#64748B]" />
            <span>{backButtonLabel}</span>
          </button>

          {onRetake && (
            <button
              type="button"
              onClick={onRetake}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{retakeButtonLabel}</span>
            </button>
          )}

          {extraActions}
        </div>
      </section>

      {/* CARD 2 & CARD 3: HONOR BOARD + COMPLETED LIST */}
      <div ref={honorSectionRef}>
        <HonorBoardSection
          examKey={examKey}
          currentUser={currentUser}
          initialLeaderboard={initialLeaderboard}
          onLeaderboardLoaded={setResolvedLeaderboard}
          externalModalOpen={openModalFromButton}
          onExternalModalClose={() => setOpenModalFromButton(false)}
        />
      </div>
    </div>
  );
};
