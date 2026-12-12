import {
  DiagnosticActiveQuestionView,
  DiagnosticAttempt,
  DiagnosticAttemptAnswer,
  DiagnosticAttemptClientView,
  DiagnosticAttemptLabel,
  DiagnosticKnowledgeGroupStat,
  DiagnosticQuestion,
  DiagnosticQuestionSnapshot,
  DiagnosticRemedialResource,
  DiagnosticResultSummary,
  DiagnosticSubmittedQuestionView,
  DiagnosticTestConfig,
  LearningGoalItem,
  LearningGoalRevision,
  LearningGoalSelfAssessmentRating,
  LearningGoalStatus,
  LearningGoalVerificationStatus,
  User,
} from '../types';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function selectDiagnosticSnapshots(params: {
  allQuestions: DiagnosticQuestion[];
  testConfig: DiagnosticTestConfig;
  attemptLabel: DiagnosticAttemptLabel;
  previousAttempts: DiagnosticAttempt[];
}): DiagnosticQuestionSnapshot[] {
  const { allQuestions, testConfig, attemptLabel, previousAttempts } = params;

  const eligible = allQuestions.filter(
    (q) =>
      q.lessonId === testConfig.lessonId &&
      q.approvalStatus === 'approved' &&
      (testConfig.includeSampleQuestions || !q.isSampleData)
  );

  if (eligible.length === 0) return [];

  const targetCount = Math.max(1, Math.min(testConfig.questionCount || 6, eligible.length));

  // Collect IDs used in prior submitted attempts (useful for retest prioritization)
  const previouslyUsedIds = new Set<string>();
  for (const prev of previousAttempts) {
    for (const snap of prev.questionSnapshots || []) {
      previouslyUsedIds.add(snap.questionId);
    }
  }

  let selected: DiagnosticQuestion[] = [];
  if (attemptLabel === 'retest') {
    const unseen = eligible.filter((q) => !previouslyUsedIds.has(q.id));
    const seen = eligible.filter((q) => previouslyUsedIds.has(q.id));
    selected = [...unseen, ...seen].slice(0, targetCount);
  } else {
    // Keep foundation questions first, then probe questions so flow feels natural
    const foundation = eligible.filter((q) => q.questionKind === 'foundation');
    const probe = eligible.filter((q) => q.questionKind === 'probe');
    selected = [...foundation, ...probe].slice(0, targetCount);
  }

  return selected.map((q) => {
    const indices = q.options.map((_, idx) => idx);
    const shuffledIndices = shuffleArray(indices);
    const displayOptions = shuffledIndices.map((origIdx) => q.options[origIdx]);
    return {
      questionId: q.id,
      version: q.version,
      lessonId: q.lessonId,
      questionKind: q.questionKind,
      knowledgeGroupId: q.knowledgeGroupId,
      knowledgeGroupTitle: q.knowledgeGroupTitle,
      content: q.content,
      displayOptions,
      optionOriginalIndices: shuffledIndices,
      correctOriginalIndex: q.correctAnswer,
      explanation: q.explanation,
      remedialResources: q.remedialResources || [],
    };
  });
}

export function buildInitialAnswersMap(
  snapshots: DiagnosticQuestionSnapshot[],
  nowIso: string
): Record<string, DiagnosticAttemptAnswer> {
  const map: Record<string, DiagnosticAttemptAnswer> = {};
  for (const snap of snapshots) {
    map[snap.questionId] = {
      questionId: snap.questionId,
      selectedDisplayIndex: null,
      selectedOriginalIndex: null,
      responseStatus: 'unanswered',
      savedAt: nowIso,
      changeCount: 0,
      isCorrect: null,
    };
  }
  return map;
}

export function formatQuestionListLabel(nums: number[]): string {
  if (nums.length === 0) return '';
  if (nums.length === 1) return `câu ${nums[0]}`;
  if (nums.length === 2) return `câu ${nums[0]} và câu ${nums[1]}`;
  const head = nums.slice(0, -1).map((n) => `câu ${n}`).join(', ');
  return `${head} và câu ${nums[nums.length - 1]}`;
}

export function gradeDiagnosticAttempt(
  attempt: DiagnosticAttempt,
  testConfig: DiagnosticTestConfig
): {
  updatedAnswers: Record<string, DiagnosticAttemptAnswer>;
  result: DiagnosticResultSummary;
} {
  const snapshots = attempt.questionSnapshots || [];
  const updatedAnswers: Record<string, DiagnosticAttemptAnswer> = {};

  let correctCount = 0;
  let wrongCount = 0;
  let dontKnowCount = 0;
  let unansweredCount = 0;

  const groupMap = new Map<
    string,
    {
      groupId: string;
      groupTitle: string;
      correct: number;
      wrong: number;
      dontKnow: number;
      unanswered: number;
      total: number;
      questionNumbers: number[];
      needsReviewNumbers: number[];
      wrongNumbers: number[];
      dontKnowNumbers: number[];
      unansweredNumbers: number[];
    }
  >();

  const resourceMap = new Map<string, DiagnosticRemedialResource>();
  const reviewTopicSet = new Set<string>();

  snapshots.forEach((snap, idx) => {
    const qNumber = idx + 1;
    const prevAns = attempt.answers?.[snap.questionId];
    const responseStatus = prevAns?.responseStatus || 'unanswered';
    const selectedDisplayIndex =
      responseStatus === 'answered' && typeof prevAns?.selectedDisplayIndex === 'number'
        ? prevAns.selectedDisplayIndex
        : null;

    const selectedOriginalIndex =
      selectedDisplayIndex !== null &&
      selectedDisplayIndex >= 0 &&
      selectedDisplayIndex < snap.optionOriginalIndices.length
        ? snap.optionOriginalIndices[selectedDisplayIndex]
        : null;

    let isCorrect: boolean | null = false;
    if (responseStatus === 'answered' && selectedOriginalIndex !== null) {
      isCorrect = selectedOriginalIndex === snap.correctOriginalIndex;
      if (isCorrect) {
        correctCount++;
      } else {
        wrongCount++;
      }
    } else if (responseStatus === 'dont_know') {
      dontKnowCount++;
      isCorrect = false;
    } else {
      unansweredCount++;
      isCorrect = false;
    }

    updatedAnswers[snap.questionId] = {
      questionId: snap.questionId,
      selectedDisplayIndex,
      selectedOriginalIndex,
      responseStatus,
      savedAt: prevAns?.savedAt || attempt.updatedAt,
      changeCount: prevAns?.changeCount || 0,
      isCorrect: responseStatus === 'answered' ? Boolean(isCorrect) : false,
    };

    const existingGroup = groupMap.get(snap.knowledgeGroupId) || {
      groupId: snap.knowledgeGroupId,
      groupTitle: snap.knowledgeGroupTitle,
      correct: 0,
      wrong: 0,
      dontKnow: 0,
      unanswered: 0,
      total: 0,
      questionNumbers: [],
      needsReviewNumbers: [],
      wrongNumbers: [],
      dontKnowNumbers: [],
      unansweredNumbers: [],
    };

    existingGroup.total++;
    existingGroup.questionNumbers.push(qNumber);

    if (responseStatus === 'answered' && isCorrect) {
      existingGroup.correct++;
    } else {
      existingGroup.needsReviewNumbers.push(qNumber);
      reviewTopicSet.add(snap.knowledgeGroupTitle);
      for (const res of snap.remedialResources || []) {
        if (!resourceMap.has(res.id)) {
          resourceMap.set(res.id, res);
        }
      }
      if (responseStatus === 'dont_know') {
        existingGroup.dontKnow++;
        existingGroup.dontKnowNumbers.push(qNumber);
      } else if (responseStatus === 'unanswered') {
        existingGroup.unanswered++;
        existingGroup.unansweredNumbers.push(qNumber);
      } else {
        existingGroup.wrong++;
        existingGroup.wrongNumbers.push(qNumber);
      }
    }

    groupMap.set(snap.knowledgeGroupId, existingGroup);
  });

  const rule = testConfig.classificationRule;
  const knowledgeGroupStats: DiagnosticKnowledgeGroupStat[] = Array.from(groupMap.values()).map(
    (g) => {
      const base: DiagnosticKnowledgeGroupStat = {
        groupId: g.groupId,
        groupTitle: g.groupTitle,
        correct: g.correct,
        wrong: g.wrong,
        dontKnow: g.dontKnow,
        unanswered: g.unanswered,
        total: g.total,
        questionNumbers: g.questionNumbers,
        needsReviewNumbers: g.needsReviewNumbers,
      };

      if (rule?.enabled && g.total > 0) {
        const pct = Math.round((g.correct / g.total) * 100);
        if (pct >= rule.minPercentHigh) {
          base.classificationLabel = rule.labelHigh;
        } else if (pct >= rule.minPercentMid) {
          base.classificationLabel = rule.labelMid;
        } else {
          base.classificationLabel = rule.labelSupport;
        }
        base.classificationBasis = `Căn cứ theo quy tắc giáo viên: đúng ${g.correct}/${g.total} câu (${pct}%) thuộc nhóm "${g.groupTitle}". ${rule.basisNote}`;
      }

      return base;
    }
  );

  // Build gentle, grounded, non-labeling feedback messages
  const feedbackMessages: string[] = [];
  for (const g of Array.from(groupMap.values())) {
    if (g.correct === g.total && g.total > 0) {
      feedbackMessages.push(
        `Em trả lời đúng ${g.correct}/${g.total} câu về ${g.groupTitle}.`
      );
    } else if (g.correct > 0) {
      const reviewLabel = formatQuestionListLabel(g.needsReviewNumbers);
      feedbackMessages.push(
        `Em trả lời đúng ${g.correct}/${g.total} câu về ${g.groupTitle}. Ở nội dung này, em cần xem lại ${reviewLabel}.`
      );
    } else {
      const reviewLabel = formatQuestionListLabel(g.needsReviewNumbers);
      feedbackMessages.push(
        `Ở nội dung ${g.groupTitle} (${g.correct}/${g.total} câu đúng), em nên xem lại ${reviewLabel} và học liệu gợi ý trước khi đi sâu vào phần tiếp theo.`
      );
    }
  }

  const allDontKnow = Array.from(groupMap.values()).flatMap((g) => g.dontKnowNumbers).sort((a, b) => a - b);
  const allUnanswered = Array.from(groupMap.values()).flatMap((g) => g.unansweredNumbers).sort((a, b) => a - b);

  if (allDontKnow.length > 0) {
    feedbackMessages.push(
      `Với ${formatQuestionListLabel(allDontKnow)} em chọn "Em chưa biết", việc nhận diện rõ phần mình chưa nắm sẽ giúp em ưu tiên đọc học liệu củng cố và đặt mục tiêu học tập sát thực tế.`
    );
  }
  if (allUnanswered.length > 0) {
    feedbackMessages.push(
      `Hiện có ${formatQuestionListLabel(allUnanswered)} chưa được trả lời (bỏ trống); em có thể xem lại đáp án và giải thích để nắm thêm ý chính.`
    );
  }

  return {
    updatedAnswers,
    result: {
      correctCount,
      wrongCount,
      dontKnowCount,
      unansweredCount,
      totalQuestions: snapshots.length,
      knowledgeGroupStats,
      feedbackMessages,
      reviewTopics: Array.from(reviewTopicSet),
      recommendedResources: Array.from(resourceMap.values()),
      ...(rule?.enabled
        ? {
            classificationNote: `Phân loại hiển thị theo cấu hình giáo viên (Ngưỡng ≥${rule.minPercentHigh}% / ≥${rule.minPercentMid}%): ${rule.basisNote}`,
          }
        : {}),
    },
  };
}

export function toClientAttemptView(attempt: DiagnosticAttempt): DiagnosticAttemptClientView {
  const isSubmitted = attempt.status === 'submitted';

  const questions: DiagnosticActiveQuestionView[] | DiagnosticSubmittedQuestionView[] = isSubmitted
    ? attempt.questionSnapshots.map((snap) => {
        const correctDisplayIndex = snap.optionOriginalIndices.findIndex(
          (origIdx) => origIdx === snap.correctOriginalIndex
        );
        return {
          id: snap.questionId,
          version: snap.version,
          lessonId: snap.lessonId,
          questionKind: snap.questionKind,
          knowledgeGroupId: snap.knowledgeGroupId,
          knowledgeGroupTitle: snap.knowledgeGroupTitle,
          content: snap.content,
          displayOptions: snap.displayOptions,
          correctDisplayIndex: correctDisplayIndex >= 0 ? correctDisplayIndex : 0,
          explanation: snap.explanation,
          remedialResources: snap.remedialResources,
        };
      })
    : attempt.questionSnapshots.map((snap) => ({
        id: snap.questionId,
        version: snap.version,
        lessonId: snap.lessonId,
        questionKind: snap.questionKind,
        knowledgeGroupId: snap.knowledgeGroupId,
        knowledgeGroupTitle: snap.knowledgeGroupTitle,
        content: snap.content,
        displayOptions: snap.displayOptions,
      }));

  const safeAnswers: DiagnosticAttemptClientView['answers'] = {};
  for (const [qId, ans] of Object.entries(attempt.answers || {})) {
    safeAnswers[qId] = {
      questionId: ans.questionId,
      selectedDisplayIndex: ans.selectedDisplayIndex,
      responseStatus: ans.responseStatus,
      savedAt: ans.savedAt,
      changeCount: ans.changeCount,
      isCorrect: isSubmitted ? ans.isCorrect : null,
    };
  }

  return {
    id: attempt.id,
    userId: attempt.userId,
    lessonId: attempt.lessonId,
    testId: attempt.testId,
    testVersion: attempt.testVersion,
    attemptNumber: attempt.attemptNumber,
    attemptLabel: attempt.attemptLabel,
    isInitialBaseline: attempt.isInitialBaseline,
    status: attempt.status,
    startedAt: attempt.startedAt,
    updatedAt: attempt.updatedAt,
    ...(attempt.pausedAt ? { pausedAt: attempt.pausedAt } : {}),
    ...(attempt.submittedAt ? { submittedAt: attempt.submittedAt } : {}),
    questions,
    answers: safeAnswers,
    ...(isSubmitted && attempt.result ? { result: attempt.result } : {}),
    postActions: attempt.postActions || {
      resultOpenedAt: [],
      openedResources: [],
      taskCompletedResources: [],
      goalNavigatedAt: [],
      continuedToLessonAt: [],
    },
  };
}

export function getAttemptLabelText(label: DiagnosticAttemptLabel): string {
  switch (label) {
    case 'initial':
      return 'Lượt đầu (Dữ liệu xuất phát)';
    case 'retake_after_feedback':
      return 'Làm lại sau phản hồi';
    case 'retest':
      return 'Kiểm tra lại';
    default:
      return 'Kiểm tra ban đầu';
  }
}

export function buildDiagnosticExportRows(params: {
  attempts: DiagnosticAttempt[];
  usersById: Record<string, User>;
  learningGoals: LearningGoalItem[];
  anonymizeNames: boolean;
}) {
  const { attempts, usersById, learningGoals, anonymizeNames } = params;

  return attempts.map((att) => {
    const student = usersById[att.userId];
    const studentCode = student?.id || att.userId;
    const studentName = anonymizeNames
      ? `HS_${studentCode.slice(-6).toUpperCase()}`
      : student?.fullName || att.userId;

    const answersSummary = att.questionSnapshots
      .map((snap, idx) => {
        const a = att.answers?.[snap.questionId];
        const statusStr =
          a?.responseStatus === 'answered' && typeof a.selectedDisplayIndex === 'number'
            ? `${String.fromCharCode(65 + a.selectedDisplayIndex)} (${a.isCorrect ? 'Đúng' : 'Sai'})`
            : a?.responseStatus === 'dont_know'
            ? 'Em chưa biết'
            : 'Bỏ trống';
        return `C${idx + 1}[${snap.questionId} v${snap.version}]: ${statusStr} (đổi ${a?.changeCount ?? 0} lần)`;
      })
      .join(' | ');

    const groupStatsStr = att.result?.knowledgeGroupStats
      ? att.result.knowledgeGroupStats
          .map((g) => `${g.groupTitle}: ${g.correct}/${g.total}`)
          .join(' ; ')
      : 'Chưa nộp';

    const openedResourcesStr = (att.postActions?.openedResources || [])
      .map((r) => r.title)
      .join(' ; ');

    const goalsForAttempt = learningGoals.filter(
      (g) => g.userId === att.userId && (g.attemptId === att.id || g.lessonId === att.lessonId)
    );
    const goalsStr = goalsForAttempt
      .map((raw) => {
        const g = normalizeLearningGoal(raw);
        const selfLabel = g.selfAssessment
          ? getGoalSelfAssessmentText(g.selfAssessment.rating)
          : 'Chưa tự đánh giá';
        const verLabel = getGoalVerificationStatusText(
          g.verificationResult?.status || 'unverified'
        );
        return `${g.title} [v${g.version || 1} | Trạng thái: ${getGoalStatusText(g.status)} | Tự ĐG: ${selfLabel} | Kiểm chứng: ${verLabel} | Minh chứng: ${(g.evidences || []).length} | Điều chỉnh: ${(g.revisionHistory || []).length}]`;
      })
      .join(' ; ');

    return {
      'Mã học sinh': studentCode,
      ...(anonymizeNames ? {} : { 'Họ và tên': studentName }),
      'Tên hiển thị nghiên cứu': studentName,
      'Lớp': student?.className || '',
      'Mã bài học': att.lessonId,
      'Mã bài kiểm tra': att.testId,
      'Phiên bản đề': `v${att.testVersion}`,
      'Mã lượt làm': att.id,
      'Lượt thứ': att.attemptNumber,
      'Nhãn lượt làm': getAttemptLabelText(att.attemptLabel),
      'Lượt xuất phát': att.isInitialBaseline ? 'Có' : 'Không',
      'Trạng thái': att.status === 'submitted' ? 'Đã nộp' : 'Đang làm',
      'Thời điểm bắt đầu': att.startedAt,
      'Cập nhật gần nhất': att.updatedAt,
      'Thời điểm nộp bài': att.submittedAt || '',
      'Số câu đúng': att.result?.correctCount ?? '',
      'Số câu sai': att.result?.wrongCount ?? '',
      'Số câu Em chưa biết': att.result?.dontKnowCount ?? '',
      'Số câu bỏ trống': att.result?.unansweredCount ?? '',
      'Tổng số câu': att.questionSnapshots.length,
      'Kết quả theo nhóm kiến thức': groupStatsStr,
      'Chi tiết câu trả lời': answersSummary,
      'Học liệu đã mở': openedResourcesStr,
      'Mục tiêu học tập': goalsStr,
    };
  });
}

export function normalizeGoalTextKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function buildGoalSnapshot(goal: LearningGoalItem): LearningGoalRevision['snapshot'] {
  return {
    title: goal.title,
    selectionReason: goal.selectionReason || '',
    actionPlan: goal.actionPlan || '',
    successCriteria: goal.successCriteria || '',
    status: goal.status,
    ...(goal.selfAssessment?.rating
      ? { selfAssessmentRating: goal.selfAssessment.rating }
      : {}),
    ...(goal.verificationResult?.status
      ? { verificationStatus: goal.verificationResult.status }
      : {}),
  };
}

export function normalizeLearningGoal(raw: LearningGoalItem): LearningGoalItem {
  const version = typeof raw.version === 'number' && raw.version >= 1 ? raw.version : 1;
  const selectionReason =
    raw.selectionReason ??
    (raw.knowledgeGroupTitle
      ? `Cần củng cố nhóm kiến thức "${raw.knowledgeGroupTitle}" sau kiểm tra kiến thức ban đầu.`
      : 'Mục tiêu tự chọn theo nhu cầu học tập cá nhân.');
  const successCriteria =
    raw.successCriteria ??
    'Hoàn thành nội dung ôn tập và trả lời đúng ≥ 80% câu hỏi liên quan khi kiểm tra đối chiếu.';
  const evidences = Array.isArray(raw.evidences) ? raw.evidences : [];
  const verificationResult = raw.verificationResult || {
    status: 'unverified' as const,
    source: 'system_cross_check' as const,
    basis: 'Chưa đối chiếu minh chứng thực tế trên hệ thống.',
    checkedAt: raw.createdAt,
  };
  const baseGoal: LearningGoalItem = {
    ...raw,
    selectionReason,
    successCriteria,
    criterionType: raw.criterionType || (raw.knowledgeGroupId ? 'diagnostic_group' : 'quiz_score'),
    targetMinScore: raw.targetMinScore ?? 8,
    version,
    confirmedAt: raw.confirmedAt || raw.createdAt,
    evidences,
    verificationResult,
  };

  const revisionHistory: LearningGoalRevision[] =
    Array.isArray(raw.revisionHistory) && raw.revisionHistory.length > 0
      ? raw.revisionHistory
      : [
          {
            version: 1,
            action: 'created',
            changedAt: raw.createdAt,
            changedBy: raw.userId,
            note: 'Khởi tạo và xác nhận mục tiêu học tập (v1)',
            snapshot: buildGoalSnapshot(baseGoal),
          },
        ];

  return {
    ...baseGoal,
    revisionHistory,
  };
}

export function isDuplicateActiveGoal(
  existingGoals: LearningGoalItem[],
  candidate: {
    userId: string;
    lessonId: number;
    title: string;
    knowledgeGroupId?: string;
    excludeGoalId?: string;
  }
): LearningGoalItem | null {
  const candTitleKey = normalizeGoalTextKey(candidate.title);
  for (const g of existingGoals) {
    if (g.userId !== candidate.userId) continue;
    if (g.lessonId !== candidate.lessonId) continue;
    if (g.status === 'stopped') continue;
    if (candidate.excludeGoalId && g.id === candidate.excludeGoalId) continue;

    if (
      candidate.knowledgeGroupId &&
      g.knowledgeGroupId &&
      g.knowledgeGroupId === candidate.knowledgeGroupId
    ) {
      return g;
    }
    if (candTitleKey && normalizeGoalTextKey(g.title) === candTitleKey) {
      return g;
    }
  }
  return null;
}

export function getGoalStatusText(status: LearningGoalStatus): string {
  switch (status) {
    case 'selected':
      return 'Đã xác nhận';
    case 'in_progress':
      return 'Đang thực hiện';
    case 'achieved':
      return 'Tự đánh giá đạt';
    case 'stopped':
      return 'Dừng thực hiện';
    default:
      return status;
  }
}

export function getGoalSelfAssessmentText(rating: LearningGoalSelfAssessmentRating): string {
  switch (rating) {
    case 'not_met':
      return 'Tự đánh giá: Chưa đạt';
    case 'partially_met':
      return 'Tự đánh giá: Đạt một phần';
    case 'met':
      return 'Tự đánh giá: Đã đạt';
    default:
      return 'Chưa tự đánh giá';
  }
}

export function getGoalVerificationStatusText(status: LearningGoalVerificationStatus): string {
  switch (status) {
    case 'verified_achieved':
      return 'Đã kiểm chứng đạt';
    case 'not_yet_verified':
      return 'Đối chiếu: Chưa đạt tiêu chí';
    case 'unverified':
    default:
      return 'Chưa đối chiếu';
  }
}

