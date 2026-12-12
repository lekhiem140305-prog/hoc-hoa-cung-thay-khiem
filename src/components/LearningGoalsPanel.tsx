import React, { useEffect, useMemo, useState } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Clock,
  Edit3,
  Trash2,
  Sparkles,
  AlertCircle,
  Save,
  X,
  FileCheck2,
  History,
  ShieldCheck,
  StopCircle,
  RotateCcw,
  ClipboardCheck,
  Link2,
  ChevronDown,
  ChevronUp,
  CalendarCheck2,
} from 'lucide-react';
import {
  AvailableGoalEvidenceOption,
  DiagnosticKnowledgeGroupStat,
  LearningGoalCriterionType,
  LearningGoalItem,
  LearningGoalRevision,
  LearningGoalSelfAssessmentRating,
  LearningGoalStatus,
  StudyPlanItem,
  User,
} from '../types';
import { apiService } from '../services/api';
import { CURRICULUM_DATA } from '../data/curriculum';
import {
  getGoalSelfAssessmentText,
  getGoalStatusText,
  getGoalVerificationStatusText,
  isDuplicateActiveGoal,
  normalizeLearningGoal,
} from '../utils/diagnosticEngine';

interface LearningGoalsPanelProps {
  currentUser: User;
  lessonId?: number;
  attemptId?: string;
  recommendedGroups?: DiagnosticKnowledgeGroupStat[];
  initialGoals?: LearningGoalItem[];
  onGoalsChanged?: (goals: LearningGoalItem[]) => void;
  onOpenGoalPlanner?: (goal: LearningGoalItem, linkedPlan?: StudyPlanItem | null) => void;
}

const ALL_LESSONS = CURRICULUM_DATA.flatMap((ch) =>
  ch.lessons.map((l) => ({ id: l.id, title: `Bài ${l.lessonNumber}: ${l.title}` }))
);

const CRITERION_OPTIONS: Array<{
  value: LearningGoalCriterionType;
  label: string;
  defaultCriteria: string;
}> = [
  {
    value: 'quiz_score',
    label: 'Điểm kiểm tra Quiz 10 câu của bài học',
    defaultCriteria: 'Đạt từ 8,0/10 điểm trở lên trong bài Kiểm tra 10 câu (Quiz) của bài học.',
  },
  {
    value: 'diagnostic_group',
    label: 'Kết quả kiểm tra ban đầu nhóm kiến thức',
    defaultCriteria: 'Trả lời đúng ≥ 80% câu hỏi thuộc nhóm kiến thức mục tiêu ở lượt kiểm tra lại.',
  },
  {
    value: 'experiment_completion',
    label: 'Hoàn thành thẻ Thí nghiệm & Khám phá',
    defaultCriteria: 'Hoàn thành đầy đủ các thẻ Thí nghiệm & Khám phá của bài học.',
  },
  {
    value: 'self_study',
    label: 'Ghi chép & nhiệm vụ tự học cá nhân',
    defaultCriteria: 'Hoàn thành nhiệm vụ tự học và lưu minh chứng ghi chú/sản phẩm học tập.',
  },
];

const STATUS_BADGE: Record<
  LearningGoalStatus,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  selected: {
    label: 'Đã xác nhận',
    badgeClass: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    icon: <Target className="w-3.5 h-3.5 text-[#2563EB]" />,
  },
  in_progress: {
    label: 'Đang thực hiện',
    badgeClass: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
    icon: <Clock className="w-3.5 h-3.5 text-[#D97706]" />,
  },
  achieved: {
    label: 'Tự đánh giá đạt',
    badgeClass: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />,
  },
  stopped: {
    label: 'Đã dừng (lưu lịch sử)',
    badgeClass: 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]',
    icon: <StopCircle className="w-3.5 h-3.5 text-[#64748B]" />,
  },
};

function getRevisionActionLabel(action: LearningGoalRevision['action']): string {
  switch (action) {
    case 'created':
      return 'Xác nhận mục tiêu';
    case 'edited':
      return 'Điều chỉnh nội dung';
    case 'status_changed':
      return 'Cập nhật tiến độ';
    case 'stopped':
      return 'Dừng thực hiện';
    case 'reopened':
      return 'Mở lại mục tiêu';
    case 'evidence_added':
      return 'Bổ sung minh chứng';
    case 'self_assessed':
      return 'Tự đánh giá';
    case 'verified':
      return 'Đối chiếu kiểm chứng';
    default:
      return action;
  }
}

export const LearningGoalsPanel: React.FC<LearningGoalsPanelProps> = ({
  currentUser,
  lessonId,
  attemptId,
  recommendedGroups = [],
  initialGoals,
  onGoalsChanged,
  onOpenGoalPlanner,
}) => {
  const [goals, setGoals] = useState<LearningGoalItem[]>(() =>
    (initialGoals || []).map(normalizeLearningGoal)
  );
  const [linkedPlans, setLinkedPlans] = useState<StudyPlanItem[]>([]);
  const [isLoading, setIsLoading] = useState(!initialGoals);
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [highlightedGoalId, setHighlightedGoalId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'active' | 'verified' | 'stopped' | 'all'>('all');

  // Create custom goal form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [customLessonId, setCustomLessonId] = useState<number>(lessonId || 1);
  const [customTitle, setCustomTitle] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [customCriterionType, setCustomCriterionType] =
    useState<LearningGoalCriterionType>('quiz_score');
  const [customTargetMinScore, setCustomTargetMinScore] = useState<number>(8);
  const [customSuccessCriteria, setCustomSuccessCriteria] = useState(
    CRITERION_OPTIONS[0].defaultCriteria
  );
  const [customPlan, setCustomPlan] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Per-goal UI states
  const [expandedTabByGoal, setExpandedTabByGoal] = useState<
    Record<string, 'evidence' | 'self' | 'history' | null>
  >({});
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editReason, setEditReason] = useState('');
  const [editCriterionType, setEditCriterionType] =
    useState<LearningGoalCriterionType>('quiz_score');
  const [editTargetMinScore, setEditTargetMinScore] = useState<number>(8);
  const [editSuccessCriteria, setEditSuccessCriteria] = useState('');
  const [editPlan, setEditPlan] = useState('');
  const [editNote, setEditNote] = useState('');

  // Stop confirmation & delete confirmation
  const [stoppingGoalId, setStoppingGoalId] = useState<string | null>(null);
  const [stopReasonInput, setStopReasonInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Evidence attachment per goal
  const [availableEvidencesByLesson, setAvailableEvidencesByLesson] = useState<
    Record<number, AvailableGoalEvidenceOption[]>
  >({});
  const [loadingEvidenceLesson, setLoadingEvidenceLesson] = useState<number | null>(null);
  const [selfNoteByGoal, setSelfNoteByGoal] = useState<Record<string, string>>({});

  // Self-assessment draft per goal
  const [selfRatingDraft, setSelfRatingDraft] = useState<
    Record<string, LearningGoalSelfAssessmentRating>
  >({});
  const [selfReflectionDraft, setSelfReflectionDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialGoals) {
      setGoals(initialGoals.map(normalizeLearningGoal));
      setIsLoading(false);
    }
  }, [initialGoals]);

  useEffect(() => {
    if (lessonId) setCustomLessonId(lessonId);
  }, [lessonId]);

  useEffect(() => {
    if (initialGoals) return;
    let active = true;
    setIsLoading(true);
    apiService
      .getLearningGoals(currentUser.id, lessonId)
      .then((list) => {
        if (!active) return;
        const normalized = list.map(normalizeLearningGoal);
        const filtered = lessonId ? normalized.filter((g) => g.lessonId === lessonId) : normalized;
        setGoals(filtered);
        setError(null);
      })
      .catch((err: any) => {
        if (active) setError(err?.message || 'Không thể tải mục tiêu học tập.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser.id, lessonId, initialGoals]);

  useEffect(() => {
    let active = true;
    apiService
      .getStudyPlanOverview(currentUser.id)
      .then((res) => {
        if (active) setLinkedPlans(res.plans || []);
      })
      .catch(() => {
        // Ignore non-critical plan summary fetch failures inside goals panel
      });
    return () => {
      active = false;
    };
  }, [currentUser.id, goals.length]);

  const updateList = (next: LearningGoalItem[]) => {
    const normalized = next.map(normalizeLearningGoal);
    setGoals(normalized);
    onGoalsChanged?.(normalized);
  };

  const replaceGoalInList = (updated: LearningGoalItem) => {
    const norm = normalizeLearningGoal(updated);
    updateList(goals.map((g) => (g.id === norm.id ? norm : g)));
  };

  const focusGoalCard = (goalId: string) => {
    setHighlightedGoalId(goalId);
    setFilterMode('all');
    setTimeout(() => {
      const el = document.getElementById(`goal-card-${goalId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    setTimeout(() => setHighlightedGoalId((prev) => (prev === goalId ? null : prev)), 2500);
  };

  const suggestedGoals = useMemo(() => {
    if (!lessonId) return [];
    const needingReview = recommendedGroups.filter((g) => g.correct < g.total);
    const source = needingReview.length > 0 ? needingReview : recommendedGroups.slice(0, 2);
    return source.map((g) => {
      const reviewNums =
        g.needsReviewNumbers.length > 0
          ? ` (ưu tiên câu ${g.needsReviewNumbers.join(', ')})`
          : '';
      const isWeak = g.correct < g.total;
      return {
        groupId: g.groupId,
        groupTitle: g.groupTitle,
        title: isWeak
          ? `Củng cố: ${g.groupTitle}`
          : `Hệ thống hóa & vận dụng: ${g.groupTitle}`,
        selectionReason: isWeak
          ? `Kết quả kiểm tra ban đầu đạt ${g.correct}/${g.total} câu ở nhóm "${g.groupTitle}"${reviewNums}.`
          : `Đã trả lời đúng ${g.correct}/${g.total} câu ở nhóm "${g.groupTitle}", cần củng cố để đạt điểm Quiz cao.`,
        successCriteria: isWeak
          ? `Trả lời đúng ≥ 80% câu hỏi nhóm "${g.groupTitle}" khi kiểm tra lại hoặc đạt ≥ 8,0 điểm Quiz Bài ${lessonId}.`
          : `Đạt ≥ 8,0 điểm Quiz Bài ${lessonId} và hoàn thành phần thực hành liên quan.`,
        criterionType: (isWeak ? 'diagnostic_group' : 'quiz_score') as LearningGoalCriterionType,
        targetMinScore: 8,
        actionPlan: isWeak
          ? `Đọc lại phần lý thuyết về "${g.groupTitle}"${reviewNums}, tự giải thích lại lỗi sai hoặc phần chưa biết và làm lại ví dụ minh họa.`
          : `Hoàn thành phần lý thuyết và thí nghiệm liên quan để giữ vững kiến thức về "${g.groupTitle}".`,
      };
    });
  }, [lessonId, recommendedGroups]);

  const effectiveCreateLessonId = lessonId || customLessonId;
  const customDuplicateMatch = useMemo(() => {
    if (!customTitle.trim()) return null;
    return isDuplicateActiveGoal(goals, {
      userId: currentUser.id,
      lessonId: effectiveCreateLessonId,
      title: customTitle.trim(),
    });
  }, [goals, currentUser.id, effectiveCreateLessonId, customTitle]);

  const handleAddSuggested = async (item: (typeof suggestedGoals)[number]) => {
    if (!lessonId) return;
    const dup = isDuplicateActiveGoal(goals, {
      userId: currentUser.id,
      lessonId,
      title: item.title,
      knowledgeGroupId: item.groupId,
    });
    if (dup) {
      setInfoNotice(`Mục tiêu "${dup.title}" đang có trong danh sách theo dõi của em.`);
      focusGoalCard(dup.id);
      return;
    }

    setSavingId(`suggest:${item.groupId}`);
    setError(null);
    setInfoNotice(null);
    try {
      const created = await apiService.createLearningGoal(currentUser.id, {
        userId: currentUser.id,
        lessonId,
        attemptId,
        knowledgeGroupId: item.groupId,
        knowledgeGroupTitle: item.groupTitle,
        title: item.title,
        selectionReason: item.selectionReason,
        successCriteria: item.successCriteria,
        criterionType: item.criterionType,
        targetMinScore: item.targetMinScore,
        actionPlan: item.actionPlan,
        isCustom: false,
      });
      updateList([created, ...goals]);
      setInfoNotice(`Đã xác nhận mục tiêu "${created.title}" (v1).`);
    } catch (err: any) {
      setError(err?.message || 'Không thể thêm mục tiêu gợi ý.');
    } finally {
      setSavingId(null);
    }
  };

  const handleCriterionTypeChange = (type: LearningGoalCriterionType, forEdit = false) => {
    const matched = CRITERION_OPTIONS.find((c) => c.value === type);
    if (forEdit) {
      setEditCriterionType(type);
      if (matched && !editSuccessCriteria.trim()) {
        setEditSuccessCriteria(matched.defaultCriteria);
      }
    } else {
      setCustomCriterionType(type);
      if (matched) {
        setCustomSuccessCriteria(matched.defaultCriteria);
      }
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) {
      setError('Vui lòng nhập nội dung mục tiêu cụ thể.');
      return;
    }
    if (!customReason.trim()) {
      setError('Vui lòng nhập lí do lựa chọn mục tiêu này.');
      return;
    }
    if (!customSuccessCriteria.trim()) {
      setError('Vui lòng nhập tiêu chí đánh giá đạt mục tiêu.');
      return;
    }
    if (customDuplicateMatch) {
      setError(
        `Em đã có mục tiêu đang thực hiện trùng nội dung "${customDuplicateMatch.title}" ở bài học này. Hãy cập nhật mục tiêu hiện có thay vì tạo trùng.`
      );
      focusGoalCard(customDuplicateMatch.id);
      return;
    }

    setIsCreating(true);
    setError(null);
    setInfoNotice(null);
    try {
      const created = await apiService.createLearningGoal(currentUser.id, {
        userId: currentUser.id,
        lessonId: effectiveCreateLessonId,
        attemptId,
        title: customTitle.trim(),
        selectionReason: customReason.trim(),
        successCriteria: customSuccessCriteria.trim(),
        criterionType: customCriterionType,
        targetMinScore: customCriterionType === 'quiz_score' ? customTargetMinScore : undefined,
        actionPlan: customPlan.trim(),
        isCustom: true,
      });
      updateList([created, ...goals]);
      setCustomTitle('');
      setCustomReason('');
      setCustomPlan('');
      setCustomCriterionType('quiz_score');
      setCustomTargetMinScore(8);
      setCustomSuccessCriteria(CRITERION_OPTIONS[0].defaultCriteria);
      setShowCreateForm(false);
      setInfoNotice(`Đã thiết lập và xác nhận mục tiêu "${created.title}" (v1).`);
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo mục tiêu học tập.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleStatusChange = async (goal: LearningGoalItem, status: LearningGoalStatus) => {
    setSavingId(goal.id);
    setError(null);
    setInfoNotice(null);
    try {
      const updated = await apiService.updateLearningGoal(currentUser.id, goal.id, { status });
      replaceGoalInList(updated);
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật trạng thái mục tiêu.');
    } finally {
      setSavingId(null);
    }
  };

  const handleStartEdit = (goal: LearningGoalItem) => {
    setEditingGoalId(goal.id);
    setEditTitle(goal.title);
    setEditReason(goal.selectionReason || '');
    setEditCriterionType(goal.criterionType || 'quiz_score');
    setEditTargetMinScore(goal.targetMinScore || 8);
    setEditSuccessCriteria(goal.successCriteria || '');
    setEditPlan(goal.actionPlan || '');
    setEditNote('');
    setStoppingGoalId(null);
  };

  const handleSaveEdit = async (goalId: string) => {
    if (!editTitle.trim()) {
      setError('Tiêu đề mục tiêu không được để trống.');
      return;
    }
    setSavingId(goalId);
    setError(null);
    setInfoNotice(null);
    try {
      const updated = await apiService.updateLearningGoal(currentUser.id, goalId, {
        title: editTitle.trim(),
        selectionReason: editReason.trim(),
        successCriteria: editSuccessCriteria.trim(),
        criterionType: editCriterionType,
        targetMinScore: editCriterionType === 'quiz_score' ? editTargetMinScore : undefined,
        actionPlan: editPlan.trim(),
        editNote: editNote.trim() || undefined,
      });
      replaceGoalInList(updated);
      setEditingGoalId(null);
      setInfoNotice(
        `Đã lưu phiên bản v${updated.version || 1} của mục tiêu và giữ nguyên lịch sử trước đó.`
      );
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu chỉnh sửa mục tiêu.');
    } finally {
      setSavingId(null);
    }
  };

  const handleStopGoal = async (goalId: string) => {
    if (!stopReasonInput.trim()) {
      setError('Vui lòng ghi ngắn gọn lí do dừng thực hiện để lưu vào lịch sử mục tiêu.');
      return;
    }
    setSavingId(goalId);
    setError(null);
    setInfoNotice(null);
    try {
      const updated = await apiService.updateLearningGoal(currentUser.id, goalId, {
        status: 'stopped',
        stopReason: stopReasonInput.trim(),
      });
      replaceGoalInList(updated);
      setStoppingGoalId(null);
      setStopReasonInput('');
      setInfoNotice(
        `Đã chuyển mục tiêu sang "Dừng thực hiện" (v${updated.version || 1}). Toàn bộ lịch sử và minh chứng trước đó vẫn được lưu giữ.`
      );
    } catch (err: any) {
      setError(err?.message || 'Không thể dừng mục tiêu.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    setSavingId(goalId);
    setError(null);
    setInfoNotice(null);
    try {
      await apiService.deleteLearningGoal(currentUser.id, goalId);
      updateList(goals.filter((g) => g.id !== goalId));
      setConfirmDeleteId(null);
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa mục tiêu.');
    } finally {
      setSavingId(null);
    }
  };

  const toggleGoalTab = (goal: LearningGoalItem, tab: 'evidence' | 'self' | 'history') => {
    setExpandedTabByGoal((prev) => {
      const next = prev[goal.id] === tab ? null : tab;
      if (next === 'self') {
        setSelfRatingDraft((r) => ({
          ...r,
          [goal.id]: r[goal.id] || goal.selfAssessment?.rating || 'partially_met',
        }));
        setSelfReflectionDraft((ref) => ({
          ...ref,
          [goal.id]: ref[goal.id] ?? goal.selfAssessment?.reflection ?? '',
        }));
      }
      if (next === 'evidence' && !availableEvidencesByLesson[goal.lessonId]) {
        void loadAvailableEvidences(goal.lessonId);
      }
      return { ...prev, [goal.id]: next };
    });
  };

  const loadAvailableEvidences = async (targetLessonId: number) => {
    setLoadingEvidenceLesson(targetLessonId);
    try {
      const list = await apiService.getAvailableGoalEvidences(currentUser.id, targetLessonId);
      setAvailableEvidencesByLesson((prev) => ({ ...prev, [targetLessonId]: list }));
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách minh chứng thực tế.');
    } finally {
      setLoadingEvidenceLesson(null);
    }
  };

  const handleAttachSystemEvidence = async (
    goal: LearningGoalItem,
    option: AvailableGoalEvidenceOption
  ) => {
    setSavingId(goal.id);
    setError(null);
    setInfoNotice(null);
    try {
      const updated = await apiService.addGoalEvidence(currentUser.id, goal.id, {
        type: option.type,
        referenceId: option.referenceId,
        summary: option.summary,
      });
      replaceGoalInList(updated);
      setInfoNotice('Đã đính kèm minh chứng thực tế vào mục tiêu.');
    } catch (err: any) {
      setError(err?.message || 'Không thể đính kèm minh chứng.');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddSelfNoteEvidence = async (goal: LearningGoalItem) => {
    const note = (selfNoteByGoal[goal.id] || '').trim();
    if (!note) {
      setError('Vui lòng nhập nội dung ghi chú minh chứng tự học.');
      return;
    }
    setSavingId(goal.id);
    setError(null);
    setInfoNotice(null);
    try {
      const updated = await apiService.addGoalEvidence(currentUser.id, goal.id, {
        type: 'self_note',
        summary: note,
      });
      replaceGoalInList(updated);
      setSelfNoteByGoal((prev) => ({ ...prev, [goal.id]: '' }));
      setInfoNotice('Đã lưu ghi chú minh chứng tự học.');
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu minh chứng tự học.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveSelfAssessment = async (goal: LearningGoalItem) => {
    const rating = selfRatingDraft[goal.id] || 'partially_met';
    const reflection = (selfReflectionDraft[goal.id] || '').trim();
    if (!reflection) {
      setError('Em hãy viết ngắn gọn nhận xét tự đánh giá quá trình thực hiện mục tiêu.');
      return;
    }
    setSavingId(goal.id);
    setError(null);
    setInfoNotice(null);
    try {
      const updated = await apiService.updateLearningGoal(currentUser.id, goal.id, {
        selfAssessment: { rating, reflection },
      });
      replaceGoalInList(updated);
      setInfoNotice(
        'Đã lưu phần tự đánh giá của em. Kết quả kiểm chứng vẫn tách riêng theo minh chứng hệ thống hoặc giáo viên.'
      );
    } catch (err: any) {
      setError(err?.message || 'Không thể lưu tự đánh giá.');
    } finally {
      setSavingId(null);
    }
  };

  const handleRunSystemVerification = async (goal: LearningGoalItem) => {
    setSavingId(goal.id);
    setError(null);
    setInfoNotice(null);
    try {
      const updated = await apiService.verifyLearningGoal(currentUser.id, goal.id, {
        mode: 'system_cross_check',
      });
      replaceGoalInList(updated);
      setInfoNotice(
        updated.verificationResult?.status === 'verified_achieved'
          ? 'Hệ thống đã đối chiếu và xác nhận mục tiêu đạt tiêu chí!'
          : 'Hệ thống đã đối chiếu kết quả hiện tại (chưa đủ tiêu chí kiểm chứng đạt).'
      );
    } catch (err: any) {
      setError(err?.message || 'Không thể đối chiếu kiểm chứng.');
    } finally {
      setSavingId(null);
    }
  };

  const lessonTitleLookup = useMemo(() => {
    const map = new Map<number, string>();
    ALL_LESSONS.forEach((l) => map.set(l.id, l.title));
    return map;
  }, []);

  const stats = useMemo(() => {
    const active = goals.filter((g) => g.status === 'selected' || g.status === 'in_progress').length;
    const selfAchieved = goals.filter(
      (g) => g.status === 'achieved' || g.selfAssessment?.rating === 'met'
    ).length;
    const verifiedAchieved = goals.filter(
      (g) => g.verificationResult?.status === 'verified_achieved'
    ).length;
    const stopped = goals.filter((g) => g.status === 'stopped').length;
    return { active, selfAchieved, verifiedAchieved, stopped };
  }, [goals]);

  const displayedGoals = useMemo(() => {
    switch (filterMode) {
      case 'active':
        return goals.filter((g) => g.status !== 'stopped');
      case 'verified':
        return goals.filter((g) => g.verificationResult?.status === 'verified_achieved');
      case 'stopped':
        return goals.filter((g) => g.status === 'stopped');
      default:
        return goals;
    }
  }, [goals, filterMode]);

  return (
    <section
      id="diag-goals-section"
      aria-label="Mục tiêu học tập của em"
      className="lab-card p-5 sm:p-6 space-y-5"
    >
      {/* Header + Distinct Self-Assessed vs Verified Counters */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1E293B]">
              Mục tiêu học tập của em
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5 leading-relaxed">
              Thiết lập mục tiêu kèm lí do lựa chọn, tiêu chí đạt, minh chứng thực tế và lịch sử điều chỉnh. Hệ thống tách riêng <strong>tự đánh giá</strong> của em với <strong>kết quả được kiểm chứng</strong>.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 text-xs tabular-nums">
          <div className="px-3 py-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]">
            <div className="text-[11px] font-semibold text-[#1D4ED8]">Đang theo dõi</div>
            <div className="text-base font-black text-[#1E293B]">{stats.active}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
            <div className="text-[11px] font-semibold text-[#92400E]">Tự đánh giá đạt</div>
            <div className="text-base font-black text-[#92400E]">{stats.selfAchieved}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]">
            <div className="text-[11px] font-semibold text-[#0F766E]">Đã kiểm chứng đạt</div>
            <div className="text-base font-black text-[#0F766E]">{stats.verifiedAchieved}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] font-semibold text-[#64748B]">Đã dừng (lưu LS)</div>
            <div className="text-base font-black text-[#475569]">{stats.stopped}</div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {infoNotice && (
        <div className="p-3.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs text-[#0F766E] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
          <span>{infoNotice}</span>
        </div>
      )}

      {/* Suggested goals from diagnostic result */}
      {suggestedGoals.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Gợi ý mục tiêu từ kết quả kiểm tra ban đầu</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {suggestedGoals.map((item) => {
              const existingMatch = isDuplicateActiveGoal(goals, {
                userId: currentUser.id,
                lessonId: lessonId || 1,
                title: item.title,
                knowledgeGroupId: item.groupId,
              });
              const isBusy = savingId === `suggest:${item.groupId}`;
              return (
                <div
                  key={item.groupId}
                  className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="text-sm font-bold text-[#1E293B]">{item.title}</div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      <strong>Lí do:</strong> {item.selectionReason}
                    </p>
                    <p className="text-xs text-[#0F766E] leading-relaxed">
                      <strong>Tiêu chí đạt:</strong> {item.successCriteria}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleAddSuggested(item)}
                    className={`min-h-[44px] w-full px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      existingMatch
                        ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] hover:bg-[#CCFBF1]'
                        : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                    }`}
                  >
                    {existingMatch ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đã có trong mục tiêu (Xem thẻ)</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>{isBusy ? 'Đang lưu...' : 'Chọn & xác nhận mục tiêu'}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Toggle & Custom Goal Creation Form */}
      <div className="rounded-2xl bg-[#EFF6FF]/60 border border-[#BFDBFE] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8]">
              Thiết lập mục tiêu học tập cá nhân
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Xác định rõ mục tiêu, lí do lựa chọn và tiêu chí đạt để dễ tự đánh giá và đối chiếu minh chứng.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {showCreateForm ? <ChevronUp className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showCreateForm ? 'Thu gọn biểu mẫu' : 'Tự đặt mục tiêu mới'}</span>
          </button>
        </div>

        {showCreateForm && (
          <form onSubmit={handleCreateCustom} className="space-y-3 pt-2 border-t border-[#BFDBFE]/70">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {!lessonId && (
                <div className="sm:col-span-2">
                  <label
                    htmlFor="goal-lesson-select"
                    className="block text-xs font-bold text-[#1E293B] mb-1"
                  >
                    Bài học áp dụng
                  </label>
                  <select
                    id="goal-lesson-select"
                    value={customLessonId}
                    onChange={(e) => setCustomLessonId(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    {ALL_LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label
                  htmlFor="goal-custom-title"
                  className="block text-xs font-bold text-[#1E293B] mb-1"
                >
                  Mục tiêu cụ thể *
                </label>
                <input
                  id="goal-custom-title"
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Ví dụ: Nắm vững phản ứng thế của phenol với nước bromine và NaOH"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                {customDuplicateMatch && (
                  <p className="mt-1.5 text-xs font-bold text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 rounded-xl">
                    Lưu ý tránh trùng lặp: Em đã có mục tiêu đang hoạt động &ldquo;{customDuplicateMatch.title}&rdquo;. Hãy cập nhật mục tiêu cũ hoặc đặt tên cụ thể khác.
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="goal-custom-reason"
                  className="block text-xs font-bold text-[#1E293B] mb-1"
                >
                  Lí do lựa chọn *
                </label>
                <input
                  id="goal-custom-reason"
                  type="text"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Ví dụ: Em còn hay nhầm điều kiện phản ứng và vai trò nhóm -OH ở bài kiểm tra ban đầu"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-criterion-type"
                  className="block text-xs font-bold text-[#1E293B] mb-1"
                >
                  Loại đối chiếu hệ thống
                </label>
                <select
                  id="goal-criterion-type"
                  value={customCriterionType}
                  onChange={(e) =>
                    handleCriterionTypeChange(e.target.value as LearningGoalCriterionType, false)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {CRITERION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {customCriterionType === 'quiz_score' ? (
                <div>
                  <label
                    htmlFor="goal-min-score"
                    className="block text-xs font-bold text-[#1E293B] mb-1"
                  >
                    Ngưỡng điểm Quiz kiểm chứng (thang 10)
                  </label>
                  <select
                    id="goal-min-score"
                    value={customTargetMinScore}
                    onChange={(e) => {
                      const nextScore = Number(e.target.value);
                      setCustomTargetMinScore(nextScore);
                      setCustomSuccessCriteria(
                        `Đạt từ ${nextScore}/10 điểm trở lên trong bài Kiểm tra 10 câu (Quiz) của bài học.`
                      );
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    {[6, 7, 8, 9, 10].map((s) => (
                      <option key={s} value={s}>
                        Từ {s}/10 điểm trở lên
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="goal-custom-plan"
                    className="block text-xs font-bold text-[#1E293B] mb-1"
                  >
                    Kế hoạch thực hiện
                  </label>
                  <input
                    id="goal-custom-plan"
                    type="text"
                    value={customPlan}
                    onChange={(e) => setCustomPlan(e.target.value)}
                    placeholder="Ví dụ: Xem thí nghiệm ảo và làm bài tập củng cố"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label
                  htmlFor="goal-custom-criteria"
                  className="block text-xs font-bold text-[#1E293B] mb-1"
                >
                  Tiêu chí đạt mục tiêu *
                </label>
                <input
                  id="goal-custom-criteria"
                  type="text"
                  value={customSuccessCriteria}
                  onChange={(e) => setCustomSuccessCriteria(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              {customCriterionType === 'quiz_score' && (
                <div className="sm:col-span-2">
                  <label
                    htmlFor="goal-custom-plan-quiz"
                    className="block text-xs font-bold text-[#1E293B] mb-1"
                  >
                    Kế hoạch thực hiện (tùy chọn)
                  </label>
                  <input
                    id="goal-custom-plan-quiz"
                    type="text"
                    value={customPlan}
                    onChange={(e) => setCustomPlan(e.target.value)}
                    placeholder="Ví dụ: Đọc kỹ Kiến thức cốt lõi, ghi chú phản ứng trọng tâm rồi làm Quiz"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={isCreating || Boolean(customDuplicateMatch)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isCreating ? 'Đang lưu...' : 'Xác nhận & Lưu mục tiêu'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#475569] text-xs font-bold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Saved goals list + Filter tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#64748B]">
            Danh sách mục tiêu cá nhân ({displayedGoals.length}/{goals.length})
          </div>

          {goals.length > 0 && (
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: 'all', label: `Tất cả (${goals.length})` },
                  { id: 'active', label: `Đang thực hiện (${goals.filter((g) => g.status !== 'stopped').length})` },
                  { id: 'verified', label: `Đã kiểm chứng (${stats.verifiedAchieved})` },
                  { id: 'stopped', label: `Đã dừng (${stats.stopped})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`min-h-[36px] px-3 py-1 rounded-xl font-bold border transition-colors cursor-pointer ${
                    filterMode === tab.id
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-xs text-[#64748B]">Đang tải mục tiêu...</div>
        ) : displayedGoals.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-center text-xs sm:text-sm text-[#64748B]">
            {goals.length === 0
              ? 'Em chưa chọn mục tiêu học tập nào. Hãy chọn một gợi ý phía trên hoặc bấm "Tự đặt mục tiêu mới".'
              : 'Không có mục tiêu nào trong bộ lọc này.'}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedGoals.map((goal) => {
              const meta = STATUS_BADGE[goal.status] || STATUS_BADGE.selected;
              const isEditing = editingGoalId === goal.id;
              const isStopping = stoppingGoalId === goal.id;
              const isBusy = savingId === goal.id;
              const activeSubTab = expandedTabByGoal[goal.id] || null;
              const evidences = goal.evidences || [];
              const revisions = goal.revisionHistory || [];
              const verification = goal.verificationResult;
              const isVerifiedAchieved = verification?.status === 'verified_achieved';
              const selfRatingText = goal.selfAssessment
                ? getGoalSelfAssessmentText(goal.selfAssessment.rating)
                : 'Chưa tự đánh giá';
              const verificationText = getGoalVerificationStatusText(
                verification?.status || 'unverified'
              );
              const hasCommittedHistory =
                revisions.length > 1 ||
                evidences.length > 0 ||
                Boolean(goal.selfAssessment) ||
                (verification && verification.status !== 'unverified') ||
                goal.status === 'stopped';

              const availableOptions = availableEvidencesByLesson[goal.lessonId] || [];
              const attachedRefIds = new Set(
                evidences.map((e) => e.referenceId).filter(Boolean) as string[]
              );

              return (
                <div
                  id={`goal-card-${goal.id}`}
                  key={goal.id}
                  className={`p-4 sm:p-5 rounded-2xl border shadow-xs space-y-3.5 transition-all ${
                    highlightedGoalId === goal.id
                      ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#BFDBFE]'
                      : goal.status === 'stopped'
                      ? 'bg-[#F8FAFC] border-[#CBD5E1]'
                      : 'bg-white border-[#E2E8F0]'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                        <span className="text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wide">
                          Điều chỉnh mục tiêu (sẽ tạo phiên bản v{(goal.version || 1) + 1} và giữ lịch sử v{goal.version || 1})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-[#1E293B] mb-1">
                            Mục tiêu cụ thể
                          </label>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#BFDBFE] text-sm font-bold text-[#1E293B]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-[#1E293B] mb-1">
                            Lí do lựa chọn
                          </label>
                          <input
                            type="text"
                            value={editReason}
                            onChange={(e) => setEditReason(e.target.value)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#1E293B] mb-1">
                            Loại đối chiếu hệ thống
                          </label>
                          <select
                            value={editCriterionType}
                            onChange={(e) =>
                              handleCriterionTypeChange(
                                e.target.value as LearningGoalCriterionType,
                                true
                              )
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs sm:text-sm"
                          >
                            {CRITERION_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {editCriterionType === 'quiz_score' && (
                          <div>
                            <label className="block text-xs font-bold text-[#1E293B] mb-1">
                              Ngưỡng điểm Quiz
                            </label>
                            <select
                              value={editTargetMinScore}
                              onChange={(e) => setEditTargetMinScore(Number(e.target.value))}
                              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-xs sm:text-sm"
                            >
                              {[6, 7, 8, 9, 10].map((s) => (
                                <option key={s} value={s}>
                                  Từ {s}/10 điểm trở lên
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-[#1E293B] mb-1">
                            Tiêu chí đạt
                          </label>
                          <input
                            type="text"
                            value={editSuccessCriteria}
                            onChange={(e) => setEditSuccessCriteria(e.target.value)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-[#1E293B] mb-1">
                            Kế hoạch thực hiện
                          </label>
                          <textarea
                            rows={2}
                            value={editPlan}
                            onChange={(e) => setEditPlan(e.target.value)}
                            placeholder="Kế hoạch thực hiện..."
                            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-[#1E293B] mb-1">
                            Ghi chú lí do điều chỉnh (tùy chọn)
                          </label>
                          <input
                            type="text"
                            value={editNote}
                            onChange={(e) => setEditNote(e.target.value)}
                            placeholder="Ví dụ: Điều chỉnh tiêu chí từ 7 lên 8 điểm sau khi ôn xong lý thuyết"
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSaveEdit(goal.id)}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Lưu phiên bản mới</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingGoalId(null)}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#64748B] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Hủy</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Goal Card Top Row */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#64748B]">
                            {!lessonId && (
                              <>
                                <span className="text-[#2563EB]">
                                  {lessonTitleLookup.get(goal.lessonId) || `Bài ${goal.lessonId}`}
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#1E293B] tabular-nums">
                              Phiên bản v{goal.version || 1}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Xác nhận lúc{' '}
                              {new Date(goal.confirmedAt || goal.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                          </div>

                          <h4 className="text-sm sm:text-base font-extrabold text-[#1E293B]">
                            {goal.title}
                          </h4>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border shrink-0 ${meta.badgeClass}`}
                        >
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                      </div>

                      {/* Two Explicitly Distinct Outcome Badges: Self-Assessment vs Verified */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-bold border ${
                            goal.selfAssessment?.rating === 'met' || goal.status === 'achieved'
                              ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                              : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
                          }`}
                        >
                          <ClipboardCheck className="w-3.5 h-3.5 text-[#D97706]" />
                          <span>{selfRatingText}</span>
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-bold border ${
                            isVerifiedAchieved
                              ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
                              : verification?.status === 'not_yet_verified'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]'
                          }`}
                        >
                          <ShieldCheck
                            className={`w-3.5 h-3.5 ${
                              isVerifiedAchieved ? 'text-[#0D9488]' : 'text-[#64748B]'
                            }`}
                          />
                          <span>{verificationText}</span>
                        </span>
                      </div>

                      {/* Structured Goal Body: Reason, Success Criteria, Action Plan */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                        <div>
                          <span className="font-bold text-[#1E293B]">Lí do lựa chọn: </span>
                          <span className="text-[#475569]">
                            {goal.selectionReason || 'Chưa ghi nhận'}
                          </span>
                        </div>
                        <div>
                          <span className="font-bold text-[#0F766E]">Tiêu chí đạt: </span>
                          <span className="text-[#334155]">
                            {goal.successCriteria || 'Chưa xác định'}
                          </span>
                        </div>
                        {goal.actionPlan && (
                          <div className="md:col-span-2">
                            <span className="font-bold text-[#1E293B]">Kế hoạch thực hiện: </span>
                            <span className="text-[#475569]">{goal.actionPlan}</span>
                          </div>
                        )}
                        {goal.status === 'stopped' && goal.stopReason && (
                          <div className="md:col-span-2 text-[#475569] pt-1 border-t border-[#E2E8F0]">
                            <span className="font-bold text-[#1E293B]">Lí do dừng thực hiện: </span>
                            <span>{goal.stopReason}</span>
                            {goal.stoppedAt && (
                              <span className="text-[#64748B]">
                                {' '}
                                ({new Date(goal.stoppedAt).toLocaleString('vi-VN')})
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Goal -> Self-Directed Study Plan Entry Point */}
                      {onOpenGoalPlanner &&
                        goal.status !== 'stopped' &&
                        (() => {
                          const existingLinkedPlan =
                            linkedPlans.find(
                              (p) => p.status !== 'archived' && p.goalIds.includes(goal.id)
                            ) || null;
                          return (
                            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#EFF6FF]/70 border border-[#BFDBFE]">
                              <div className="text-xs text-[#1E293B]">
                                {existingLinkedPlan ? (
                                  <span>
                                    Đã liên kết với kế hoạch:{' '}
                                    <strong className="text-[#1D4ED8]">{existingLinkedPlan.title}</strong>
                                  </span>
                                ) : (
                                  <span>
                                    Chuyển mục tiêu này thành lịch nhiệm vụ cụ thể (nhiệm vụ, học liệu, thời gian, sản phẩm).
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenGoalPlanner(goal, existingLinkedPlan)}
                                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                                  existingLinkedPlan
                                    ? 'bg-white hover:bg-[#DBEAFE] border border-[#2563EB] text-[#1D4ED8]'
                                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                                }`}
                              >
                                <CalendarCheck2 className="w-4 h-4 shrink-0" />
                                <span>
                                  {existingLinkedPlan ? 'Xem kế hoạch' : 'Lập kế hoạch thực hiện'}
                                </span>
                              </button>
                            </div>
                          );
                        })()}

                      {/* Sub-panel Quick Toggles: Evidences, Self-Assessment, History */}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleGoalTab(goal, 'evidence')}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                            activeSubTab === 'evidence'
                              ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB]'
                              : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <FileCheck2 className="w-3.5 h-3.5" />
                          <span>Minh chứng &amp; Đối chiếu ({evidences.length})</span>
                          {activeSubTab === 'evidence' ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleGoalTab(goal, 'self')}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                            activeSubTab === 'self'
                              ? 'bg-[#FFFBEB] text-[#92400E] border-[#F59E0B]'
                              : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>Tự đánh giá</span>
                          {activeSubTab === 'self' ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleGoalTab(goal, 'history')}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                            activeSubTab === 'history'
                              ? 'bg-[#F1F5F9] text-[#1E293B] border-[#94A3B8]'
                              : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Lịch sử điều chỉnh ({revisions.length})</span>
                          {activeSubTab === 'history' ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* SUB-TAB 1: EVIDENCES & SYSTEM VERIFICATION */}
                      {activeSubTab === 'evidence' && (
                        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3.5">
                          {/* Current Verification Result Box */}
                          <div
                            className={`p-3 rounded-xl border text-xs space-y-1 ${
                              isVerifiedAchieved
                                ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                                : 'bg-white border-[#E2E8F0] text-[#334155]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-extrabold flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4" />
                                <span>Kết quả kiểm chứng: {verificationText}</span>
                              </span>
                              {goal.status !== 'stopped' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleRunSystemVerification(goal)}
                                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Đối chiếu kết quả hệ thống</span>
                                </button>
                              )}
                            </div>
                            <p className="leading-relaxed">
                              <strong>Căn cứ:</strong> {verification?.basis}
                            </p>
                            <div className="text-[11px] text-[#64748B]">
                              Nguồn:{' '}
                              {verification?.source === 'teacher_verification'
                                ? `Giáo viên xác nhận (${verification.checkedByName || 'GV'})`
                                : 'Hệ thống đối chiếu theo tài khoản'}
                              {verification?.checkedAt &&
                                ` · Lúc ${new Date(verification.checkedAt).toLocaleString('vi-VN')}`}
                            </div>
                          </div>

                          {/* Attached Evidences */}
                          <div className="space-y-2">
                            <div className="text-xs font-bold text-[#1E293B]">
                              Minh chứng đã gắn với mục tiêu ({evidences.length})
                            </div>
                            {evidences.length === 0 ? (
                              <p className="text-xs text-[#64748B]">
                                Chưa có minh chứng nào được đính kèm. Em có thể chọn kết quả làm bài từ tài khoản hoặc ghi chú tự học bên dưới.
                              </p>
                            ) : (
                              <ul className="space-y-1.5">
                                {evidences.map((ev) => (
                                  <li
                                    key={ev.id}
                                    className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs flex flex-wrap items-center justify-between gap-2"
                                  >
                                    <span className="text-[#1E293B] font-medium">{ev.summary}</span>
                                    <span
                                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                        ev.verifiedBySystem
                                          ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                          : 'bg-[#FFFBEB] text-[#92400E]'
                                      }`}
                                    >
                                      {ev.verifiedBySystem
                                        ? 'Dữ liệu hệ thống'
                                        : 'Học sinh tự ghi'}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {/* Attach Real Account Activity Evidence */}
                          {goal.status !== 'stopped' && (
                            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1.5">
                                  <Link2 className="w-3.5 h-3.5" />
                                  <span>Đính kèm kết quả thực tế từ tài khoản (Bài {goal.lessonId})</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void loadAvailableEvidences(goal.lessonId)}
                                  className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                                >
                                  {loadingEvidenceLesson === goal.lessonId
                                    ? 'Đang tải...'
                                    : 'Làm mới dữ liệu'}
                                </button>
                              </div>

                              {availableOptions.length === 0 ? (
                                <p className="text-xs text-[#64748B]">
                                  Chưa tìm thấy lượt làm Quiz, Kiểm tra ban đầu hoặc Thí nghiệm nào cho Bài {goal.lessonId} trên tài khoản của em.
                                </p>
                              ) : (
                                <div className="space-y-1.5">
                                  {availableOptions.map((opt) => {
                                    const already = attachedRefIds.has(opt.referenceId);
                                    return (
                                      <div
                                        key={`${opt.type}:${opt.referenceId}`}
                                        className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs"
                                      >
                                        <div className="min-w-0 flex-1">
                                          <div className="font-bold text-[#1E293B]">
                                            {opt.summary}
                                          </div>
                                          {opt.detailLabel && (
                                            <div className="text-[11px] text-[#64748B]">
                                              {opt.detailLabel}
                                            </div>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          disabled={already || isBusy}
                                          onClick={() => void handleAttachSystemEvidence(goal, opt)}
                                          className={`min-h-[36px] px-3 py-1 rounded-xl font-bold cursor-pointer ${
                                            already
                                              ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] cursor-default'
                                              : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                                          }`}
                                        >
                                          {already ? 'Đã đính kèm' : 'Gắn minh chứng'}
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Add self-note evidence */}
                              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                                <input
                                  type="text"
                                  value={selfNoteByGoal[goal.id] || ''}
                                  onChange={(e) =>
                                    setSelfNoteByGoal((prev) => ({
                                      ...prev,
                                      [goal.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Hoặc ghi chú minh chứng tự học (ví dụ: Đã tự viết lại 6 PTHH vào vở và kiểm tra chéo với SGK)..."
                                  className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#1E293B]"
                                />
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleAddSelfNoteEvidence(goal)}
                                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-xs font-bold cursor-pointer shrink-0"
                                >
                                  Lưu ghi chú minh chứng
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* SUB-TAB 2: STUDENT SELF-ASSESSMENT */}
                      {activeSubTab === 'self' && (
                        <div className="p-4 rounded-2xl bg-[#FFFBEB]/60 border border-[#FDE68A] space-y-3 text-xs">
                          <div className="font-bold text-[#92400E]">
                            Phần tự đánh giá của học sinh (tách riêng với kết quả được kiểm chứng)
                          </div>
                          {goal.selfAssessment && (
                            <div className="p-2.5 rounded-xl bg-white border border-[#FDE68A] text-[#1E293B]">
                              <strong>Lần tự đánh giá gần nhất:</strong>{' '}
                              {getGoalSelfAssessmentText(goal.selfAssessment.rating)} — &ldquo;
                              {goal.selfAssessment.reflection}&rdquo; (
                              {new Date(goal.selfAssessment.assessedAt).toLocaleString('vi-VN')})
                            </div>
                          )}

                          {goal.status !== 'stopped' && (
                            <>
                              <div className="flex flex-wrap gap-2">
                                {(
                                  [
                                    { value: 'not_met', label: 'Chưa đạt' },
                                    { value: 'partially_met', label: 'Đạt một phần' },
                                    { value: 'met', label: 'Tự đánh giá đã đạt' },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      setSelfRatingDraft((prev) => ({
                                        ...prev,
                                        [goal.id]: opt.value,
                                      }))
                                    }
                                    className={`min-h-[40px] px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                                      (selfRatingDraft[goal.id] || 'partially_met') === opt.value
                                        ? 'bg-[#92400E] text-white border-[#92400E]'
                                        : 'bg-white text-[#1E293B] border-[#E2E8F0]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>

                              <textarea
                                rows={2}
                                value={selfReflectionDraft[goal.id] ?? ''}
                                onChange={(e) =>
                                  setSelfReflectionDraft((prev) => ({
                                    ...prev,
                                    [goal.id]: e.target.value,
                                  }))
                                }
                                placeholder="Em tự nhận xét điều gì đã làm được và phần nào còn cần rèn thêm?"
                                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#1E293B]"
                              />

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleSaveSelfAssessment(goal)}
                                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold cursor-pointer"
                              >
                                Lưu tự đánh giá của em
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {/* SUB-TAB 3: REVISION HISTORY */}
                      {activeSubTab === 'history' && (
                        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5 text-xs">
                          <div className="font-bold text-[#1E293B]">
                            Lịch sử xác nhận &amp; điều chỉnh mục tiêu (lưu giữ qua mọi phiên bản)
                          </div>
                          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                            {[...revisions].reverse().map((rev, idx) => (
                              <div
                                key={`${rev.version}-${rev.changedAt}-${idx}`}
                                className="p-3 rounded-xl bg-white border border-[#E2E8F0] space-y-1"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-extrabold text-[#1E293B]">
                                    v{rev.version} · {getRevisionActionLabel(rev.action)}
                                  </span>
                                  <span className="text-[11px] text-[#64748B] tabular-nums">
                                    {new Date(rev.changedAt).toLocaleString('vi-VN')}
                                  </span>
                                </div>
                                {rev.note && <div className="text-[#334155]">{rev.note}</div>}
                                <div className="text-[11px] text-[#64748B]">
                                  Mục tiêu: {rev.snapshot.title} · Trạng thái:{' '}
                                  {getGoalStatusText(rev.snapshot.status)}
                                  {rev.snapshot.verificationStatus
                                    ? ` · ${getGoalVerificationStatusText(rev.snapshot.verificationStatus)}`
                                    : ''}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Stop Goal Inline Confirmation */}
                      {isStopping && (
                        <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-2.5 text-xs">
                          <div className="font-bold text-[#1E293B]">
                            Dừng thực hiện mục tiêu (vẫn lưu toàn bộ lịch sử, phiên bản và minh chứng)
                          </div>
                          <input
                            type="text"
                            value={stopReasonInput}
                            onChange={(e) => setStopReasonInput(e.target.value)}
                            placeholder="Nhập lí do dừng thực hiện (ví dụ: Đổi sang mục tiêu phù hợp hơn với tiến độ lớp)..."
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-[#1E293B]"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStopGoal(goal.id)}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#475569] hover:bg-[#334155] text-white font-bold cursor-pointer"
                            >
                              Xác nhận dừng &amp; giữ lịch sử
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setStoppingGoalId(null);
                                setStopReasonInput('');
                              }}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-[#64748B] font-bold cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Footer Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                        {goal.status === 'stopped' ? (
                          <div className="flex flex-wrap items-center justify-between gap-2 w-full text-xs">
                            <span className="text-[#64748B]">
                              Mục tiêu đã dừng thực hiện — mọi phiên bản và kết quả đối chiếu vẫn được lưu giữ.
                            </span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(goal, 'in_progress')}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Tiếp tục lại mục tiêu</span>
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(['selected', 'in_progress', 'achieved'] as LearningGoalStatus[]).map(
                                (st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    disabled={isBusy || goal.status === st}
                                    onClick={() => void handleStatusChange(goal, st)}
                                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                      goal.status === st
                                        ? 'bg-[#1E293B] text-white border-[#1E293B]'
                                        : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]'
                                    }`}
                                  >
                                    {STATUS_BADGE[st].label}
                                  </button>
                                )
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(goal)}
                                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] text-[#475569] hover:text-[#2563EB] hover:bg-[#EFF6FF] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Điều chỉnh</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setStoppingGoalId(goal.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] text-[#475569] hover:text-[#1E293B] hover:bg-[#F1F5F9] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <StopCircle className="w-3.5 h-3.5" />
                                <span>Dừng thực hiện</span>
                              </button>

                              {!hasCommittedHistory &&
                                (confirmDeleteId === goal.id ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleDeleteGoal(goal.id)}
                                      className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                      Xác nhận xóa
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#64748B] cursor-pointer"
                                    >
                                      Hủy
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(goal.id)}
                                    className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:text-rose-600 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Xóa</span>
                                  </button>
                                ))}
                            </div>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
