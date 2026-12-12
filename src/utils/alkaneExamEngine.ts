import {
  ALKANE_EXAM_DURATION_MINUTES,
  ALKANE_EXAM_TITLE,
  ALKANE_PART_I_BANK,
  ALKANE_PART_II_BANK,
  ALKANE_PART_III_BANK,
  DEFAULT_ALKANE_MATRIX,
} from '../data/alkanePracticeBank';
import {
  AlkaneActiveSession,
  AlkaneAttemptQuestionBreakdown,
  AlkaneExamAnswers,
  AlkaneExamAttempt,
  AlkanePartIQuestion,
  AlkanePartIIQuestion,
  AlkanePartIIIQuestion,
} from '../types';

export const PART_I_POINTS_PER_QUESTION = 0.25;
export const PART_III_POINTS_PER_QUESTION = 0.25;
export const PART_II_SCORE_MAP = [0, 0.1, 0.25, 0.5, 1.0] as const;

const PART_I_HUNDREDTHS = 25;
const PART_III_HUNDREDTHS = 25;
const PART_II_HUNDREDTHS_MAP = [0, 10, 25, 50, 100] as const;

export const PART_I_BY_CODE: Record<string, AlkanePartIQuestion> = Object.fromEntries(
  ALKANE_PART_I_BANK.map((q) => [q.code, q])
);
export const PART_II_BY_CODE: Record<string, AlkanePartIIQuestion> = Object.fromEntries(
  ALKANE_PART_II_BANK.map((q) => [q.code, q])
);
export const PART_III_BY_CODE: Record<string, AlkanePartIIIQuestion> = Object.fromEntries(
  ALKANE_PART_III_BANK.map((q) => [q.code, q])
);

export function parseNumericAnswer(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const normalized = trimmed.replace(/,/g, '.');
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return value;
}

export function isNumericAnswerMatch(raw: string, expectedValue?: number): boolean {
  if (expectedValue === undefined || expectedValue === null) return false;
  const parsed = parseNumericAnswer(raw);
  if (parsed === null) return false;
  return Math.abs(parsed - expectedValue) < 1e-6;
}

export function formatScoreVi(score: number): string {
  return score.toFixed(2).replace('.', ',');
}

export function formatNumberVi(value: number | string): string {
  return String(value).replace('.', ',');
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface GeneratedExamSpec {
  examMode: 'default' | 'custom';
  examTitle: string;
  partICodes: string[];
  partIICodes: string[];
  partIIICodes: string[];
}

export function buildDefaultAlkaneExam(): GeneratedExamSpec {
  const partICodes = DEFAULT_ALKANE_MATRIX.partISourceNumbers.map((num) => {
    const q = ALKANE_PART_I_BANK.find((item) => item.sourceNumber === num);
    if (!q) throw new Error(`Missing Part I source question #${num}`);
    return q.code;
  });

  const partIICodes = DEFAULT_ALKANE_MATRIX.partIISourceNumbers.map((num) => {
    const q = ALKANE_PART_II_BANK.find((item) => item.sourceNumber === num);
    if (!q) throw new Error(`Missing Part II source question #${num}`);
    return q.code;
  });

  const partIIICodes = DEFAULT_ALKANE_MATRIX.partIIISourceNumbers.map((num) => {
    const q = ALKANE_PART_III_BANK.find((item) => item.sourceNumber === num);
    if (!q) throw new Error(`Missing Part III source question #${num}`);
    return q.code;
  });

  return {
    examMode: 'default',
    examTitle: ALKANE_EXAM_TITLE,
    partICodes,
    partIICodes,
    partIIICodes,
  };
}

export function generateCustomAlkaneExam(): GeneratedExamSpec {
  const activePartI = ALKANE_PART_I_BANK.filter(
    (q) => q.status === 'active' && !q.isLocked && Boolean(q.correctOption)
  );
  const activePartII = ALKANE_PART_II_BANK.filter(
    (q) =>
      q.status === 'active' &&
      !q.isLocked &&
      q.statements.length === 4 &&
      q.statements.every((s) => typeof s.correct === 'boolean')
  );
  const activePartIII = ALKANE_PART_III_BANK.filter(
    (q) => q.status === 'active' && !q.isLocked && typeof q.correctValue === 'number'
  );

  if (activePartI.length < 18 || activePartII.length < 4 || activePartIII.length < 6) {
    throw new Error('Ngân hàng câu hỏi chuẩn hóa chưa đủ số lượng 18 + 4 + 6.');
  }

  return {
    examMode: 'custom',
    examTitle: `${ALKANE_EXAM_TITLE} (Đề tự chọn ngẫu nhiên)`,
    partICodes: shuffleArray(activePartI)
      .slice(0, 18)
      .map((q) => q.code),
    partIICodes: shuffleArray(activePartII)
      .slice(0, 4)
      .map((q) => q.code),
    partIIICodes: shuffleArray(activePartIII)
      .slice(0, 6)
      .map((q) => q.code),
  };
}

export function createEmptyAnswers(
  partICodes: string[],
  partIICodes: string[],
  partIIICodes: string[]
): AlkaneExamAnswers {
  const partI: AlkaneExamAnswers['partI'] = {};
  const partII: AlkaneExamAnswers['partII'] = {};
  const partIII: AlkaneExamAnswers['partIII'] = {};

  partICodes.forEach((code) => {
    partI[code] = null;
  });
  partIICodes.forEach((code) => {
    partII[code] = { a: null, b: null, c: null, d: null };
  });
  partIIICodes.forEach((code) => {
    partIII[code] = '';
  });

  return { partI, partII, partIII };
}

export function createActiveAlkaneSession(
  userId: string,
  spec: GeneratedExamSpec,
  nowMs: number = Date.now()
): AlkaneActiveSession {
  return {
    sessionId: `alkane_${nowMs}_${Math.random().toString(36).substring(2, 7)}`,
    userId,
    examMode: spec.examMode,
    examTitle: spec.examTitle,
    partICodes: spec.partICodes,
    partIICodes: spec.partIICodes,
    partIIICodes: spec.partIIICodes,
    answers: createEmptyAnswers(spec.partICodes, spec.partIICodes, spec.partIIICodes),
    flaggedCodes: [],
    currentFlatIndex: 0,
    startedAt: new Date(nowMs).toISOString(),
    endTimeMs: nowMs + ALKANE_EXAM_DURATION_MINUTES * 60 * 1000,
  };
}

export interface UnansweredSummary {
  partIUnanswered: number;
  partIIIncompleteQuestions: number;
  partIIBlankStatements: number;
  partIIIUnanswered: number;
  totalUnansweredQuestions: number;
}

export function getUnansweredSummary(session: AlkaneActiveSession): UnansweredSummary {
  const partIUnanswered = session.partICodes.filter(
    (code) => session.answers.partI[code] == null
  ).length;

  let partIIIncompleteQuestions = 0;
  let partIIBlankStatements = 0;
  for (const code of session.partIICodes) {
    const entry = session.answers.partII[code] || { a: null, b: null, c: null, d: null };
    const keys: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
    const blanksForQuestion = keys.filter((k) => entry[k] === null || entry[k] === undefined).length;
    if (blanksForQuestion > 0) {
      partIIIncompleteQuestions += 1;
      partIIBlankStatements += blanksForQuestion;
    }
  }

  const partIIIUnanswered = session.partIIICodes.filter(
    (code) => (session.answers.partIII[code] ?? '').trim() === ''
  ).length;

  return {
    partIUnanswered,
    partIIIncompleteQuestions,
    partIIBlankStatements,
    partIIIUnanswered,
    totalUnansweredQuestions: partIUnanswered + partIIIncompleteQuestions + partIIIUnanswered,
  };
}

export function gradeAlkaneExam(
  session: AlkaneActiveSession,
  autoSubmitted: boolean = false,
  submittedAtMs: number = Date.now()
): AlkaneExamAttempt {
  let partIHundredths = 0;
  let partIIHundredths = 0;
  let partIIIHundredths = 0;

  let partICorrectCount = 0;
  let partIICorrectStatements = 0;
  let partIIICorrectCount = 0;

  const breakdown: AlkaneAttemptQuestionBreakdown[] = [];

  // Part I (1..18)
  session.partICodes.forEach((code, idx) => {
    const q = PART_I_BY_CODE[code];
    const userChoice = session.answers.partI[code] ?? null;
    const isUnanswered = userChoice === null;
    const isCorrect = Boolean(q && q.correctOption && userChoice === q.correctOption);
    const earnedHundredths = isCorrect ? PART_I_HUNDREDTHS : 0;

    partIHundredths += earnedHundredths;
    if (isCorrect) partICorrectCount += 1;

    breakdown.push({
      code,
      sourceNumber: q?.sourceNumber ?? idx + 1,
      displayNumber: idx + 1,
      part: 'I',
      earnedScore: earnedHundredths / 100,
      maxScore: PART_I_POINTS_PER_QUESTION,
      isFullyCorrect: isCorrect,
      isUnanswered,
      userAnswer: userChoice,
      correctAnswer: q?.correctOption ?? null,
    });
  });

  // Part II (renumbered 1..4)
  session.partIICodes.forEach((code, idx) => {
    const q = PART_II_BY_CODE[code];
    const entry = session.answers.partII[code] || { a: null, b: null, c: null, d: null };
    const keys: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];

    let correctStmtCount = 0;
    let selectedStmtCount = 0;

    const statementDetails = keys.map((k) => {
      const stmt = q?.statements.find((s) => s.key === k);
      const correctChoice = Boolean(stmt?.correct);
      const rawChoice = entry[k];
      const userChoice = typeof rawChoice === 'boolean' ? rawChoice : null;
      if (userChoice !== null) selectedStmtCount += 1;
      const isStmtCorrect = userChoice !== null && stmt?.correct !== undefined && userChoice === correctChoice;
      if (isStmtCorrect) correctStmtCount += 1;
      return {
        key: k,
        userChoice,
        correctChoice,
        isCorrect: isStmtCorrect,
      };
    });

    const earnedHundredths = PART_II_HUNDREDTHS_MAP[correctStmtCount] ?? 0;
    partIIHundredths += earnedHundredths;
    partIICorrectStatements += correctStmtCount;

    breakdown.push({
      code,
      sourceNumber: q?.sourceNumber ?? idx + 1,
      displayNumber: idx + 1,
      part: 'II',
      earnedScore: earnedHundredths / 100,
      maxScore: 1,
      isFullyCorrect: correctStmtCount === 4,
      isUnanswered: selectedStmtCount === 0,
      userAnswer: { ...entry },
      correctAnswer: Object.fromEntries(statementDetails.map((d) => [d.key, d.correctChoice])),
      statementDetails,
    });
  });

  // Part III (renumbered 1..6)
  session.partIIICodes.forEach((code, idx) => {
    const q = PART_III_BY_CODE[code];
    const rawInput = session.answers.partIII[code] ?? '';
    const isUnanswered = rawInput.trim() === '';
    const isCorrect = isNumericAnswerMatch(rawInput, q?.correctValue);
    const earnedHundredths = isCorrect ? PART_III_HUNDREDTHS : 0;

    partIIIHundredths += earnedHundredths;
    if (isCorrect) partIIICorrectCount += 1;

    breakdown.push({
      code,
      sourceNumber: q?.sourceNumber ?? idx + 1,
      displayNumber: idx + 1,
      part: 'III',
      earnedScore: earnedHundredths / 100,
      maxScore: PART_III_POINTS_PER_QUESTION,
      isFullyCorrect: isCorrect,
      isUnanswered,
      userAnswer: rawInput,
      correctAnswer: q?.correctDisplay ?? (q?.correctValue !== undefined ? formatNumberVi(q.correctValue) : ''),
    });
  });

  const startedAtMs = Date.parse(session.startedAt) || submittedAtMs;
  const maxDurationSeconds = ALKANE_EXAM_DURATION_MINUTES * 60;
  const durationSeconds = Math.max(
    0,
    Math.min(maxDurationSeconds, Math.round((submittedAtMs - startedAtMs) / 1000))
  );

  return {
    id: `attempt_${submittedAtMs}_${Math.random().toString(36).substring(2, 7)}`,
    userId: session.userId,
    examMode: session.examMode,
    examTitle: session.examTitle,
    partICodes: [...session.partICodes],
    partIICodes: [...session.partIICodes],
    partIIICodes: [...session.partIIICodes],
    totalScore: (partIHundredths + partIIHundredths + partIIIHundredths) / 100,
    partIScore: partIHundredths / 100,
    partIIScore: partIIHundredths / 100,
    partIIIScore: partIIIHundredths / 100,
    partICorrectCount,
    partIICorrectStatements,
    partIIICorrectCount,
    durationSeconds,
    autoSubmitted,
    submittedAt: new Date(submittedAtMs).toISOString(),
    answers: {
      partI: { ...session.answers.partI },
      partII: Object.fromEntries(
        Object.entries(session.answers.partII).map(([k, v]) => [k, { ...v }])
      ),
      partIII: { ...session.answers.partIII },
    },
    breakdown,
  };
}
