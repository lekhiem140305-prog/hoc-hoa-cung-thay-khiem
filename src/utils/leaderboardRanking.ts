import {
  GradingStatus,
  LeaderboardEntry,
  MultiAttemptPolicy,
  TeacherSettings,
  UserAvatarData,
  UserRole,
} from '../types';

export const DEFAULT_TEACHER_SETTINGS: TeacherSettings = {
  showLeaderboardToStudents: true,
  showAnswersAfterSubmit: true,
  rankingPolicy: 'best',
  leaderboardScope: 'class',
};

export interface RawAttemptForRanking {
  id: string;
  userId: string;
  score: number;
  maxScore: number;
  correctCount?: number;
  totalQuestions?: number;
  durationSeconds: number | null;
  submittedAt: string;
  status: GradingStatus;
}

export interface UserIdentitySummary {
  id: string;
  fullName: string;
  className?: string;
  avatarUrl?: string;
  avatarConfig?: UserAvatarData;
  role?: UserRole;
}

export interface ComputedLeaderboard {
  totalCompletedStudents: number;
  entries: LeaderboardEntry[];
  recentCompleted: LeaderboardEntry[];
  rankingPolicyNote: string;
  tieBreakerNote: string;
}

/**
 * Formats a numeric score using Vietnamese decimal comma without altering
 * official grading precision (keeps up to 2 decimals, trims trailing zeros).
 * Score 0 is always formatted as "0".
 */
export function formatOfficialScoreVi(score: number): string {
  if (typeof score !== 'number' || !Number.isFinite(score)) return '0';
  const normalized = Math.abs(score) < 1e-9 ? 0 : Number(score.toFixed(2));
  return String(normalized).replace('.', ',');
}

export function formatDurationClock(durationSeconds: number | null | undefined): string {
  if (durationSeconds === null || durationSeconds === undefined || !Number.isFinite(durationSeconds)) {
    return '—';
  }
  const safe = Math.max(0, Math.round(durationSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}g ${String(remMins).padStart(2, '0')}p ${String(secs).padStart(2, '0')}s`;
  }
  if (mins === 0) {
    return `${secs} giây`;
  }
  return `${mins}p ${String(secs).padStart(2, '0')}s`;
}

function parseTimestampMs(iso: string): number {
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
}

function normalizeDuration(val: number | null | undefined): number | null {
  if (val === null || val === undefined || !Number.isFinite(val) || val < 0) {
    return null;
  }
  return Math.round(val);
}

/**
 * Compares two attempts for ranking order (negative means `a` ranks higher than `b`):
 * 1. Higher official score
 * 2. Shorter completion duration (finite beats null)
 * 3. Earlier submission timestamp
 */
function compareAttemptsForRanking(a: RawAttemptForRanking, b: RawAttemptForRanking): number {
  const scoreDiff = b.score - a.score;
  if (Math.abs(scoreDiff) > 1e-9) return scoreDiff;

  const durA = normalizeDuration(a.durationSeconds);
  const durB = normalizeDuration(b.durationSeconds);
  if (durA !== null && durB !== null && durA !== durB) {
    return durA - durB;
  }
  if (durA !== null && durB === null) return -1;
  if (durA === null && durB !== null) return 1;

  const timeA = parseTimestampMs(a.submittedAt);
  const timeB = parseTimestampMs(b.submittedAt);
  if (timeA !== timeB) return timeA - timeB;

  return 0;
}

function isExactRankingTie(a: RawAttemptForRanking, b: RawAttemptForRanking): boolean {
  if (Math.abs(a.score - b.score) > 1e-9) return false;
  const durA = normalizeDuration(a.durationSeconds);
  const durB = normalizeDuration(b.durationSeconds);
  if (durA !== durB) return false;
  return parseTimestampMs(a.submittedAt) === parseTimestampMs(b.submittedAt);
}

/**
 * Pure server-side ranking calculator.
 * - Includes ONLY status === 'graded' attempts belonging to real users in usersById.
 * - Deduplicates strictly by userId (never by fullName).
 * - Preserves score === 0 as a valid graded score.
 * - Counts totalCompletedStudents by distinct userId.
 * - Assigns exact competition ranks (1, 1, 3) when all tie-breakers match identically.
 */
export function computeExamLeaderboard(params: {
  attempts: RawAttemptForRanking[];
  usersById: Record<string, UserIdentitySummary>;
  rankingPolicy: MultiAttemptPolicy;
  currentUserId?: string;
}): ComputedLeaderboard {
  const { attempts, usersById, rankingPolicy, currentUserId } = params;

  // 1. Keep only graded attempts with valid numeric score (including 0) and existing user
  const gradedAttempts = attempts.filter(
    (a) =>
      a &&
      a.status === 'graded' &&
      typeof a.score === 'number' &&
      Number.isFinite(a.score) &&
      Boolean(usersById[a.userId])
  );

  // 2. Group by unique userId (never fullName)
  const attemptsByUser = new Map<string, RawAttemptForRanking[]>();
  for (const attempt of gradedAttempts) {
    const list = attemptsByUser.get(attempt.userId);
    if (list) {
      list.push(attempt);
    } else {
      attemptsByUser.set(attempt.userId, [attempt]);
    }
  }

  // 3. Select the single representative attempt per student according to policy
  interface SelectedStudentRecord {
    user: UserIdentitySummary;
    chosen: RawAttemptForRanking;
    latestSubmittedAtMs: number;
    attemptsCount: number;
  }

  const selectedRecords: SelectedStudentRecord[] = [];
  for (const [userId, userAttempts] of attemptsByUser.entries()) {
    const user = usersById[userId];
    let chosen: RawAttemptForRanking;

    if (rankingPolicy === 'latest') {
      chosen = [...userAttempts].sort(
        (a, b) => parseTimestampMs(b.submittedAt) - parseTimestampMs(a.submittedAt)
      )[0];
    } else {
      // 'best': highest official score -> shortest duration -> earliest submission
      chosen = [...userAttempts].sort(compareAttemptsForRanking)[0];
    }

    const latestSubmittedAtMs = Math.max(
      ...userAttempts.map((a) => {
        const t = Date.parse(a.submittedAt);
        return Number.isFinite(t) ? t : 0;
      })
    );

    selectedRecords.push({
      user,
      chosen,
      latestSubmittedAtMs,
      attemptsCount: userAttempts.length,
    });
  }

  // 4. Sort distinct students by official ranking rules
  selectedRecords.sort((a, b) => {
    const cmp = compareAttemptsForRanking(a.chosen, b.chosen);
    if (cmp !== 0) return cmp;
    return a.user.id.localeCompare(b.user.id);
  });

  // 5. Assign ranks with true tie detection (standard competition ranking: 1, 1, 3)
  const rankedRaw: Array<{
    record: SelectedStudentRecord;
    rank: number;
  }> = [];

  for (let i = 0; i < selectedRecords.length; i++) {
    const cur = selectedRecords[i];
    if (i > 0 && isExactRankingTie(selectedRecords[i - 1].chosen, cur.chosen)) {
      rankedRaw.push({ record: cur, rank: rankedRaw[i - 1].rank });
    } else {
      rankedRaw.push({ record: cur, rank: i + 1 });
    }
  }

  const rankCounts = new Map<number, number>();
  for (const item of rankedRaw) {
    rankCounts.set(item.rank, (rankCounts.get(item.rank) || 0) + 1);
  }

  const entries: LeaderboardEntry[] = rankedRaw.map(({ record, rank }) => ({
    userId: record.user.id,
    fullName: record.user.fullName,
    className: record.user.className || 'Chưa cập nhật lớp',
    avatarUrl: record.user.avatarUrl,
    avatarConfig: record.user.avatarConfig,
    role: record.user.role,
    score: record.chosen.score,
    maxScore: record.chosen.maxScore || 10,
    correctCount: record.chosen.correctCount,
    totalQuestions: record.chosen.totalQuestions,
    durationSeconds: normalizeDuration(record.chosen.durationSeconds),
    submittedAt: record.chosen.submittedAt,
    rank,
    isTied: (rankCounts.get(rank) || 0) > 1,
    attemptsCount: record.attemptsCount,
    isCurrentUser: Boolean(currentUserId && record.user.id === currentUserId),
  }));

  // 6. Recent completed (distinct students ordered by most recent graded submission DESC)
  const latestMap = new Map<string, number>();
  for (const rec of selectedRecords) {
    latestMap.set(rec.user.id, rec.latestSubmittedAtMs);
  }
  const recentCompleted = [...entries].sort(
    (a, b) => (latestMap.get(b.userId) || 0) - (latestMap.get(a.userId) || 0)
  );

  return {
    totalCompletedStudents: entries.length,
    entries,
    recentCompleted,
    rankingPolicyNote:
      rankingPolicy === 'latest'
        ? 'Xếp hạng theo kết quả lần làm gần nhất (cài đặt của giáo viên).'
        : 'Xếp hạng theo kết quả tốt nhất.',
    tieBreakerNote:
      'Khi bằng điểm, ưu tiên thời gian làm bài ngắn hơn, sau đó đến thời điểm nộp sớm hơn; bằng nhau hoàn toàn xếp đồng hạng.',
  };
}
