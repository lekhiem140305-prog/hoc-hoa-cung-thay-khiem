import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { LESSON_DETAILS } from './src/data/lessonDetails';
import { ALKANE_EXAM_TITLE } from './src/data/alkanePracticeBank';
import { gradeAlkaneExam } from './src/utils/alkaneExamEngine';
import {
  computeExamLeaderboard,
  DEFAULT_TEACHER_SETTINGS,
  RawAttemptForRanking,
  UserIdentitySummary,
} from './src/utils/leaderboardRanking';
import type {
  AppNotification,
  AvailableGoalEvidenceOption,
  ChibiAvatarConfig,
  DiagnosticAttempt,
  DiagnosticQuestion,
  DiagnosticResponseStatus,
  DiagnosticTestConfig,
  LeaderboardResponse,
  LearningGoalCriterionType,
  LearningGoalEvidence,
  LearningGoalItem,
  LearningGoalSelfAssessmentRating,
  LearningGoalStatus,
  LearningGoalVerification,
  PublicTeacherSummary,
  StudyArtifact,
  StudyArtifactType,
  StudyNoteItem,
  StudyPlanEvent,
  StudyPlanItem,
  StudyPlanRevision,
  StudyPlanScope,
  StudyPlanStatus,
  StudyTaskItem,
  StudyTaskSession,
  StudyTaskStatus,
  SupportAttachment,
  SupportContextType,
  SupportLinkedResource,
  SupportMessage,
  SupportThread,
  SupportThreadEvent,
  SupportThreadStatus,
  SupportTriedMode,
  TeacherAssignment,
  TeacherPresenceStatus,
  TeacherSettings,
  UserAvatarData,
  UserCompanionData,
} from './src/types';
import {
  evaluateAvatarFrameUnlocks,
  isValidAvatarImageDataUrl,
  normalizeUserAvatarData,
} from './src/utils/avatarSystem';
import {
  ALL_COMPANION_BACKGROUND_IDS,
  ALL_WARDROBE_ITEM_IDS,
  COMPANION_BACKGROUND_MAP,
  COMPANION_ITEM_MAP,
  COMPANION_WARDROBE_VERSION,
  DEFAULT_COMPANION_BACKGROUND_ID,
  STARTER_FREE_BACKGROUND_IDS,
  STARTER_FREE_ITEM_IDS,
  normalizeUserCompanionData,
} from './src/utils/companionSystem';
import {
  DEFAULT_DIAGNOSTIC_QUESTIONS,
  getAllDefaultTestConfigs,
  buildDefaultTestConfig,
} from './src/data/diagnosticBank';
import { HYDROCARBON_EXPERIMENTS } from './src/data/hydrocarbonExperiments';
import { CHAPTER5_EXPERIMENTS } from './src/data/chapter5Experiments';
import {
  buildDiagnosticExportRows,
  buildGoalSnapshot,
  buildInitialAnswersMap,
  gradeDiagnosticAttempt,
  isDuplicateActiveGoal,
  normalizeLearningGoal,
  selectDiagnosticSnapshots,
  toClientAttemptView,
} from './src/utils/diagnosticEngine';
import {
  buildLocalIsoTimestamp,
  buildPlanSnapshot,
  buildStudyPlanExportRows,
  getDefaultWeekRange,
  getLessonTitleById,
  isValidHttpUrl,
  normalizeStudyPlan,
  normalizeStudyTask,
  sanitizeTaskMaterial,
  summarizeSnapshotDiff,
} from './src/utils/studyPlanEngine';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '16mb' }));

// Persistent database path
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const STUDY_UPLOADS_DIR = path.join(DATA_DIR, 'study-uploads');
const SUPPORT_UPLOADS_DIR = path.join(DATA_DIR, 'support-uploads');

interface DbSchema {
  users: Array<{
    id: string;
    username: string;
    password?: string;
    fullName: string;
    role: 'student' | 'admin';
    status: 'active' | 'locked';
    className?: string;
    schoolName?: string;
    level?: number;
    xp?: number;
    streak?: number;
    badges?: string[];
    completedLessons?: number[];
    currentLesson?: number | null;
    averageScore?: number | null;
    totalStudyTime?: number;
    assignedClasses?: string[];
    avatarUrl?: string;
    avatarConfig?: UserAvatarData;
    teacherStatus?: TeacherPresenceStatus;
    companion?: UserCompanionData;
    createdAt: string;
    lastLoginAt: string;
  }>;
  quizResults: Array<{
    id: string;
    userId: string;
    lessonId: number;
    score: number;
    maxScore?: number;
    correctCount: number;
    totalQuestions: number;
    durationSeconds?: number;
    status?: 'graded' | 'pending_review';
    clientSubmissionId?: string;
    recognitionScore: { correct: number; total: number };
    understandingScore: { correct: number; total: number };
    applicationScore: { correct: number; total: number };
    answers: Array<{
      questionId: string;
      selectedAnswer: number;
      isCorrect: boolean;
    }>;
    createdAt: string;
  }>;
  teacherSettings?: TeacherSettings;
  experimentProgress?: Record<
    string,
    Record<
      string,
      {
        cardId: string;
        prediction: string;
        observation: string;
        tableObservation?: {
          beforeHeat: { benzene: string; toluene: string };
          afterHeat: { benzene: string; toluene: string };
        };
        hasCompared: boolean;
        revisionNote: string;
        isCompleted: boolean;
        updatedAt: string;
      }
    >
  >;
  alkaneActiveSessions?: Record<string, any | null>;
  alkaneAttempts?: Array<any>;
  alkaneSavedWrong?: Record<string, string[]>;
  diagnosticQuestions?: DiagnosticQuestion[];
  diagnosticTests?: DiagnosticTestConfig[];
  diagnosticAttempts?: DiagnosticAttempt[];
  learningGoals?: LearningGoalItem[];
  diagnosticSeededVersion?: number;
  studyPlans?: StudyPlanItem[];
  studyTasks?: StudyTaskItem[];
  studyArtifacts?: StudyArtifact[];
  studyNotes?: StudyNoteItem[];
  teacherAssignments?: TeacherAssignment[];
  studyPlanEvents?: StudyPlanEvent[];
  supportThreads?: SupportThread[];
  supportMessages?: SupportMessage[];
  supportAttachments?: SupportAttachment[];
  supportThreadEvents?: SupportThreadEvent[];
  notifications?: AppNotification[];
}

// Ensure database initialization
function getDatabase(): DbSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const defaultAdmin = {
    id: 'admin-lethienkhiem',
    username: 'Lethienkhiem',
    password: '140305',
    fullName: 'Lê Thiện Khiêm',
    role: 'admin' as const,
    status: 'active' as const,
    className: 'Giáo viên',
    schoolName: 'Tổ Hoá học',
    level: 99,
    xp: 9999,
    streak: 30,
    badges: ['chapter-1-master', 'perfect-score', 'streak-3', 'deep-thinker'],
    completedLessons: [1, 2, 3],
    currentLesson: null,
    averageScore: 10,
    totalStudyTime: 1200,
    createdAt: '2026-09-01T00:00:00.000Z',
    lastLoginAt: new Date().toISOString(),
  };

  if (!fs.existsSync(DB_FILE)) {
    const initialDb: DbSchema = {
      users: [defaultAdmin],
      quizResults: [],
      experimentProgress: {},
      studyPlans: [],
      studyTasks: [],
      studyArtifacts: [],
      studyNotes: [],
      teacherAssignments: [],
      studyPlanEvents: [],
      supportThreads: [],
      supportMessages: [],
      supportAttachments: [],
      supportThreadEvents: [],
      notifications: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed: DbSchema = JSON.parse(raw);
    let needsSave = false;
    if (!parsed.experimentProgress) {
      parsed.experimentProgress = {};
      needsSave = true;
    }
    if (!parsed.alkaneActiveSessions) {
      parsed.alkaneActiveSessions = {};
      needsSave = true;
    }
    if (!parsed.alkaneAttempts) {
      parsed.alkaneAttempts = [];
      needsSave = true;
    }
    if (!parsed.alkaneSavedWrong) {
      parsed.alkaneSavedWrong = {};
      needsSave = true;
    }
    if (!parsed.teacherSettings) {
      parsed.teacherSettings = { ...DEFAULT_TEACHER_SETTINGS };
      needsSave = true;
    }
    if (!parsed.diagnosticQuestions) {
      parsed.diagnosticQuestions = [...DEFAULT_DIAGNOSTIC_QUESTIONS];
      needsSave = true;
    } else if ((parsed.diagnosticSeededVersion || 0) < 1) {
      const existingIds = new Set(parsed.diagnosticQuestions.map((q) => q.id));
      for (const dq of DEFAULT_DIAGNOSTIC_QUESTIONS) {
        if (!existingIds.has(dq.id)) {
          parsed.diagnosticQuestions.push(dq);
        }
      }
      needsSave = true;
    }
    if (!parsed.diagnosticTests) {
      parsed.diagnosticTests = getAllDefaultTestConfigs();
      needsSave = true;
    } else {
      const existingLessonIds = new Set(parsed.diagnosticTests.map((t) => t.lessonId));
      for (const dt of getAllDefaultTestConfigs()) {
        if (!existingLessonIds.has(dt.lessonId)) {
          parsed.diagnosticTests.push(dt);
          needsSave = true;
        }
      }
    }
    if (!parsed.diagnosticAttempts) {
      parsed.diagnosticAttempts = [];
      needsSave = true;
    }
    if (!parsed.learningGoals) {
      parsed.learningGoals = [];
      needsSave = true;
    }
    if (!parsed.studyPlans) {
      parsed.studyPlans = [];
      needsSave = true;
    }
    if (!parsed.studyTasks) {
      parsed.studyTasks = [];
      needsSave = true;
    }
    if (!parsed.studyArtifacts) {
      parsed.studyArtifacts = [];
      needsSave = true;
    }
    if (!parsed.studyNotes) {
      parsed.studyNotes = [];
      needsSave = true;
    }
    if (!parsed.teacherAssignments) {
      parsed.teacherAssignments = [];
      needsSave = true;
    }
    if (!parsed.studyPlanEvents) {
      parsed.studyPlanEvents = [];
      needsSave = true;
    }
    if (!parsed.supportThreads) {
      parsed.supportThreads = [];
      needsSave = true;
    }
    if (!parsed.supportMessages) {
      parsed.supportMessages = [];
      needsSave = true;
    }
    if (!parsed.supportAttachments) {
      parsed.supportAttachments = [];
      needsSave = true;
    }
    if (!parsed.supportThreadEvents) {
      parsed.supportThreadEvents = [];
      needsSave = true;
    }
    if (!parsed.notifications) {
      parsed.notifications = [];
      needsSave = true;
    }
    if ((parsed.diagnosticSeededVersion || 0) < 1) {
      parsed.diagnosticSeededVersion = 1;
      needsSave = true;
    }
    if (Array.isArray(parsed.users)) {
      for (const u of parsed.users) {
        if (u.companion && Number(u.companion.wardrobeVersion || 1) < COMPANION_WARDROBE_VERSION) {
          u.companion = normalizeUserCompanionData(u);
          needsSave = true;
        }
      }
    }
    // Ensure Admin always exists with exact credentials
    const adminIndex = parsed.users.findIndex((u) => u.username.toLowerCase() === 'lethienkhiem');
    if (adminIndex === -1) {
      parsed.users.push(defaultAdmin);
      needsSave = true;
    } else {
      // Ensure exact credentials
      parsed.users[adminIndex].username = 'Lethienkhiem';
      parsed.users[adminIndex].password = '140305';
      parsed.users[adminIndex].fullName = 'Lê Thiện Khiêm';
      parsed.users[adminIndex].role = 'admin';
    }
    if (needsSave) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
    }
    return parsed;
  } catch (err) {
    console.error('Error reading db.json, recreating with admin:', err);
    const initialDb: DbSchema = {
      users: [defaultAdmin],
      quizResults: [],
      experimentProgress: {},
      diagnosticQuestions: [...DEFAULT_DIAGNOSTIC_QUESTIONS],
      diagnosticTests: getAllDefaultTestConfigs(),
      diagnosticAttempts: [],
      learningGoals: [],
      diagnosticSeededVersion: 1,
      studyPlans: [],
      studyTasks: [],
      studyArtifacts: [],
      studyNotes: [],
      teacherAssignments: [],
      studyPlanEvents: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
}

function saveDatabase(db: DbSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function resolveRequestActor(req: express.Request, db: DbSchema) {
  const rawActorId =
    req.header('x-user-id') ||
    (req.body && (req.body.actorId || req.body.adminUserId || req.body.userId)) ||
    (req.query && (req.query.viewerId || req.query.userId || req.query.actorId));
  if (!rawActorId) return null;
  const actor = db.users.find((u) => u.id === String(rawActorId).trim());
  if (!actor || actor.status === 'locked') return null;
  return actor;
}

function isStudentInTeacherScope(teacher: DbSchema['users'][number], student: DbSchema['users'][number]): boolean {
  if (!teacher.assignedClasses || teacher.assignedClasses.length === 0) return true;
  const cls = (student.className || '').trim();
  return teacher.assignedClasses.includes(cls);
}

function getEffectiveTeacherSettings(db: DbSchema): TeacherSettings {
  const s = db.teacherSettings;
  return {
    showLeaderboardToStudents:
      typeof s?.showLeaderboardToStudents === 'boolean'
        ? s.showLeaderboardToStudents
        : DEFAULT_TEACHER_SETTINGS.showLeaderboardToStudents,
    showAnswersAfterSubmit:
      typeof s?.showAnswersAfterSubmit === 'boolean'
        ? s.showAnswersAfterSubmit
        : DEFAULT_TEACHER_SETTINGS.showAnswersAfterSubmit,
    rankingPolicy: s?.rankingPolicy === 'latest' ? 'latest' : 'best',
    leaderboardScope: s?.leaderboardScope === 'all' ? 'all' : 'class',
    updatedAt: s?.updatedAt,
  };
}

function buildLeaderboardPayload(
  db: DbSchema,
  options: {
    examKey: string;
    viewerId?: string;
    requestedClass?: string;
  }
): LeaderboardResponse {
  const { examKey, viewerId, requestedClass } = options;
  const settings = getEffectiveTeacherSettings(db);
  const viewer = viewerId ? db.users.find((u) => u.id === viewerId) : undefined;
  const isAdmin = viewer?.role === 'admin';

  // Resolve exam metadata & raw attempts strictly for the requested examKey
  let examTitle = 'Bài kiểm tra';
  let rawAttempts: RawAttemptForRanking[] = [];

  if (examKey.startsWith('lesson_quiz:')) {
    const lessonId = Number(examKey.slice('lesson_quiz:'.length));
    const detail = LESSON_DETAILS[lessonId];
    examTitle = detail
      ? `Kiểm tra 10 câu · Bài ${detail.lessonNumber}: ${detail.title}`
      : `Kiểm tra 10 câu · Bài ${lessonId}`;
    rawAttempts = db.quizResults
      .filter((qr) => qr.lessonId === lessonId)
      .map((qr) => ({
        id: qr.id,
        userId: qr.userId,
        score: Number(qr.score),
        maxScore: qr.maxScore ?? 10,
        correctCount: qr.correctCount,
        totalQuestions: qr.totalQuestions,
        durationSeconds:
          typeof qr.durationSeconds === 'number' && Number.isFinite(qr.durationSeconds)
            ? qr.durationSeconds
            : null,
        submittedAt: qr.createdAt,
        status: qr.status === 'pending_review' ? 'pending_review' : 'graded',
      }));
  } else if (examKey === 'alkane_exam:default' || examKey === 'alkane_exam:custom') {
    const mode = examKey === 'alkane_exam:custom' ? 'custom' : 'default';
    examTitle =
      mode === 'custom'
        ? `${ALKANE_EXAM_TITLE} (Đề tự chọn ngẫu nhiên)`
        : ALKANE_EXAM_TITLE;
    rawAttempts = (db.alkaneAttempts || [])
      .filter((a) => a && a.examMode === mode)
      .map((a) => ({
        id: String(a.id),
        userId: String(a.userId),
        score: Number(a.totalScore),
        maxScore: 10,
        correctCount:
          typeof a.partICorrectCount === 'number' && typeof a.partIIICorrectCount === 'number'
            ? a.partICorrectCount + a.partIIICorrectCount
            : undefined,
        totalQuestions:
          Array.isArray(a.partICodes) && Array.isArray(a.partIICodes) && Array.isArray(a.partIIICodes)
            ? a.partICodes.length + a.partIICodes.length + a.partIIICodes.length
            : 28,
        durationSeconds:
          typeof a.durationSeconds === 'number' && Number.isFinite(a.durationSeconds)
            ? a.durationSeconds
            : null,
        submittedAt: String(a.submittedAt || new Date().toISOString()),
        status: a.status === 'pending_review' ? 'pending_review' : 'graded',
      }));
  }

  // Enforce teacher visibility setting for non-admin viewers
  if (!isAdmin && !settings.showLeaderboardToStudents) {
    return {
      examKey,
      examTitle,
      scopeLabel: viewer?.className ? `Lớp ${viewer.className}` : 'Phạm vi lớp học',
      selectedClass: viewer?.className || 'ALL',
      availableClasses: viewer?.className ? [viewer.className] : [],
      canFilterClasses: false,
      hiddenByTeacher: true,
      rankingPolicy: settings.rankingPolicy,
      rankingPolicyNote:
        settings.rankingPolicy === 'latest'
          ? 'Xếp hạng theo kết quả lần làm gần nhất (cài đặt của giáo viên).'
          : 'Xếp hạng theo kết quả tốt nhất.',
      tieBreakerNote:
        'Khi bằng điểm, ưu tiên thời gian làm bài ngắn hơn, sau đó đến thời điểm nộp sớm hơn; bằng nhau hoàn toàn xếp đồng hạng.',
      totalCompletedStudents: 0,
      entries: [],
      recentCompleted: [],
      currentUserEntry: null,
      settings,
    };
  }

  // Determine allowed class scope (never allow students to peek outside their class when scope === 'class')
  const canFilterClasses = isAdmin || settings.leaderboardScope === 'all';
  let selectedClass = 'ALL';
  if (canFilterClasses) {
    selectedClass =
      requestedClass && requestedClass.trim() !== '' ? requestedClass.trim() : 'ALL';
  } else {
    selectedClass = viewer?.className?.trim() || 'ALL';
  }

  // Build available class list from users who have graded attempts for this exam (plus viewer class & registered classes for admins)
  const classSet = new Set<string>();
  const allUsersById: Record<string, UserIdentitySummary> = {};
  for (const u of db.users) {
    const normalizedAvatar = normalizeUserAvatarData(u);
    allUsersById[u.id] = {
      id: u.id,
      fullName: u.fullName,
      className: u.className || 'Chưa cập nhật lớp',
      avatarUrl: u.avatarUrl,
      avatarConfig: normalizedAvatar,
      role: u.role,
    };
  }
  for (const att of rawAttempts) {
    if (att.status === 'graded') {
      const u = allUsersById[att.userId];
      if (u?.className) classSet.add(u.className);
    }
  }
  if (viewer?.className && !isAdmin) {
    classSet.add(viewer.className);
  }
  if (isAdmin) {
    for (const u of db.users) {
      if (u.role === 'student' && u.className) {
        classSet.add(u.className);
      }
    }
  }
  const availableClasses = Array.from(classSet).sort((a, b) => a.localeCompare(b, 'vi'));

  // Restrict users map to the selected class scope
  const scopedUsersById: Record<string, UserIdentitySummary> = {};
  for (const [uid, summary] of Object.entries(allUsersById)) {
    if (selectedClass === 'ALL' || summary.className === selectedClass) {
      scopedUsersById[uid] = summary;
    }
  }

  const computed = computeExamLeaderboard({
    attempts: rawAttempts,
    usersById: scopedUsersById,
    rankingPolicy: settings.rankingPolicy,
    currentUserId: viewerId,
  });

  const currentUserEntry = viewerId
    ? computed.entries.find((e) => e.userId === viewerId) || null
    : null;

  const scopeLabel =
    selectedClass === 'ALL'
      ? 'Tất cả các lớp'
      : selectedClass.toLowerCase().startsWith('lớp') || selectedClass === 'Giáo viên'
      ? selectedClass
      : `Lớp ${selectedClass}`;

  return {
    examKey,
    examTitle,
    scopeLabel,
    selectedClass,
    availableClasses,
    canFilterClasses,
    hiddenByTeacher: false,
    rankingPolicy: settings.rankingPolicy,
    rankingPolicyNote: computed.rankingPolicyNote,
    tieBreakerNote: computed.tieBreakerNote,
    totalCompletedStudents: computed.totalCompletedStudents,
    entries: computed.entries,
    recentCompleted: computed.recentCompleted,
    currentUserEntry,
    settings,
  };
}

// ================= API ROUTES =================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 1. Auth Login
app.post('/api/auth/login', (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' });
  }

  const db = getDatabase();
  const user = db.users.find(
    (u) => u.username.toLowerCase() === String(username).trim().toLowerCase() && u.password === String(password)
  );

  if (!user) {
    return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' });
  }

  if (role && user.role !== role) {
    return res.status(403).json({ error: `Tài khoản này không thuộc vai trò ${role === 'admin' ? 'Giáo viên/Admin' : 'Học sinh'}.` });
  }

  if (user.status === 'locked') {
    return res.status(403).json({ error: 'Tài khoản của bạn đã bị khoá. Vui lòng liên hệ Thầy Khiêm.' });
  }

  user.lastLoginAt = new Date().toISOString();
  const normalizedAvatar = normalizeUserAvatarData(user);
  const normalizedCompanion = normalizeUserCompanionData(user);
  user.avatarConfig = normalizedAvatar;
  user.companion = normalizedCompanion;
  saveDatabase(db);

  const safeUser = { ...user, avatarConfig: normalizedAvatar, companion: normalizedCompanion };
  delete safeUser.password;
  res.json({ user: safeUser });
});

// 2. Student Self-Register
app.post('/api/auth/register', (req, res) => {
  const { fullName, className, schoolName, username, password } = req.body;

  if (!fullName || !className || !schoolName || !username || !password) {
    return res.status(400).json({ error: 'Vui lòng điền đầy đủ các thông tin bắt buộc (*).' });
  }

  const trimmedUsername = String(username).trim();
  if (trimmedUsername.length < 3) {
    return res.status(400).json({ error: 'Tên đăng nhập phải có ít nhất 3 kí tự.' });
  }

  const db = getDatabase();
  const existing = db.users.find((u) => u.username.toLowerCase() === trimmedUsername.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Tên đăng nhập này đã được sử dụng.' });
  }

  const newStudent = {
    id: `student_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    username: trimmedUsername,
    password: String(password),
    fullName: String(fullName).trim(),
    className: String(className).trim(),
    schoolName: String(schoolName).trim(),
    role: 'student' as const,
    status: 'active' as const,
    level: 1,
    xp: 0,
    streak: 0,
    badges: [],
    completedLessons: [],
    currentLesson: null,
    averageScore: null,
    totalStudyTime: 0,
    companion: normalizeUserCompanionData({ role: 'student', xp: 0 }),
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  db.users.push(newStudent);
  saveDatabase(db);

  const safeUser = { ...newStudent };
  delete safeUser.password;
  res.status(201).json({ user: safeUser });
});

// 3. Get User by ID
app.get('/api/users/:id', (req, res) => {
  const db = getDatabase();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
  }
  const safeUser = {
    ...user,
    avatarConfig: normalizeUserAvatarData(user),
    companion: normalizeUserCompanionData(user),
  };
  delete safeUser.password;
  res.json({ user: safeUser });
});

// 3b. Public Primary Teacher Summary (for Sidebar, Quote, Support views)
app.get('/api/public/teacher-profile', (_req, res) => {
  const db = getDatabase();
  const teacher =
    db.users.find((u) => u.id === 'admin-lethienkhiem' && u.role === 'admin') ||
    db.users.find((u) => u.role === 'admin');
  if (!teacher) {
    return res.json({ teacher: null });
  }
  const summary: PublicTeacherSummary = {
    id: teacher.id,
    fullName: teacher.fullName,
    schoolName: teacher.schoolName,
    avatarUrl: teacher.avatarUrl,
    avatarConfig: normalizeUserAvatarData(teacher),
    teacherStatus: teacher.teacherStatus || 'online',
  };
  res.json({ teacher: summary });
});

// 4. Admin: Get all users
app.get('/api/users', (req, res) => {
  const db = getDatabase();
  const users = db.users.map((u) => {
    return {
      ...u,
      // Admin table displays password as requested in prompt requirement 16
    };
  });
  res.json({ users });
});

// 5. Admin: Create single user
app.post('/api/users', (req, res) => {
  const { fullName, className, schoolName, username, password, role } = req.body;
  if (!fullName || !username || !password) {
    return res.status(400).json({ error: 'Thiếu thông tin bắt buộc.' });
  }

  const db = getDatabase();
  const trimmed = String(username).trim();
  if (db.users.some((u) => u.username.toLowerCase() === trimmed.toLowerCase())) {
    return res.status(409).json({ error: 'Tên đăng nhập này đã được sử dụng.' });
  }

  const newUser = {
    id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    username: trimmed,
    password: String(password),
    fullName: String(fullName).trim(),
    className: String(className || '11A1').trim(),
    schoolName: String(schoolName || 'THPT Chuyên').trim(),
    role: (role === 'admin' ? 'admin' : 'student') as 'student' | 'admin',
    status: 'active' as const,
    level: 1,
    xp: 0,
    streak: 0,
    badges: [],
    completedLessons: [],
    currentLesson: null,
    averageScore: null,
    totalStudyTime: 0,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDatabase(db);
  res.status(201).json({ user: newUser });
});

// 6. Admin: Bulk create users
app.post('/api/users/bulk', (req, res) => {
  const { accounts } = req.body;
  if (!Array.isArray(accounts) || accounts.length === 0) {
    return res.status(400).json({ error: 'Danh sách tài khoản trống.' });
  }

  const db = getDatabase();
  const added: typeof db.users = [];
  const skipped: string[] = [];

  for (const acc of accounts) {
    const trimmed = String(acc.username).trim();
    if (!trimmed || db.users.some((u) => u.username.toLowerCase() === trimmed.toLowerCase())) {
      skipped.push(trimmed);
      continue;
    }

    const newUser = {
      id: `student_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      username: trimmed,
      password: String(acc.password || '123456'),
      fullName: String(acc.fullName || `Học sinh ${trimmed}`).trim(),
      className: String(acc.className || '11A1').trim(),
      schoolName: String(acc.schoolName || 'THPT').trim(),
      role: 'student' as const,
      status: 'active' as const,
      level: 1,
      xp: 0,
      streak: 0,
      badges: [],
      completedLessons: [],
      currentLesson: null,
      averageScore: null,
      totalStudyTime: 0,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    added.push(newUser);
  }

  saveDatabase(db);
  res.json({ addedCount: added.length, added, skipped });
});

// 7. Admin or Self: Update user profile & avatar
app.put('/api/users/:id', (req, res) => {
  const db = getDatabase();
  const index = db.users.findIndex((u) => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
  }

  const target = db.users[index];
  const {
    fullName,
    className,
    schoolName,
    password,
    status,
    currentLesson,
    totalStudyTime,
    avatarUrl,
    avatarConfig,
    teacherStatus,
    companion,
  } = req.body || {};

  if (fullName !== undefined) target.fullName = String(fullName).trim();
  if (className !== undefined) target.className = String(className).trim();
  if (schoolName !== undefined) target.schoolName = String(schoolName).trim();
  if (password !== undefined && String(password).length > 0) target.password = String(password);
  if (status !== undefined) target.status = status;
  if (currentLesson !== undefined) target.currentLesson = currentLesson;
  if (totalStudyTime !== undefined) target.totalStudyTime = Number(totalStudyTime);
  if (req.body.xp !== undefined) target.xp = Number(req.body.xp);
  if (req.body.level !== undefined) target.level = Number(req.body.level);
  if (req.body.streak !== undefined) target.streak = Number(req.body.streak);

  if (avatarUrl !== undefined) {
    if (avatarUrl === '' || avatarUrl === null) {
      target.avatarUrl = undefined;
    } else if (isValidAvatarImageDataUrl(avatarUrl)) {
      target.avatarUrl = avatarUrl;
    } else {
      return res.status(400).json({ error: 'Ảnh đại diện không đúng định dạng hoặc vượt quá dung lượng cho phép.' });
    }
  }

  if (avatarConfig && typeof avatarConfig === 'object') {
    const rawCfg = avatarConfig as Partial<UserAvatarData>;
    const { unlockedLevels } = evaluateAvatarFrameUnlocks(target);
    const requestedMode =
      rawCfg.mode === 'upload' || rawCfg.mode === 'chibi' || rawCfg.mode === 'initials'
        ? rawCfg.mode
        : target.avatarUrl
        ? 'upload'
        : 'initials';

    let safeUploadedUrl = target.avatarUrl;
    if (rawCfg.uploadedImageDataUrl === '' || rawCfg.uploadedImageDataUrl === null) {
      safeUploadedUrl = undefined;
    } else if (rawCfg.uploadedImageDataUrl !== undefined) {
      if (!isValidAvatarImageDataUrl(rawCfg.uploadedImageDataUrl)) {
        return res.status(400).json({ error: 'Dữ liệu ảnh tải lên không hợp lệ.' });
      }
      safeUploadedUrl = rawCfg.uploadedImageDataUrl;
    }

    let safeChibi: ChibiAvatarConfig | undefined = target.avatarConfig?.chibi;
    if (rawCfg.chibi && typeof rawCfg.chibi === 'object') {
      const c = rawCfg.chibi;
      safeChibi = {
        gender: c.gender === 'female' ? 'female' : 'male',
        hairStyle: String(c.hairStyle || 'male-neat').slice(0, 40),
        hairColor: /^#[0-9a-fA-F]{6}$/.test(String(c.hairColor || '')) ? String(c.hairColor) : '#1E293B',
        innerOutfit: c.innerOutfit === 'tshirt' ? 'tshirt' : 'shirt',
        outfitColor: /^#[0-9a-fA-F]{6}$/.test(String(c.outfitColor || '')) ? String(c.outfitColor) : '#2563EB',
        hasLabCoat: Boolean(c.hasLabCoat),
        skinTone: /^#[0-9a-fA-F]{6}$/.test(String(c.skinTone || '')) ? String(c.skinTone) : '#FDE2D2',
        expression:
          c.expression === 'happy' || c.expression === 'curious' ? c.expression : 'smile',
      };
    }

    let safeFrame: 0 | 1 | 2 | 3 = target.role === 'admin' ? 0 : 1;
    if (target.role !== 'admin') {
      if (rawCfg.frameLevel === 0) {
        safeFrame = 0;
      } else if (
        (rawCfg.frameLevel === 1 || rawCfg.frameLevel === 2 || rawCfg.frameLevel === 3) &&
        unlockedLevels.includes(rawCfg.frameLevel)
      ) {
        safeFrame = rawCfg.frameLevel;
      }
    }

    target.avatarConfig = {
      mode: requestedMode,
      ...(safeUploadedUrl ? { uploadedImageDataUrl: safeUploadedUrl } : {}),
      ...(safeChibi ? { chibi: safeChibi } : {}),
      frameLevel: safeFrame,
      unlockedFrames: unlockedLevels,
      updatedAt: new Date().toISOString(),
    };
    if (requestedMode === 'upload' && safeUploadedUrl) {
      target.avatarUrl = safeUploadedUrl;
    } else if (requestedMode !== 'upload' && avatarUrl === '') {
      target.avatarUrl = undefined;
    }
  } else {
    target.avatarConfig = normalizeUserAvatarData(target);
  }

  if (teacherStatus !== undefined && target.role === 'admin') {
    if (teacherStatus === 'grading' || teacherStatus === 'ready_to_help' || teacherStatus === 'online') {
      target.teacherStatus = teacherStatus;
    }
  }

  if (companion && typeof companion === 'object') {
    const rawComp = companion as Partial<UserCompanionData>;
    const existingComp = normalizeUserCompanionData(target);
    const validPetIds = new Set(['sparkle', 'blazing', 'crackling', 'sizzle']);

    let nextPetId = existingComp.petId;
    let nextPetLocked = existingComp.petLocked;
    let nextSelectedAt = existingComp.selectedAt;

    if (existingComp.petLocked && existingComp.petId) {
      if (rawComp.petId && rawComp.petId !== existingComp.petId) {
        return res.status(400).json({
          error: 'Bạn đã chọn linh thú rồi, chỉ được chọn 1 lần duy nhất và không thể đổi lại.',
        });
      }
      nextPetId = existingComp.petId;
      nextPetLocked = true;
    } else if (rawComp.petId && validPetIds.has(rawComp.petId)) {
      nextPetId = rawComp.petId;
      nextPetLocked = Boolean(rawComp.petLocked ?? true);
      nextSelectedAt = existingComp.selectedAt || new Date().toISOString();
    }

    let nextUnlockedIds = existingComp.unlockedItemIds;
    let nextUnlockedBgIds = existingComp.unlockedBackgroundIds || [...STARTER_FREE_BACKGROUND_IDS];
    let nextSpentXp = existingComp.spentXp;

    if (target.role === 'admin') {
      nextUnlockedIds = [...ALL_WARDROBE_ITEM_IDS];
      nextUnlockedBgIds = [...ALL_COMPANION_BACKGROUND_IDS];
      nextSpentXp = 0;
    } else {
      const existingUnlockedSet = new Set<string>([
        ...STARTER_FREE_ITEM_IDS,
        ...existingComp.unlockedItemIds,
      ]);
      const requestedUnlocked = Array.isArray(rawComp.unlockedItemIds)
        ? rawComp.unlockedItemIds
        : [];
      const newlyUnlockedIds = Array.from(
        new Set(
          requestedUnlocked.filter(
            (itemId) => Boolean(COMPANION_ITEM_MAP[itemId]) && !existingUnlockedSet.has(itemId)
          )
        )
      );

      const existingBgSet = new Set<string>([
        ...STARTER_FREE_BACKGROUND_IDS,
        ...(existingComp.unlockedBackgroundIds || []),
      ]);
      const requestedBgUnlocked = Array.isArray(rawComp.unlockedBackgroundIds)
        ? rawComp.unlockedBackgroundIds
        : [];
      const newlyUnlockedBgIds = Array.from(
        new Set(
          requestedBgUnlocked.filter(
            (bgId) => Boolean(COMPANION_BACKGROUND_MAP[bgId]) && !existingBgSet.has(bgId)
          )
        )
      );

      const addedItemCost = newlyUnlockedIds.reduce(
        (sum, itemId) => sum + (COMPANION_ITEM_MAP[itemId]?.xpCost || 0),
        0
      );
      const addedBgCost = newlyUnlockedBgIds.reduce(
        (sum, bgId) => sum + (COMPANION_BACKGROUND_MAP[bgId]?.xpCost || 0),
        0
      );
      const addedCost = addedItemCost + addedBgCost;
      const totalXp = Math.max(0, Number(target.xp || 0));
      const availableXp = Math.max(0, totalXp - existingComp.spentXp);

      if (addedCost > availableXp) {
        return res.status(400).json({
          error: `Chưa đủ XP khả dụng để mở khóa (cần ${addedCost} XP, hiện còn ${availableXp} XP).`,
        });
      }

      nextSpentXp = existingComp.spentXp + addedCost;
      nextUnlockedIds = Array.from(new Set([...existingUnlockedSet, ...newlyUnlockedIds]));
      nextUnlockedBgIds = Array.from(new Set([...existingBgSet, ...newlyUnlockedBgIds]));
    }

    const nextBgCandidate = rawComp.backgroundId || existingComp.backgroundId || DEFAULT_COMPANION_BACKGROUND_ID;
    const nextBackgroundId =
      COMPANION_BACKGROUND_MAP[nextBgCandidate] &&
      (target.role === 'admin' || nextUnlockedBgIds.includes(nextBgCandidate))
        ? nextBgCandidate
        : existingComp.backgroundId || DEFAULT_COMPANION_BACKGROUND_ID;

    target.companion = normalizeUserCompanionData({
      role: target.role,
      xp: target.xp,
      companion: {
        ...rawComp,
        petId: nextPetId,
        petLocked: nextPetLocked,
        selectedAt: nextSelectedAt,
        unlockedItemIds: nextUnlockedIds,
        unlockedBackgroundIds: nextUnlockedBgIds,
        backgroundId: nextBackgroundId,
        spentXp: nextSpentXp,
        equipped: rawComp.equipped || existingComp.equipped,
        transforms: rawComp.transforms || existingComp.transforms,
        danceStyle: rawComp.danceStyle || existingComp.danceStyle,
        updatedAt: new Date().toISOString(),
      },
    });
  } else {
    target.companion = normalizeUserCompanionData(target);
  }

  saveDatabase(db);
  const safeUser = {
    ...target,
    avatarConfig: normalizeUserAvatarData(target),
    companion: normalizeUserCompanionData(target),
  };
  delete safeUser.password;
  res.json({ user: safeUser });
});

// 8. Admin: Delete user
app.delete('/api/users/:id', (req, res) => {
  const db = getDatabase();
  const index = db.users.findIndex((u) => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
  }

  const target = db.users[index];
  if (target.role === 'admin') {
    return res.status(403).json({ error: 'Không thể xoá tài khoản Quản trị viên/Giáo viên chính.' });
  }

  db.users.splice(index, 1);
  // Also clean up quiz results and experiment progress for this user
  db.quizResults = db.quizResults.filter((qr) => qr.userId !== req.params.id);
  if (db.experimentProgress && db.experimentProgress[req.params.id]) {
    delete db.experimentProgress[req.params.id];
  }
  if (db.alkaneActiveSessions && req.params.id in db.alkaneActiveSessions) {
    delete db.alkaneActiveSessions[req.params.id];
  }
  if (db.alkaneAttempts) {
    db.alkaneAttempts = db.alkaneAttempts.filter((a) => a.userId !== req.params.id);
  }
  if (db.alkaneSavedWrong && req.params.id in db.alkaneSavedWrong) {
    delete db.alkaneSavedWrong[req.params.id];
  }
  if (db.diagnosticAttempts) {
    db.diagnosticAttempts = db.diagnosticAttempts.filter((a) => a.userId !== req.params.id);
  }
  if (db.learningGoals) {
    db.learningGoals = db.learningGoals.filter((g) => g.userId !== req.params.id);
  }
  if (db.studyPlans) {
    db.studyPlans = db.studyPlans.filter((p) => p.userId !== req.params.id);
  }
  if (db.studyTasks) {
    db.studyTasks = db.studyTasks.filter((t) => t.userId !== req.params.id);
  }
  if (db.studyArtifacts) {
    const removedArtifacts = db.studyArtifacts.filter((a) => a.userId === req.params.id);
    for (const art of removedArtifacts) {
      if (art.type === 'uploaded_file' && art.fileName) {
        try {
          const safePath = resolveSafeStudyUploadPath(`${art.id}${path.extname(art.fileName)}`);
          if (safePath && fs.existsSync(safePath)) fs.unlinkSync(safePath);
        } catch {
          // Ignore file removal error
        }
      }
    }
    db.studyArtifacts = db.studyArtifacts.filter((a) => a.userId !== req.params.id);
  }
  if (db.studyNotes) {
    db.studyNotes = db.studyNotes.filter((n) => n.userId !== req.params.id);
  }
  if (db.studyPlanEvents) {
    db.studyPlanEvents = db.studyPlanEvents.filter((e) => e.userId !== req.params.id);
  }
  // Clean up Support threads, messages, attachments (+ disk files), events, and notifications
  const removedThreadIds = new Set(
    (db.supportThreads || []).filter((t) => t.studentId === req.params.id).map((t) => t.id)
  );
  if (db.supportAttachments) {
    const removedAtts = db.supportAttachments.filter(
      (a) => a.uploaderId === req.params.id || (a.threadId && removedThreadIds.has(a.threadId))
    );
    for (const att of removedAtts) {
      try {
        const safePath = resolveSafeSupportUploadPath(att.fileNameOnDisk);
        if (safePath && fs.existsSync(safePath)) fs.unlinkSync(safePath);
      } catch {
        // Ignore file deletion error
      }
    }
    db.supportAttachments = db.supportAttachments.filter(
      (a) => a.uploaderId !== req.params.id && (!a.threadId || !removedThreadIds.has(a.threadId))
    );
  }
  if (db.supportMessages) {
    db.supportMessages = db.supportMessages.filter(
      (m) => m.senderId !== req.params.id && !removedThreadIds.has(m.threadId)
    );
  }
  if (db.supportThreadEvents) {
    db.supportThreadEvents = db.supportThreadEvents.filter(
      (e) => e.actorId !== req.params.id && !removedThreadIds.has(e.threadId)
    );
  }
  if (db.supportThreads) {
    db.supportThreads = db.supportThreads.filter((t) => t.studentId !== req.params.id);
  }
  if (db.notifications) {
    db.notifications = db.notifications.filter(
      (n) => n.userId !== req.params.id && (!n.threadId || !removedThreadIds.has(n.threadId))
    );
  }
  saveDatabase(db);

  res.json({ success: true, message: 'Đã xoá tài khoản học sinh thành công.' });
});

// 9. Save Quiz Result with Server-Authoritative Grading & Idempotency
app.post('/api/quiz-results', (req, res) => {
  const { userId, lessonId, answers, durationSeconds, clientSubmissionId, status } = req.body;

  if (!userId || lessonId === undefined) {
    return res.status(400).json({ error: 'Thiếu thông tin kết quả kiểm tra.' });
  }

  const numericLessonId = Number(lessonId);
  const lessonDetail = LESSON_DETAILS[numericLessonId];
  if (!lessonDetail || !Array.isArray(lessonDetail.quiz) || lessonDetail.quiz.length === 0) {
    return res.status(400).json({ error: 'Không tìm thấy đề kiểm tra hợp lệ cho bài học này.' });
  }

  const db = getDatabase();
  const user = db.users.find((u) => u.id === String(userId));
  if (!user) {
    return res.status(404).json({ error: 'Không tìm thấy thông tin học sinh.' });
  }

  const trimmedSubId =
    typeof clientSubmissionId === 'string' && clientSubmissionId.trim().length > 0
      ? clientSubmissionId.trim()
      : undefined;

  // Idempotency: prevent duplicate records when submit button is clicked multiple times or retried
  if (trimmedSubId) {
    const existing = db.quizResults.find(
      (qr) => qr.userId === user.id && qr.clientSubmissionId === trimmedSubId
    );
    if (existing) {
      const leaderboard = buildLeaderboardPayload(db, {
        examKey: `lesson_quiz:${numericLessonId}`,
        viewerId: user.id,
      });
      return res.json({
        result: existing,
        user: {
          xp: user.xp,
          level: user.level,
          streak: user.streak,
          badges: user.badges,
          completedLessons: user.completedLessons,
          averageScore: user.averageScore,
        },
        leaderboard,
        duplicate: true,
      });
    }
  }

  // Map client-submitted selectedAnswer by questionId (never trust client score/isCorrect)
  const answerLookup = new Map<string, number>();
  if (Array.isArray(answers)) {
    for (const item of answers) {
      if (item && typeof item.questionId === 'string') {
        const parsedChoice = Number(item.selectedAnswer);
        answerLookup.set(
          item.questionId,
          Number.isInteger(parsedChoice) ? parsedChoice : -1
        );
      }
    }
  }

  const quizQuestions = lessonDetail.quiz;
  let correctCount = 0;
  const recognitionScore = { correct: 0, total: 0 };
  const understandingScore = { correct: 0, total: 0 };
  const applicationScore = { correct: 0, total: 0 };

  const gradedAnswers = quizQuestions.map((q) => {
    const sel = answerLookup.has(q.id) ? (answerLookup.get(q.id) as number) : -1;
    const isCorrect = sel === q.correctAnswer;
    if (isCorrect) correctCount++;

    if (q.level === 'NHẬN BIẾT') {
      recognitionScore.total++;
      if (isCorrect) recognitionScore.correct++;
    } else if (q.level === 'THÔNG HIỂU') {
      understandingScore.total++;
      if (isCorrect) understandingScore.correct++;
    } else if (q.level === 'VẬN DỤNG') {
      applicationScore.total++;
      if (isCorrect) applicationScore.correct++;
    }

    return {
      questionId: q.id,
      selectedAnswer: sel,
      isCorrect,
    };
  });

  const totalQuestions = quizQuestions.length;
  // Exact official score on 10-point scale (0 is valid, no distorting rounding)
  const officialScore =
    totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 10).toFixed(2)) : 0;

  const safeDuration =
    typeof durationSeconds === 'number' && Number.isFinite(durationSeconds) && durationSeconds >= 0
      ? Math.min(7200, Math.round(durationSeconds))
      : undefined;

  const gradingStatus: 'graded' | 'pending_review' =
    status === 'pending_review' ? 'pending_review' : 'graded';

  const resultId = `quiz_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newResult = {
    id: resultId,
    userId: user.id,
    lessonId: numericLessonId,
    score: officialScore,
    maxScore: 10,
    correctCount,
    totalQuestions,
    ...(safeDuration !== undefined ? { durationSeconds: safeDuration } : {}),
    status: gradingStatus,
    ...(trimmedSubId ? { clientSubmissionId: trimmedSubId } : {}),
    recognitionScore,
    understandingScore,
    applicationScore,
    answers: gradedAnswers,
    createdAt: new Date().toISOString(),
  };

  db.quizResults.push(newResult);

  // Update Student Gamification and Progress only when graded
  if (gradingStatus === 'graded') {
    user.completedLessons = user.completedLessons || [];
    const isFirstCompletion = !user.completedLessons.includes(numericLessonId);

    if (isFirstCompletion) {
      user.completedLessons.push(numericLessonId);
      user.xp = (user.xp || 0) + 100;
    }

    if (officialScore >= 8) {
      user.xp = (user.xp || 0) + 50;
    }

    user.level = Math.floor((user.xp || 0) / 150) + 1;

    if (!user.streak || user.streak === 0) {
      user.streak = 1;
    }

    const gradedUserResults = db.quizResults.filter(
      (qr) => qr.userId === user.id && qr.status !== 'pending_review'
    );
    if (gradedUserResults.length > 0) {
      const totalScore = gradedUserResults.reduce((acc, cur) => acc + cur.score, 0);
      user.averageScore = Number((totalScore / gradedUserResults.length).toFixed(1));
    }
  }

  user.avatarConfig = normalizeUserAvatarData(user);
  saveDatabase(db);

  const leaderboard = buildLeaderboardPayload(db, {
    examKey: `lesson_quiz:${numericLessonId}`,
    viewerId: user.id,
  });

  res.json({
    result: newResult,
    user: {
      xp: user.xp,
      level: user.level,
      streak: user.streak,
      badges: user.badges,
      completedLessons: user.completedLessons,
      averageScore: user.averageScore,
      avatarConfig: user.avatarConfig,
    },
    leaderboard,
  });
});

// 9b. Teacher Visibility & Ranking Settings
app.get('/api/teacher-settings', (req, res) => {
  const db = getDatabase();
  res.json({ settings: getEffectiveTeacherSettings(db) });
});

app.put('/api/teacher-settings', (req, res) => {
  const { adminUserId, settings } = req.body;
  if (!adminUserId || !settings || typeof settings !== 'object') {
    return res.status(400).json({ error: 'Thiếu thông tin cập nhật cài đặt giáo viên.' });
  }

  const db = getDatabase();
  const caller = db.users.find((u) => u.id === String(adminUserId));
  if (!caller || caller.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên/quản trị viên mới có quyền thay đổi cài đặt này.' });
  }

  const current = getEffectiveTeacherSettings(db);
  const updated: TeacherSettings = {
    showLeaderboardToStudents:
      typeof settings.showLeaderboardToStudents === 'boolean'
        ? settings.showLeaderboardToStudents
        : current.showLeaderboardToStudents,
    showAnswersAfterSubmit:
      typeof settings.showAnswersAfterSubmit === 'boolean'
        ? settings.showAnswersAfterSubmit
        : current.showAnswersAfterSubmit,
    rankingPolicy:
      settings.rankingPolicy === 'latest' || settings.rankingPolicy === 'best'
        ? settings.rankingPolicy
        : current.rankingPolicy,
    leaderboardScope:
      settings.leaderboardScope === 'all' || settings.leaderboardScope === 'class'
        ? settings.leaderboardScope
        : current.leaderboardScope,
    updatedAt: new Date().toISOString(),
  };

  db.teacherSettings = updated;
  saveDatabase(db);
  res.json({ settings: updated });
});

// 9c. Scoped Exam Leaderboard & Honor Board
app.get('/api/leaderboard', (req, res) => {
  const examKey = String(req.query.examKey || '').trim();
  const viewerId = req.query.viewerId ? String(req.query.viewerId).trim() : undefined;
  const requestedClass = req.query.className ? String(req.query.className).trim() : undefined;

  if (!examKey) {
    return res.status(400).json({ error: 'Thiếu mã bài kiểm tra (examKey).' });
  }

  const db = getDatabase();
  const payload = buildLeaderboardPayload(db, {
    examKey,
    viewerId,
    requestedClass,
  });

  res.json(payload);
});

// 10. Get Quiz Results of User
app.get('/api/quiz-results/user/:userId', (req, res) => {
  const db = getDatabase();
  const results = db.quizResults.filter((qr) => qr.userId === req.params.userId);
  res.json({ results });
});

// 10b. Get Experiment Self-Study Progress of User
app.get('/api/experiment-progress/user/:userId', (req, res) => {
  const db = getDatabase();
  const progress = db.experimentProgress?.[req.params.userId] || {};
  res.json({ progress });
});

// 10c. Save Experiment Card Progress for User
app.put('/api/experiment-progress', (req, res) => {
  const { userId, cardId, data } = req.body;
  if (!userId || !cardId || !data) {
    return res.status(400).json({ error: 'Thiếu thông tin lưu tiến độ thí nghiệm.' });
  }

  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'Không tìm thấy tài khoản học sinh.' });
  }

  if (!db.experimentProgress) {
    db.experimentProgress = {};
  }
  if (!db.experimentProgress[userId]) {
    db.experimentProgress[userId] = {};
  }

  db.experimentProgress[userId][String(cardId)] = {
    cardId: String(cardId),
    prediction: String(data.prediction || ''),
    observation: String(data.observation || ''),
    ...(data.tableObservation ? { tableObservation: data.tableObservation } : {}),
    hasCompared: Boolean(data.hasCompared),
    revisionNote: String(data.revisionNote || ''),
    isCompleted: Boolean(data.isCompleted),
    updatedAt: data.updatedAt || new Date().toISOString(),
  };

  saveDatabase(db);
  res.json({ progress: db.experimentProgress[userId][String(cardId)] });
});

// 10d. Alkane Practice Exam: Get state per student
app.get('/api/alkane-practice/state/:userId', (req, res) => {
  const { userId } = req.params;
  const db = getDatabase();
  const activeSession = db.alkaneActiveSessions?.[userId] || null;
  const attempts = (db.alkaneAttempts || [])
    .filter((a) => a.userId === userId)
    .sort((a, b) => Date.parse(b.submittedAt || '') - Date.parse(a.submittedAt || ''));
  const savedWrongCodes = db.alkaneSavedWrong?.[userId] || [];
  res.json({ activeSession, attempts, savedWrongCodes });
});

// 10e. Alkane Practice Exam: Save or clear active session per student
app.put('/api/alkane-practice/active/:userId', (req, res) => {
  const { userId } = req.params;
  const { activeSession } = req.body;
  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'Không tìm thấy tài khoản học sinh.' });
  }
  if (!db.alkaneActiveSessions) db.alkaneActiveSessions = {};
  db.alkaneActiveSessions[userId] = activeSession || null;
  saveDatabase(db);
  res.json({ activeSession: db.alkaneActiveSessions[userId] });
});

// 10f. Alkane Practice Exam: Server-Authoritative Grading & Submit attempt
app.post('/api/alkane-practice/attempts', (req, res) => {
  const { session, autoSubmitted, clientSubmissionId, attempt } = req.body;
  const userId = session?.userId || attempt?.userId;

  if (!userId || (!session && (!attempt || !attempt.id))) {
    return res.status(400).json({ error: 'Thiếu dữ liệu bài làm để chấm điểm.' });
  }

  const db = getDatabase();
  const user = db.users.find((u) => u.id === String(userId));
  if (!user) {
    return res.status(404).json({ error: 'Không tìm thấy tài khoản học sinh.' });
  }

  if (!db.alkaneAttempts) db.alkaneAttempts = [];
  const trimmedSubId =
    typeof clientSubmissionId === 'string' && clientSubmissionId.trim().length > 0
      ? clientSubmissionId.trim()
      : session?.sessionId
      ? String(session.sessionId)
      : undefined;

  // Idempotency check so double-clicks or retries never create duplicate records
  if (trimmedSubId) {
    const existing = db.alkaneAttempts.find(
      (a) => a.userId === user.id && a.clientSubmissionId === trimmedSubId
    );
    if (existing) {
      const examKey = existing.examMode === 'custom' ? 'alkane_exam:custom' : 'alkane_exam:default';
      const leaderboard = buildLeaderboardPayload(db, {
        examKey,
        viewerId: user.id,
      });
      return res.json({ attempt: existing, leaderboard, duplicate: true });
    }
  }

  // Server-authoritative grading whenever session answers are submitted
  let gradedAttempt: any;
  if (session) {
    const serverGraded = gradeAlkaneExam(session, Boolean(autoSubmitted), Date.now());
    gradedAttempt = {
      ...serverGraded,
      status: 'graded' as const,
      ...(trimmedSubId ? { clientSubmissionId: trimmedSubId } : {}),
    };
  } else {
    // Re-grade even legacy payloads if part codes and answers are provided
    if (attempt.partICodes && attempt.partIICodes && attempt.partIIICodes && attempt.answers) {
      const reconstructedSession = {
        sessionId: trimmedSubId || attempt.id,
        userId: user.id,
        examMode: attempt.examMode === 'custom' ? ('custom' as const) : ('default' as const),
        examTitle: attempt.examTitle || ALKANE_EXAM_TITLE,
        partICodes: attempt.partICodes,
        partIICodes: attempt.partIICodes,
        partIIICodes: attempt.partIIICodes,
        answers: attempt.answers,
        flaggedCodes: [],
        currentFlatIndex: 0,
        startedAt: attempt.submittedAt
          ? new Date(Date.parse(attempt.submittedAt) - (Number(attempt.durationSeconds) || 0) * 1000).toISOString()
          : new Date().toISOString(),
        endTimeMs: Date.now(),
      };
      const serverGraded = gradeAlkaneExam(
        reconstructedSession,
        Boolean(attempt.autoSubmitted),
        Date.now()
      );
      gradedAttempt = {
        ...serverGraded,
        status: 'graded' as const,
        ...(trimmedSubId ? { clientSubmissionId: trimmedSubId } : {}),
      };
    } else {
      return res.status(400).json({ error: 'Dữ liệu câu trả lời không hợp lệ để chấm trên máy chủ.' });
    }
  }

  db.alkaneAttempts.unshift(gradedAttempt);
  if (!db.alkaneActiveSessions) db.alkaneActiveSessions = {};
  db.alkaneActiveSessions[user.id] = null;
  saveDatabase(db);

  const examKey = gradedAttempt.examMode === 'custom' ? 'alkane_exam:custom' : 'alkane_exam:default';
  const leaderboard = buildLeaderboardPayload(db, {
    examKey,
    viewerId: user.id,
  });

  res.status(201).json({ attempt: gradedAttempt, leaderboard });
});

// 10g. Alkane Practice Exam: Update saved wrong question codes per student
app.put('/api/alkane-practice/saved-wrong/:userId', (req, res) => {
  const { userId } = req.params;
  const { savedWrongCodes } = req.body;
  if (!Array.isArray(savedWrongCodes)) {
    return res.status(400).json({ error: 'Danh sách câu hỏi không hợp lệ.' });
  }
  const db = getDatabase();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'Không tìm thấy tài khoản học sinh.' });
  }
  if (!db.alkaneSavedWrong) db.alkaneSavedWrong = {};
  db.alkaneSavedWrong[userId] = Array.from(new Set(savedWrongCodes.map(String)));
  saveDatabase(db);
  res.json({ savedWrongCodes: db.alkaneSavedWrong[userId] });
});

// 11. Admin Overview Stats
app.get('/api/stats', (req, res) => {
  const db = getDatabase();
  const students = db.users.filter((u) => u.role === 'student');
  const totalStudents = students.length;
  const activeStudents = students.filter((u) => u.status === 'active').length;

  const totalCompletedLessons = students.reduce((acc, u) => acc + (u.completedLessons?.length || 0), 0);
  const totalXP = students.reduce((acc, u) => acc + (u.xp || 0), 0);

  const allScores = db.quizResults.map((qr) => qr.score);
  const averageSystemScore = allScores.length > 0 ? Number((allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1)) : null;

  // Breakdown by lesson (all 25 lessons)
  const lessonStats: Record<number, { attempts: number; avgScore: number }> = {};
  Array.from({ length: 25 }, (_, i) => i + 1).forEach((lid) => {
    const lResults = db.quizResults.filter((qr) => qr.lessonId === lid);
    const avg = lResults.length > 0 ? Number((lResults.reduce((a, b) => a + b.score, 0) / lResults.length).toFixed(1)) : 0;
    lessonStats[lid] = {
      attempts: lResults.length,
      avgScore: avg,
    };
  });

  res.json({
    totalStudents,
    activeStudents,
    totalCompletedLessons,
    totalXP,
    averageSystemScore,
    totalQuizAttempts: db.quizResults.length,
    lessonStats,
  });
});

// ================= DIAGNOSTIC INITIAL KNOWLEDGE CHECK & LEARNING GOALS =================

// 12a. Get Diagnostic Lesson State for a Student (or Admin previewing their own)
app.get('/api/diagnostic/lesson/:lessonId/state', (req, res) => {
  const lessonId = Number(req.params.lessonId);
  const targetUserId = String(req.query.userId || '').trim();
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);

  if (!actor) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập để sử dụng Kiểm tra kiến thức ban đầu.' });
  }
  const effectiveUserId = targetUserId || actor.id;
  if (actor.role !== 'admin' && actor.id !== effectiveUserId) {
    return res.status(403).json({ error: 'Bạn không có quyền truy cập dữ liệu kiểm tra của học sinh khác.' });
  }

  const testConfig =
    db.diagnosticTests?.find((t) => t.lessonId === lessonId) || buildDefaultTestConfig(lessonId);

  const lessonQuestions = (db.diagnosticQuestions || []).filter((q) => q.lessonId === lessonId);
  const approvedPool = lessonQuestions.filter(
    (q) =>
      q.approvalStatus === 'approved' &&
      (testConfig.includeSampleQuestions || !q.isSampleData)
  );
  const availableSampleCount = lessonQuestions.filter(
    (q) => q.approvalStatus === 'approved' && q.isSampleData
  ).length;
  const availableTeacherCount = lessonQuestions.filter(
    (q) => q.approvalStatus === 'approved' && !q.isSampleData
  ).length;

  const userAttempts = (db.diagnosticAttempts || [])
    .filter((a) => a.userId === effectiveUserId && a.lessonId === lessonId)
    .sort((a, b) => a.attemptNumber - b.attemptNumber);

  const activeRaw = userAttempts.find((a) => a.status === 'in_progress') || null;
  const submittedRaw = userAttempts.filter((a) => a.status === 'submitted');

  const overallStatus = activeRaw
    ? 'in_progress'
    : submittedRaw.length > 0
    ? 'submitted'
    : 'not_started';

  const learningGoals = (db.learningGoals || [])
    .filter((g) => g.userId === effectiveUserId && g.lessonId === lessonId)
    .map(normalizeLearningGoal);

  res.json({
    lessonId,
    testConfig,
    approvedQuestionCount: approvedPool.length,
    availableSampleCount,
    availableTeacherCount,
    overallStatus,
    activeAttempt: activeRaw ? toClientAttemptView(activeRaw) : null,
    submittedAttempts: submittedRaw.map(toClientAttemptView),
    learningGoals,
  });
});

// 12b. Start (or resume) Diagnostic Attempt
app.post('/api/diagnostic/attempts/start', (req, res) => {
  const { userId, lessonId, attemptLabel } = req.body;
  const numericLessonId = Number(lessonId);
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);

  if (!actor) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập hợp lệ.' });
  }
  const targetUserId = String(userId || actor.id).trim();
  if (actor.role !== 'admin' && actor.id !== targetUserId) {
    return res.status(403).json({ error: 'Không thể tạo lượt làm bài cho tài khoản khác.' });
  }
  const targetUser = db.users.find((u) => u.id === targetUserId);
  if (!targetUser) {
    return res.status(404).json({ error: 'Không tìm thấy tài khoản học sinh.' });
  }

  db.diagnosticAttempts = db.diagnosticAttempts || [];

  // Resume existing in_progress attempt so reload or double-click never creates duplicate active attempts
  const existingActive = db.diagnosticAttempts.find(
    (a) => a.userId === targetUserId && a.lessonId === numericLessonId && a.status === 'in_progress'
  );
  if (existingActive) {
    return res.json({ attempt: toClientAttemptView(existingActive), resumed: true });
  }

  const testConfig =
    db.diagnosticTests?.find((t) => t.lessonId === numericLessonId) ||
    buildDefaultTestConfig(numericLessonId);

  const previousAttempts = db.diagnosticAttempts
    .filter((a) => a.userId === targetUserId && a.lessonId === numericLessonId)
    .sort((a, b) => a.attemptNumber - b.attemptNumber);

  const submittedCount = previousAttempts.filter((a) => a.status === 'submitted').length;
  if (submittedCount > 0 && !testConfig.allowRetake) {
    return res.status(403).json({
      error: 'Bài kiểm tra kiến thức ban đầu này hiện chưa mở chế độ làm lại.',
    });
  }

  const resolvedLabel: 'initial' | 'retake_after_feedback' | 'retest' =
    submittedCount === 0
      ? 'initial'
      : attemptLabel === 'retest'
      ? 'retest'
      : 'retake_after_feedback';

  const snapshots = selectDiagnosticSnapshots({
    allQuestions: db.diagnosticQuestions || [],
    testConfig,
    attemptLabel: resolvedLabel,
    previousAttempts,
  });

  if (snapshots.length === 0) {
    return res.status(400).json({
      error: 'Chưa có câu hỏi nào được giáo viên duyệt cho bài kiểm tra ban đầu của bài học này.',
    });
  }

  const nowIso = new Date().toISOString();
  const attemptNumber = previousAttempts.length + 1;
  const newAttempt: DiagnosticAttempt = {
    id: `diag_att_${numericLessonId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId: targetUserId,
    lessonId: numericLessonId,
    testId: testConfig.id,
    testVersion: testConfig.version,
    attemptNumber,
    attemptLabel: resolvedLabel,
    isInitialBaseline: submittedCount === 0,
    status: 'in_progress',
    startedAt: nowIso,
    updatedAt: nowIso,
    questionSnapshots: snapshots,
    answers: buildInitialAnswersMap(snapshots, nowIso),
    postActions: {
      resultOpenedAt: [],
      openedResources: [],
      taskCompletedResources: [],
      goalNavigatedAt: [],
      continuedToLessonAt: [],
    },
  };

  db.diagnosticAttempts.push(newAttempt);
  saveDatabase(db);

  res.status(201).json({ attempt: toClientAttemptView(newAttempt), resumed: false });
});

// 12c. Auto-save answers during an active Diagnostic Attempt
app.put('/api/diagnostic/attempts/:attemptId/answers', (req, res) => {
  const { attemptId } = req.params;
  const { updates } = req.body;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);

  if (!actor) {
    return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });
  }

  const attempt = (db.diagnosticAttempts || []).find((a) => a.id === attemptId);
  if (!attempt) {
    return res.status(404).json({ error: 'Không tìm thấy lượt làm bài.' });
  }
  if (actor.role !== 'admin' && actor.id !== attempt.userId) {
    return res.status(403).json({ error: 'Không có quyền cập nhật lượt làm bài của người khác.' });
  }
  if (attempt.status === 'submitted') {
    return res.status(409).json({ error: 'Lượt làm bài này đã được nộp và khóa chỉnh sửa.' });
  }

  const nowIso = new Date().toISOString();
  const list = Array.isArray(updates) ? updates : [req.body];
  const validSnapshotIds = new Set(attempt.questionSnapshots.map((s) => s.questionId));

  for (const item of list) {
    if (!item || typeof item.questionId !== 'string' || !validSnapshotIds.has(item.questionId)) {
      continue;
    }
    const qId = item.questionId;
    const snap = attempt.questionSnapshots.find((s) => s.questionId === qId);
    if (!snap) continue;

    const statusInput = String(item.responseStatus || 'unanswered') as DiagnosticResponseStatus;
    const responseStatus: DiagnosticResponseStatus =
      statusInput === 'answered' || statusInput === 'dont_know' ? statusInput : 'unanswered';

    const rawIdx = item.selectedDisplayIndex;
    const selectedDisplayIndex =
      responseStatus === 'answered' &&
      typeof rawIdx === 'number' &&
      Number.isInteger(rawIdx) &&
      rawIdx >= 0 &&
      rawIdx < snap.displayOptions.length
        ? rawIdx
        : null;

    const finalStatus: DiagnosticResponseStatus =
      responseStatus === 'answered' && selectedDisplayIndex === null ? 'unanswered' : responseStatus;

    const existing = attempt.answers[qId] || {
      questionId: qId,
      selectedDisplayIndex: null,
      selectedOriginalIndex: null,
      responseStatus: 'unanswered' as const,
      savedAt: nowIso,
      changeCount: 0,
      isCorrect: null,
    };

    const hadPreviousResponse = existing.responseStatus !== 'unanswered';
    const responseChanged =
      existing.responseStatus !== finalStatus ||
      existing.selectedDisplayIndex !== selectedDisplayIndex;

    const nextChangeCount =
      hadPreviousResponse && responseChanged ? (existing.changeCount || 0) + 1 : existing.changeCount || 0;

    const selectedOriginalIndex =
      finalStatus === 'answered' && selectedDisplayIndex !== null
        ? snap.optionOriginalIndices[selectedDisplayIndex]
        : null;

    attempt.answers[qId] = {
      questionId: qId,
      selectedDisplayIndex,
      selectedOriginalIndex,
      responseStatus: finalStatus,
      savedAt: item.savedAt && typeof item.savedAt === 'string' ? item.savedAt : nowIso,
      changeCount: nextChangeCount,
      isCorrect: null,
    };
  }

  attempt.updatedAt = nowIso;
  saveDatabase(db);

  res.json({
    savedAt: nowIso,
    attempt: toClientAttemptView(attempt),
  });
});

// 12d. Pause Diagnostic Attempt
app.post('/api/diagnostic/attempts/:attemptId/pause', (req, res) => {
  const { attemptId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });

  const attempt = (db.diagnosticAttempts || []).find((a) => a.id === attemptId);
  if (!attempt) return res.status(404).json({ error: 'Không tìm thấy lượt làm bài.' });
  if (actor.role !== 'admin' && actor.id !== attempt.userId) {
    return res.status(403).json({ error: 'Không có quyền thao tác lượt làm bài này.' });
  }

  if (attempt.status === 'in_progress') {
    const nowIso = new Date().toISOString();
    attempt.pausedAt = nowIso;
    attempt.updatedAt = nowIso;
    saveDatabase(db);
  }

  res.json({ attempt: toClientAttemptView(attempt) });
});

// 12e. Submit Diagnostic Attempt (Idempotent + Server Grading)
app.post('/api/diagnostic/attempts/:attemptId/submit', (req, res) => {
  const { attemptId } = req.params;
  const { clientSubmissionId, finalAnswers } = req.body;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });

  const attempt = (db.diagnosticAttempts || []).find((a) => a.id === attemptId);
  if (!attempt) return res.status(404).json({ error: 'Không tìm thấy lượt làm bài.' });
  if (actor.role !== 'admin' && actor.id !== attempt.userId) {
    return res.status(403).json({ error: 'Không có quyền nộp bài cho tài khoản khác.' });
  }

  // Idempotent return if already submitted (prevents double submission duplicates)
  if (attempt.status === 'submitted') {
    return res.json({
      attempt: toClientAttemptView(attempt),
      duplicate: true,
    });
  }

  const nowIso = new Date().toISOString();

  // Optional final sync of any last-second draft answers passed on submit
  if (Array.isArray(finalAnswers)) {
    const validIds = new Set(attempt.questionSnapshots.map((s) => s.questionId));
    for (const item of finalAnswers) {
      if (!item || typeof item.questionId !== 'string' || !validIds.has(item.questionId)) continue;
      const snap = attempt.questionSnapshots.find((s) => s.questionId === item.questionId);
      if (!snap) continue;
      const existing = attempt.answers[item.questionId];
      const statusInput = String(item.responseStatus || 'unanswered') as DiagnosticResponseStatus;
      const responseStatus: DiagnosticResponseStatus =
        statusInput === 'answered' || statusInput === 'dont_know' ? statusInput : 'unanswered';
      const selectedDisplayIndex =
        responseStatus === 'answered' &&
        typeof item.selectedDisplayIndex === 'number' &&
        Number.isInteger(item.selectedDisplayIndex) &&
        item.selectedDisplayIndex >= 0 &&
        item.selectedDisplayIndex < snap.displayOptions.length
          ? item.selectedDisplayIndex
          : null;
      const finalStatus: DiagnosticResponseStatus =
        responseStatus === 'answered' && selectedDisplayIndex === null ? 'unanswered' : responseStatus;

      const changed =
        existing &&
        existing.responseStatus !== 'unanswered' &&
        (existing.responseStatus !== finalStatus || existing.selectedDisplayIndex !== selectedDisplayIndex);

      attempt.answers[item.questionId] = {
        questionId: item.questionId,
        selectedDisplayIndex,
        selectedOriginalIndex:
          finalStatus === 'answered' && selectedDisplayIndex !== null
            ? snap.optionOriginalIndices[selectedDisplayIndex]
            : null,
        responseStatus: finalStatus,
        savedAt: item.savedAt || existing?.savedAt || nowIso,
        changeCount: changed ? (existing?.changeCount || 0) + 1 : existing?.changeCount || 0,
        isCorrect: null,
      };
    }
  }

  const testConfig =
    db.diagnosticTests?.find((t) => t.lessonId === attempt.lessonId) ||
    buildDefaultTestConfig(attempt.lessonId);

  const hasPreviousSubmitted = (db.diagnosticAttempts || []).some(
    (a) =>
      a.id !== attempt.id &&
      a.userId === attempt.userId &&
      a.lessonId === attempt.lessonId &&
      a.status === 'submitted'
  );

  attempt.isInitialBaseline = !hasPreviousSubmitted;
  const graded = gradeDiagnosticAttempt(attempt, testConfig);
  attempt.answers = graded.updatedAnswers;
  attempt.result = graded.result;
  attempt.status = 'submitted';
  attempt.submittedAt = nowIso;
  attempt.updatedAt = nowIso;
  if (typeof clientSubmissionId === 'string' && clientSubmissionId.trim()) {
    attempt.clientSubmissionId = clientSubmissionId.trim();
  }
  if (!attempt.postActions) {
    attempt.postActions = {
      resultOpenedAt: [nowIso],
      openedResources: [],
      taskCompletedResources: [],
      goalNavigatedAt: [],
      continuedToLessonAt: [],
    };
  } else if (attempt.postActions.resultOpenedAt.length === 0) {
    attempt.postActions.resultOpenedAt.push(nowIso);
  }

  saveDatabase(db);
  res.json({ attempt: toClientAttemptView(attempt), duplicate: false });
});

// 12f. Track Post-Result Actions (separated: opened resource vs completed task vs goal vs continue lesson)
app.post('/api/diagnostic/attempts/:attemptId/actions', (req, res) => {
  const { attemptId } = req.params;
  const { actionType, resourceId, resourceTitle } = req.body;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });

  const attempt = (db.diagnosticAttempts || []).find((a) => a.id === attemptId);
  if (!attempt) return res.status(404).json({ error: 'Không tìm thấy lượt làm bài.' });
  if (actor.role !== 'admin' && actor.id !== attempt.userId) {
    return res.status(403).json({ error: 'Không có quyền ghi nhận thao tác cho tài khoản khác.' });
  }

  const nowIso = new Date().toISOString();
  if (!attempt.postActions) {
    attempt.postActions = {
      resultOpenedAt: [],
      openedResources: [],
      taskCompletedResources: [],
      goalNavigatedAt: [],
      continuedToLessonAt: [],
    };
  }

  if (actionType === 'result_opened') {
    attempt.postActions.resultOpenedAt.push(nowIso);
  } else if (actionType === 'resource_opened' && resourceId) {
    attempt.postActions.openedResources.push({
      resourceId: String(resourceId),
      title: String(resourceTitle || resourceId),
      openedAt: nowIso,
    });
  } else if (actionType === 'resource_task_completed' && resourceId) {
    if (!attempt.postActions.taskCompletedResources.some((r) => r.resourceId === String(resourceId))) {
      attempt.postActions.taskCompletedResources.push({
        resourceId: String(resourceId),
        completedAt: nowIso,
      });
    }
  } else if (actionType === 'goal_navigated') {
    attempt.postActions.goalNavigatedAt.push(nowIso);
  } else if (actionType === 'continued_to_lesson') {
    attempt.postActions.continuedToLessonAt.push(nowIso);
  }

  saveDatabase(db);
  res.json({ postActions: attempt.postActions });
});

// Helper: get experiment card IDs belonging to a lessonId
function getExperimentCardIdsForLesson(lessonId: number): string[] {
  const hydro = HYDROCARBON_EXPERIMENTS.filter((e) => e.lessonId === lessonId).map((e) => e.id);
  const ch5 = CHAPTER5_EXPERIMENTS.filter((e) => e.lessonId === lessonId).map((e) => e.id);
  return [...hydro, ...ch5];
}

// Helper: list available verified evidence items from real student records for (userId, lessonId)
function collectAvailableEvidencesForStudentLesson(
  db: DbSchema,
  userId: string,
  lessonId: number
): AvailableGoalEvidenceOption[] {
  const options: AvailableGoalEvidenceOption[] = [];

  const quizList = (db.quizResults || [])
    .filter((qr) => qr.userId === userId && qr.lessonId === lessonId && qr.status !== 'pending_review')
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  for (const qr of quizList) {
    options.push({
      type: 'quiz_result',
      referenceId: qr.id,
      summary: `Quiz 10 câu Bài ${lessonId}: đạt ${qr.score}/10 (${qr.correctCount}/${qr.totalQuestions} câu đúng)`,
      recordedAt: qr.createdAt,
      detailLabel: `${qr.score}/10 điểm`,
    });
  }

  const diagList = (db.diagnosticAttempts || [])
    .filter((a) => a.userId === userId && a.lessonId === lessonId && a.status === 'submitted')
    .sort((a, b) => a.attemptNumber - b.attemptNumber);

  for (const att of diagList) {
    const label = att.isInitialBaseline ? 'Lượt xuất phát' : `Lượt ${att.attemptNumber}`;
    const c = att.result?.correctCount ?? 0;
    const t = att.result?.totalQuestions ?? att.questionSnapshots.length;
    options.push({
      type: 'diagnostic_attempt',
      referenceId: att.id,
      summary: `Kiểm tra ban đầu Bài ${lessonId} (${label}): đúng ${c}/${t} câu`,
      recordedAt: att.submittedAt || att.updatedAt,
      detailLabel: `${c}/${t} đúng`,
    });
  }

  const expMap = db.experimentProgress?.[userId] || {};
  const lessonCardIds = getExperimentCardIdsForLesson(lessonId);
  const matchedCards =
    lessonCardIds.length > 0
      ? lessonCardIds.filter((cid) => expMap[cid]?.isCompleted)
      : Object.keys(expMap).filter(
          (cid) => cid.startsWith(`exp-${lessonId}-`) && expMap[cid]?.isCompleted
        );

  for (const cid of matchedCards) {
    const item = expMap[cid];
    options.push({
      type: 'experiment_progress',
      referenceId: cid,
      summary: `Hoàn thành thẻ thí nghiệm ${cid} (Bài ${lessonId})`,
      recordedAt: item.updatedAt,
      detailLabel: 'Đã hoàn thành',
    });
  }

  return options;
}

// Helper: authoritative server cross-check against student's persisted quiz, diagnostic & experiment records
function evaluateGoalVerificationFromDb(
  db: DbSchema,
  goal: LearningGoalItem
): { verificationResult: LearningGoalVerification; matchedEvidences: LearningGoalEvidence[] } {
  const nowIso = new Date().toISOString();
  const matchedEvidences: LearningGoalEvidence[] = [];

  const quizList = (db.quizResults || [])
    .filter((qr) => qr.userId === goal.userId && qr.lessonId === goal.lessonId && qr.status !== 'pending_review')
    .sort((a, b) => b.score - a.score || Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const bestQuiz = quizList[0] || null;

  const diagList = (db.diagnosticAttempts || [])
    .filter((a) => a.userId === goal.userId && a.lessonId === goal.lessonId && a.status === 'submitted')
    .sort((a, b) => b.attemptNumber - a.attemptNumber);
  const latestDiag = diagList[0] || null;

  let groupBestRatio: { correct: number; total: number; pct: number } | null = null;
  if (goal.knowledgeGroupId && diagList.length > 0) {
    // Check latest diagnostic attempt (especially retakes/retests) for linked knowledgeGroupId
    for (const att of diagList) {
      const grp = att.result?.knowledgeGroupStats?.find(
        (g) => g.groupId === goal.knowledgeGroupId
      );
      if (grp && grp.total > 0) {
        const pct = Math.round((grp.correct / grp.total) * 100);
        if (!groupBestRatio || pct > groupBestRatio.pct) {
          groupBestRatio = { correct: grp.correct, total: grp.total, pct };
        }
      }
    }
  }

  const expMap = db.experimentProgress?.[goal.userId] || {};
  const lessonCardIds = getExperimentCardIdsForLesson(goal.lessonId);
  const totalCards = lessonCardIds.length;
  const completedCards = lessonCardIds.filter((cid) => expMap[cid]?.isCompleted);

  if (bestQuiz) {
    matchedEvidences.push({
      id: `sys_quiz_${bestQuiz.id}`,
      type: 'quiz_result',
      referenceId: bestQuiz.id,
      summary: `Kết quả Quiz Bài ${goal.lessonId} cao nhất: ${bestQuiz.score}/10 (${bestQuiz.correctCount}/${bestQuiz.totalQuestions} câu)`,
      recordedAt: bestQuiz.createdAt,
      verifiedBySystem: true,
    });
  }

  if (latestDiag && latestDiag.result) {
    const ratioText = groupBestRatio
      ? `nhóm "${goal.knowledgeGroupTitle || goal.knowledgeGroupId}" đạt ${groupBestRatio.correct}/${groupBestRatio.total}`
      : `tổng ${latestDiag.result.correctCount}/${latestDiag.result.totalQuestions} câu đúng`;
    matchedEvidences.push({
      id: `sys_diag_${latestDiag.id}`,
      type: 'diagnostic_attempt',
      referenceId: latestDiag.id,
      summary: `Kiểm tra ban đầu Lượt ${latestDiag.attemptNumber}: ${ratioText}`,
      recordedAt: latestDiag.submittedAt || latestDiag.updatedAt,
      verifiedBySystem: true,
    });
  }

  if (completedCards.length > 0) {
    matchedEvidences.push({
      id: `sys_exp_${goal.lessonId}_${completedCards.length}`,
      type: 'experiment_progress',
      referenceId: completedCards[0],
      summary: `Hoàn thành ${completedCards.length}/${totalCards || completedCards.length} thẻ thí nghiệm Bài ${goal.lessonId}`,
      recordedAt: expMap[completedCards[0]]?.updatedAt || nowIso,
      verifiedBySystem: true,
    });
  }

  const minQuizTarget = typeof goal.targetMinScore === 'number' && goal.targetMinScore > 0 ? goal.targetMinScore : 8;
  const criterion = goal.criterionType || (goal.knowledgeGroupId ? 'diagnostic_group' : 'quiz_score');

  let verifiedAchieved = false;
  if (criterion === 'quiz_score') {
    verifiedAchieved = Boolean(bestQuiz && bestQuiz.score >= minQuizTarget);
  } else if (criterion === 'diagnostic_group') {
    const diagMet = Boolean(groupBestRatio && groupBestRatio.pct >= 80);
    const quizMet = Boolean(bestQuiz && bestQuiz.score >= minQuizTarget);
    verifiedAchieved = diagMet || quizMet;
  } else if (criterion === 'experiment_completion') {
    verifiedAchieved =
      totalCards > 0 ? completedCards.length >= totalCards : completedCards.length > 0;
  } else {
    // self_study: requires at least one verified activity record (Quiz >= 7 OR Diag >= 80% OR completed experiment)
    const quizOk = Boolean(bestQuiz && bestQuiz.score >= 7);
    const diagOk = Boolean(
      latestDiag?.result &&
        latestDiag.result.totalQuestions > 0 &&
        latestDiag.result.correctCount / latestDiag.result.totalQuestions >= 0.8
    );
    const expOk = completedCards.length > 0;
    verifiedAchieved = quizOk || diagOk || expOk;
  }

  const parts: string[] = [];
  parts.push(bestQuiz ? `Quiz Bài ${goal.lessonId} cao nhất: ${bestQuiz.score}/10` : `Quiz Bài ${goal.lessonId}: chưa có lượt nộp`);
  if (groupBestRatio) {
    parts.push(
      `Kiểm tra kiến thức nhóm "${goal.knowledgeGroupTitle || ''}": ${groupBestRatio.correct}/${groupBestRatio.total} (${groupBestRatio.pct}%)`
    );
  } else if (latestDiag?.result) {
    parts.push(
      `Kiểm tra ban đầu gần nhất: ${latestDiag.result.correctCount}/${latestDiag.result.totalQuestions} câu đúng`
    );
  }
  if (totalCards > 0) {
    parts.push(`Thí nghiệm hoàn thành: ${completedCards.length}/${totalCards} thẻ`);
  }

  const basis = verifiedAchieved
    ? `Đối chiếu hệ thống đạt tiêu chí (${parts.join(' · ')}).`
    : `Chưa đủ minh chứng đối chiếu đạt tiêu chí (mục tiêu cần Quiz ≥ ${minQuizTarget}/10 hoặc hoàn thành kiểm chứng nhóm kiến thức/thí nghiệm). Thực tế: ${parts.join(' · ')}.`;

  return {
    verificationResult: {
      status: verifiedAchieved ? 'verified_achieved' : 'not_yet_verified',
      source: 'system_cross_check',
      basis,
      checkedAt: nowIso,
      matchedQuizScore: bestQuiz ? bestQuiz.score : null,
      matchedDiagnosticRatio: groupBestRatio
        ? `${groupBestRatio.correct}/${groupBestRatio.total}`
        : latestDiag?.result
        ? `${latestDiag.result.correctCount}/${latestDiag.result.totalQuestions}`
        : null,
      matchedExperimentRatio: totalCards > 0 ? `${completedCards.length}/${totalCards}` : null,
    },
    matchedEvidences,
  };
}

// 12g. Learning Goals CRUD + Evidences + Cross-check Verification + Version History
app.get('/api/learning-goals/user/:userId', (req, res) => {
  const { userId } = req.params;
  const lessonFilter = req.query.lessonId ? Number(req.query.lessonId) : null;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });
  if (actor.role !== 'admin' && actor.id !== userId) {
    return res.status(403).json({ error: 'Không có quyền xem mục tiêu của học sinh khác.' });
  }
  const goals = (db.learningGoals || [])
    .filter((g) => g.userId === userId && (lessonFilter === null || g.lessonId === lessonFilter))
    .map(normalizeLearningGoal)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  res.json({ goals });
});

app.get('/api/learning-goals/available-evidences/:userId/:lessonId', (req, res) => {
  const { userId, lessonId } = req.params;
  const numericLessonId = Number(lessonId);
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });
  if (actor.role !== 'admin' && actor.id !== userId) {
    return res.status(403).json({ error: 'Không có quyền truy cập minh chứng của học sinh khác.' });
  }
  const options = collectAvailableEvidencesForStudentLesson(db, userId, numericLessonId);
  res.json({ evidences: options });
});

app.post('/api/learning-goals', (req, res) => {
  const {
    userId,
    lessonId,
    attemptId,
    knowledgeGroupId,
    knowledgeGroupTitle,
    title,
    selectionReason,
    actionPlan,
    successCriteria,
    criterionType,
    targetMinScore,
    isCustom,
  } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const targetUserId = String(userId || actor.id).trim();
  if (actor.role !== 'admin' && actor.id !== targetUserId) {
    return res.status(403).json({ error: 'Không thể tạo mục tiêu cho tài khoản khác.' });
  }
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập nội dung mục tiêu học tập.' });
  }

  const numericLessonId = Number(lessonId) || 1;
  db.learningGoals = db.learningGoals || [];

  const duplicate = isDuplicateActiveGoal(db.learningGoals, {
    userId: targetUserId,
    lessonId: numericLessonId,
    title: String(title),
    knowledgeGroupId: knowledgeGroupId ? String(knowledgeGroupId) : undefined,
  });

  if (duplicate) {
    return res.status(409).json({
      error:
        'Mục tiêu này đã tồn tại trong danh sách đang thực hiện của bài học này. Em hãy điều chỉnh mục tiêu hiện có thay vì tạo trùng.',
      existingGoal: normalizeLearningGoal(duplicate),
    });
  }

  const nowIso = new Date().toISOString();
  const resolvedCriterion: LearningGoalCriterionType =
    criterionType === 'quiz_score' ||
    criterionType === 'diagnostic_group' ||
    criterionType === 'experiment_completion' ||
    criterionType === 'self_study'
      ? criterionType
      : knowledgeGroupId
      ? 'diagnostic_group'
      : 'quiz_score';

  const resolvedReason =
    selectionReason && String(selectionReason).trim()
      ? String(selectionReason).trim()
      : knowledgeGroupTitle
      ? `Cần củng cố nội dung "${knowledgeGroupTitle}" sau kiểm tra kiến thức ban đầu.`
      : 'Mục tiêu tự chọn theo nhu cầu học tập cá nhân.';

  const resolvedCriteria =
    successCriteria && String(successCriteria).trim()
      ? String(successCriteria).trim()
      : resolvedCriterion === 'experiment_completion'
      ? `Hoàn thành đầy đủ thẻ thí nghiệm thực hành của Bài ${numericLessonId}.`
      : `Đạt từ ${Number(targetMinScore) || 8}/10 điểm Quiz Bài ${numericLessonId} hoặc trả lời đúng ≥ 80% nhóm kiến thức khi đối chiếu.`;

  const newGoal: LearningGoalItem = {
    id: `goal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId: targetUserId,
    lessonId: numericLessonId,
    ...(attemptId ? { attemptId: String(attemptId) } : {}),
    ...(knowledgeGroupId ? { knowledgeGroupId: String(knowledgeGroupId) } : {}),
    ...(knowledgeGroupTitle ? { knowledgeGroupTitle: String(knowledgeGroupTitle) } : {}),
    title: String(title).trim(),
    selectionReason: resolvedReason,
    actionPlan: String(actionPlan || '').trim(),
    successCriteria: resolvedCriteria,
    criterionType: resolvedCriterion,
    targetMinScore:
      typeof targetMinScore === 'number' && Number.isFinite(targetMinScore)
        ? Math.max(1, Math.min(10, targetMinScore))
        : 8,
    status: 'selected',
    isCustom: Boolean(isCustom),
    version: 1,
    confirmedAt: nowIso,
    evidences: [],
    verificationResult: {
      status: 'unverified',
      source: 'system_cross_check',
      basis: 'Chưa đối chiếu minh chứng thực tế trên hệ thống.',
      checkedAt: nowIso,
    },
    revisionHistory: [],
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  newGoal.revisionHistory = [
    {
      version: 1,
      action: 'created',
      changedAt: nowIso,
      changedBy: actor.id,
      note: 'Khởi tạo và xác nhận mục tiêu học tập (v1)',
      snapshot: buildGoalSnapshot(newGoal),
    },
  ];

  db.learningGoals.unshift(newGoal);
  saveDatabase(db);
  res.status(201).json({ goal: normalizeLearningGoal(newGoal) });
});

app.put('/api/learning-goals/:goalId', (req, res) => {
  const { goalId } = req.params;
  const {
    title,
    selectionReason,
    actionPlan,
    successCriteria,
    criterionType,
    targetMinScore,
    status,
    stopReason,
    editNote,
    selfAssessment,
  } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const idx = (db.learningGoals || []).findIndex((g) => g.id === goalId);
  if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy mục tiêu học tập.' });
  const goal = normalizeLearningGoal(db.learningGoals![idx]);

  if (actor.role !== 'admin' && actor.id !== goal.userId) {
    return res.status(403).json({ error: 'Không có quyền sửa mục tiêu của học sinh khác.' });
  }

  const nowIso = new Date().toISOString();
  const prevStatus = goal.status;
  let contentEdited = false;

  if (title !== undefined && String(title).trim() && String(title).trim() !== goal.title) {
    const duplicate = isDuplicateActiveGoal(db.learningGoals || [], {
      userId: goal.userId,
      lessonId: goal.lessonId,
      title: String(title),
      excludeGoalId: goal.id,
    });
    if (duplicate) {
      return res.status(409).json({
        error: 'Tên mục tiêu mới bị trùng với một mục tiêu đang thực hiện khác trong cùng bài học.',
      });
    }
    goal.title = String(title).trim();
    contentEdited = true;
  }

  if (selectionReason !== undefined && String(selectionReason).trim() !== (goal.selectionReason || '')) {
    goal.selectionReason = String(selectionReason).trim();
    contentEdited = true;
  }
  if (actionPlan !== undefined && String(actionPlan).trim() !== (goal.actionPlan || '')) {
    goal.actionPlan = String(actionPlan).trim();
    contentEdited = true;
  }
  if (successCriteria !== undefined && String(successCriteria).trim() !== (goal.successCriteria || '')) {
    goal.successCriteria = String(successCriteria).trim();
    contentEdited = true;
  }
  if (
    criterionType === 'quiz_score' ||
    criterionType === 'diagnostic_group' ||
    criterionType === 'experiment_completion' ||
    criterionType === 'self_study'
  ) {
    if (criterionType !== goal.criterionType) {
      goal.criterionType = criterionType;
      contentEdited = true;
    }
  }
  if (typeof targetMinScore === 'number' && Number.isFinite(targetMinScore)) {
    const bounded = Math.max(1, Math.min(10, targetMinScore));
    if (bounded !== goal.targetMinScore) {
      goal.targetMinScore = bounded;
      contentEdited = true;
    }
  }

  if (contentEdited) {
    goal.version = (goal.version || 1) + 1;
    goal.revisionHistory = goal.revisionHistory || [];
    goal.revisionHistory.push({
      version: goal.version,
      action: 'edited',
      changedAt: nowIso,
      changedBy: actor.id,
      note:
        typeof editNote === 'string' && editNote.trim()
          ? editNote.trim()
          : `Điều chỉnh nội dung mục tiêu lên phiên bản v${goal.version}`,
      snapshot: buildGoalSnapshot(goal),
    });
  }

  if (
    status === 'selected' ||
    status === 'in_progress' ||
    status === 'achieved' ||
    status === 'stopped'
  ) {
    if (status !== prevStatus) {
      goal.status = status;
      if (status === 'achieved') {
        goal.achievedAt = goal.achievedAt || nowIso;
      } else {
        delete goal.achievedAt;
      }

      if (status === 'stopped') {
        goal.stoppedAt = nowIso;
        goal.stopReason =
          typeof stopReason === 'string' && stopReason.trim()
            ? stopReason.trim()
            : 'Học sinh dừng thực hiện mục tiêu này.';
        goal.version = (goal.version || 1) + 1;
        goal.revisionHistory = goal.revisionHistory || [];
        goal.revisionHistory.push({
          version: goal.version,
          action: 'stopped',
          changedAt: nowIso,
          changedBy: actor.id,
          note: `Dừng thực hiện: ${goal.stopReason}`,
          snapshot: buildGoalSnapshot(goal),
        });
      } else if (prevStatus === 'stopped') {
        const reopenDup = isDuplicateActiveGoal(db.learningGoals || [], {
          userId: goal.userId,
          lessonId: goal.lessonId,
          title: goal.title,
          knowledgeGroupId: goal.knowledgeGroupId,
          excludeGoalId: goal.id,
        });
        if (reopenDup) {
          return res.status(409).json({
            error:
              'Không thể mở lại vì đã có một mục tiêu đang thực hiện khác trùng nội dung trong cùng bài học.',
          });
        }
        delete goal.stoppedAt;
        delete goal.stopReason;
        goal.version = (goal.version || 1) + 1;
        goal.revisionHistory = goal.revisionHistory || [];
        goal.revisionHistory.push({
          version: goal.version,
          action: 'reopened',
          changedAt: nowIso,
          changedBy: actor.id,
          note: 'Mở lại mục tiêu để tiếp tục thực hiện',
          snapshot: buildGoalSnapshot(goal),
        });
      } else {
        goal.revisionHistory = goal.revisionHistory || [];
        goal.revisionHistory.push({
          version: goal.version || 1,
          action: 'status_changed',
          changedAt: nowIso,
          changedBy: actor.id,
          note:
            status === 'achieved'
              ? 'Học sinh tự đánh dấu đạt tiến độ mục tiêu (tách biệt với kết quả kiểm chứng)'
              : `Cập nhật trạng thái: ${status}`,
          snapshot: buildGoalSnapshot(goal),
        });
      }
    }
  }

  if (selfAssessment && typeof selfAssessment === 'object') {
    const ratingInput = selfAssessment.rating as LearningGoalSelfAssessmentRating;
    if (ratingInput === 'not_met' || ratingInput === 'partially_met' || ratingInput === 'met') {
      goal.selfAssessment = {
        rating: ratingInput,
        reflection: String(selfAssessment.reflection || '').trim(),
        assessedAt: nowIso,
      };
      goal.revisionHistory = goal.revisionHistory || [];
      goal.revisionHistory.push({
        version: goal.version || 1,
        action: 'self_assessed',
        changedAt: nowIso,
        changedBy: actor.id,
        note: `Tự đánh giá (${ratingInput})${goal.selfAssessment.reflection ? `: ${goal.selfAssessment.reflection}` : ''}`,
        snapshot: buildGoalSnapshot(goal),
      });
    }
  }

  goal.updatedAt = nowIso;
  db.learningGoals![idx] = goal;
  saveDatabase(db);
  res.json({ goal });
});

app.post('/api/learning-goals/:goalId/evidences', (req, res) => {
  const { goalId } = req.params;
  const { type, referenceId, summary } = req.body;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const idx = (db.learningGoals || []).findIndex((g) => g.id === goalId);
  if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy mục tiêu học tập.' });
  const goal = normalizeLearningGoal(db.learningGoals![idx]);

  if (actor.role !== 'admin' && actor.id !== goal.userId) {
    return res.status(403).json({ error: 'Không có quyền bổ sung minh chứng cho mục tiêu của người khác.' });
  }

  const nowIso = new Date().toISOString();
  let newEvidence: LearningGoalEvidence | null = null;

  if (type === 'quiz_result' || type === 'diagnostic_attempt' || type === 'experiment_progress') {
    if (!referenceId || !String(referenceId).trim()) {
      return res.status(400).json({ error: 'Thiếu mã minh chứng hệ thống.' });
    }
    const available = collectAvailableEvidencesForStudentLesson(db, goal.userId, goal.lessonId);
    const matched = available.find(
      (opt) => opt.type === type && opt.referenceId === String(referenceId).trim()
    );
    if (!matched) {
      return res.status(403).json({
        error: 'Không tìm thấy minh chứng hợp lệ thuộc tài khoản của học sinh cho bài học này.',
      });
    }
    newEvidence = {
      id: `ev_${type}_${matched.referenceId}`,
      type,
      referenceId: matched.referenceId,
      summary: matched.summary,
      recordedAt: matched.recordedAt,
      verifiedBySystem: true,
    };
  } else {
    if (!summary || !String(summary).trim()) {
      return res.status(400).json({ error: 'Vui lòng nhập nội dung minh chứng tự ghi.' });
    }
    newEvidence = {
      id: `ev_note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'self_note',
      summary: String(summary).trim(),
      recordedAt: nowIso,
      verifiedBySystem: false,
    };
  }

  goal.evidences = goal.evidences || [];
  if (
    newEvidence.referenceId &&
    goal.evidences.some(
      (ev) => ev.type === newEvidence!.type && ev.referenceId === newEvidence!.referenceId
    )
  ) {
    return res.status(409).json({ error: 'Minh chứng này đã được đính kèm vào mục tiêu.' });
  }

  goal.evidences.unshift(newEvidence);
  goal.revisionHistory = goal.revisionHistory || [];
  goal.revisionHistory.push({
    version: goal.version || 1,
    action: 'evidence_added',
    changedAt: nowIso,
    changedBy: actor.id,
    note: `Thêm minh chứng (${newEvidence.verifiedBySystem ? 'dữ liệu hệ thống' : 'học sinh tự ghi'}): ${newEvidence.summary}`,
    snapshot: buildGoalSnapshot(goal),
  });
  goal.updatedAt = nowIso;

  db.learningGoals![idx] = goal;
  saveDatabase(db);
  res.status(201).json({ goal, evidence: newEvidence });
});

app.post('/api/learning-goals/:goalId/verify', (req, res) => {
  const { goalId } = req.params;
  const { mode, teacherStatus, teacherNote } = req.body || {};
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const idx = (db.learningGoals || []).findIndex((g) => g.id === goalId);
  if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy mục tiêu học tập.' });
  const goal = normalizeLearningGoal(db.learningGoals![idx]);

  if (actor.role !== 'admin' && actor.id !== goal.userId) {
    return res.status(403).json({ error: 'Không có quyền đối chiếu mục tiêu của học sinh khác.' });
  }

  const nowIso = new Date().toISOString();

  if (mode === 'teacher_verification') {
    if (actor.role !== 'admin') {
      return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền xác nhận kiểm chứng thủ công.' });
    }
    const statusVal =
      teacherStatus === 'verified_achieved' ? 'verified_achieved' : 'not_yet_verified';
    goal.verificationResult = {
      status: statusVal,
      source: 'teacher_verification',
      basis:
        typeof teacherNote === 'string' && teacherNote.trim()
          ? `Giáo viên xác nhận: ${teacherNote.trim()}`
          : statusVal === 'verified_achieved'
          ? 'Giáo viên đã kiểm tra minh chứng và xác nhận đạt mục tiêu.'
          : 'Giáo viên xác nhận minh chứng hiện tại chưa đạt tiêu chí.',
      checkedAt: nowIso,
      checkedByUserId: actor.id,
      checkedByName: actor.fullName,
    };
  } else {
    // Authoritative system cross-check
    const evalRes = evaluateGoalVerificationFromDb(db, goal);
    goal.verificationResult = evalRes.verificationResult;
    goal.evidences = goal.evidences || [];
    for (const sysEv of evalRes.matchedEvidences) {
      if (
        !goal.evidences.some(
          (ev) => ev.type === sysEv.type && ev.referenceId === sysEv.referenceId
        )
      ) {
        goal.evidences.push(sysEv);
      }
    }
  }

  goal.revisionHistory = goal.revisionHistory || [];
  goal.revisionHistory.push({
    version: goal.version || 1,
    action: 'verified',
    changedAt: nowIso,
    changedBy: actor.id,
    note: goal.verificationResult.basis,
    snapshot: buildGoalSnapshot(goal),
  });
  goal.updatedAt = nowIso;

  db.learningGoals![idx] = goal;
  saveDatabase(db);
  res.json({ goal });
});

app.delete('/api/learning-goals/:goalId', (req, res) => {
  const { goalId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const idx = (db.learningGoals || []).findIndex((g) => g.id === goalId);
  if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy mục tiêu học tập.' });
  const goal = normalizeLearningGoal(db.learningGoals![idx]);
  if (actor.role !== 'admin' && actor.id !== goal.userId) {
    return res.status(403).json({ error: 'Không có quyền xóa mục tiêu của người khác.' });
  }

  // Preserve confirmed goal history for students once revisions/evidences/verifications exist
  const hasCommittedHistory =
    (goal.revisionHistory && goal.revisionHistory.length > 1) ||
    (goal.evidences && goal.evidences.length > 0) ||
    Boolean(goal.selfAssessment) ||
    (goal.verificationResult && goal.verificationResult.status !== 'unverified') ||
    goal.status === 'stopped';

  if (actor.role !== 'admin' && hasCommittedHistory) {
    return res.status(409).json({
      error:
        'Mục tiêu đã xác nhận có lịch sử điều chỉnh hoặc minh chứng không thể xóa mất dấu vết. Em hãy dùng nút "Dừng thực hiện" để lưu lại lịch sử.',
    });
  }

  db.learningGoals!.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// 12h. Teacher Admin: Question Bank & Test Configs
app.get('/api/diagnostic/admin/bank', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền truy cập ngân hàng câu hỏi.' });
  }

  const lessonFilter = req.query.lessonId ? Number(req.query.lessonId) : null;
  const tests = (db.diagnosticTests || []).filter((t) =>
    lessonFilter ? t.lessonId === lessonFilter : true
  );
  const questions = (db.diagnosticQuestions || []).filter((q) =>
    lessonFilter ? q.lessonId === lessonFilter : true
  );

  res.json({ tests, questions });
});

app.put('/api/diagnostic/admin/tests/:lessonId', (req, res) => {
  const lessonId = Number(req.params.lessonId);
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền cấu hình bài kiểm tra.' });
  }

  db.diagnosticTests = db.diagnosticTests || getAllDefaultTestConfigs();
  let test = db.diagnosticTests.find((t) => t.lessonId === lessonId);
  if (!test) {
    test = buildDefaultTestConfig(lessonId);
    db.diagnosticTests.push(test);
  }

  const { title, purpose, questionCount, estimatedMinutes, allowRetake, includeSampleQuestions, classificationRule } =
    req.body;

  if (typeof title === 'string' && title.trim()) test.title = title.trim();
  if (typeof purpose === 'string' && purpose.trim()) test.purpose = purpose.trim();
  if (typeof questionCount === 'number' && Number.isFinite(questionCount)) {
    test.questionCount = Math.max(1, Math.min(20, Math.round(questionCount)));
  }
  if (typeof estimatedMinutes === 'number' && Number.isFinite(estimatedMinutes)) {
    test.estimatedMinutes = Math.max(1, Math.min(45, Math.round(estimatedMinutes)));
  }
  if (typeof allowRetake === 'boolean') test.allowRetake = allowRetake;
  if (typeof includeSampleQuestions === 'boolean') test.includeSampleQuestions = includeSampleQuestions;
  if (classificationRule && typeof classificationRule === 'object') {
    test.classificationRule = {
      enabled: Boolean(classificationRule.enabled),
      labelHigh: String(classificationRule.labelHigh || 'Vững kiến thức nền ở bộ câu hỏi này'),
      minPercentHigh: Number(classificationRule.minPercentHigh ?? 80),
      labelMid: String(classificationRule.labelMid || 'Đáp ứng mức cơ bản, cần củng cố thêm'),
      minPercentMid: Number(classificationRule.minPercentMid ?? 50),
      labelSupport: String(classificationRule.labelSupport || 'Cần ưu tiên ôn lại kiến thức nền'),
      basisNote: String(
        classificationRule.basisNote ||
          'Chỉ căn cứ trên tỉ lệ trả lời đúng các câu hỏi trong lượt kiểm tra này.'
      ),
    };
  }

  test.version = (test.version || 1) + 1;
  test.updatedAt = new Date().toISOString();
  test.updatedBy = actor.id;

  saveDatabase(db);
  res.json({ test });
});

app.post('/api/diagnostic/admin/questions', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền tạo câu hỏi.' });
  }

  const {
    lessonId,
    questionKind,
    knowledgeGroupId,
    knowledgeGroupTitle,
    content,
    options,
    correctAnswer,
    explanation,
    remedialResources,
    approvalStatus,
  } = req.body;

  if (
    !lessonId ||
    !content ||
    !Array.isArray(options) ||
    options.length < 2 ||
    typeof correctAnswer !== 'number'
  ) {
    return res.status(400).json({ error: 'Thiếu nội dung câu hỏi, phương án hoặc đáp án đúng.' });
  }

  const nowIso = new Date().toISOString();
  const newQuestion: DiagnosticQuestion = {
    id: `diag-custom-l${Number(lessonId)}-${Date.now().toString(36)}`,
    version: 1,
    lessonId: Number(lessonId),
    questionKind: questionKind === 'probe' ? 'probe' : 'foundation',
    knowledgeGroupId: String(knowledgeGroupId || `group-${Date.now().toString(36)}`).trim(),
    knowledgeGroupTitle: String(knowledgeGroupTitle || 'Kiến thức nền trọng tâm').trim(),
    content: String(content).trim(),
    options: options.map((o: any) => String(o).trim()).filter(Boolean),
    correctAnswer: Math.max(0, Math.min(options.length - 1, Math.round(correctAnswer))),
    explanation: String(explanation || '').trim(),
    remedialResources: Array.isArray(remedialResources) ? remedialResources : [],
    approvalStatus:
      approvalStatus === 'approved' || approvalStatus === 'archived' ? approvalStatus : 'draft',
    isSampleData: false,
    createdBy: actor.id,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  db.diagnosticQuestions = db.diagnosticQuestions || [];
  db.diagnosticQuestions.unshift(newQuestion);
  saveDatabase(db);
  res.status(201).json({ question: newQuestion });
});

app.put('/api/diagnostic/admin/questions/:questionId', (req, res) => {
  const { questionId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền chỉnh sửa câu hỏi.' });
  }

  const q = (db.diagnosticQuestions || []).find((item) => item.id === questionId);
  if (!q) return res.status(404).json({ error: 'Không tìm thấy câu hỏi.' });

  const {
    questionKind,
    knowledgeGroupId,
    knowledgeGroupTitle,
    content,
    options,
    correctAnswer,
    explanation,
    remedialResources,
    approvalStatus,
  } = req.body;

  const wasUsedInAttempts = (db.diagnosticAttempts || []).some((att) =>
    att.questionSnapshots.some((s) => s.questionId === questionId)
  );

  if (questionKind === 'foundation' || questionKind === 'probe') q.questionKind = questionKind;
  if (typeof knowledgeGroupId === 'string' && knowledgeGroupId.trim()) {
    q.knowledgeGroupId = knowledgeGroupId.trim();
  }
  if (typeof knowledgeGroupTitle === 'string' && knowledgeGroupTitle.trim()) {
    q.knowledgeGroupTitle = knowledgeGroupTitle.trim();
  }
  if (typeof content === 'string' && content.trim()) q.content = content.trim();
  if (Array.isArray(options) && options.length >= 2) {
    q.options = options.map((o: any) => String(o).trim()).filter(Boolean);
  }
  if (typeof correctAnswer === 'number') {
    q.correctAnswer = Math.max(0, Math.min(q.options.length - 1, Math.round(correctAnswer)));
  }
  if (typeof explanation === 'string') q.explanation = explanation.trim();
  if (Array.isArray(remedialResources)) q.remedialResources = remedialResources;
  if (approvalStatus === 'approved' || approvalStatus === 'draft' || approvalStatus === 'archived') {
    q.approvalStatus = approvalStatus;
  }

  if (wasUsedInAttempts) {
    q.version = (q.version || 1) + 1;
  }
  q.updatedAt = new Date().toISOString();
  saveDatabase(db);
  res.json({ question: q });
});

app.patch('/api/diagnostic/admin/questions/:questionId/approval', (req, res) => {
  const { questionId } = req.params;
  const { approvalStatus } = req.body;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền duyệt câu hỏi.' });
  }

  const q = (db.diagnosticQuestions || []).find((item) => item.id === questionId);
  if (!q) return res.status(404).json({ error: 'Không tìm thấy câu hỏi.' });

  if (approvalStatus !== 'approved' && approvalStatus !== 'draft' && approvalStatus !== 'archived') {
    return res.status(400).json({ error: 'Trạng thái duyệt không hợp lệ.' });
  }

  q.approvalStatus = approvalStatus;
  q.updatedAt = new Date().toISOString();
  saveDatabase(db);
  res.json({ question: q });
});

// 12i. Teacher Admin: Tracking Students, Attempts & Difficulty Analytics
app.get('/api/diagnostic/admin/tracking', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền xem thống kê lớp.' });
  }

  const classFilter = req.query.className ? String(req.query.className).trim() : 'ALL';
  const lessonFilter = req.query.lessonId ? Number(req.query.lessonId) : null;
  const statusFilter = req.query.status ? String(req.query.status).trim() : 'ALL';

  const scopedStudents = db.users.filter(
    (u) =>
      u.role === 'student' &&
      isStudentInTeacherScope(actor, u) &&
      (classFilter === 'ALL' || (u.className || '') === classFilter)
  );
  const scopedStudentMap = new Map(scopedStudents.map((s) => [s.id, s]));

  const allAttempts = (db.diagnosticAttempts || []).filter(
    (a) =>
      scopedStudentMap.has(a.userId) &&
      (lessonFilter === null || a.lessonId === lessonFilter)
  );

  // Build per-student status rows (for selected lesson if lessonFilter set, else summary across lessons)
  const studentRows = scopedStudents
    .map((student) => {
      const studentAttempts = allAttempts
        .filter((a) => a.userId === student.id)
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

      const hasInProgress = studentAttempts.some((a) => a.status === 'in_progress');
      const hasSubmitted = studentAttempts.some((a) => a.status === 'submitted');
      const status: 'not_started' | 'in_progress' | 'submitted' = hasInProgress
        ? 'in_progress'
        : hasSubmitted
        ? 'submitted'
        : 'not_started';

      const studentGoals = (db.learningGoals || []).filter(
        (g) => g.userId === student.id && (lessonFilter === null || g.lessonId === lessonFilter)
      );

      return {
        student: {
          id: student.id,
          username: student.username,
          fullName: student.fullName,
          className: student.className || '',
          schoolName: student.schoolName || '',
        },
        status,
        attemptsCount: studentAttempts.length,
        submittedCount: studentAttempts.filter((a) => a.status === 'submitted').length,
        attempts: studentAttempts.map((a) => ({
          id: a.id,
          lessonId: a.lessonId,
          testId: a.testId,
          testVersion: a.testVersion,
          attemptNumber: a.attemptNumber,
          attemptLabel: a.attemptLabel,
          isInitialBaseline: a.isInitialBaseline,
          status: a.status,
          startedAt: a.startedAt,
          updatedAt: a.updatedAt,
          submittedAt: a.submittedAt,
          result: a.result || null,
          postActions: a.postActions,
        })),
        goalsCount: studentGoals.length,
        achievedGoalsCount: studentGoals.filter((g) => g.status === 'achieved').length,
        verifiedGoalsCount: studentGoals.filter(
          (g) => g.verificationResult?.status === 'verified_achieved'
        ).length,
      };
    })
    .filter((row) => (statusFilter === 'ALL' ? true : row.status === statusFilter));

  // Compute Question & Knowledge Group difficulty statistics from submitted attempts
  const submittedAttempts = allAttempts.filter((a) => a.status === 'submitted');
  const questionStatsMap = new Map<
    string,
    {
      questionId: string;
      lessonId: number;
      content: string;
      knowledgeGroupTitle: string;
      totalAttempts: number;
      correctCount: number;
      wrongCount: number;
      dontKnowCount: number;
      unansweredCount: number;
      totalChanges: number;
    }
  >();

  const groupStatsMap = new Map<
    string,
    {
      groupId: string;
      groupTitle: string;
      lessonId: number;
      totalResponses: number;
      correctCount: number;
      wrongCount: number;
      dontKnowCount: number;
      unansweredCount: number;
    }
  >();

  for (const att of submittedAttempts) {
    for (const snap of att.questionSnapshots) {
      const ans = att.answers?.[snap.questionId];
      const qStat = questionStatsMap.get(snap.questionId) || {
        questionId: snap.questionId,
        lessonId: snap.lessonId,
        content: snap.content,
        knowledgeGroupTitle: snap.knowledgeGroupTitle,
        totalAttempts: 0,
        correctCount: 0,
        wrongCount: 0,
        dontKnowCount: 0,
        unansweredCount: 0,
        totalChanges: 0,
      };

      const gKey = `${snap.lessonId}:${snap.knowledgeGroupId}`;
      const gStat = groupStatsMap.get(gKey) || {
        groupId: snap.knowledgeGroupId,
        groupTitle: snap.knowledgeGroupTitle,
        lessonId: snap.lessonId,
        totalResponses: 0,
        correctCount: 0,
        wrongCount: 0,
        dontKnowCount: 0,
        unansweredCount: 0,
      };

      qStat.totalAttempts++;
      qStat.totalChanges += ans?.changeCount || 0;
      gStat.totalResponses++;

      if (ans?.responseStatus === 'answered' && ans.isCorrect) {
        qStat.correctCount++;
        gStat.correctCount++;
      } else if (ans?.responseStatus === 'dont_know') {
        qStat.dontKnowCount++;
        gStat.dontKnowCount++;
      } else if (ans?.responseStatus === 'unanswered' || !ans) {
        qStat.unansweredCount++;
        gStat.unansweredCount++;
      } else {
        qStat.wrongCount++;
        gStat.wrongCount++;
      }

      questionStatsMap.set(snap.questionId, qStat);
      groupStatsMap.set(gKey, gStat);
    }
  }

  const difficultQuestions = Array.from(questionStatsMap.values()).sort((a, b) => {
    const rateA = a.totalAttempts > 0 ? (a.wrongCount + a.dontKnowCount) / a.totalAttempts : 0;
    const rateB = b.totalAttempts > 0 ? (b.wrongCount + b.dontKnowCount) / b.totalAttempts : 0;
    return rateB - rateA;
  });

  const difficultKnowledgeGroups = Array.from(groupStatsMap.values()).sort((a, b) => {
    const rateA = a.totalResponses > 0 ? (a.wrongCount + a.dontKnowCount) / a.totalResponses : 0;
    const rateB = b.totalResponses > 0 ? (b.wrongCount + b.dontKnowCount) / b.totalResponses : 0;
    return rateB - rateA;
  });

  const availableClasses = Array.from(
    new Set(
      db.users
        .filter((u) => u.role === 'student' && isStudentInTeacherScope(actor, u) && u.className)
        .map((u) => u.className as string)
    )
  ).sort((a, b) => a.localeCompare(b, 'vi'));

  res.json({
    availableClasses,
    assignedClasses: actor.assignedClasses || [],
    studentRows,
    difficultQuestions,
    difficultKnowledgeGroups,
    totals: {
      students: scopedStudents.length,
      submittedAttempts: submittedAttempts.length,
      inProgressAttempts: allAttempts.filter((a) => a.status === 'in_progress').length,
    },
  });
});

// 12j. Teacher Admin: Inspect single full attempt detail
app.get('/api/diagnostic/admin/attempts/:attemptId', (req, res) => {
  const { attemptId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền xem chi tiết bài làm học sinh.' });
  }

  const attempt = (db.diagnosticAttempts || []).find((a) => a.id === attemptId);
  if (!attempt) return res.status(404).json({ error: 'Không tìm thấy lượt làm bài.' });

  const student = db.users.find((u) => u.id === attempt.userId);
  if (student && !isStudentInTeacherScope(actor, student)) {
    return res.status(403).json({ error: 'Học sinh không thuộc lớp được phân quyền của giáo viên.' });
  }

  const goals = (db.learningGoals || [])
    .filter((g) => g.userId === attempt.userId && g.lessonId === attempt.lessonId)
    .map(normalizeLearningGoal);

  res.json({
    attempt: toClientAttemptView(attempt),
    student: student
      ? { id: student.id, fullName: student.fullName, className: student.className || '', username: student.username }
      : null,
    learningGoals: goals,
  });
});

// 12k. Teacher Admin: Export diagnostic research dataset (JSON rows + CSV option, supports anonymize)
app.get('/api/diagnostic/admin/export', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền xuất dữ liệu nghiên cứu.' });
  }

  const classFilter = req.query.className ? String(req.query.className).trim() : 'ALL';
  const lessonFilter = req.query.lessonId ? Number(req.query.lessonId) : null;
  const anonymizeNames = String(req.query.anonymize || 'false') === 'true';

  const scopedStudents = db.users.filter(
    (u) =>
      u.role === 'student' &&
      isStudentInTeacherScope(actor, u) &&
      (classFilter === 'ALL' || (u.className || '') === classFilter)
  );
  const usersById: Record<string, any> = {};
  for (const s of scopedStudents) {
    usersById[s.id] = s;
  }

  const attempts = (db.diagnosticAttempts || [])
    .filter((a) => Boolean(usersById[a.userId]) && (lessonFilter === null || a.lessonId === lessonFilter))
    .sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));

  const rows = buildDiagnosticExportRows({
    attempts,
    usersById,
    learningGoals: db.learningGoals || [],
    anonymizeNames,
  });

  if (String(req.query.format || 'json').toLowerCase() === 'csv') {
    const headers = rows.length > 0 ? Object.keys(rows[0]) : ['Mã học sinh'];
    const escapeCsv = (val: unknown) => {
      const s = String(val ?? '');
      if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };
    const csvLines = [
      headers.map(escapeCsv).join(','),
      ...rows.map((r) => headers.map((h) => escapeCsv((r as Record<string, unknown>)[h])).join(',')),
    ];
    const csvBody = '\uFEFF' + csvLines.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="KiemTraBanDau_${anonymizeNames ? 'AnDanh_' : ''}${new Date().toISOString().slice(0, 10)}.csv"`
    );
    return res.send(csvBody);
  }

  res.json({ rows, anonymizeNames, count: rows.length });
});

// ================= SELF-DIRECTED STUDY PLANNING ("LẬP KẾ HOẠCH TỰ HỌC") =================

const ALLOWED_STUDY_UPLOAD_MIME: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'text/plain': '.txt',
  'text/markdown': '.md',
};
const MAX_STUDY_UPLOAD_BYTES = 2.5 * 1024 * 1024; // 2.5 MB

function resolveSafeStudyUploadPath(storedDiskName: string): string | null {
  if (!storedDiskName || storedDiskName.includes('..') || storedDiskName.includes('/') || storedDiskName.includes('\\')) {
    return null;
  }
  const baseDir = path.resolve(STUDY_UPLOADS_DIR);
  const candidate = path.resolve(baseDir, path.basename(storedDiskName));
  if (!candidate.startsWith(baseDir + path.sep)) {
    return null;
  }
  return candidate;
}

function recordStudyPlanEvent(
  db: DbSchema,
  payload: Omit<StudyPlanEvent, 'id' | 'createdAt'>
) {
  db.studyPlanEvents = db.studyPlanEvents || [];
  db.studyPlanEvents.unshift({
    id: `spevt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
    ...payload,
  });
}

function collectAvailableStudyLinkSources(db: DbSchema, userId: string) {
  const sources: Array<{
    type: 'quiz_result' | 'diagnostic_attempt' | 'experiment_progress' | 'alkane_attempt' | 'saved_note' | 'existing_artifact';
    referenceId: string;
    lessonId?: number;
    title: string;
    summary: string;
    recordedAt: string;
  }> = [];

  for (const qr of db.quizResults || []) {
    if (qr.userId !== userId || qr.status === 'pending_review') continue;
    sources.push({
      type: 'quiz_result',
      referenceId: qr.id,
      lessonId: qr.lessonId,
      title: `Quiz 10 câu · ${getLessonTitleById(qr.lessonId)}`,
      summary: `Đạt ${qr.score}/10 (${qr.correctCount}/${qr.totalQuestions} câu đúng)`,
      recordedAt: qr.createdAt,
    });
  }

  for (const att of db.diagnosticAttempts || []) {
    if (att.userId !== userId || att.status !== 'submitted') continue;
    const c = att.result?.correctCount ?? 0;
    const t = att.result?.totalQuestions ?? att.questionSnapshots.length;
    sources.push({
      type: 'diagnostic_attempt',
      referenceId: att.id,
      lessonId: att.lessonId,
      title: `Kiểm tra ban đầu Lượt ${att.attemptNumber} · ${getLessonTitleById(att.lessonId)}`,
      summary: `Đúng ${c}/${t} câu (${att.isInitialBaseline ? 'Lượt xuất phát' : 'Làm lại'})`,
      recordedAt: att.submittedAt || att.updatedAt,
    });
  }

  const expMap = db.experimentProgress?.[userId] || {};
  for (const [cid, item] of Object.entries(expMap)) {
    if (!item?.isCompleted) continue;
    const allCards = [...HYDROCARBON_EXPERIMENTS, ...CHAPTER5_EXPERIMENTS];
    const meta = allCards.find((e) => e.id === cid);
    sources.push({
      type: 'experiment_progress',
      referenceId: cid,
      lessonId: meta?.lessonId,
      title: meta ? `Thí nghiệm: ${meta.title}` : `Thẻ thí nghiệm ${cid}`,
      summary: 'Đã hoàn thành đủ 4 bước quan sát & giải thích',
      recordedAt: item.updatedAt,
    });
  }

  for (const att of db.alkaneAttempts || []) {
    if (att.userId !== userId) continue;
    sources.push({
      type: 'alkane_attempt',
      referenceId: String(att.id),
      lessonId: 15,
      title: `${att.examTitle || ALKANE_EXAM_TITLE}`,
      summary: `Điểm ${att.totalScore}/10 · Thời gian ${Math.round((att.durationSeconds || 0) / 60)} phút`,
      recordedAt: String(att.submittedAt || ''),
    });
  }

  for (const note of db.studyNotes || []) {
    if (note.userId !== userId) continue;
    sources.push({
      type: 'saved_note',
      referenceId: note.id,
      lessonId: note.lessonId,
      title: `Ghi chú: ${note.title}`,
      summary: note.content.slice(0, 140),
      recordedAt: note.updatedAt,
    });
  }

  for (const art of db.studyArtifacts || []) {
    if (art.userId !== userId) continue;
    sources.push({
      type: 'existing_artifact',
      referenceId: art.id,
      lessonId: art.lessonId,
      title: `Sản phẩm đã lưu: ${art.title}`,
      summary: art.textContent ? art.textContent.slice(0, 120) : art.fileName || art.type,
      recordedAt: art.updatedAt,
    });
  }

  return sources.sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));
}

function resolveTeacherAssignmentFields(
  db: DbSchema,
  assignmentId: unknown,
  student: DbSchema['users'][number] | undefined,
  existingTask?: StudyTaskItem
): {
  teacherAssignmentId: string | null;
  teacherAssignmentTitle: string | null;
  teacherDueAt: string | null;
} {
  if (!assignmentId) {
    return { teacherAssignmentId: null, teacherAssignmentTitle: null, teacherDueAt: null };
  }
  const aid = String(assignmentId).trim();
  const found = (db.teacherAssignments || []).find((a) => a.id === aid);
  if (!found) {
    if (existingTask && existingTask.teacherAssignmentId === aid) {
      return {
        teacherAssignmentId: existingTask.teacherAssignmentId,
        teacherAssignmentTitle: existingTask.teacherAssignmentTitle || null,
        teacherDueAt: existingTask.teacherDueAt || null,
      };
    }
    return { teacherAssignmentId: null, teacherAssignmentTitle: null, teacherDueAt: null };
  }
  if (
    found.targetClass !== 'ALL' &&
    student?.className &&
    found.targetClass.trim() !== student.className.trim()
  ) {
    return { teacherAssignmentId: null, teacherAssignmentTitle: null, teacherDueAt: null };
  }
  return {
    teacherAssignmentId: found.id,
    teacherAssignmentTitle: found.title,
    teacherDueAt: found.dueAt,
  };
}

function validateConfirmedTasksAndPlan(
  planTitle: string,
  tasks: StudyTaskItem[]
): string | null {
  if (!planTitle.trim()) {
    return 'Vui lòng đặt tên cho kế hoạch học tập.';
  }
  const active = tasks.filter((t) => t.status !== 'stopped');
  if (active.length === 0) {
    return 'Kế hoạch cần có ít nhất 1 nhiệm vụ đang thực hiện trước khi xác nhận.';
  }
  for (let i = 0; i < active.length; i++) {
    const t = active[i];
    if (!t.title.trim()) return `Nhiệm vụ #${i + 1} chưa có nội dung công việc ("Em sẽ làm việc gì?").`;
    if (!t.goalId) return `Nhiệm vụ "${t.title}" chưa liên kết với mục tiêu học tập.`;
    if (!t.studyMethod.trim()) return `Nhiệm vụ "${t.title}" chưa có cách thực hiện ("Em sẽ thực hiện như thế nào?").`;
    if (!(Number(t.estimatedMinutes) > 0)) return `Nhiệm vụ "${t.title}" phải có thời gian dự kiến lớn hơn 0 phút.`;
    if (!t.scheduledDate) return `Nhiệm vụ "${t.title}" chưa chọn ngày thực hiện dự kiến.`;
    if (!t.personalDueDate) return `Nhiệm vụ "${t.title}" chưa đặt hạn hoàn thành cá nhân.`;
    if (!t.expectedProduct.trim()) return `Nhiệm vụ "${t.title}" chưa nêu sản phẩm dự kiến sau khi làm.`;
    if (t.material.mode === 'external_link' && !isValidHttpUrl(t.material.url || '')) {
      return `Nhiệm vụ "${t.title}" có liên kết ngoài không hợp lệ (chỉ chấp nhận http:// hoặc https://).`;
    }
    if (t.scheduledSession === 'specific_time' && (!t.startTime || !/^\d{2}:\d{2}$/.test(t.startTime))) {
      return `Nhiệm vụ "${t.title}" chọn theo giờ cụ thể nhưng chưa nhập giờ bắt đầu hợp lệ (HH:mm).`;
    }
  }
  return null;
}

function buildSanitizedTaskFromInput(params: {
  db: DbSchema;
  raw: any;
  planId: string;
  userId: string;
  student: DbSchema['users'][number] | undefined;
  orderIndex: number;
  existing?: StudyTaskItem;
  allowTeacherFields?: boolean;
}): StudyTaskItem {
  const { db, raw, planId, userId, student, orderIndex, existing, allowTeacherFields } = params;
  const nowIso = new Date().toISOString();
  const scheduledDate = String(raw.scheduledDate || existing?.scheduledDate || '').trim();
  const rawSession = String(raw.scheduledSession || existing?.scheduledSession || 'evening');
  const scheduledSession: StudyTaskSession =
    rawSession === 'morning' ||
    rawSession === 'afternoon' ||
    rawSession === 'evening' ||
    rawSession === 'specific_time'
      ? rawSession
      : 'evening';

  // CRITICAL: Only store explicit startTime when user explicitly chooses specific_time or inputs HH:mm; never infer from session!
  const rawStartTime =
    raw.startTime !== undefined ? raw.startTime : existing?.startTime;
  const startTime =
    scheduledSession === 'specific_time' && typeof rawStartTime === 'string' && /^\d{2}:\d{2}$/.test(rawStartTime.trim())
      ? rawStartTime.trim()
      : scheduledSession !== 'specific_time' && raw.startTime === undefined && existing?.startTime && existing.scheduledSession === 'specific_time'
      ? existing.startTime
      : typeof rawStartTime === 'string' && scheduledSession === 'specific_time' && /^\d{2}:\d{2}$/.test(rawStartTime.trim())
      ? rawStartTime.trim()
      : null;

  const personalDueDate = String(raw.personalDueDate || existing?.personalDueDate || scheduledDate || '').trim();
  const personalDueTime =
    typeof raw.personalDueTime === 'string' && /^\d{2}:\d{2}$/.test(raw.personalDueTime.trim())
      ? raw.personalDueTime.trim()
      : existing?.personalDueTime || '21:00';
  const personalDueAt = personalDueDate
    ? buildLocalIsoTimestamp(personalDueDate, personalDueTime)
    : existing?.personalDueAt || '';

  const goalId = String(raw.goalId || existing?.goalId || '').trim();
  const matchedGoal = (db.learningGoals || []).find((g) => g.id === goalId && g.userId === userId);
  const goalTitle = matchedGoal?.title || String(raw.goalTitle || existing?.goalTitle || '').trim();

  const teacherResolved = resolveTeacherAssignmentFields(
    db,
    raw.teacherAssignmentId !== undefined ? raw.teacherAssignmentId : existing?.teacherAssignmentId,
    student,
    existing
  );

  const requestedStatus = raw.status as StudyTaskStatus | undefined;
  const nextStatus: StudyTaskStatus =
    requestedStatus === 'stopped' ||
    requestedStatus === 'completed' ||
    requestedStatus === 'in_progress' ||
    requestedStatus === 'not_started'
      ? requestedStatus
      : existing?.status || 'not_started';

  const taskId =
    existing?.id ||
    (typeof raw.id === 'string' && raw.id.trim().startsWith('stask_')
      ? raw.id.trim()
      : `stask_${Date.now()}_${Math.random().toString(36).substring(2, 6)}_${orderIndex}`);

  return normalizeStudyTask({
    id: taskId,
    userId,
    planId,
    originPlanId: existing?.originPlanId || planId,
    lessonId: Number(raw.lessonId ?? matchedGoal?.lessonId ?? existing?.lessonId ?? 1),
    goalId,
    goalTitle,
    title: String(raw.title ?? existing?.title ?? '').trim(),
    material: sanitizeTaskMaterial(raw.material !== undefined ? raw.material : existing?.material),
    studyMethod: String(raw.studyMethod ?? existing?.studyMethod ?? '').trim(),
    estimatedMinutes:
      Number(raw.estimatedMinutes) > 0
        ? Math.min(600, Math.round(Number(raw.estimatedMinutes)))
        : existing?.estimatedMinutes || 20,
    scheduledDate,
    scheduledSession,
    startTime,
    personalDueDate,
    personalDueTime,
    personalDueAt,
    teacherAssignmentId: teacherResolved.teacherAssignmentId,
    teacherAssignmentTitle: teacherResolved.teacherAssignmentTitle,
    teacherDueAt: allowTeacherFields && raw.teacherDueAt ? String(raw.teacherDueAt) : teacherResolved.teacherDueAt,
    expectedProduct: String(raw.expectedProduct ?? existing?.expectedProduct ?? '').trim(),
    orderIndex,
    status: nextStatus,
    startedAt: existing?.startedAt || null,
    completedAt: existing?.completedAt || null,
    stoppedAt:
      nextStatus === 'stopped' ? existing?.stoppedAt || nowIso : null,
    stopReason:
      nextStatus === 'stopped'
        ? String(raw.stopReason || existing?.stopReason || 'Điều chỉnh kế hoạch').trim()
        : existing?.stopReason || null,
    completionConfirmedBy: existing?.completionConfirmedBy || null,
    completionConfirmedByRole: existing?.completionConfirmedByRole || null,
    difficultyNote: existing?.difficultyNote || null,
    actualMinutes: existing?.actualMinutes ?? null,
    activeSessionSeconds: existing?.activeSessionSeconds ?? null,
    artifactIds: existing?.artifactIds || [],
    teacherNote: existing?.teacherNote || null,
    teacherReviewedAt: existing?.teacherReviewedAt || null,
    teacherReviewedBy: existing?.teacherReviewedBy || null,
    planHistory: existing?.planHistory || [],
    version: existing ? existing.version + 1 : 1,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
  });
}

function recalculatePlanStatusFromTasks(plan: StudyPlanItem, tasks: StudyTaskItem[]): StudyPlanStatus {
  if (plan.status === 'draft' || plan.status === 'archived') return plan.status;
  const activeTasks = tasks.filter((t) => t.planId === plan.id && t.status !== 'stopped');
  if (activeTasks.length === 0) return 'in_progress';
  const allDone = activeTasks.every((t) => t.status === 'completed');
  return allDone ? 'completed' : 'in_progress';
}

// 13a. Student/Teacher Overview for "Kế hoạch của tôi"
app.get('/api/study-plans/overview/:userId', (req, res) => {
  const { userId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });
  if (actor.role !== 'admin' && actor.id !== userId) {
    return res.status(403).json({ error: 'Không có quyền xem kế hoạch tự học của học sinh khác.' });
  }

  const targetUser = db.users.find((u) => u.id === userId);
  if (!targetUser) return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
  if (actor.role === 'admin' && !isStudentInTeacherScope(actor, targetUser) && actor.id !== userId) {
    return res.status(403).json({ error: 'Học sinh không thuộc lớp được phân quyền của giáo viên.' });
  }

  const plans = (db.studyPlans || [])
    .filter((p) => p.userId === userId)
    .map(normalizeStudyPlan)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const tasks = (db.studyTasks || [])
    .filter((t) => t.userId === userId)
    .map(normalizeStudyTask)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const artifacts = (db.studyArtifacts || [])
    .filter((a) => a.userId === userId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const notes = (db.studyNotes || [])
    .filter((n) => n.userId === userId)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const teacherAssignments = (db.teacherAssignments || [])
    .filter(
      (ta) =>
        ta.targetClass === 'ALL' ||
        !targetUser.className ||
        ta.targetClass.trim() === targetUser.className.trim()
    )
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));

  const learningGoals = (db.learningGoals || [])
    .filter((g) => g.userId === userId)
    .map(normalizeLearningGoal)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const availableSources = collectAvailableStudyLinkSources(db, userId);

  const events = (db.studyPlanEvents || [])
    .filter((e) => e.userId === userId)
    .slice(0, 80);

  res.json({
    plans,
    tasks,
    artifacts,
    notes,
    teacherAssignments,
    learningGoals,
    availableSources,
    events,
  });
});

// 13b. Create Study Plan (Draft or Confirmed) with Idempotency
app.post('/api/study-plans', (req, res) => {
  const {
    userId,
    scope,
    lessonId,
    weekStartDate,
    weekEndDate,
    title,
    goalIds,
    sessionTimeBudgets,
    selfCheck,
    tasks: rawTasks,
    confirm,
    clientRequestId,
  } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const targetUserId = String(userId || actor.id).trim();
  if (actor.role !== 'admin' && actor.id !== targetUserId) {
    return res.status(403).json({ error: 'Không thể tạo kế hoạch cho tài khoản khác.' });
  }
  const student = db.users.find((u) => u.id === targetUserId);
  if (!student) return res.status(404).json({ error: 'Không tìm thấy học sinh.' });

  db.studyPlans = db.studyPlans || [];
  db.studyTasks = db.studyTasks || [];

  const trimmedReqId =
    typeof clientRequestId === 'string' && clientRequestId.trim() ? clientRequestId.trim() : undefined;
  if (trimmedReqId) {
    const existing = db.studyPlans.find(
      (p) => p.userId === targetUserId && p.clientRequestId === trimmedReqId
    );
    if (existing) {
      const existingTasks = db.studyTasks.filter((t) => t.planId === existing.id);
      return res.json({ plan: normalizeStudyPlan(existing), tasks: existingTasks.map(normalizeStudyTask), duplicate: true });
    }
  }

  const planScope: StudyPlanScope = scope === 'week' ? 'week' : 'lesson';
  const defaultWeek = getDefaultWeekRange();
  const resolvedWeekStart = planScope === 'week' ? String(weekStartDate || defaultWeek.weekStartDate) : undefined;
  const resolvedWeekEnd = planScope === 'week' ? String(weekEndDate || defaultWeek.weekEndDate) : undefined;
  const resolvedLessonId =
    planScope === 'lesson'
      ? Number(lessonId) || 1
      : lessonId
      ? Number(lessonId)
      : undefined;

  const nowIso = new Date().toISOString();
  const planId = `splan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  const builtTasks: StudyTaskItem[] = Array.isArray(rawTasks)
    ? rawTasks.map((rt, idx) =>
        buildSanitizedTaskFromInput({
          db,
          raw: rt,
          planId,
          userId: targetUserId,
          student,
          orderIndex: idx,
          allowTeacherFields: actor.role === 'admin',
        })
      )
    : [];

  const derivedGoalIds = Array.from(
    new Set([
      ...(Array.isArray(goalIds) ? goalIds.map(String).filter(Boolean) : []),
      ...builtTasks.map((t) => t.goalId).filter(Boolean),
    ])
  );

  const planTitle = String(title || '').trim() ||
    (planScope === 'week'
      ? `Kế hoạch tuần ${resolvedWeekStart} → ${resolvedWeekEnd}`
      : `Kế hoạch ${getLessonTitleById(resolvedLessonId || 1)}`);

  if (confirm) {
    const validationError = validateConfirmedTasksAndPlan(planTitle, builtTasks);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
  }

  const newPlan: StudyPlanItem = normalizeStudyPlan({
    id: planId,
    userId: targetUserId,
    scope: planScope,
    ...(resolvedLessonId ? { lessonId: resolvedLessonId } : {}),
    ...(resolvedWeekStart ? { weekStartDate: resolvedWeekStart } : {}),
    ...(resolvedWeekEnd ? { weekEndDate: resolvedWeekEnd } : {}),
    title: planTitle,
    goalIds: derivedGoalIds,
    status: confirm ? 'in_progress' : 'draft',
    version: 1,
    sessionTimeBudgets:
      sessionTimeBudgets && typeof sessionTimeBudgets === 'object' ? sessionTimeBudgets : {},
    ...(selfCheck ? { selfCheck } : {}),
    initialSnapshot: null,
    revisions: [],
    transferredOutTasks: [],
    teacherFeedback: [],
    ...(trimmedReqId ? { clientRequestId: trimmedReqId } : {}),
    createdAt: nowIso,
    confirmedAt: confirm ? nowIso : null,
    updatedAt: nowIso,
  });

  if (confirm) {
    newPlan.initialSnapshot = buildPlanSnapshot(newPlan, builtTasks);
    // Move linked 'selected' goals to 'in_progress' (NEVER mark goal achieved automatically!)
    for (const g of db.learningGoals || []) {
      if (g.userId === targetUserId && newPlan.goalIds.includes(g.id) && g.status === 'selected') {
        g.status = 'in_progress';
        g.updatedAt = nowIso;
      }
    }
  }

  db.studyPlans.unshift(newPlan);
  db.studyTasks.push(...builtTasks);
  recordStudyPlanEvent(db, {
    userId: targetUserId,
    planId: newPlan.id,
    eventType: confirm ? 'plan_confirmed' : 'draft_saved',
    summary: confirm
      ? `Xác nhận kế hoạch "${newPlan.title}" (v1, ${builtTasks.length} nhiệm vụ)`
      : `Lưu nháp kế hoạch "${newPlan.title}" (${builtTasks.length} nhiệm vụ)`,
    actorId: actor.id,
  });

  saveDatabase(db);
  res.status(201).json({ plan: newPlan, tasks: builtTasks });
});

// 13c. Update Draft, Confirm Draft, or Adjust Confirmed Plan (Versioning + Conflict Check)
app.put('/api/study-plans/:planId', (req, res) => {
  const { planId } = req.params;
  const {
    mode,
    expectedVersion,
    expectedUpdatedAt,
    scope,
    lessonId,
    weekStartDate,
    weekEndDate,
    title,
    goalIds,
    sessionTimeBudgets,
    selfCheck,
    tasks: rawTasks,
    reason,
  } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const planIdx = (db.studyPlans || []).findIndex((p) => p.id === planId);
  if (planIdx === -1) return res.status(404).json({ error: 'Không tìm thấy kế hoạch.' });

  const existingPlan = normalizeStudyPlan(db.studyPlans![planIdx]);
  if (actor.role !== 'admin' && actor.id !== existingPlan.userId) {
    return res.status(403).json({ error: 'Không có quyền sửa kế hoạch của học sinh khác.' });
  }

  const existingPlanTasks = (db.studyTasks || [])
    .filter((t) => t.planId === planId)
    .map(normalizeStudyTask)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  // Optimistic conflict detection across tabs/devices
  if (expectedVersion !== undefined && Number(expectedVersion) !== existingPlan.version) {
    return res.status(409).json({
      error: `Kế hoạch đã được cập nhật lên phiên bản v${existingPlan.version} ở tab hoặc thiết bị khác. Hệ thống chưa ghi đè để bảo toàn dữ liệu mới nhất.`,
      conflict: true,
      latestPlan: existingPlan,
      latestTasks: existingPlanTasks,
    });
  }
  if (expectedUpdatedAt && expectedUpdatedAt !== existingPlan.updatedAt) {
    return res.status(409).json({
      error: 'Kế hoạch vừa được thay đổi từ phiên làm việc khác. Vui lòng xem bản mới nhất trước khi lưu tiếp.',
      conflict: true,
      latestPlan: existingPlan,
      latestTasks: existingPlanTasks,
    });
  }

  const student = db.users.find((u) => u.id === existingPlan.userId);
  const nowIso = new Date().toISOString();
  const isAlreadyConfirmed = existingPlan.status !== 'draft';
  const effectiveMode: 'draft_save' | 'confirm' | 'adjust' =
    isAlreadyConfirmed ? 'adjust' : mode === 'confirm' ? 'confirm' : 'draft_save';

  if (effectiveMode === 'adjust' && (!reason || !String(reason).trim())) {
    return res.status(400).json({
      error: 'Vui lòng chọn hoặc nhập lí do ngắn gọn khi điều chỉnh kế hoạch đã xác nhận.',
    });
  }

  const prevSnapshot = buildPlanSnapshot(existingPlan, existingPlanTasks);
  const nextScope: StudyPlanScope =
    scope === 'week' ? 'week' : scope === 'lesson' ? 'lesson' : existingPlan.scope;
  const nextTitle =
    title !== undefined && String(title).trim() ? String(title).trim() : existingPlan.title;

  const existingById = new Map(existingPlanTasks.map((t) => [t.id, t]));
  const nextTasks: StudyTaskItem[] = Array.isArray(rawTasks)
    ? rawTasks.map((rt, idx) => {
        const matchedExisting = rt?.id ? existingById.get(String(rt.id)) : undefined;
        return buildSanitizedTaskFromInput({
          db,
          raw: rt,
          planId: existingPlan.id,
          userId: existingPlan.userId,
          student,
          orderIndex: idx,
          existing: matchedExisting,
          allowTeacherFields: actor.role === 'admin',
        });
      })
    : existingPlanTasks;

  // For confirmed plans, NEVER drop existing tasks that already have history/artifacts silently;
  // if omitted from rawTasks, preserve them as stopped rather than erasing!
  if (isAlreadyConfirmed && Array.isArray(rawTasks)) {
    const incomingIds = new Set(nextTasks.map((t) => t.id));
    for (const oldTask of existingPlanTasks) {
      if (!incomingIds.has(oldTask.id)) {
        nextTasks.push({
          ...oldTask,
          status: 'stopped',
          stoppedAt: oldTask.stoppedAt || nowIso,
          stopReason: oldTask.stopReason || String(reason || 'Dừng thực hiện khi điều chỉnh kế hoạch').trim(),
          orderIndex: nextTasks.length,
          version: oldTask.version + 1,
          updatedAt: nowIso,
        });
      }
    }
  }

  if (effectiveMode === 'confirm' || effectiveMode === 'adjust') {
    const validationError = validateConfirmedTasksAndPlan(nextTitle, nextTasks);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
  }

  const nextGoalIds = Array.from(
    new Set([
      ...(Array.isArray(goalIds) ? goalIds.map(String).filter(Boolean) : existingPlan.goalIds),
      ...nextTasks.map((t) => t.goalId).filter(Boolean),
    ])
  );

  const updatedPlan: StudyPlanItem = {
    ...existingPlan,
    scope: nextScope,
    lessonId:
      nextScope === 'lesson'
        ? Number(lessonId ?? existingPlan.lessonId ?? 1)
        : lessonId !== undefined
        ? Number(lessonId)
        : existingPlan.lessonId,
    weekStartDate:
      nextScope === 'week' ? String(weekStartDate || existingPlan.weekStartDate || '') : existingPlan.weekStartDate,
    weekEndDate:
      nextScope === 'week' ? String(weekEndDate || existingPlan.weekEndDate || '') : existingPlan.weekEndDate,
    title: nextTitle,
    goalIds: nextGoalIds,
    sessionTimeBudgets:
      sessionTimeBudgets && typeof sessionTimeBudgets === 'object'
        ? sessionTimeBudgets
        : existingPlan.sessionTimeBudgets,
    selfCheck: selfCheck || existingPlan.selfCheck,
    updatedAt: nowIso,
  };

  if (effectiveMode === 'confirm') {
    updatedPlan.status = 'in_progress';
    updatedPlan.confirmedAt = nowIso;
    updatedPlan.initialSnapshot = buildPlanSnapshot(updatedPlan, nextTasks);
    for (const g of db.learningGoals || []) {
      if (g.userId === updatedPlan.userId && updatedPlan.goalIds.includes(g.id) && g.status === 'selected') {
        g.status = 'in_progress';
        g.updatedAt = nowIso;
      }
    }
  } else if (effectiveMode === 'adjust') {
    const previousVersion = updatedPlan.version;
    updatedPlan.version = previousVersion + 1;
    const nextSnapshot = buildPlanSnapshot(updatedPlan, nextTasks);
    const changeSummary = summarizeSnapshotDiff(prevSnapshot, nextSnapshot);
    const revision: StudyPlanRevision = {
      previousVersion,
      newVersion: updatedPlan.version,
      changedAt: nowIso,
      changedBy: actor.id,
      changedByName: actor.fullName,
      reason: String(reason).trim(),
      changeSummary,
      previousSnapshot: prevSnapshot,
      newSnapshot: nextSnapshot,
    };
    updatedPlan.revisions = [...(updatedPlan.revisions || []), revision];
    updatedPlan.status = recalculatePlanStatusFromTasks(updatedPlan, nextTasks);
  }

  db.studyPlans![planIdx] = updatedPlan;
  // Replace tasks for this planId while preserving other plans' tasks
  db.studyTasks = [
    ...(db.studyTasks || []).filter((t) => t.planId !== planId),
    ...nextTasks,
  ];

  recordStudyPlanEvent(db, {
    userId: updatedPlan.userId,
    planId: updatedPlan.id,
    eventType:
      effectiveMode === 'confirm'
        ? 'plan_confirmed'
        : effectiveMode === 'adjust'
        ? 'plan_adjusted'
        : 'draft_saved',
    summary:
      effectiveMode === 'confirm'
        ? `Xác nhận kế hoạch "${updatedPlan.title}" (v1)`
        : effectiveMode === 'adjust'
        ? `Điều chỉnh kế hoạch "${updatedPlan.title}" lên v${updatedPlan.version}: ${String(reason).trim()}`
        : `Cập nhật bản nháp "${updatedPlan.title}"`,
    actorId: actor.id,
  });

  saveDatabase(db);
  res.json({ plan: updatedPlan, tasks: nextTasks });
});

// 13d. Delete Plan (Draft-only protection)
app.delete('/api/study-plans/:planId', (req, res) => {
  const { planId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const idx = (db.studyPlans || []).findIndex((p) => p.id === planId);
  if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy kế hoạch.' });

  const plan = db.studyPlans![idx];
  if (actor.role !== 'admin' && actor.id !== plan.userId) {
    return res.status(403).json({ error: 'Không có quyền xóa kế hoạch của học sinh khác.' });
  }
  if (plan.status !== 'draft' && actor.role !== 'admin') {
    return res.status(409).json({
      error: 'Kế hoạch đã xác nhận không thể xóa hoàn toàn để bảo toàn lịch sử điều chỉnh và minh chứng. Em có thể dừng từng nhiệm vụ hoặc điều chỉnh kế hoạch.',
    });
  }

  db.studyPlans!.splice(idx, 1);
  db.studyTasks = (db.studyTasks || []).filter((t) => t.planId !== planId);
  saveDatabase(db);
  res.json({ success: true });
});

// 13e. Save Plan Reflection + Carry-Over Incomplete Tasks (Preserves EXACT task.id, zero duplication!)
app.post('/api/study-plans/:planId/reflection', (req, res) => {
  const { planId } = req.params;
  const {
    completedSummary,
    unfinishedReason,
    nextPlanChange,
    carryOverTaskIds,
    targetPlanId,
    createNewPlan,
  } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const planIdx = (db.studyPlans || []).findIndex((p) => p.id === planId);
  if (planIdx === -1) return res.status(404).json({ error: 'Không tìm thấy kế hoạch.' });

  const sourcePlan = normalizeStudyPlan(db.studyPlans![planIdx]);
  if (actor.role !== 'admin' && actor.id !== sourcePlan.userId) {
    return res.status(403).json({ error: 'Không có quyền ghi nhìn lại cho kế hoạch của người khác.' });
  }

  if (!String(completedSummary || '').trim() || !String(nextPlanChange || '').trim()) {
    return res.status(400).json({
      error: 'Vui lòng trả lời đầy đủ phần việc đã làm được và điều chỉnh cho kế hoạch tiếp theo.',
    });
  }

  const nowIso = new Date().toISOString();
  const idsToCarry: string[] = Array.isArray(carryOverTaskIds)
    ? Array.from(new Set(carryOverTaskIds.map(String)))
    : [];

  let destPlan: StudyPlanItem | null = null;
  if (idsToCarry.length > 0) {
    if (targetPlanId) {
      const foundDest = (db.studyPlans || []).find(
        (p) => p.id === String(targetPlanId) && p.userId === sourcePlan.userId && p.id !== sourcePlan.id
      );
      if (!foundDest) {
        return res.status(404).json({ error: 'Không tìm thấy kế hoạch đích để chuyển nhiệm vụ.' });
      }
      destPlan = normalizeStudyPlan(foundDest);
    } else if (createNewPlan && typeof createNewPlan === 'object') {
      const nextScope: StudyPlanScope = createNewPlan.scope === 'week' ? 'week' : sourcePlan.scope;
      const defWeek = getDefaultWeekRange();
      destPlan = normalizeStudyPlan({
        id: `splan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        userId: sourcePlan.userId,
        scope: nextScope,
        ...(nextScope === 'lesson'
          ? { lessonId: Number(createNewPlan.lessonId || sourcePlan.lessonId || 1) }
          : {}),
        ...(nextScope === 'week'
          ? {
              weekStartDate: String(createNewPlan.weekStartDate || defWeek.weekStartDate),
              weekEndDate: String(createNewPlan.weekEndDate || defWeek.weekEndDate),
            }
          : {}),
        title:
          String(createNewPlan.title || '').trim() ||
          `${sourcePlan.title} (Kế tiếp)`,
        goalIds: [...sourcePlan.goalIds],
        status: 'in_progress',
        version: 1,
        sessionTimeBudgets: {},
        initialSnapshot: null,
        revisions: [],
        transferredOutTasks: [],
        teacherFeedback: [],
        createdAt: nowIso,
        confirmedAt: nowIso,
        updatedAt: nowIso,
      });
      db.studyPlans!.unshift(destPlan);
    }
  }

  const carriedIdsDone: string[] = [];
  if (destPlan && idsToCarry.length > 0) {
    const destTasks = (db.studyTasks || []).filter((t) => t.planId === destPlan!.id);
    let nextOrder = destTasks.length;

    for (const task of db.studyTasks || []) {
      if (
        task.planId === sourcePlan.id &&
        task.userId === sourcePlan.userId &&
        idsToCarry.includes(task.id) &&
        task.status !== 'completed' &&
        task.status !== 'stopped'
      ) {
        task.planHistory = [
          ...(task.planHistory || []),
          {
            fromPlanId: sourcePlan.id,
            toPlanId: destPlan.id,
            movedAt: nowIso,
            note: `Chuyển tiếp từ "${sourcePlan.title}" khi nhìn lại kế hoạch`,
          },
        ];
        task.planId = destPlan.id;
        task.orderIndex = nextOrder++;
        task.version = (task.version || 1) + 1;
        task.updatedAt = nowIso;

        if (!destPlan.goalIds.includes(task.goalId) && task.goalId) {
          destPlan.goalIds.push(task.goalId);
        }
        sourcePlan.transferredOutTasks = [
          ...(sourcePlan.transferredOutTasks || []),
          {
            taskId: task.id,
            title: task.title,
            movedToPlanId: destPlan.id,
            movedAt: nowIso,
          },
        ];
        carriedIdsDone.push(task.id);
      }
    }

    const finalDestTasks = (db.studyTasks || [])
      .filter((t) => t.planId === destPlan!.id)
      .map(normalizeStudyTask);
    if (!destPlan.initialSnapshot) {
      destPlan.initialSnapshot = buildPlanSnapshot(destPlan, finalDestTasks);
    }
    destPlan.updatedAt = nowIso;
    const destIdx = db.studyPlans!.findIndex((p) => p.id === destPlan!.id);
    if (destIdx !== -1) {
      db.studyPlans![destIdx] = destPlan;
    }
  }

  sourcePlan.reflection = {
    completedSummary: String(completedSummary).trim(),
    unfinishedReason: String(unfinishedReason || '').trim(),
    nextPlanChange: String(nextPlanChange).trim(),
    carriedTaskIds: carriedIdsDone,
    ...(destPlan ? { carriedToPlanId: destPlan.id } : {}),
    updatedAt: nowIso,
  };
  sourcePlan.status = recalculatePlanStatusFromTasks(sourcePlan, db.studyTasks || []);
  sourcePlan.updatedAt = nowIso;
  db.studyPlans![planIdx] = sourcePlan;

  recordStudyPlanEvent(db, {
    userId: sourcePlan.userId,
    planId: sourcePlan.id,
    eventType: 'reflection_saved',
    summary:
      carriedIdsDone.length > 0 && destPlan
        ? `Lưu nhìn lại kế hoạch & chuyển ${carriedIdsDone.length} nhiệm vụ sang "${destPlan.title}"`
        : `Lưu nhìn lại kế hoạch "${sourcePlan.title}"`,
    actorId: actor.id,
  });

  saveDatabase(db);
  res.json({
    plan: sourcePlan,
    targetPlan: destPlan,
    carriedTaskIds: carriedIdsDone,
  });
});

// 13f. Teacher Feedback on a Student Plan (Separate from student reflection)
app.post('/api/study-plans/:planId/teacher-feedback', (req, res) => {
  const { planId } = req.params;
  const { comment } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền gửi nhận xét kế hoạch.' });
  }

  const planIdx = (db.studyPlans || []).findIndex((p) => p.id === planId);
  if (planIdx === -1) return res.status(404).json({ error: 'Không tìm thấy kế hoạch.' });

  const plan = normalizeStudyPlan(db.studyPlans![planIdx]);
  const student = db.users.find((u) => u.id === plan.userId);
  if (student && !isStudentInTeacherScope(actor, student)) {
    return res.status(403).json({ error: 'Học sinh không thuộc lớp được phân quyền của giáo viên.' });
  }
  if (!comment || !String(comment).trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập nội dung nhận xét của giáo viên.' });
  }

  const nowIso = new Date().toISOString();
  plan.teacherFeedback = [
    ...(plan.teacherFeedback || []),
    {
      id: `tfb_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      teacherId: actor.id,
      teacherName: actor.fullName,
      comment: String(comment).trim(),
      createdAt: nowIso,
    },
  ];
  plan.updatedAt = nowIso;
  db.studyPlans![planIdx] = plan;

  recordStudyPlanEvent(db, {
    userId: plan.userId,
    planId: plan.id,
    eventType: 'teacher_feedback_added',
    summary: `GV ${actor.fullName} đã gửi nhận xét cho kế hoạch "${plan.title}"`,
    actorId: actor.id,
  });

  saveDatabase(db);
  res.json({ plan });
});

// 13g. Task Actions: Start / Complete (Requires Artifact) / Stop / Reopen / Edit / Teacher Review
app.put('/api/study-tasks/:taskId', (req, res) => {
  const { taskId } = req.params;
  const {
    action,
    expectedVersion,
    difficultyNote,
    actualMinutes,
    activeSessionSeconds,
    stopReason,
    teacherNote,
    inlineTextArtifact,
    updates,
  } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const taskIdx = (db.studyTasks || []).findIndex((t) => t.id === taskId);
  if (taskIdx === -1) return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ.' });

  const existing = normalizeStudyTask(db.studyTasks![taskIdx]);
  if (actor.role !== 'admin' && actor.id !== existing.userId) {
    return res.status(403).json({ error: 'Không có quyền thao tác nhiệm vụ của học sinh khác.' });
  }

  if (expectedVersion !== undefined && Number(expectedVersion) !== existing.version) {
    return res.status(409).json({
      error: `Nhiệm vụ vừa được cập nhật ở phiên khác (v${existing.version}). Vui lòng tải lại trước khi lưu.`,
      conflict: true,
      latestTask: existing,
    });
  }

  const nowIso = new Date().toISOString();
  const student = db.users.find((u) => u.id === existing.userId);
  let nextTask: StudyTaskItem = { ...existing };

  if (action === 'start') {
    if (existing.status === 'stopped') {
      return res.status(409).json({ error: 'Nhiệm vụ này đã dừng thực hiện.' });
    }
    nextTask.status = 'in_progress';
    nextTask.startedAt = existing.startedAt || nowIso;
    nextTask.version += 1;
    nextTask.updatedAt = nowIso;

    recordStudyPlanEvent(db, {
      userId: existing.userId,
      planId: existing.planId,
      taskId: existing.id,
      eventType: 'task_started',
      summary: `Bắt đầu thực hiện "${existing.title}"`,
      actorId: actor.id,
    });
  } else if (action === 'complete') {
    if (existing.status === 'stopped') {
      return res.status(409).json({ error: 'Nhiệm vụ đã dừng thực hiện, không thể đánh dấu hoàn thành.' });
    }
    // Optional inline short text artifact submitted during completion
    db.studyArtifacts = db.studyArtifacts || [];
    if (
      inlineTextArtifact &&
      typeof inlineTextArtifact === 'object' &&
      String(inlineTextArtifact.textContent || '').trim()
    ) {
      const artId = `sart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newArt: StudyArtifact = {
        id: artId,
        userId: existing.userId,
        type: 'short_text',
        title:
          String(inlineTextArtifact.title || '').trim() ||
          `Sản phẩm: ${existing.title}`,
        lessonId: existing.lessonId,
        textContent: String(inlineTextArtifact.textContent).trim(),
        linkedTaskIds: [existing.id],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      db.studyArtifacts.unshift(newArt);
      if (!nextTask.artifactIds.includes(artId)) {
        nextTask.artifactIds = [...nextTask.artifactIds, artId];
      }
    }

    if (nextTask.artifactIds.length === 0) {
      return res.status(400).json({
        error: 'Để đánh dấu hoàn thành, em cần đính kèm ít nhất 1 sản phẩm hoặc liên kết kết quả học tập đã lưu.',
      });
    }

    nextTask.status = 'completed';
    nextTask.startedAt = nextTask.startedAt || nowIso;
    nextTask.completedAt = nowIso;
    nextTask.completionConfirmedBy = actor.id;
    nextTask.completionConfirmedByRole = 'student';
    if (difficultyNote !== undefined) {
      nextTask.difficultyNote = String(difficultyNote || '').trim() || null;
    }
    if (actualMinutes !== undefined && actualMinutes !== null && Number(actualMinutes) > 0) {
      nextTask.actualMinutes = Math.min(1000, Math.round(Number(actualMinutes)));
    }
    if (activeSessionSeconds !== undefined && Number(activeSessionSeconds) > 0) {
      nextTask.activeSessionSeconds = Math.round(Number(activeSessionSeconds));
    }
    nextTask.version += 1;
    nextTask.updatedAt = nowIso;

    recordStudyPlanEvent(db, {
      userId: existing.userId,
      planId: existing.planId,
      taskId: existing.id,
      eventType: 'task_completed',
      summary: `Học sinh tự xác nhận hoàn thành "${existing.title}" (${nextTask.artifactIds.length} sản phẩm)`,
      actorId: actor.id,
    });
  } else if (action === 'stop') {
    if (!stopReason || !String(stopReason).trim()) {
      return res.status(400).json({ error: 'Vui lòng ghi ngắn gọn lí do dừng thực hiện nhiệm vụ.' });
    }
    nextTask.status = 'stopped';
    nextTask.stoppedAt = nowIso;
    nextTask.stopReason = String(stopReason).trim();
    nextTask.version += 1;
    nextTask.updatedAt = nowIso;

    recordStudyPlanEvent(db, {
      userId: existing.userId,
      planId: existing.planId,
      taskId: existing.id,
      eventType: 'task_stopped',
      summary: `Dừng nhiệm vụ "${existing.title}": ${nextTask.stopReason}`,
      actorId: actor.id,
    });
  } else if (action === 'reopen') {
    nextTask.status = nextTask.startedAt ? 'in_progress' : 'not_started';
    nextTask.stoppedAt = null;
    nextTask.completedAt = null;
    nextTask.completionConfirmedBy = null;
    nextTask.completionConfirmedByRole = null;
    nextTask.version += 1;
    nextTask.updatedAt = nowIso;
  } else if (action === 'teacher_review') {
    if (actor.role !== 'admin') {
      return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền nhận xét nhiệm vụ.' });
    }
    if (student && !isStudentInTeacherScope(actor, student)) {
      return res.status(403).json({ error: 'Học sinh không thuộc lớp được phân quyền.' });
    }
    nextTask.teacherNote = String(teacherNote || '').trim() || null;
    nextTask.teacherReviewedAt = nowIso;
    nextTask.teacherReviewedBy = actor.fullName;
    nextTask.version += 1;
    nextTask.updatedAt = nowIso;
  } else if (action === 'edit' && updates && typeof updates === 'object') {
    nextTask = buildSanitizedTaskFromInput({
      db,
      raw: updates,
      planId: existing.planId,
      userId: existing.userId,
      student,
      orderIndex: updates.orderIndex !== undefined ? Number(updates.orderIndex) : existing.orderIndex,
      existing,
      allowTeacherFields: actor.role === 'admin',
    });
  } else {
    return res.status(400).json({ error: 'Hành động cập nhật nhiệm vụ không hợp lệ.' });
  }

  db.studyTasks![taskIdx] = nextTask;

  // Sync parent plan completion status cleanly (NEVER auto-achieves learning goal!)
  const planIdx = (db.studyPlans || []).findIndex((p) => p.id === nextTask.planId);
  let updatedPlan: StudyPlanItem | null = null;
  if (planIdx !== -1) {
    const plan = normalizeStudyPlan(db.studyPlans![planIdx]);
    plan.status = recalculatePlanStatusFromTasks(plan, db.studyTasks || []);
    plan.updatedAt = nowIso;
    db.studyPlans![planIdx] = plan;
    updatedPlan = plan;
  }

  saveDatabase(db);
  res.json({
    task: nextTask,
    plan: updatedPlan,
    artifacts: (db.studyArtifacts || []).filter((a) => nextTask.artifactIds.includes(a.id)),
  });
});

// 13h. Create or Link Study Artifact (Safe Upload + Reuse + Idempotency)
app.post('/api/study-artifacts', (req, res) => {
  const {
    userId,
    type,
    title,
    lessonId,
    referenceId,
    textContent,
    fileName,
    mimeType,
    fileBase64,
    taskIds,
    clientRequestId,
  } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const targetUserId = String(userId || actor.id).trim();
  if (actor.role !== 'admin' && actor.id !== targetUserId) {
    return res.status(403).json({ error: 'Không có quyền tải sản phẩm cho học sinh khác.' });
  }

  db.studyArtifacts = db.studyArtifacts || [];
  const trimmedReqId =
    typeof clientRequestId === 'string' && clientRequestId.trim() ? clientRequestId.trim() : undefined;
  if (trimmedReqId) {
    const dup = db.studyArtifacts.find(
      (a: any) => a.userId === targetUserId && a.clientRequestId === trimmedReqId
    );
    if (dup) {
      return res.json({ artifact: dup, duplicate: true });
    }
  }

  const validTypes: StudyArtifactType[] = [
    'quiz_result',
    'diagnostic_attempt',
    'experiment_progress',
    'alkane_attempt',
    'saved_note',
    'short_text',
    'uploaded_file',
  ];
  const resolvedType: StudyArtifactType = validTypes.includes(type) ? type : 'short_text';
  const nowIso = new Date().toISOString();
  const artId = `sart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  let savedFileName: string | undefined;
  let savedMime: string | undefined;
  let savedSize: number | undefined;
  let savedUrl: string | undefined;

  if (resolvedType === 'uploaded_file') {
    const rawMime = String(mimeType || '').toLowerCase().trim();
    const ext = ALLOWED_STUDY_UPLOAD_MIME[rawMime];
    if (!ext) {
      return res.status(400).json({
        error: 'Định dạng tệp chưa được hỗ trợ. Chỉ chấp nhận ảnh (PNG, JPG, WEBP), PDF hoặc văn bản (.txt, .md).',
      });
    }
    if (!fileBase64 || typeof fileBase64 !== 'string') {
      return res.status(400).json({ error: 'Thiếu dữ liệu tệp tải lên.' });
    }
    const cleanB64 = fileBase64.includes('base64,') ? fileBase64.split('base64,')[1] : fileBase64;
    const buffer = Buffer.from(cleanB64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_STUDY_UPLOAD_BYTES) {
      return res.status(400).json({
        error: 'Kích thước tệp vượt quá giới hạn 2,5 MB hoặc tệp rỗng.',
      });
    }

    if (!fs.existsSync(STUDY_UPLOADS_DIR)) {
      fs.mkdirSync(STUDY_UPLOADS_DIR, { recursive: true });
    }
    const diskName = `${artId}${ext}`;
    const safeTargetPath = resolveSafeStudyUploadPath(diskName);
    if (!safeTargetPath) {
      return res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
    }
    fs.writeFileSync(safeTargetPath, buffer);
    savedFileName = path.basename(String(fileName || `san-pham${ext}`));
    savedMime = rawMime;
    savedSize = buffer.length;
    savedUrl = `/api/study-uploads/${artId}`;
  } else if (resolvedType === 'short_text') {
    if (!textContent || !String(textContent).trim()) {
      return res.status(400).json({ error: 'Vui lòng nhập nội dung sản phẩm tự học.' });
    }
  } else if (!referenceId) {
    return res.status(400).json({ error: 'Thiếu mã kết quả/ghi chú cần liên kết.' });
  }

  const targetTaskIds: string[] = Array.isArray(taskIds)
    ? Array.from(new Set(taskIds.map(String)))
    : [];

  const artifact: StudyArtifact & { clientRequestId?: string } = {
    id: artId,
    userId: targetUserId,
    type: resolvedType,
    title: String(title || savedFileName || 'Sản phẩm tự học').trim(),
    ...(lessonId ? { lessonId: Number(lessonId) } : {}),
    ...(referenceId ? { referenceId: String(referenceId) } : {}),
    ...(textContent ? { textContent: String(textContent).trim() } : {}),
    ...(savedFileName ? { fileName: savedFileName } : {}),
    ...(savedMime ? { mimeType: savedMime } : {}),
    ...(savedSize ? { fileSize: savedSize } : {}),
    ...(savedUrl ? { fileUrl: savedUrl } : {}),
    linkedTaskIds: [],
    ...(trimmedReqId ? { clientRequestId: trimmedReqId } : {}),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  for (const task of db.studyTasks || []) {
    if (task.userId === targetUserId && targetTaskIds.includes(task.id)) {
      if (!task.artifactIds.includes(artifact.id)) {
        task.artifactIds.push(artifact.id);
        task.updatedAt = nowIso;
      }
      if (!artifact.linkedTaskIds.includes(task.id)) {
        artifact.linkedTaskIds.push(task.id);
      }
    }
  }

  db.studyArtifacts.unshift(artifact);
  saveDatabase(db);
  res.status(201).json({ artifact });
});

// 13i. Link Existing Reusable Artifact to Additional Tasks (No duplicate upload!)
app.post('/api/study-artifacts/:artifactId/link', (req, res) => {
  const { artifactId } = req.params;
  const { taskIds } = req.body;

  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const artifact = (db.studyArtifacts || []).find((a) => a.id === artifactId);
  if (!artifact) return res.status(404).json({ error: 'Không tìm thấy sản phẩm học tập.' });
  if (actor.role !== 'admin' && actor.id !== artifact.userId) {
    return res.status(403).json({ error: 'Không có quyền gắn sản phẩm của học sinh khác.' });
  }

  const nowIso = new Date().toISOString();
  const ids = Array.isArray(taskIds) ? Array.from(new Set(taskIds.map(String))) : [];
  for (const task of db.studyTasks || []) {
    if (task.userId === artifact.userId && ids.includes(task.id)) {
      if (!task.artifactIds.includes(artifact.id)) {
        task.artifactIds.push(artifact.id);
        task.updatedAt = nowIso;
      }
      if (!artifact.linkedTaskIds.includes(task.id)) {
        artifact.linkedTaskIds.push(task.id);
      }
    }
  }
  artifact.updatedAt = nowIso;
  saveDatabase(db);
  res.json({ artifact });
});

// 13j. Serve Uploaded Study Artifact Safely (Auth + Scope + Path Confinement)
app.get('/api/study-uploads/:artifactId', (req, res) => {
  const { artifactId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập để xem tệp.' });

  const artifact = (db.studyArtifacts || []).find((a) => a.id === artifactId);
  if (!artifact || artifact.type !== 'uploaded_file' || !artifact.mimeType) {
    return res.status(404).json({ error: 'Không tìm thấy tệp sản phẩm.' });
  }
  const owner = db.users.find((u) => u.id === artifact.userId);
  if (actor.role !== 'admin' && actor.id !== artifact.userId) {
    return res.status(403).json({ error: 'Không có quyền truy cập tệp của học sinh khác.' });
  }
  if (actor.role === 'admin' && owner && !isStudentInTeacherScope(actor, owner)) {
    return res.status(403).json({ error: 'Học sinh không thuộc lớp được phân quyền.' });
  }

  const ext = ALLOWED_STUDY_UPLOAD_MIME[artifact.mimeType] || path.extname(artifact.fileName || '');
  const diskName = `${artifact.id}${ext}`;
  const safePath = resolveSafeStudyUploadPath(diskName);
  if (!safePath || !fs.existsSync(safePath)) {
    return res.status(404).json({ error: 'Tệp không còn tồn tại trên máy chủ.' });
  }

  res.setHeader('Content-Type', artifact.mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Disposition',
    `inline; filename*=UTF-8''${encodeURIComponent(artifact.fileName || diskName)}`
  );
  res.sendFile(safePath);
});

// 13k. Reusable Study Notes CRUD
app.get('/api/study-notes/:userId', (req, res) => {
  const { userId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });
  if (actor.role !== 'admin' && actor.id !== userId) {
    return res.status(403).json({ error: 'Không có quyền xem ghi chú của người khác.' });
  }
  const notes = (db.studyNotes || [])
    .filter((n) => n.userId === userId)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  res.json({ notes });
});

app.post('/api/study-notes', (req, res) => {
  const { userId, lessonId, title, content } = req.body;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });
  const targetUserId = String(userId || actor.id).trim();
  if (actor.role !== 'admin' && actor.id !== targetUserId) {
    return res.status(403).json({ error: 'Không có quyền tạo ghi chú cho người khác.' });
  }
  if (!title || !String(title).trim() || !content || !String(content).trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập tiêu đề và nội dung ghi chú.' });
  }

  const nowIso = new Date().toISOString();
  const note: StudyNoteItem = {
    id: `snote_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId: targetUserId,
    ...(lessonId ? { lessonId: Number(lessonId) } : {}),
    title: String(title).trim(),
    content: String(content).trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  db.studyNotes = db.studyNotes || [];
  db.studyNotes.unshift(note);
  saveDatabase(db);
  res.status(201).json({ note });
});

app.delete('/api/study-notes/:noteId', (req, res) => {
  const { noteId } = req.params;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const idx = (db.studyNotes || []).findIndex((n) => n.id === noteId);
  if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy ghi chú.' });
  const note = db.studyNotes![idx];
  if (actor.role !== 'admin' && actor.id !== note.userId) {
    return res.status(403).json({ error: 'Không có quyền xóa ghi chú của người khác.' });
  }
  db.studyNotes!.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// 13l. Teacher Assignments / Deadlines (Read-Only for Students, Manageable by Admin)
app.get('/api/teacher-assignments', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const all = (db.teacherAssignments || []).sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  if (actor.role === 'admin') {
    return res.json({ assignments: all });
  }
  const scoped = all.filter(
    (a) => a.targetClass === 'ALL' || !actor.className || a.targetClass.trim() === actor.className.trim()
  );
  res.json({ assignments: scoped });
});

app.post('/api/teacher-assignments', (req, res) => {
  const { lessonId, title, description, targetClass, dueAt } = req.body;
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền giao hạn nộp chung cho lớp.' });
  }
  if (!title || !String(title).trim() || !dueAt) {
    return res.status(400).json({ error: 'Vui lòng nhập tên nhiệm vụ và hạn nộp giáo viên.' });
  }
  const nowIso = new Date().toISOString();
  const item: TeacherAssignment = {
    id: `tassign_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    lessonId: Number(lessonId) || 1,
    title: String(title).trim(),
    description: String(description || '').trim(),
    targetClass: String(targetClass || 'ALL').trim() || 'ALL',
    dueAt: new Date(String(dueAt)).toISOString(),
    createdBy: actor.id,
    createdByName: actor.fullName,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  db.teacherAssignments = db.teacherAssignments || [];
  db.teacherAssignments.unshift(item);
  saveDatabase(db);
  res.status(201).json({ assignment: item });
});

app.delete('/api/teacher-assignments/:id', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền xóa hạn nộp giao cho lớp.' });
  }
  db.teacherAssignments = (db.teacherAssignments || []).filter((a) => a.id !== req.params.id);
  saveDatabase(db);
  res.json({ success: true });
});

// 13m. Teacher Admin: Study Plan Monitoring & Research Export
app.get('/api/study-plans/admin/overview', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền theo dõi kế hoạch tự học của lớp.' });
  }

  const classFilter = req.query.className ? String(req.query.className).trim() : 'ALL';
  const lessonFilter = req.query.lessonId ? Number(req.query.lessonId) : null;
  const statusFilter = req.query.status ? String(req.query.status).trim() : 'ALL';
  const scopeFilter = req.query.scope ? String(req.query.scope).trim() : 'ALL';
  const weekFilter = req.query.weekStartDate ? String(req.query.weekStartDate).trim() : '';

  const scopedStudents = db.users.filter(
    (u) =>
      u.role === 'student' &&
      isStudentInTeacherScope(actor, u) &&
      (classFilter === 'ALL' || (u.className || '') === classFilter)
  );
  const studentMap = new Map(scopedStudents.map((s) => [s.id, s]));

  const allPlans = (db.studyPlans || [])
    .filter((p) => {
      if (!studentMap.has(p.userId)) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (scopeFilter !== 'ALL' && p.scope !== scopeFilter) return false;
      if (weekFilter && p.weekStartDate !== weekFilter) return false;
      if (lessonFilter !== null) {
        const planTasks = (db.studyTasks || []).filter((t) => t.planId === p.id);
        const matchesLesson =
          p.lessonId === lessonFilter || planTasks.some((t) => t.lessonId === lessonFilter);
        if (!matchesLesson) return false;
      }
      return true;
    })
    .map(normalizeStudyPlan)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const visiblePlanIds = new Set(allPlans.map((p) => p.id));
  const tasks = (db.studyTasks || [])
    .filter((t) => studentMap.has(t.userId) && (visiblePlanIds.has(t.planId) || lessonFilter === null))
    .map(normalizeStudyTask)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  const artifacts = (db.studyArtifacts || []).filter((a) => studentMap.has(a.userId));
  const learningGoals = (db.learningGoals || [])
    .filter((g) => studentMap.has(g.userId))
    .map(normalizeLearningGoal);

  const availableClasses = Array.from(
    new Set(
      db.users
        .filter((u) => u.role === 'student' && isStudentInTeacherScope(actor, u) && u.className)
        .map((u) => u.className as string)
    )
  ).sort((a, b) => a.localeCompare(b, 'vi'));

  res.json({
    availableClasses,
    students: scopedStudents.map((s) => ({
      id: s.id,
      fullName: s.fullName,
      className: s.className || '',
      username: s.username,
    })),
    plans: allPlans,
    tasks,
    artifacts,
    learningGoals,
    teacherAssignments: db.teacherAssignments || [],
  });
});

app.get('/api/study-plans/admin/export', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor || actor.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ giáo viên mới có quyền xuất dữ liệu kế hoạch tự học.' });
  }

  const classFilter = req.query.className ? String(req.query.className).trim() : 'ALL';
  const lessonFilter = req.query.lessonId ? Number(req.query.lessonId) : null;
  const anonymizeNames = String(req.query.anonymize || 'false') === 'true';

  const scopedStudents = db.users.filter(
    (u) =>
      u.role === 'student' &&
      isStudentInTeacherScope(actor, u) &&
      (classFilter === 'ALL' || (u.className || '') === classFilter)
  );
  const usersById: Record<string, any> = {};
  for (const s of scopedStudents) usersById[s.id] = s;

  const plans = (db.studyPlans || []).filter((p) => {
    if (!usersById[p.userId]) return false;
    if (lessonFilter !== null) {
      const pTasks = (db.studyTasks || []).filter((t) => t.planId === p.id);
      return p.lessonId === lessonFilter || pTasks.some((t) => t.lessonId === lessonFilter);
    }
    return true;
  });

  const rows = buildStudyPlanExportRows({
    plans,
    tasks: db.studyTasks || [],
    artifacts: db.studyArtifacts || [],
    usersById,
    anonymizeNames,
  });

  if (String(req.query.format || 'json').toLowerCase() === 'csv') {
    const headers = rows.length > 0 ? Object.keys(rows[0]) : ['Mã kế hoạch'];
    const escapeCsv = (val: unknown) => {
      const s = String(val ?? '');
      if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };
    const csvLines = [
      headers.map(escapeCsv).join(','),
      ...rows.map((r) => headers.map((h) => escapeCsv((r as Record<string, unknown>)[h])).join(',')),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="KeHoachTuHoc_${anonymizeNames ? 'AnDanh_' : ''}${new Date().toISOString().slice(0, 10)}.csv"`
    );
    return res.send('\uFEFF' + csvLines.join('\r\n'));
  }

  res.json({ rows, anonymizeNames, count: rows.length });
});

// ================= STUDENT SUPPORT THREADS, ATTACHMENTS & NOTIFICATIONS =================

const SUPPORT_UPLOAD_CONFIG = {
  maxFilesPerMessage: 5,
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB per file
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

function resolveSafeSupportUploadPath(fileNameOnDisk: string): string | null {
  if (
    !fileNameOnDisk ||
    fileNameOnDisk.includes('..') ||
    fileNameOnDisk.includes('/') ||
    fileNameOnDisk.includes('\\')
  ) {
    return null;
  }
  const baseDir = path.resolve(SUPPORT_UPLOADS_DIR);
  const candidate = path.resolve(baseDir, path.basename(fileNameOnDisk));
  if (!candidate.startsWith(baseDir + path.sep)) {
    return null;
  }
  return candidate;
}

function detectAllowedSupportFile(
  originalName: string,
  declaredMime: string,
  buffer: Buffer
): { ok: true; ext: string; mimeType: string; kind: 'image' | 'word' } | { ok: false; error: string } {
  const ext = path.extname(originalName || '').toLowerCase();
  const mime = (declaredMime || '').toLowerCase().trim();

  if (!SUPPORT_UPLOAD_CONFIG.allowedExtensions.includes(ext)) {
    return {
      ok: false,
      error: 'Định dạng tệp không được hỗ trợ. Chỉ chấp nhận ảnh (JPG, JPEG, PNG, WEBP) hoặc file Word (.doc, .docx).',
    };
  }

  // Magic-byte validation to prevent disguised uploads
  const isJpegBytes = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPngBytes =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebpBytes =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  const isDocOleBytes =
    buffer.length >= 4 &&
    buffer[0] === 0xd0 &&
    buffer[1] === 0xcf &&
    buffer[2] === 0x11 &&
    buffer[3] === 0xe0;
  const isZipDocxBytes =
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07);

  if (ext === '.jpg' || ext === '.jpeg') {
    if (mime && mime !== 'image/jpeg' && mime !== 'image/jpg' && mime !== 'application/octet-stream') {
      return { ok: false, error: 'MIME tệp ảnh JPEG không hợp lệ.' };
    }
    if (!isJpegBytes) {
      return { ok: false, error: 'Nội dung tệp không phải ảnh JPG/JPEG hợp lệ.' };
    }
    return { ok: true, ext: '.jpg', mimeType: 'image/jpeg', kind: 'image' };
  }

  if (ext === '.png') {
    if (mime && mime !== 'image/png' && mime !== 'application/octet-stream') {
      return { ok: false, error: 'MIME tệp ảnh PNG không hợp lệ.' };
    }
    if (!isPngBytes) {
      return { ok: false, error: 'Nội dung tệp không phải ảnh PNG hợp lệ.' };
    }
    return { ok: true, ext: '.png', mimeType: 'image/png', kind: 'image' };
  }

  if (ext === '.webp') {
    if (mime && mime !== 'image/webp' && mime !== 'application/octet-stream') {
      return { ok: false, error: 'MIME tệp ảnh WEBP không hợp lệ.' };
    }
    if (!isWebpBytes) {
      return { ok: false, error: 'Nội dung tệp không phải ảnh WEBP hợp lệ.' };
    }
    return { ok: true, ext: '.webp', mimeType: 'image/webp', kind: 'image' };
  }

  if (ext === '.doc') {
    if (
      mime &&
      mime !== 'application/msword' &&
      mime !== 'application/octet-stream' &&
      mime !== 'application/vnd.ms-word'
    ) {
      return { ok: false, error: 'MIME tệp Word (.doc) không hợp lệ.' };
    }
    if (!isDocOleBytes) {
      return { ok: false, error: 'Nội dung tệp .doc không khớp định dạng Microsoft Word hợp lệ.' };
    }
    return { ok: true, ext: '.doc', mimeType: 'application/msword', kind: 'word' };
  }

  if (ext === '.docx') {
    if (
      mime &&
      mime !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' &&
      mime !== 'application/octet-stream' &&
      mime !== 'application/zip'
    ) {
      return { ok: false, error: 'MIME tệp Word (.docx) không hợp lệ.' };
    }
    if (!isZipDocxBytes) {
      return { ok: false, error: 'Nội dung tệp .docx không khớp định dạng Word OpenXML hợp lệ.' };
    }
    return {
      ok: true,
      ext: '.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      kind: 'word',
    };
  }

  return { ok: false, error: 'Tệp không hợp lệ.' };
}

function getAssignedTeachersForStudent(
  db: DbSchema,
  student: DbSchema['users'][number]
): DbSchema['users'] {
  return db.users.filter(
    (u) => u.role === 'admin' && u.status === 'active' && isStudentInTeacherScope(u, student)
  );
}

function canAccessSupportThread(
  actor: DbSchema['users'][number],
  thread: SupportThread,
  db: DbSchema
): boolean {
  if (actor.role === 'student') {
    return actor.id === thread.studentId;
  }
  if (actor.role === 'admin') {
    const student = db.users.find((u) => u.id === thread.studentId);
    if (student) {
      return isStudentInTeacherScope(actor, student);
    }
    return thread.assignedTeacherIds.includes(actor.id);
  }
  return false;
}

function recordSupportEvent(
  db: DbSchema,
  payload: Omit<SupportThreadEvent, 'id' | 'createdAt'>
) {
  db.supportThreadEvents = db.supportThreadEvents || [];
  db.supportThreadEvents.unshift({
    id: `supevt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
    ...payload,
  });
}

function pushAppNotification(
  db: DbSchema,
  payload: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>
): AppNotification {
  db.notifications = db.notifications || [];
  const notif: AppNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    isRead: false,
    createdAt: new Date().toISOString(),
    ...payload,
  };
  db.notifications.unshift(notif);
  // Cap per user to last 120 notifications
  const userNotifs = db.notifications.filter((n) => n.userId === payload.userId);
  if (userNotifs.length > 120) {
    const keepIds = new Set(userNotifs.slice(0, 120).map((n) => n.id));
    db.notifications = db.notifications.filter(
      (n) => n.userId !== payload.userId || keepIds.has(n.id)
    );
  }
  return notif;
}

function sanitizeLinkedResourcesInput(raw: unknown): SupportLinkedResource[] {
  if (!Array.isArray(raw)) return [];
  const allowed = new Set([
    'lesson',
    'quiz_result',
    'diagnostic_attempt',
    'alkane_attempt',
    'study_task',
    'study_note',
    'study_artifact',
  ]);
  const results: SupportLinkedResource[] = [];
  for (const item of raw.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const type = String(obj.type || '');
    const referenceId = String(obj.referenceId || '').trim();
    const title = String(obj.title || '').trim();
    if (!allowed.has(type) || !referenceId || !title) continue;
    results.push({
      type: type as SupportLinkedResource['type'],
      referenceId,
      ...(typeof obj.lessonId === 'number' && Number.isFinite(obj.lessonId)
        ? { lessonId: obj.lessonId }
        : {}),
      ...(obj.lessonTab === 'theory' || obj.lessonTab === 'experiments' || obj.lessonTab === 'quiz'
        ? { lessonTab: obj.lessonTab }
        : {}),
      title: title.slice(0, 200),
      ...(obj.summary ? { summary: String(obj.summary).slice(0, 300) } : {}),
    });
  }
  return results;
}

function buildLinkableWorksForStudent(db: DbSchema, studentId: string): SupportLinkedResource[] {
  const works: SupportLinkedResource[] = [];

  for (const qr of (db.quizResults || []).filter((r) => r.userId === studentId).slice(0, 15)) {
    works.push({
      type: 'quiz_result',
      referenceId: qr.id,
      lessonId: qr.lessonId,
      lessonTab: 'quiz',
      title: `Bài kiểm tra 10 câu · ${getLessonTitleById(qr.lessonId)}`,
      summary: `${qr.score}/10 điểm (${qr.correctCount}/${qr.totalQuestions} câu đúng)`,
    });
  }

  for (const ak of (db.alkaneAttempts || []).filter((a) => a && a.userId === studentId).slice(0, 10)) {
    works.push({
      type: 'alkane_attempt',
      referenceId: String(ak.id),
      lessonId: 15,
      title: `${ak.examTitle || ALKANE_EXAM_TITLE}`,
      summary: `${String(ak.totalScore).replace('.', ',')}/10 điểm · Nộp ${new Date(ak.submittedAt).toLocaleDateString('vi-VN')}`,
    });
  }

  for (const da of (db.diagnosticAttempts || [])
    .filter((a) => a.userId === studentId && a.status === 'submitted')
    .slice(0, 10)) {
    works.push({
      type: 'diagnostic_attempt',
      referenceId: da.id,
      lessonId: da.lessonId,
      title: `Kiểm tra ban đầu · ${getLessonTitleById(da.lessonId)} (Lượt #${da.attemptNumber})`,
      summary: da.result
        ? `Đúng ${da.result.correctCount}/${da.result.totalQuestions} câu`
        : 'Đã nộp bài',
    });
  }

  for (const note of (db.studyNotes || []).filter((n) => n.userId === studentId).slice(0, 15)) {
    works.push({
      type: 'study_note',
      referenceId: note.id,
      ...(note.lessonId ? { lessonId: note.lessonId } : {}),
      title: `Ghi chú: ${note.title}`,
      summary: note.content.slice(0, 110),
    });
  }

  for (const task of (db.studyTasks || []).filter((t) => t.userId === studentId).slice(0, 15)) {
    works.push({
      type: 'study_task',
      referenceId: task.id,
      lessonId: task.lessonId,
      title: `Nhiệm vụ: ${task.title}`,
      summary: `${getLessonTitleById(task.lessonId)} · Hạn ${task.personalDueDate}`,
    });
  }

  for (const art of (db.studyArtifacts || []).filter((a) => a.userId === studentId).slice(0, 15)) {
    works.push({
      type: 'study_artifact',
      referenceId: art.id,
      ...(art.lessonId ? { lessonId: art.lessonId } : {}),
      title: `Sản phẩm: ${art.title}`,
      summary: art.fileName ? `Tệp: ${art.fileName}` : (art.textContent || '').slice(0, 90),
    });
  }

  return works;
}

// Active WebSocket connections indexed by userId
const wsClientsByUserId = new Map<string, Set<WebSocket>>();

function broadcastSupportEvent(userIds: string[], payload: unknown) {
  const serialized = JSON.stringify(payload);
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  for (const uid of uniqueIds) {
    const sockets = wsClientsByUserId.get(uid);
    if (!sockets) continue;
    for (const sock of sockets) {
      if (sock.readyState === WebSocket.OPEN) {
        try {
          sock.send(serialized);
        } catch {
          // Ignore broken socket
        }
      }
    }
  }
}

// 14a. Upload config
app.get('/api/support/config', (req, res) => {
  res.json(SUPPORT_UPLOAD_CONFIG);
});

// 14b. Linkable works for student (or teacher viewing scoped student)
app.get('/api/support/linkable-works', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const requestedStudentId = String(req.query.studentId || actor.id).trim();
  if (actor.role === 'student' && requestedStudentId !== actor.id) {
    return res.status(403).json({ error: 'Không thể xem bài làm của học sinh khác.' });
  }
  if (actor.role === 'admin' && requestedStudentId !== actor.id) {
    const student = db.users.find((u) => u.id === requestedStudentId);
    if (student && !isStudentInTeacherScope(actor, student)) {
      return res.status(403).json({ error: 'Học sinh không thuộc lớp phụ trách.' });
    }
  }

  res.json({ works: buildLinkableWorksForStudent(db, requestedStudentId) });
});

// 14c. Upload single support attachment (JPG/JPEG/PNG/WEBP/DOC/DOCX, max 10MB)
app.post('/api/support/attachments', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập để tải tệp.' });

  const { fileName, mimeType, fileBase64, threadId } = req.body || {};
  if (!fileName || !fileBase64 || typeof fileBase64 !== 'string') {
    return res.status(400).json({ error: 'Thiếu dữ liệu tệp đính kèm.' });
  }

  if (threadId) {
    const thread = (db.supportThreads || []).find((t) => t.id === String(threadId));
    if (!thread) {
      return res.status(404).json({ error: 'Không tìm thấy luồng trao đổi.' });
    }
    if (!canAccessSupportThread(actor, thread, db)) {
      return res.status(403).json({ error: 'Bạn không có quyền đính kèm tệp vào luồng trao đổi này.' });
    }
  }

  const base64Clean = fileBase64.includes(',') ? fileBase64.split(',').pop() || '' : fileBase64;
  const buffer = Buffer.from(base64Clean, 'base64');
  if (buffer.length === 0) {
    return res.status(400).json({ error: 'Tệp trống hoặc không hợp lệ.' });
  }
  if (buffer.length > SUPPORT_UPLOAD_CONFIG.maxFileSizeBytes) {
    return res.status(400).json({
      error: `Tệp vượt quá giới hạn tối đa ${Math.round(SUPPORT_UPLOAD_CONFIG.maxFileSizeBytes / (1024 * 1024))} MB.`,
    });
  }

  const validation = detectAllowedSupportFile(String(fileName), String(mimeType || ''), buffer);
  if ('error' in validation) {
    return res.status(400).json({ error: validation.error });
  }

  if (!fs.existsSync(SUPPORT_UPLOADS_DIR)) {
    fs.mkdirSync(SUPPORT_UPLOADS_DIR, { recursive: true });
  }

  const attachmentId = `supatt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const fileNameOnDisk = `${attachmentId}${validation.ext}`;
  const diskPath = resolveSafeSupportUploadPath(fileNameOnDisk);
  if (!diskPath) {
    return res.status(400).json({ error: 'Tên tệp lưu trữ không an toàn.' });
  }

  fs.writeFileSync(diskPath, buffer);

  const attachment: SupportAttachment = {
    id: attachmentId,
    threadId: threadId ? String(threadId) : null,
    messageId: null,
    uploaderId: actor.id,
    uploaderRole: actor.role,
    originalName: path.basename(String(fileName)).slice(0, 180),
    fileNameOnDisk,
    mimeType: validation.mimeType,
    fileSize: buffer.length,
    kind: validation.kind,
    createdAt: new Date().toISOString(),
  };

  db.supportAttachments = db.supportAttachments || [];
  db.supportAttachments.push(attachment);
  saveDatabase(db);

  res.status(201).json({ attachment });
});

// 14d. Authenticated attachment download / inline image preview
app.get('/api/support/attachments/:attachmentId', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập để mở tệp.' });

  const att = (db.supportAttachments || []).find((a) => a.id === req.params.attachmentId);
  if (!att) return res.status(404).json({ error: 'Không tìm thấy tệp đính kèm.' });

  let authorized = false;
  if (att.threadId) {
    const thread = (db.supportThreads || []).find((t) => t.id === att.threadId);
    if (thread && canAccessSupportThread(actor, thread, db)) {
      authorized = true;
    }
  } else if (att.uploaderId === actor.id) {
    authorized = true;
  }

  if (!authorized) {
    return res.status(403).json({ error: 'Bạn không có quyền xem hoặc tải tệp riêng tư này.' });
  }

  const diskPath = resolveSafeSupportUploadPath(att.fileNameOnDisk);
  if (!diskPath || !fs.existsSync(diskPath)) {
    return res.status(404).json({ error: 'Tệp không còn tồn tại trên máy chủ.' });
  }

  const forceDownload = String(req.query.download || '') === '1' || att.kind === 'word';
  const safeEncodedName = encodeURIComponent(att.originalName);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', att.mimeType);
  res.setHeader(
    'Content-Disposition',
    `${forceDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${safeEncodedName}`
  );
  res.sendFile(diskPath);
});

// 14e. List Support Threads (Student: own only; Teacher/Admin: scoped by assignedClasses)
app.get('/api/support/threads', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập để xem thắc mắc.' });

  const classFilter = String(req.query.className || 'ALL').trim();
  const lessonFilter = req.query.lessonId ? Number(req.query.lessonId) : null;
  const statusFilter = String(req.query.status || 'ALL').trim();
  const unreadOnly = String(req.query.unreadOnly || '') === 'true';
  const contextTypeFilter = String(req.query.contextType || 'ALL').trim();
  const contextRefIdFilter = String(req.query.contextRefId || '').trim();
  const search = String(req.query.search || '').trim().toLowerCase();

  let threads = (db.supportThreads || []).filter((t) => canAccessSupportThread(actor, t, db));

  const unreadCount =
    actor.role === 'admin'
      ? threads.filter((t) => t.hasUnreadForTeacher).length
      : threads.filter((t) => t.hasUnreadForStudent).length;

  const availableClasses =
    actor.role === 'admin'
      ? Array.from(
          new Set(
            db.users
              .filter((u) => u.role === 'student' && isStudentInTeacherScope(actor, u) && u.className)
              .map((u) => u.className!)
          )
        ).sort()
      : [];

  if (classFilter && classFilter !== 'ALL') {
    threads = threads.filter((t) => t.studentClassName === classFilter);
  }
  if (lessonFilter && Number.isFinite(lessonFilter)) {
    threads = threads.filter((t) => t.contextLessonId === lessonFilter);
  }
  if (statusFilter && statusFilter !== 'ALL') {
    threads = threads.filter((t) => t.status === statusFilter);
  }
  if (contextTypeFilter && contextTypeFilter !== 'ALL') {
    threads = threads.filter((t) => t.contextType === contextTypeFilter);
  }
  if (contextRefIdFilter) {
    threads = threads.filter((t) => t.contextRefId === contextRefIdFilter);
  }
  if (unreadOnly) {
    threads = threads.filter((t) =>
      actor.role === 'admin' ? t.hasUnreadForTeacher : t.hasUnreadForStudent
    );
  }
  if (search) {
    threads = threads.filter(
      (t) =>
        t.title.toLowerCase().includes(search) ||
        t.studentName.toLowerCase().includes(search) ||
        t.contextLabel.toLowerCase().includes(search) ||
        t.whatIsStuck.toLowerCase().includes(search)
    );
  }

  threads = [...threads].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  res.json({
    threads,
    unreadCount,
    availableClasses,
  });
});

// 14f. Create a new Support Thread (Student only, private by default)
app.post('/api/support/threads', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });
  if (actor.role !== 'student') {
    return res.status(403).json({ error: 'Chỉ tài khoản học sinh mới gửi thắc mắc mới.' });
  }

  const {
    title,
    contextType,
    contextLessonId,
    contextRefId,
    contextLabel,
    whatIsStuck,
    whatTried,
    triedMode,
    linkedInitialWork,
    attachmentIds,
    clientRequestId,
  } = req.body || {};

  const trimmedReqId =
    typeof clientRequestId === 'string' && clientRequestId.trim()
      ? clientRequestId.trim()
      : undefined;

  db.supportThreads = db.supportThreads || [];
  db.supportMessages = db.supportMessages || [];
  db.supportAttachments = db.supportAttachments || [];

  // Idempotency check
  if (trimmedReqId) {
    const existing = db.supportThreads.find(
      (t) => t.studentId === actor.id && t.clientRequestId === trimmedReqId
    );
    if (existing) {
      const messages = db.supportMessages.filter((m) => m.threadId === existing.id);
      const attachments = db.supportAttachments.filter((a) => a.threadId === existing.id);
      return res.json({ thread: existing, messages, attachments, duplicate: true });
    }
  }

  const cleanTitle = String(title || '').trim();
  const cleanStuck = String(whatIsStuck || '').trim();
  const cleanTriedMode: SupportTriedMode =
    triedMode === 'linked_work' || triedMode === 'not_sure_where_to_start'
      ? triedMode
      : 'written';
  const cleanTried =
    cleanTriedMode === 'not_sure_where_to_start'
      ? String(whatTried || 'Em chưa biết bắt đầu từ đâu').trim()
      : String(whatTried || '').trim();

  if (!cleanTitle) {
    return res.status(400).json({ error: 'Vui lòng nhập tiêu đề ngắn cho thắc mắc.' });
  }
  if (!cleanStuck) {
    return res.status(400).json({
      error: 'Vui lòng nêu ngắn gọn phần em chưa hiểu hoặc nội dung cần hỗ trợ.',
    });
  }
  if (cleanTriedMode === 'written' && !cleanTried && !linkedInitialWork) {
    return res.status(400).json({
      error: 'Vui lòng ghi ngắn cách em đã thử, đính kèm bài làm, hoặc chọn "Em chưa biết bắt đầu từ đâu".',
    });
  }

  const safeAttIds = Array.isArray(attachmentIds) ? attachmentIds.map(String) : [];
  if (safeAttIds.length > SUPPORT_UPLOAD_CONFIG.maxFilesPerMessage) {
    return res.status(400).json({
      error: `Mỗi tin nhắn chỉ đính kèm tối đa ${SUPPORT_UPLOAD_CONFIG.maxFilesPerMessage} tệp.`,
    });
  }

  const validAtts: SupportAttachment[] = [];
  for (const attId of safeAttIds) {
    const att = db.supportAttachments.find(
      (a) => a.id === attId && a.uploaderId === actor.id && (!a.threadId || a.threadId === null)
    );
    if (!att) {
      return res.status(400).json({ error: 'Tệp đính kèm không hợp lệ hoặc chưa được tải lên.' });
    }
    validAtts.push(att);
  }

  const sanitizedLinkedWork = linkedInitialWork
    ? sanitizeLinkedResourcesInput([linkedInitialWork])[0] || null
    : null;

  const assignedTeachers = getAssignedTeachersForStudent(db, actor);
  const assignedTeacherIds = assignedTeachers.map((t) => t.id);

  const nowIso = new Date().toISOString();
  const threadId = `supthr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const validContextTypes = new Set<SupportContextType>([
    'lesson',
    'quiz',
    'practice_exercise',
    'alkane_exam',
    'diagnostic',
    'study_task',
    'general',
  ]);
  const resolvedContextType: SupportContextType = validContextTypes.has(contextType)
    ? contextType
    : 'general';

  const newThread: SupportThread = {
    id: threadId,
    studentId: actor.id,
    studentName: actor.fullName,
    studentClassName: actor.className || '11A1',
    assignedTeacherIds,
    title: cleanTitle.slice(0, 160),
    contextType: resolvedContextType,
    ...(typeof contextLessonId === 'number' && Number.isFinite(contextLessonId)
      ? { contextLessonId }
      : {}),
    ...(contextRefId ? { contextRefId: String(contextRefId) } : {}),
    contextLabel: String(contextLabel || 'Học tập chung').slice(0, 200),
    whatIsStuck: cleanStuck.slice(0, 2500),
    whatTried: cleanTried.slice(0, 2500),
    triedMode: cleanTriedMode,
    linkedInitialWork: sanitizedLinkedWork,
    status: 'waiting_reply',
    studentResolutionNote: null,
    studentResolutionLinkedWork: null,
    resolvedAt: null,
    reopenedAt: null,
    studentLastReadAt: nowIso,
    teacherLastReadAt: null,
    hasUnreadForStudent: false,
    hasUnreadForTeacher: true,
    messageCount: 1,
    lastMessagePreview: cleanStuck.slice(0, 120),
    ...(trimmedReqId ? { clientRequestId: trimmedReqId } : {}),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const firstMessageId = `supmsg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const firstMessage: SupportMessage = {
    id: firstMessageId,
    threadId,
    senderId: actor.id,
    senderName: actor.fullName,
    senderRole: 'student',
    content: cleanStuck,
    quotedMessageId: null,
    quotedPreview: null,
    attachmentIds: validAtts.map((a) => a.id),
    linkedResources: sanitizedLinkedWork ? [sanitizedLinkedWork] : [],
    ...(trimmedReqId ? { clientRequestId: trimmedReqId } : {}),
    editHistory: [],
    editedAt: null,
    createdAt: nowIso,
  };

  for (const att of validAtts) {
    att.threadId = threadId;
    att.messageId = firstMessageId;
  }

  db.supportThreads.unshift(newThread);
  db.supportMessages.push(firstMessage);

  recordSupportEvent(db, {
    threadId,
    eventType: 'created',
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: 'student',
    summary: `Học sinh gửi thắc mắc mới (${newThread.contextLabel})`,
  });

  const createdNotifications: AppNotification[] = [];
  for (const teacher of assignedTeachers) {
    createdNotifications.push(
      pushAppNotification(db, {
        userId: teacher.id,
        type: 'support_new_thread',
        title: `Thắc mắc mới từ ${actor.fullName} (${actor.className || 'Lớp 11'})`,
        message: `${newThread.title} · ${newThread.contextLabel}`,
        threadId,
      })
    );
  }

  saveDatabase(db);

  broadcastSupportEvent([actor.id, ...assignedTeacherIds], {
    type: 'support:thread_updated',
    thread: newThread,
    message: firstMessage,
  });
  for (const n of createdNotifications) {
    broadcastSupportEvent([n.userId], {
      type: 'support:notification_created',
      notification: n,
    });
  }

  res.status(201).json({
    thread: newThread,
    messages: [firstMessage],
    attachments: validAtts,
  });
});

// 14g. Get single Support Thread detail (marks "Đã đọc" for recipient ONLY, never "Đã hiểu")
app.get('/api/support/threads/:threadId', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const thread = (db.supportThreads || []).find((t) => t.id === req.params.threadId);
  if (!thread) return res.status(404).json({ error: 'Không tìm thấy luồng trao đổi.' });
  if (!canAccessSupportThread(actor, thread, db)) {
    return res.status(403).json({ error: 'Bạn không có quyền xem luồng trao đổi riêng tư này.' });
  }

  const nowIso = new Date().toISOString();
  const skipMarkRead = String(req.query.peek || '') === '1';
  let mutated = false;

  if (!skipMarkRead) {
    if (actor.role === 'student') {
      if (thread.hasUnreadForStudent || !thread.studentLastReadAt) {
        thread.hasUnreadForStudent = false;
        thread.studentLastReadAt = nowIso;
        recordSupportEvent(db, {
          threadId: thread.id,
          eventType: 'opened_by_student',
          actorId: actor.id,
          actorName: actor.fullName,
          actorRole: 'student',
          summary: 'Học sinh đã mở xem trao đổi (chưa đồng nghĩa đã hiểu bài)',
        });
        mutated = true;
      } else {
        thread.studentLastReadAt = nowIso;
        mutated = true;
      }
    } else if (actor.role === 'admin') {
      if (thread.hasUnreadForTeacher || !thread.teacherLastReadAt) {
        thread.hasUnreadForTeacher = false;
        thread.teacherLastReadAt = nowIso;
        recordSupportEvent(db, {
          threadId: thread.id,
          eventType: 'opened_by_teacher',
          actorId: actor.id,
          actorName: actor.fullName,
          actorRole: 'admin',
          summary: `Giáo viên ${actor.fullName} đã đọc thắc mắc`,
        });
        mutated = true;
      } else {
        thread.teacherLastReadAt = nowIso;
        mutated = true;
      }
    }

    // Mark related notifications as read for this actor
    if (db.notifications) {
      for (const n of db.notifications) {
        if (n.userId === actor.id && n.threadId === thread.id && !n.isRead) {
          n.isRead = true;
          mutated = true;
        }
      }
    }
    if (mutated) saveDatabase(db);
  }

  const usersMap = new Map(db.users.map((u) => [u.id, u]));
  const messages = (db.supportMessages || [])
    .filter((m) => m.threadId === thread.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((m) => {
      const sender = usersMap.get(m.senderId);
      if (!sender) return m;
      return {
        ...m,
        senderAvatarUrl: sender.avatarUrl,
        senderAvatarConfig: normalizeUserAvatarData(sender),
        senderTeacherStatus: sender.role === 'admin' ? sender.teacherStatus || 'online' : undefined,
      };
    });
  const attachments = (db.supportAttachments || []).filter((a) => a.threadId === thread.id);
  const events = (db.supportThreadEvents || [])
    .filter((e) => e.threadId === thread.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ thread, messages, attachments, events });
});

// 14h. Post follow-up message in Support Thread (Student or Teacher)
app.post('/api/support/threads/:threadId/messages', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const thread = (db.supportThreads || []).find((t) => t.id === req.params.threadId);
  if (!thread) return res.status(404).json({ error: 'Không tìm thấy luồng trao đổi.' });
  if (!canAccessSupportThread(actor, thread, db)) {
    return res.status(403).json({ error: 'Bạn không có quyền gửi phản hồi vào luồng này.' });
  }

  const { content, quotedMessageId, attachmentIds, linkedResources, clientRequestId } = req.body || {};
  const trimmedReqId =
    typeof clientRequestId === 'string' && clientRequestId.trim()
      ? clientRequestId.trim()
      : undefined;

  db.supportMessages = db.supportMessages || [];
  db.supportAttachments = db.supportAttachments || [];

  if (trimmedReqId) {
    const existingMsg = db.supportMessages.find(
      (m) => m.threadId === thread.id && m.senderId === actor.id && m.clientRequestId === trimmedReqId
    );
    if (existingMsg) {
      const msgAtts = db.supportAttachments.filter((a) => existingMsg.attachmentIds.includes(a.id));
      return res.json({ thread, message: existingMsg, attachments: msgAtts, duplicate: true });
    }
  }

  const cleanContent = String(content || '').trim();
  const safeAttIds = Array.isArray(attachmentIds) ? attachmentIds.map(String) : [];
  const safeLinked = sanitizeLinkedResourcesInput(linkedResources);

  if (!cleanContent && safeAttIds.length === 0 && safeLinked.length === 0) {
    return res.status(400).json({ error: 'Vui lòng nhập nội dung tin nhắn hoặc đính kèm tệp.' });
  }
  if (safeAttIds.length > SUPPORT_UPLOAD_CONFIG.maxFilesPerMessage) {
    return res.status(400).json({
      error: `Mỗi tin nhắn chỉ đính kèm tối đa ${SUPPORT_UPLOAD_CONFIG.maxFilesPerMessage} tệp.`,
    });
  }

  const validAtts: SupportAttachment[] = [];
  for (const attId of safeAttIds) {
    const att = db.supportAttachments.find(
      (a) =>
        a.id === attId &&
        a.uploaderId === actor.id &&
        (!a.threadId || a.threadId === thread.id) &&
        !a.messageId
    );
    if (!att) {
      return res.status(400).json({ error: 'Có tệp đính kèm không hợp lệ hoặc chưa tải xong.' });
    }
    validAtts.push(att);
  }

  let quotedPreview: SupportMessage['quotedPreview'] = null;
  let validQuotedId: string | null = null;
  if (quotedMessageId) {
    const targetQuoted = db.supportMessages.find(
      (m) => m.id === String(quotedMessageId) && m.threadId === thread.id
    );
    if (targetQuoted) {
      validQuotedId = targetQuoted.id;
      quotedPreview = {
        senderName: targetQuoted.senderName,
        senderRole: targetQuoted.senderRole,
        excerpt:
          targetQuoted.content.trim().slice(0, 140) ||
          (targetQuoted.attachmentIds.length > 0 ? '[Tệp đính kèm]' : '[Tài nguyên đính kèm]'),
      };
    }
  }

  const nowIso = new Date().toISOString();
  const messageId = `supmsg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const newMessage: SupportMessage = {
    id: messageId,
    threadId: thread.id,
    senderId: actor.id,
    senderName: actor.fullName,
    senderRole: actor.role,
    content: cleanContent,
    quotedMessageId: validQuotedId,
    quotedPreview,
    attachmentIds: validAtts.map((a) => a.id),
    linkedResources: safeLinked,
    ...(trimmedReqId ? { clientRequestId: trimmedReqId } : {}),
    editHistory: [],
    editedAt: null,
    createdAt: nowIso,
  };

  for (const att of validAtts) {
    att.threadId = thread.id;
    att.messageId = messageId;
  }

  db.supportMessages.push(newMessage);

  const wasResolved = thread.status === 'resolved_by_student';
  let statusChangedToReopened = false;
  if (actor.role === 'admin') {
    thread.status = 'discussing';
    thread.hasUnreadForStudent = true;
    thread.hasUnreadForTeacher = false;
    thread.teacherLastReadAt = nowIso;
  } else {
    if (wasResolved) {
      thread.status = 'reopened';
      thread.reopenedAt = nowIso;
      statusChangedToReopened = true;
    } else if (thread.status !== 'waiting_reply') {
      thread.status = 'discussing';
    }
    thread.hasUnreadForTeacher = true;
    thread.hasUnreadForStudent = false;
    thread.studentLastReadAt = nowIso;
  }

  thread.messageCount = db.supportMessages.filter((m) => m.threadId === thread.id).length;
  thread.lastMessagePreview =
    cleanContent.slice(0, 120) ||
    (validAtts.length > 0 ? `Đã gửi ${validAtts.length} tệp đính kèm` : 'Đã gửi tài nguyên');
  thread.updatedAt = nowIso;

  recordSupportEvent(db, {
    threadId: thread.id,
    eventType: statusChangedToReopened
      ? 'reopened'
      : actor.role === 'admin'
      ? 'teacher_replied'
      : 'student_replied',
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    summary: statusChangedToReopened
      ? 'Học sinh gửi thắc mắc bổ sung và mở lại trao đổi'
      : actor.role === 'admin'
      ? `Giáo viên ${actor.fullName} đã phản hồi`
      : 'Học sinh đã phản hồi tiếp trong trao đổi',
  });

  const createdNotifications: AppNotification[] = [];
  if (actor.role === 'admin') {
    createdNotifications.push(
      pushAppNotification(db, {
        userId: thread.studentId,
        type: 'support_reply',
        title: `${actor.fullName} đã phản hồi thắc mắc của em`,
        message: `${thread.title}: ${thread.lastMessagePreview}`,
        threadId: thread.id,
      })
    );
  } else {
    const student = db.users.find((u) => u.id === thread.studentId);
    const teachers = student ? getAssignedTeachersForStudent(db, student) : [];
    const teacherIds = teachers.length > 0 ? teachers.map((t) => t.id) : thread.assignedTeacherIds;
    for (const tid of teacherIds) {
      createdNotifications.push(
        pushAppNotification(db, {
          userId: tid,
          type: statusChangedToReopened ? 'support_reopened' : 'support_reply',
          title: statusChangedToReopened
            ? `${thread.studentName} đã mở lại thắc mắc`
            : `${thread.studentName} vừa nhắn thêm`,
          message: `${thread.title}: ${thread.lastMessagePreview}`,
          threadId: thread.id,
        })
      );
    }
  }

  saveDatabase(db);

  const student = db.users.find((u) => u.id === thread.studentId);
  const teacherIds = student
    ? getAssignedTeachersForStudent(db, student).map((t) => t.id)
    : thread.assignedTeacherIds;
  const enrichedMessage: SupportMessage = {
    ...newMessage,
    senderAvatarUrl: actor.avatarUrl,
    senderAvatarConfig: normalizeUserAvatarData(actor),
    senderTeacherStatus: actor.role === 'admin' ? actor.teacherStatus || 'online' : undefined,
  };

  broadcastSupportEvent([thread.studentId, ...teacherIds], {
    type: 'support:message_created',
    thread,
    message: enrichedMessage,
    attachments: validAtts,
  });
  for (const n of createdNotifications) {
    broadcastSupportEvent([n.userId], {
      type: 'support:notification_created',
      notification: n,
    });
  }

  res.status(201).json({ thread, message: enrichedMessage, attachments: validAtts });
});

// 14i. Edit own message (preserves explicit editHistory)
app.put('/api/support/messages/:messageId', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const msg = (db.supportMessages || []).find((m) => m.id === req.params.messageId);
  if (!msg) return res.status(404).json({ error: 'Không tìm thấy tin nhắn.' });
  if (msg.senderId !== actor.id) {
    return res.status(403).json({ error: 'Bạn chỉ có thể chỉnh sửa tin nhắn do mình gửi.' });
  }

  const thread = (db.supportThreads || []).find((t) => t.id === msg.threadId);
  if (!thread || !canAccessSupportThread(actor, thread, db)) {
    return res.status(403).json({ error: 'Không có quyền truy cập luồng trao đổi.' });
  }

  const nextContent = String(req.body?.content || '').trim();
  if (!nextContent && msg.attachmentIds.length === 0) {
    return res.status(400).json({ error: 'Nội dung tin nhắn không được để trống.' });
  }
  if (nextContent === msg.content) {
    return res.json({ message: msg, thread });
  }

  const nowIso = new Date().toISOString();
  msg.editHistory = msg.editHistory || [];
  msg.editHistory.push({
    previousContent: msg.content,
    editedAt: nowIso,
    editedBy: actor.fullName,
  });
  msg.content = nextContent;
  msg.editedAt = nowIso;
  thread.updatedAt = nowIso;

  recordSupportEvent(db, {
    threadId: thread.id,
    eventType: 'message_edited',
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    summary: `${actor.fullName} đã chỉnh sửa một tin nhắn (đã lưu lịch sử phiên bản trước)`,
  });

  saveDatabase(db);

  const student = db.users.find((u) => u.id === thread.studentId);
  const teacherIds = student
    ? getAssignedTeachersForStudent(db, student).map((t) => t.id)
    : thread.assignedTeacherIds;
  broadcastSupportEvent([thread.studentId, ...teacherIds], {
    type: 'support:thread_updated',
    thread,
    message: msg,
  });

  res.json({ message: msg, thread });
});

// 14j. Student confirms understanding ("Em đã hiểu và có thể tiếp tục")
app.post('/api/support/threads/:threadId/resolve', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const thread = (db.supportThreads || []).find((t) => t.id === req.params.threadId);
  if (!thread) return res.status(404).json({ error: 'Không tìm thấy luồng trao đổi.' });
  if (actor.role !== 'student' || actor.id !== thread.studentId) {
    return res.status(403).json({ error: 'Chỉ học sinh đặt câu hỏi mới xác nhận "Em đã hiểu".' });
  }

  const resolutionNote = String(req.body?.resolutionNote || '').trim();
  if (!resolutionNote) {
    return res.status(400).json({
      error: 'Vui lòng ghi ngắn điều em đã hiểu thêm hoặc phần em đã sửa được.',
    });
  }

  const linkedWork = req.body?.linkedWork
    ? sanitizeLinkedResourcesInput([req.body.linkedWork])[0] || null
    : null;
  const attachmentIds = Array.isArray(req.body?.attachmentIds)
    ? req.body.attachmentIds.map(String)
    : [];

  const validAtts: SupportAttachment[] = [];
  for (const attId of attachmentIds.slice(0, SUPPORT_UPLOAD_CONFIG.maxFilesPerMessage)) {
    const att = (db.supportAttachments || []).find(
      (a) => a.id === attId && a.uploaderId === actor.id && !a.messageId
    );
    if (att) validAtts.push(att);
  }

  const nowIso = new Date().toISOString();
  thread.status = 'resolved_by_student';
  thread.studentResolutionNote = resolutionNote.slice(0, 1500);
  thread.studentResolutionLinkedWork = linkedWork;
  thread.resolvedAt = nowIso;
  thread.studentLastReadAt = nowIso;
  thread.hasUnreadForStudent = false;
  thread.hasUnreadForTeacher = true;
  thread.updatedAt = nowIso;

  const confirmMsgId = `supmsg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const confirmMessage: SupportMessage = {
    id: confirmMsgId,
    threadId: thread.id,
    senderId: actor.id,
    senderName: actor.fullName,
    senderRole: 'student',
    content: `[Xác nhận đã hiểu] ${resolutionNote}`,
    quotedMessageId: null,
    quotedPreview: null,
    attachmentIds: validAtts.map((a) => a.id),
    linkedResources: linkedWork ? [linkedWork] : [],
    editHistory: [],
    editedAt: null,
    createdAt: nowIso,
  };
  for (const att of validAtts) {
    att.threadId = thread.id;
    att.messageId = confirmMsgId;
  }
  db.supportMessages = db.supportMessages || [];
  db.supportMessages.push(confirmMessage);
  thread.messageCount = db.supportMessages.filter((m) => m.threadId === thread.id).length;
  thread.lastMessagePreview = confirmMessage.content.slice(0, 120);

  recordSupportEvent(db, {
    threadId: thread.id,
    eventType: 'resolved_by_student',
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: 'student',
    summary: `Học sinh xác nhận đã hiểu: "${resolutionNote.slice(0, 90)}"`,
  });

  const teacherIds = getAssignedTeachersForStudent(db, actor).map((t) => t.id);
  const createdNotifications: AppNotification[] = [];
  for (const tid of teacherIds) {
    createdNotifications.push(
      pushAppNotification(db, {
        userId: tid,
        type: 'support_resolved',
        title: `${actor.fullName} đã xác nhận hiểu bài`,
        message: `${thread.title}: ${resolutionNote.slice(0, 100)}`,
        threadId: thread.id,
      })
    );
  }

  saveDatabase(db);

  broadcastSupportEvent([actor.id, ...teacherIds], {
    type: 'support:message_created',
    thread,
    message: confirmMessage,
    attachments: validAtts,
  });
  for (const n of createdNotifications) {
    broadcastSupportEvent([n.userId], {
      type: 'support:notification_created',
      notification: n,
    });
  }

  res.json({ thread, message: confirmMessage, attachments: validAtts });
});

// 14k. Notifications endpoints (real server-backed alerts for TopBar)
app.get('/api/notifications/:userId', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });
  if (actor.id !== req.params.userId) {
    return res.status(403).json({ error: 'Không thể đọc thông báo của người khác.' });
  }

  const notifications = (db.notifications || [])
    .filter((n) => n.userId === actor.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ notifications, unreadCount });
});

app.post('/api/notifications/read', (req, res) => {
  const db = getDatabase();
  const actor = resolveRequestActor(req, db);
  if (!actor) return res.status(401).json({ error: 'Vui lòng đăng nhập.' });

  const { notificationId, markAll, threadId } = req.body || {};
  db.notifications = db.notifications || [];
  let updated = false;
  for (const n of db.notifications) {
    if (n.userId !== actor.id || n.isRead) continue;
    if (
      markAll === true ||
      (notificationId && n.id === String(notificationId)) ||
      (threadId && n.threadId === String(threadId))
    ) {
      n.isRead = true;
      updated = true;
    }
  }
  if (updated) saveDatabase(db);

  const unreadCount = db.notifications.filter((n) => n.userId === actor.id && !n.isRead).length;
  res.json({ success: true, unreadCount });
});

// ================= VITE & STATIC SERVING =================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);

  // Isolated WebSocket server on /api/support-ws so Vite HMR stays completely untouched
  const wss = new WebSocketServer({ server: httpServer, path: '/api/support-ws' });
  wss.on('connection', (ws, req) => {
    try {
      const reqUrl = new URL(req.url || '/', 'http://localhost');
      const userId = String(reqUrl.searchParams.get('userId') || '').trim();
      const db = getDatabase();
      const user = db.users.find((u) => u.id === userId && u.status === 'active');
      if (!user) {
        ws.close(1008, 'Unauthorized');
        return;
      }

      if (!wsClientsByUserId.has(user.id)) {
        wsClientsByUserId.set(user.id, new Set());
      }
      wsClientsByUserId.get(user.id)!.add(ws);

      ws.on('close', () => {
        const set = wsClientsByUserId.get(user.id);
        if (set) {
          set.delete(ws);
          if (set.size === 0) wsClientsByUserId.delete(user.id);
        }
      });
    } catch {
      ws.close();
    }
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[Học Hóa cùng Thầy Khiêm] Server đang chạy tại http://0.0.0.0:${PORT}`);
  });
}

startServer();
