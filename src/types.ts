export type UserRole = 'student' | 'admin';
export type UserStatus = 'active' | 'locked';

export type TeacherPresenceStatus = 'grading' | 'ready_to_help' | 'online';
export type AvatarFrameLevel = 0 | 1 | 2 | 3;
export type AvatarMode = 'upload' | 'chibi' | 'initials';

export interface ChibiAvatarConfig {
  gender: 'male' | 'female';
  hairStyle: string;
  hairColor: string;
  innerOutfit: 'shirt' | 'tshirt';
  outfitColor?: string;
  hasLabCoat: boolean;
  skinTone?: string;
  expression?: 'smile' | 'happy' | 'curious';
}

export interface UserAvatarData {
  mode: AvatarMode;
  uploadedImageDataUrl?: string;
  chibi?: ChibiAvatarConfig;
  frameLevel: AvatarFrameLevel;
  unlockedFrames: number[];
  updatedAt?: string;
}

export type CompanionPetId = 'sparkle' | 'blazing' | 'crackling' | 'sizzle';
export type CompanionCategory = 'outfit' | 'hat' | 'accessory';
export type CompanionStudioTab = CompanionCategory | 'background';
export type CompanionAccessoryPlacement = 'hand' | 'eyes' | 'cheek' | 'neck' | 'badge';
export type CompanionDanceStyle = 'bounce' | 'sway' | 'wave' | 'spin' | 'hiphop';

export interface CompanionLayerTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface UserCompanionData {
  petId: CompanionPetId | null;
  petLocked: boolean;
  selectedAt?: string;
  wardrobeVersion?: number;
  unlockedItemIds: string[];
  unlockedBackgroundIds?: string[];
  backgroundId?: string;
  spentXp: number;
  equipped: {
    outfitId?: string | null;
    hatId?: string | null;
    accessoryId?: string | null;
  };
  transforms: {
    outfit: CompanionLayerTransform;
    hat: CompanionLayerTransform;
    accessory: CompanionLayerTransform;
  };
  danceStyle?: CompanionDanceStyle;
  updatedAt?: string;
}

export interface PublicTeacherSummary {
  id: string;
  fullName: string;
  schoolName?: string;
  avatarUrl?: string;
  avatarConfig?: UserAvatarData;
  teacherStatus?: TeacherPresenceStatus;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  className?: string;
  schoolName?: string;
  level?: number;
  xp?: number;
  streak?: number;
  badges?: string[];
  completedLessons?: number[];
  currentLesson?: number | null;
  averageScore?: number | null;
  totalStudyTime?: number; // in minutes
  avatarUrl?: string;
  avatarConfig?: UserAvatarData;
  teacherStatus?: TeacherPresenceStatus;
  companion?: UserCompanionData;
  createdAt: string;
  lastLoginAt: string;
}

export type QuestionLevel = 'NHẬN BIẾT' | 'THÔNG HIỂU' | 'VẬN DỤNG';

export interface QuizQuestion {
  id: string;
  lessonId: number;
  topicId: number;
  question: string;
  questionType: 'multiple_choice';
  level: QuestionLevel;
  options: string[];
  correctAnswer: number; // 0-based index
  hint1: string;
  hint2: string;
  explanation: string;
}

export type GradingStatus = 'graded' | 'pending_review';
export type MultiAttemptPolicy = 'best' | 'latest';
export type LeaderboardScope = 'class' | 'all';

export interface TeacherSettings {
  showLeaderboardToStudents: boolean;
  showAnswersAfterSubmit: boolean;
  rankingPolicy: MultiAttemptPolicy;
  leaderboardScope: LeaderboardScope;
  updatedAt?: string;
}

export interface QuizResult {
  id: string;
  userId: string;
  lessonId: number;
  score: number; // e.g. 8.5 or 9 (0 is valid)
  maxScore?: number; // default 10
  correctCount: number;
  totalQuestions: number;
  durationSeconds?: number;
  status?: GradingStatus;
  clientSubmissionId?: string;
  recognitionScore: { correct: number; total: number };
  understandingScore: { correct: number; total: number };
  applicationScore: { correct: number; total: number };
  answers: {
    questionId: string;
    selectedAnswer: number;
    isCorrect: boolean;
  }[];
  createdAt: string;
}

export interface LeaderboardEntry {
  userId: string;
  fullName: string;
  className: string;
  avatarUrl?: string;
  avatarConfig?: UserAvatarData;
  role?: UserRole;
  score: number;
  maxScore: number;
  correctCount?: number;
  totalQuestions?: number;
  durationSeconds: number | null;
  submittedAt: string;
  rank: number;
  isTied: boolean;
  attemptsCount: number;
  isCurrentUser?: boolean;
}

export interface LeaderboardResponse {
  examKey: string;
  examTitle: string;
  scopeLabel: string;
  selectedClass: string;
  availableClasses: string[];
  canFilterClasses: boolean;
  hiddenByTeacher: boolean;
  rankingPolicy: MultiAttemptPolicy;
  rankingPolicyNote: string;
  tieBreakerNote: string;
  totalCompletedStudents: number;
  entries: LeaderboardEntry[];
  recentCompleted: LeaderboardEntry[];
  currentUserEntry: LeaderboardEntry | null;
  settings: TeacherSettings;
}

export interface Lesson {
  id: number;
  chapterId: number;
  lessonNumber: number;
  title: string;
  description: string;
  xpReward: number;
  pageRange?: string;
  isReady: boolean; // true for Lessons 1, 2, 3
}

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  lessons: Lesson[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  color: string;
  category: 'progress' | 'mastery' | 'streak';
}

export interface Card8TableObservation {
  beforeHeat: {
    benzene: string;
    toluene: string;
  };
  afterHeat: {
    benzene: string;
    toluene: string;
  };
}

export interface StudentExperimentProgress {
  cardId: string;
  prediction: string;
  observation: string;
  tableObservation?: Card8TableObservation;
  hasCompared: boolean;
  revisionNote: string;
  isCompleted: boolean;
  updatedAt: string;
}

export type BankQuestionStatus = 'active' | 'teacher_review' | 'supplementary_bank';

export interface AlkanePartIQuestion {
  code: string; // e.g. 'I.01'
  sourceNumber: number; // 1..40
  part: 'I';
  level: QuestionLevel;
  prompt: string;
  imageUrl?: string;
  imageAlt?: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctOption?: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  status: BankQuestionStatus;
  isLocked?: boolean;
  statusNote?: string;
}

export interface AlkanePartIIStatement {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
  correct?: boolean; // true = Đúng, false = Sai
}

export interface AlkanePartIIQuestion {
  code: string; // e.g. 'II.01'
  sourceNumber: number; // 1..11
  part: 'II';
  level: QuestionLevel;
  prompt: string;
  imageUrl?: string;
  imageAlt?: string;
  statements: AlkanePartIIStatement[];
  explanation: string;
  status: BankQuestionStatus;
  isLocked?: boolean;
  statusNote?: string;
}

export interface AlkanePartIIIQuestion {
  code: string; // e.g. 'III.01'
  sourceNumber: number; // 1..19
  part: 'III';
  level: QuestionLevel;
  prompt: string;
  imageUrl?: string;
  imageAlt?: string;
  unit?: string;
  correctValue?: number; // numeric rounded key (e.g. 15.8)
  correctDisplay?: string; // e.g. '15,8'
  formula?: string;
  calculation?: string;
  explanation: string;
  status: BankQuestionStatus;
  isLocked?: boolean;
  statusNote?: string;
}

export interface AlkaneExamAnswers {
  partI: Record<string, 'A' | 'B' | 'C' | 'D' | null>;
  partII: Record<string, { a: boolean | null; b: boolean | null; c: boolean | null; d: boolean | null }>;
  partIII: Record<string, string>;
}

export interface AlkaneActiveSession {
  sessionId: string;
  userId: string;
  examMode: 'default' | 'custom';
  examTitle: string;
  partICodes: string[];
  partIICodes: string[];
  partIIICodes: string[];
  answers: AlkaneExamAnswers;
  flaggedCodes: string[];
  currentFlatIndex: number;
  startedAt: string; // ISO
  endTimeMs: number; // Epoch ms
}

export interface AlkaneAttemptQuestionBreakdown {
  code: string;
  sourceNumber: number;
  displayNumber: number;
  part: 'I' | 'II' | 'III';
  earnedScore: number;
  maxScore: number;
  isFullyCorrect: boolean;
  isUnanswered: boolean;
  userAnswer: any;
  correctAnswer: any;
  statementDetails?: {
    key: 'a' | 'b' | 'c' | 'd';
    userChoice: boolean | null;
    correctChoice: boolean;
    isCorrect: boolean;
  }[];
}

export interface AlkaneExamAttempt {
  id: string;
  userId: string;
  examMode: 'default' | 'custom';
  examTitle: string;
  partICodes: string[];
  partIICodes: string[];
  partIIICodes: string[];
  totalScore: number;
  partIScore: number;
  partIIScore: number;
  partIIIScore: number;
  partICorrectCount: number;
  partIICorrectStatements: number;
  partIIICorrectCount: number;
  durationSeconds: number;
  autoSubmitted: boolean;
  submittedAt: string;
  status?: GradingStatus;
  clientSubmissionId?: string;
  answers: AlkaneExamAnswers;
  breakdown: AlkaneAttemptQuestionBreakdown[];
}

// ================= DIAGNOSTIC INITIAL KNOWLEDGE CHECK & LEARNING GOALS =================

export type DiagnosticQuestionKind = 'foundation' | 'probe';
export type DiagnosticApprovalStatus = 'approved' | 'draft' | 'archived';
export type DiagnosticAttemptStatus = 'not_started' | 'in_progress' | 'submitted';
export type DiagnosticAttemptLabel = 'initial' | 'retake_after_feedback' | 'retest';
export type DiagnosticResponseStatus = 'answered' | 'dont_know' | 'unanswered';
export type LearningGoalStatus = 'selected' | 'in_progress' | 'achieved' | 'stopped';
export type LearningGoalSelfAssessmentRating = 'not_met' | 'partially_met' | 'met';
export type LearningGoalVerificationStatus = 'unverified' | 'not_yet_verified' | 'verified_achieved';
export type LearningGoalCriterionType =
  | 'quiz_score'
  | 'diagnostic_group'
  | 'experiment_completion'
  | 'self_study';

export interface LearningGoalEvidence {
  id: string;
  type: 'quiz_result' | 'diagnostic_attempt' | 'experiment_progress' | 'self_note';
  referenceId?: string;
  summary: string;
  recordedAt: string;
  verifiedBySystem: boolean;
}

export interface LearningGoalSelfAssessment {
  rating: LearningGoalSelfAssessmentRating;
  reflection: string;
  assessedAt: string;
}

export interface LearningGoalVerification {
  status: LearningGoalVerificationStatus;
  source: 'system_cross_check' | 'teacher_verification';
  basis: string;
  checkedAt: string;
  checkedByUserId?: string;
  checkedByName?: string;
  matchedQuizScore?: number | null;
  matchedDiagnosticRatio?: string | null;
  matchedExperimentRatio?: string | null;
}

export interface LearningGoalRevision {
  version: number;
  action:
    | 'created'
    | 'edited'
    | 'status_changed'
    | 'stopped'
    | 'reopened'
    | 'evidence_added'
    | 'self_assessed'
    | 'verified';
  changedAt: string;
  changedBy: string;
  note?: string;
  snapshot: {
    title: string;
    selectionReason: string;
    actionPlan: string;
    successCriteria: string;
    status: LearningGoalStatus;
    selfAssessmentRating?: LearningGoalSelfAssessmentRating;
    verificationStatus?: LearningGoalVerificationStatus;
  };
}

export interface DiagnosticRemedialResource {
  id: string;
  title: string;
  type: 'theory' | 'experiment' | 'exercise' | 'note';
  targetLessonId: number;
  targetTab: 'theory' | 'experiments' | 'quiz';
  description: string;
  estimatedMinutes?: number;
}

export interface DiagnosticQuestion {
  id: string;
  version: number;
  lessonId: number;
  questionKind: DiagnosticQuestionKind;
  knowledgeGroupId: string;
  knowledgeGroupTitle: string;
  content: string;
  options: string[];
  correctAnswer: number; // 0-based index (kept server-side during in_progress attempts)
  explanation: string;
  remedialResources: DiagnosticRemedialResource[];
  approvalStatus: DiagnosticApprovalStatus;
  isSampleData: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Client-safe question payload during active attempt (omits correctAnswer & explanation)
export interface DiagnosticActiveQuestionView {
  id: string;
  version: number;
  lessonId: number;
  questionKind: DiagnosticQuestionKind;
  knowledgeGroupId: string;
  knowledgeGroupTitle: string;
  content: string;
  displayOptions: string[];
}

// Full question snapshot returned after submission or for teacher management
export interface DiagnosticSubmittedQuestionView extends DiagnosticActiveQuestionView {
  correctDisplayIndex: number;
  explanation: string;
  remedialResources: DiagnosticRemedialResource[];
}

export interface DiagnosticClassificationRule {
  enabled: boolean;
  labelHigh: string;
  minPercentHigh: number;
  labelMid: string;
  minPercentMid: number;
  labelSupport: string;
  basisNote: string;
}

export interface DiagnosticTestConfig {
  id: string;
  lessonId: number;
  version: number;
  title: string;
  purpose: string;
  questionCount: number; // Default 5-8, teacher configurable
  estimatedMinutes: number; // Default 5-10, teacher configurable
  allowRetake: boolean;
  includeSampleQuestions: boolean;
  classificationRule?: DiagnosticClassificationRule;
  updatedAt?: string;
  updatedBy?: string;
}

export interface DiagnosticQuestionSnapshot {
  questionId: string;
  version: number;
  lessonId: number;
  questionKind: DiagnosticQuestionKind;
  knowledgeGroupId: string;
  knowledgeGroupTitle: string;
  content: string;
  displayOptions: string[];
  optionOriginalIndices: number[]; // Server-only mapping: displayIdx -> originalIdx
  correctOriginalIndex: number; // Server-only
  explanation: string; // Server-only until submitted
  remedialResources: DiagnosticRemedialResource[];
}

export interface DiagnosticAttemptAnswer {
  questionId: string;
  selectedDisplayIndex: number | null;
  selectedOriginalIndex: number | null;
  responseStatus: DiagnosticResponseStatus;
  savedAt: string;
  changeCount: number;
  isCorrect: boolean | null;
}

export interface DiagnosticKnowledgeGroupStat {
  groupId: string;
  groupTitle: string;
  correct: number;
  wrong: number;
  dontKnow: number;
  unanswered: number;
  total: number;
  questionNumbers: number[];
  needsReviewNumbers: number[];
  classificationLabel?: string;
  classificationBasis?: string;
}

export interface DiagnosticResultSummary {
  correctCount: number;
  wrongCount: number;
  dontKnowCount: number;
  unansweredCount: number;
  totalQuestions: number;
  knowledgeGroupStats: DiagnosticKnowledgeGroupStat[];
  feedbackMessages: string[];
  reviewTopics: string[];
  recommendedResources: DiagnosticRemedialResource[];
  classificationNote?: string;
}

export interface DiagnosticPostActions {
  resultOpenedAt: string[];
  openedResources: Array<{
    resourceId: string;
    title: string;
    openedAt: string;
  }>;
  taskCompletedResources: Array<{
    resourceId: string;
    completedAt: string;
  }>;
  goalNavigatedAt: string[];
  continuedToLessonAt: string[];
}

export interface DiagnosticAttempt {
  id: string;
  userId: string;
  lessonId: number;
  testId: string;
  testVersion: number;
  attemptNumber: number;
  attemptLabel: DiagnosticAttemptLabel;
  isInitialBaseline: boolean;
  status: 'in_progress' | 'submitted';
  startedAt: string;
  updatedAt: string;
  pausedAt?: string;
  submittedAt?: string;
  clientSubmissionId?: string;
  questionSnapshots: DiagnosticQuestionSnapshot[];
  answers: Record<string, DiagnosticAttemptAnswer>;
  result?: DiagnosticResultSummary;
  postActions: DiagnosticPostActions;
}

// Client-safe attempt DTO returned by API
export interface DiagnosticAttemptClientView {
  id: string;
  userId: string;
  lessonId: number;
  testId: string;
  testVersion: number;
  attemptNumber: number;
  attemptLabel: DiagnosticAttemptLabel;
  isInitialBaseline: boolean;
  status: 'in_progress' | 'submitted';
  startedAt: string;
  updatedAt: string;
  pausedAt?: string;
  submittedAt?: string;
  questions: DiagnosticActiveQuestionView[] | DiagnosticSubmittedQuestionView[];
  answers: Record<string, {
    questionId: string;
    selectedDisplayIndex: number | null;
    responseStatus: DiagnosticResponseStatus;
    savedAt: string;
    changeCount: number;
    isCorrect: boolean | null;
  }>;
  result?: DiagnosticResultSummary;
  postActions: DiagnosticPostActions;
}

export interface LearningGoalItem {
  id: string;
  userId: string;
  lessonId: number;
  attemptId?: string;
  knowledgeGroupId?: string;
  knowledgeGroupTitle?: string;
  title: string;
  selectionReason?: string;
  actionPlan: string;
  successCriteria?: string;
  criterionType?: LearningGoalCriterionType;
  targetMinScore?: number;
  status: LearningGoalStatus;
  isCustom: boolean;
  version?: number;
  confirmedAt?: string;
  stoppedAt?: string;
  stopReason?: string;
  evidences?: LearningGoalEvidence[];
  selfAssessment?: LearningGoalSelfAssessment;
  verificationResult?: LearningGoalVerification;
  revisionHistory?: LearningGoalRevision[];
  createdAt: string;
  updatedAt: string;
  achievedAt?: string;
}

export interface AvailableGoalEvidenceOption {
  type: 'quiz_result' | 'diagnostic_attempt' | 'experiment_progress';
  referenceId: string;
  summary: string;
  recordedAt: string;
  detailLabel?: string;
}

export interface DiagnosticLessonStateResponse {
  lessonId: number;
  testConfig: DiagnosticTestConfig;
  approvedQuestionCount: number;
  availableSampleCount: number;
  availableTeacherCount: number;
  overallStatus: DiagnosticAttemptStatus;
  activeAttempt: DiagnosticAttemptClientView | null;
  submittedAttempts: DiagnosticAttemptClientView[];
  learningGoals: LearningGoalItem[];
}

// ================= SELF-DIRECTED STUDY PLANNING ("LẬP KẾ HOẠCH TỰ HỌC") =================

export type StudyPlanScope = 'lesson' | 'week';
export type StudyPlanStatus = 'draft' | 'in_progress' | 'completed' | 'archived';
export type StudyTaskSession = 'morning' | 'afternoon' | 'evening' | 'specific_time';
export type StudyTaskStatus = 'not_started' | 'in_progress' | 'completed' | 'stopped';
export type StudyMaterialMode = 'app_resource' | 'book' | 'external_link' | 'none';

export interface StudyTaskMaterial {
  mode: StudyMaterialMode;
  label: string;
  targetLessonId?: number;
  targetTab?: 'theory' | 'experiments' | 'quiz' | 'diagnostic' | 'practice';
  bookName?: string;
  pageRange?: string;
  sourceName?: string;
  url?: string;
}

export interface TeacherAssignment {
  id: string;
  lessonId: number;
  title: string;
  description: string;
  targetClass: string; // 'ALL' or specific class e.g. '11A1'
  dueAt: string; // ISO string
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export type StudyArtifactType =
  | 'quiz_result'
  | 'diagnostic_attempt'
  | 'experiment_progress'
  | 'alkane_attempt'
  | 'saved_note'
  | 'short_text'
  | 'uploaded_file';

export interface StudyArtifact {
  id: string;
  userId: string;
  type: StudyArtifactType;
  title: string;
  lessonId?: number;
  referenceId?: string;
  textContent?: string;
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
  fileUrl?: string;
  linkedTaskIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StudyNoteItem {
  id: string;
  userId: string;
  lessonId?: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyTaskHistoryMove {
  fromPlanId: string;
  toPlanId: string;
  movedAt: string;
  note?: string;
}

export interface StudyTaskItem {
  id: string;
  userId: string;
  planId: string;
  originPlanId: string;
  lessonId: number;
  goalId: string;
  goalTitle: string;
  title: string;
  material: StudyTaskMaterial;
  studyMethod: string;
  estimatedMinutes: number;
  scheduledDate: string; // YYYY-MM-DD
  scheduledSession: StudyTaskSession;
  startTime?: string | null; // Explicit HH:mm only when provided; never inferred from session
  personalDueDate: string; // YYYY-MM-DD
  personalDueTime: string; // HH:mm
  personalDueAt: string; // ISO timestamp
  teacherAssignmentId?: string | null;
  teacherAssignmentTitle?: string | null;
  teacherDueAt?: string | null; // Read-only for students
  expectedProduct: string;
  orderIndex: number;
  status: StudyTaskStatus;
  startedAt?: string | null;
  completedAt?: string | null;
  stoppedAt?: string | null;
  stopReason?: string | null;
  completionConfirmedBy?: string | null;
  completionConfirmedByRole?: 'student' | 'admin' | null;
  difficultyNote?: string | null;
  actualMinutes?: number | null; // Self-reported by student (separate from estimated & page-open time)
  activeSessionSeconds?: number | null; // Optional active work timer (never called "focused study time")
  artifactIds: string[];
  teacherNote?: string | null;
  teacherReviewedAt?: string | null;
  teacherReviewedBy?: string | null;
  planHistory?: StudyTaskHistoryMove[];
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudyPlanTaskSnapshot {
  taskId: string;
  title: string;
  lessonId: number;
  goalId: string;
  goalTitle: string;
  materialLabel: string;
  studyMethod: string;
  estimatedMinutes: number;
  scheduledDate: string;
  scheduledSession: StudyTaskSession;
  startTime?: string | null;
  personalDueAt: string;
  teacherDueAt?: string | null;
  expectedProduct: string;
  orderIndex: number;
  status: StudyTaskStatus;
}

export interface StudyPlanSnapshot {
  version: number;
  scope: StudyPlanScope;
  lessonId?: number;
  weekStartDate?: string;
  weekEndDate?: string;
  title: string;
  goalIds: string[];
  totalEstimatedMinutes: number;
  sessionTimeBudgets: Record<string, number>;
  tasks: StudyPlanTaskSnapshot[];
  capturedAt: string;
}

export interface StudyPlanRevision {
  previousVersion: number;
  newVersion: number;
  changedAt: string;
  changedBy: string;
  changedByName?: string;
  reason: string;
  changeSummary: string[];
  previousSnapshot: StudyPlanSnapshot;
  newSnapshot: StudyPlanSnapshot;
}

export interface StudyPlanReflection {
  completedSummary: string;
  unfinishedReason: string;
  nextPlanChange: string;
  carriedTaskIds: string[];
  carriedToPlanId?: string;
  updatedAt: string;
}

export interface StudyPlanTeacherFeedback {
  id: string;
  teacherId: string;
  teacherName: string;
  comment: string;
  createdAt: string;
}

export interface StudyPlanTransferredTaskRef {
  taskId: string;
  title: string;
  movedToPlanId: string;
  movedAt: string;
}

export interface StudyPlanSelfCheck {
  helpsReachGoal: boolean;
  orderIsLogical: boolean;
  timeFitsSchedule: boolean;
}

export interface StudyPlanItem {
  id: string;
  userId: string;
  scope: StudyPlanScope;
  lessonId?: number;
  weekStartDate?: string;
  weekEndDate?: string;
  title: string;
  goalIds: string[];
  status: StudyPlanStatus;
  version: number;
  sessionTimeBudgets: Record<string, number>; // e.g. '2026-11-30' or '2026-11-30|evening' -> minutes
  selfCheck?: StudyPlanSelfCheck;
  initialSnapshot?: StudyPlanSnapshot | null;
  revisions: StudyPlanRevision[];
  transferredOutTasks?: StudyPlanTransferredTaskRef[];
  reflection?: StudyPlanReflection | null;
  teacherFeedback?: StudyPlanTeacherFeedback[];
  clientRequestId?: string;
  createdAt: string;
  confirmedAt?: string | null;
  updatedAt: string;
}

export interface StudyPlanEvent {
  id: string;
  userId: string;
  planId: string;
  taskId?: string;
  eventType:
    | 'draft_saved'
    | 'plan_confirmed'
    | 'task_started'
    | 'artifact_linked'
    | 'task_completed'
    | 'plan_adjusted'
    | 'task_stopped'
    | 'task_carried_over'
    | 'reflection_saved'
    | 'teacher_feedback_added';
  summary: string;
  actorId: string;
  createdAt: string;
}

export interface StudyPlanAvailableLinkSource {
  type: 'quiz_result' | 'diagnostic_attempt' | 'experiment_progress' | 'alkane_attempt' | 'saved_note' | 'existing_artifact';
  referenceId: string;
  lessonId?: number;
  title: string;
  summary: string;
  recordedAt: string;
}

// ================= STUDENT SUPPORT & TEACHER THREAD TYPES =================

export type SupportThreadStatus =
  | 'waiting_reply'
  | 'discussing'
  | 'resolved_by_student'
  | 'reopened';

export type SupportContextType =
  | 'lesson'
  | 'quiz'
  | 'practice_exercise'
  | 'alkane_exam'
  | 'diagnostic'
  | 'study_task'
  | 'general';

export type SupportTriedMode = 'written' | 'linked_work' | 'not_sure_where_to_start';

export interface SupportUploadConfig {
  maxFilesPerMessage: number;
  maxFileSizeBytes: number;
  allowedExtensions: string[];
  allowedMimeTypes: string[];
}

export interface SupportAttachment {
  id: string;
  threadId?: string | null;
  messageId?: string | null;
  uploaderId: string;
  uploaderRole: 'student' | 'admin';
  originalName: string;
  fileNameOnDisk: string;
  mimeType: string;
  fileSize: number;
  kind: 'image' | 'word';
  createdAt: string;
}

export interface SupportLinkedResource {
  type:
    | 'lesson'
    | 'quiz_result'
    | 'diagnostic_attempt'
    | 'alkane_attempt'
    | 'study_task'
    | 'study_note'
    | 'study_artifact';
  referenceId: string;
  lessonId?: number;
  lessonTab?: 'theory' | 'experiments' | 'quiz';
  title: string;
  summary?: string;
}

export interface SupportMessageEditEntry {
  previousContent: string;
  editedAt: string;
  editedBy: string;
}

export interface SupportMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'admin';
  senderAvatarUrl?: string;
  senderAvatarConfig?: UserAvatarData;
  senderTeacherStatus?: TeacherPresenceStatus;
  content: string;
  quotedMessageId?: string | null;
  quotedPreview?: {
    senderName: string;
    senderRole: 'student' | 'admin';
    excerpt: string;
  } | null;
  attachmentIds: string[];
  linkedResources: SupportLinkedResource[];
  clientRequestId?: string;
  editHistory?: SupportMessageEditEntry[];
  editedAt?: string | null;
  createdAt: string;
}

export interface SupportThreadEvent {
  id: string;
  threadId: string;
  eventType:
    | 'created'
    | 'student_replied'
    | 'teacher_replied'
    | 'opened_by_student'
    | 'opened_by_teacher'
    | 'resolved_by_student'
    | 'reopened'
    | 'message_edited';
  actorId: string;
  actorName: string;
  actorRole: 'student' | 'admin';
  summary: string;
  createdAt: string;
}

export interface SupportThread {
  id: string;
  studentId: string;
  studentName: string;
  studentClassName: string;
  assignedTeacherIds: string[];
  title: string;
  contextType: SupportContextType;
  contextLessonId?: number;
  contextRefId?: string;
  contextLabel: string;
  whatIsStuck: string;
  whatTried: string;
  triedMode: SupportTriedMode;
  linkedInitialWork?: SupportLinkedResource | null;
  status: SupportThreadStatus;
  studentResolutionNote?: string | null;
  studentResolutionLinkedWork?: SupportLinkedResource | null;
  resolvedAt?: string | null;
  reopenedAt?: string | null;
  studentLastReadAt?: string | null;
  teacherLastReadAt?: string | null;
  hasUnreadForStudent: boolean;
  hasUnreadForTeacher: boolean;
  messageCount: number;
  lastMessagePreview?: string;
  clientRequestId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportLaunchContext {
  contextType: SupportContextType;
  contextLessonId?: number;
  contextRefId?: string;
  contextLabel: string;
  defaultTitle?: string;
  suggestedWork?: SupportLinkedResource | null;
  initialThreadId?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'support_new_thread' | 'support_reply' | 'support_reopened' | 'support_resolved' | 'system';
  title: string;
  message: string;
  threadId?: string;
  isRead: boolean;
  createdAt: string;
}
