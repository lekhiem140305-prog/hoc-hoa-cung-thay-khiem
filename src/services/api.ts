import {
  User,
  QuizResult,
  StudentExperimentProgress,
  AlkaneActiveSession,
  AlkaneExamAttempt,
  LeaderboardResponse,
  TeacherSettings,
  DiagnosticLessonStateResponse,
  DiagnosticAttemptClientView,
  DiagnosticAttemptLabel,
  DiagnosticResponseStatus,
  DiagnosticQuestion,
  DiagnosticTestConfig,
  DiagnosticApprovalStatus,
  LearningGoalItem,
  LearningGoalStatus,
  LearningGoalCriterionType,
  LearningGoalSelfAssessmentRating,
  AvailableGoalEvidenceOption,
  StudyPlanItem,
  StudyTaskItem,
  StudyArtifact,
  StudyNoteItem,
  TeacherAssignment,
  StudyPlanAvailableLinkSource,
  StudyPlanEvent,
  StudyPlanScope,
  StudyPlanSelfCheck,
  StudyArtifactType,
  AppNotification,
  SupportAttachment,
  SupportContextType,
  SupportLinkedResource,
  SupportMessage,
  SupportThread,
  SupportThreadEvent,
  SupportTriedMode,
  SupportUploadConfig,
  PublicTeacherSummary,
} from '../types';
import {
  loadTeacherPublicLocal,
  mergeUserWithLocalAvatar,
  saveTeacherPublicLocal,
  saveUserAvatarLocal,
} from '../utils/avatarSystem';
import {
  mergeUserWithLocalCompanion,
  normalizeUserCompanionData,
  saveUserCompanionLocal,
} from '../utils/companionSystem';

function mergeUserWithLocalState(user: User): User {
  return mergeUserWithLocalCompanion(mergeUserWithLocalAvatar(user));
}

const STORAGE_KEY_CURRENT_USER = 'chem_current_user_id';
const STORAGE_KEY_OFFLINE_USERS = 'chem_offline_users';
const STORAGE_KEY_OFFLINE_QUIZ = 'chem_offline_quiz_results';
const STORAGE_KEY_EXP_PROGRESS_PREFIX = 'chem_exp_progress_';
const STORAGE_KEY_ALKANE_ACTIVE_PREFIX = 'chem_alkane_active_';
const STORAGE_KEY_ALKANE_ATTEMPTS_PREFIX = 'chem_alkane_attempts_';
const STORAGE_KEY_ALKANE_WRONG_PREFIX = 'chem_alkane_saved_wrong_';
const STORAGE_KEY_DIAG_DRAFT_PREFIX = 'chem_diag_draft_';
const STORAGE_KEY_DIAG_QUEUE_PREFIX = 'chem_diag_offline_queue_';
const STORAGE_KEY_STUDY_DRAFT_PREFIX = 'chem_study_plan_draft_';
const STORAGE_KEY_SUPPORT_DRAFT_PREFIX = 'chem_support_draft_';

export interface DiagnosticAnswerDraftItem {
  questionId: string;
  responseStatus: DiagnosticResponseStatus;
  selectedDisplayIndex: number | null;
  savedAt: string;
}

function getActorHeaders(actorId?: string): Record<string, string> {
  const effectiveId = actorId || localStorage.getItem(STORAGE_KEY_CURRENT_USER) || '';
  return {
    'Content-Type': 'application/json',
    ...(effectiveId ? { 'x-user-id': effectiveId } : {}),
  };
}

function getDiagDraftKey(userId: string, attemptId: string) {
  return `${STORAGE_KEY_DIAG_DRAFT_PREFIX}${userId}_${attemptId}`;
}

function getDiagQueueKey(userId: string, attemptId: string) {
  return `${STORAGE_KEY_DIAG_QUEUE_PREFIX}${userId}_${attemptId}`;
}

export function readDiagnosticLocalDraft(
  userId: string,
  attemptId: string
): Record<string, DiagnosticAnswerDraftItem> {
  try {
    const raw = localStorage.getItem(getDiagDraftKey(userId, attemptId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function writeDiagnosticLocalDraft(
  userId: string,
  attemptId: string,
  draftMap: Record<string, DiagnosticAnswerDraftItem>
) {
  try {
    localStorage.setItem(getDiagDraftKey(userId, attemptId), JSON.stringify(draftMap));
  } catch {
    // Ignore storage quota issues
  }
}

export function readDiagnosticOfflineQueue(
  userId: string,
  attemptId: string
): DiagnosticAnswerDraftItem[] {
  try {
    const raw = localStorage.getItem(getDiagQueueKey(userId, attemptId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeDiagnosticOfflineQueue(
  userId: string,
  attemptId: string,
  queue: DiagnosticAnswerDraftItem[]
) {
  try {
    if (queue.length === 0) {
      localStorage.removeItem(getDiagQueueKey(userId, attemptId));
    } else {
      localStorage.setItem(getDiagQueueKey(userId, attemptId), JSON.stringify(queue));
    }
  } catch {
    // Ignore storage quota issues
  }
}

export function clearDiagnosticLocalState(userId: string, attemptId: string) {
  try {
    localStorage.removeItem(getDiagDraftKey(userId, attemptId));
    localStorage.removeItem(getDiagQueueKey(userId, attemptId));
  } catch {
    // Ignore
  }
}

function getLocalExperimentProgress(userId: string): Record<string, StudentExperimentProgress> {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_EXP_PROGRESS_PREFIX}${userId}`);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveLocalExperimentProgress(userId: string, progressMap: Record<string, StudentExperimentProgress>) {
  try {
    localStorage.setItem(`${STORAGE_KEY_EXP_PROGRESS_PREFIX}${userId}`, JSON.stringify(progressMap));
  } catch {
    // Ignore storage quota errors
  }
}

// Initial pre-seeded admin in case of local offline fallback
const DEFAULT_ADMIN: User = {
  id: 'admin-lethienkhiem',
  username: 'Lethienkhiem',
  password: '140305',
  fullName: 'Lê Thiện Khiêm',
  role: 'admin',
  status: 'active',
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

function getLocalUsers(): User[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_OFFLINE_USERS);
    if (!raw) {
      const initial = [DEFAULT_ADMIN];
      localStorage.setItem(STORAGE_KEY_OFFLINE_USERS, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!parsed.some((u: User) => u.username.toLowerCase() === 'lethienkhiem')) {
      parsed.push(DEFAULT_ADMIN);
      localStorage.setItem(STORAGE_KEY_OFFLINE_USERS, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return [DEFAULT_ADMIN];
  }
}

function saveLocalUsers(users: User[]) {
  localStorage.setItem(STORAGE_KEY_OFFLINE_USERS, JSON.stringify(users));
}

export const apiService = {
  // Store & Retrieve Current User ID
  getCurrentUserId(): string | null {
    return localStorage.getItem(STORAGE_KEY_CURRENT_USER);
  },

  setCurrentUserId(id: string | null) {
    if (id) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, id);
    } else {
      localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    }
  },

  // Auth: Login
  async login(username: string, password: string, role?: 'student' | 'admin'): Promise<User> {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Đăng nhập không thành công');
      }
      const data = await res.json();
      this.setCurrentUserId(data.user.id);
      return mergeUserWithLocalState(data.user);
    } catch (err: any) {
      // Fallback local lookup
      const users = getLocalUsers();
      const user = users.find(
        (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
      );
      if (!user) {
        throw new Error(err.message || 'Tên đăng nhập hoặc mật khẩu không chính xác');
      }
      if (role && user.role !== role) {
        throw new Error(`Tài khoản này không thuộc vai trò ${role === 'admin' ? 'Giáo viên/Admin' : 'Học sinh'}.`);
      }
      if (user.status === 'locked') {
        throw new Error('Tài khoản của bạn đã bị khoá. Vui lòng liên hệ Thầy Khiêm.');
      }
      user.lastLoginAt = new Date().toISOString();
      saveLocalUsers(users);
      this.setCurrentUserId(user.id);
      const safe = { ...user };
      delete safe.password;
      return safe;
    }
  },

  // Auth: Register (Student)
  async register(params: { fullName: string; className: string; schoolName: string; username: string; password: string }): Promise<User> {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Đăng ký không thành công');
      }
      const data = await res.json();
      this.setCurrentUserId(data.user.id);
      return mergeUserWithLocalState(data.user);
    } catch (err: any) {
      const users = getLocalUsers();
      if (users.some((u) => u.username.toLowerCase() === params.username.trim().toLowerCase())) {
        throw new Error('Tên đăng nhập này đã được sử dụng.');
      }
      const newStudent: User = {
        id: `student_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        username: params.username.trim(),
        password: params.password,
        fullName: params.fullName.trim(),
        className: params.className.trim(),
        schoolName: params.schoolName.trim(),
        role: 'student',
        status: 'active',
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
      users.push(newStudent);
      saveLocalUsers(users);
      this.setCurrentUserId(newStudent.id);
      const safe = { ...newStudent };
      delete safe.password;
      return safe;
    }
  },

  // Get current user on page reload
  async getUser(id: string): Promise<User> {
    try {
      const res = await fetch(`/api/users/${id}`);
      if (!res.ok) {
        throw new Error('Failed to fetch user');
      }
      const data = await res.json();
      return mergeUserWithLocalState(data.user);
    } catch {
      const users = getLocalUsers();
      const user = users.find((u) => u.id === id);
      if (!user) throw new Error('Không tìm thấy tài khoản');
      const safe = { ...user };
      delete safe.password;
      return mergeUserWithLocalState(safe);
    }
  },

  async getTeacherPublicProfile(): Promise<PublicTeacherSummary | null> {
    try {
      const res = await fetch('/api/public/teacher-profile');
      if (!res.ok) throw new Error('Failed to fetch teacher profile');
      const data = await res.json();
      if (data.teacher) {
        saveTeacherPublicLocal(data.teacher);
        return data.teacher;
      }
      return loadTeacherPublicLocal();
    } catch {
      const cached = loadTeacherPublicLocal();
      if (cached) return cached;
      return {
        id: DEFAULT_ADMIN.id,
        fullName: DEFAULT_ADMIN.fullName,
        schoolName: DEFAULT_ADMIN.schoolName,
        teacherStatus: 'online',
      };
    }
  },

  // Admin: Get all users
  async getAllUsers(): Promise<User[]> {
    try {
      const res = await fetch('/api/users');
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      return data.users;
    } catch {
      return getLocalUsers();
    }
  },

  // Admin: Create single student
  async createUser(user: Partial<User> & { username: string; password: string; fullName: string }): Promise<User> {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Lỗi tạo học sinh');
    }
    const data = await res.json();
    return data.user;
  },

  // Admin: Bulk create students
  async bulkCreateUsers(accounts: Array<{ username: string; password: string; fullName: string; className: string; schoolName: string }>): Promise<{ addedCount: number; added: User[]; skipped: string[] }> {
    const res = await fetch('/api/users/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accounts }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Lỗi tạo hàng loạt tài khoản');
    }
    return await res.json();
  },

  // Admin or Self: Update user
  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Lỗi cập nhật người dùng');
      }
      const data = await res.json();
      const merged = mergeUserWithLocalState(data.user);
      if (updates.avatarConfig || updates.avatarUrl !== undefined || updates.teacherStatus) {
        saveUserAvatarLocal(id, {
          avatarUrl: merged.avatarUrl,
          avatarConfig: merged.avatarConfig,
          teacherStatus: merged.teacherStatus,
        });
      }
      if (updates.companion && merged.companion) {
        saveUserCompanionLocal(id, normalizeUserCompanionData(merged));
      }
      return merged;
    } catch (err: any) {
      // Fallback local update when offline if updating avatar/companion/profile locally
      const users = getLocalUsers();
      const idx = users.findIndex((u) => u.id === id);
      const isNetworkDown =
        err?.message === 'Failed to fetch' ||
        (typeof navigator !== 'undefined' && navigator.onLine === false);
      if (
        idx !== -1 &&
        isNetworkDown &&
        (updates.avatarConfig ||
          updates.avatarUrl !== undefined ||
          updates.teacherStatus ||
          updates.companion)
      ) {
        users[idx] = { ...users[idx], ...updates };
        saveLocalUsers(users);
        if (updates.avatarConfig || updates.avatarUrl !== undefined || updates.teacherStatus) {
          saveUserAvatarLocal(id, {
            avatarUrl: users[idx].avatarUrl,
            avatarConfig: users[idx].avatarConfig,
            teacherStatus: users[idx].teacherStatus,
          });
        }
        if (updates.companion) {
          saveUserCompanionLocal(id, normalizeUserCompanionData(users[idx]));
        }
        const safe = { ...users[idx] };
        delete safe.password;
        return mergeUserWithLocalState(safe);
      }
      throw err;
    }
  },

  // Admin: Delete user
  async deleteUser(id: string): Promise<boolean> {
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Lỗi xoá người dùng');
    }
    return true;
  },

  // Quiz: Submit answers to server for authoritative grading & leaderboard update
  async saveQuizResult(payload: {
    userId: string;
    lessonId: number;
    durationSeconds?: number;
    clientSubmissionId?: string;
    answers: { questionId: string; selectedAnswer: number }[];
  }): Promise<{ result: QuizResult; user: Partial<User>; leaderboard?: LeaderboardResponse }> {
    const res = await fetch('/api/quiz-results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể lưu và chấm bài kiểm tra trên máy chủ.');
    }
    return data;
  },

  // Leaderboard: Fetch server-verified ranking & completed list
  async getLeaderboard(params: {
    examKey: string;
    viewerId?: string;
    className?: string;
  }): Promise<LeaderboardResponse> {
    const query = new URLSearchParams();
    query.set('examKey', params.examKey);
    if (params.viewerId) query.set('viewerId', params.viewerId);
    if (params.className) query.set('className', params.className);

    const res = await fetch(`/api/leaderboard?${query.toString()}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải bảng xếp hạng từ máy chủ.');
    }
    return data;
  },

  // Teacher Settings: Read & Update visibility/ranking policy
  async getTeacherSettings(): Promise<TeacherSettings> {
    const res = await fetch('/api/teacher-settings');
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải cài đặt hiển thị.');
    }
    return data.settings;
  },

  async updateTeacherSettings(
    adminUserId: string,
    settings: Partial<TeacherSettings>
  ): Promise<TeacherSettings> {
    const res = await fetch('/api/teacher-settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminUserId, settings }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể lưu cài đặt giáo viên.');
    }
    return data.settings;
  },

  // Get user's quiz history
  async getUserQuizResults(userId: string): Promise<QuizResult[]> {
    try {
      const res = await fetch(`/api/quiz-results/user/${userId}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.results || [];
    } catch {
      return [];
    }
  },

  // Admin: Get overall statistics
  async getStats() {
    try {
      const res = await fetch('/api/stats');
      if (!res.ok) throw new Error('Stats failed');
      return await res.json();
    } catch {
      const users = getLocalUsers();
      const students = users.filter((u) => u.role === 'student');
      return {
        totalStudents: students.length,
        activeStudents: students.filter((u) => u.status === 'active').length,
        totalCompletedLessons: students.reduce((a, b) => a + (b.completedLessons?.length || 0), 0),
        totalXP: students.reduce((a, b) => a + (b.xp || 0), 0),
        averageSystemScore: null,
        totalQuizAttempts: 0,
        lessonStats: {},
      };
    }
  },

  // Experiment Self-Study Progress (per student, per card)
  async getExperimentProgress(userId: string): Promise<{ progress: Record<string, StudentExperimentProgress>; isDeviceOnly: boolean }> {
    const localProgress = getLocalExperimentProgress(userId);
    try {
      const res = await fetch(`/api/experiment-progress/user/${encodeURIComponent(userId)}`);
      if (!res.ok) throw new Error('Server fetch failed');
      const data = await res.json();
      const serverProgress: Record<string, StudentExperimentProgress> = data.progress || {};
      // Merge: keep whichever entry is newer by updatedAt
      const merged: Record<string, StudentExperimentProgress> = { ...serverProgress };
      for (const [cardId, localItem] of Object.entries(localProgress)) {
        const serverItem = serverProgress[cardId];
        if (!serverItem || (localItem.updatedAt && serverItem.updatedAt && localItem.updatedAt > serverItem.updatedAt)) {
          merged[cardId] = localItem;
        }
      }
      saveLocalExperimentProgress(userId, merged);
      return { progress: merged, isDeviceOnly: false };
    } catch {
      return { progress: localProgress, isDeviceOnly: true };
    }
  },

  async saveExperimentCardProgress(
    userId: string,
    cardId: string,
    cardData: StudentExperimentProgress
  ): Promise<{ progress: StudentExperimentProgress; isDeviceOnly: boolean }> {
    const localProgress = getLocalExperimentProgress(userId);
    localProgress[cardId] = cardData;
    saveLocalExperimentProgress(userId, localProgress);

    try {
      const res = await fetch('/api/experiment-progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, cardId, data: cardData }),
      });
      if (!res.ok) throw new Error('Server save failed');
      const data = await res.json();
      return { progress: data.progress || cardData, isDeviceOnly: false };
    } catch {
      return { progress: cardData, isDeviceOnly: true };
    }
  },

  // Alkane Practice Exam Persistence (isolated per student)
  async getAlkanePracticeState(userId: string): Promise<{
    activeSession: AlkaneActiveSession | null;
    attempts: AlkaneExamAttempt[];
    savedWrongCodes: string[];
  }> {
    let localActive: AlkaneActiveSession | null = null;
    let localAttempts: AlkaneExamAttempt[] = [];
    let localWrong: string[] = [];

    try {
      const aRaw = localStorage.getItem(`${STORAGE_KEY_ALKANE_ACTIVE_PREFIX}${userId}`);
      if (aRaw) localActive = JSON.parse(aRaw);
      const attRaw = localStorage.getItem(`${STORAGE_KEY_ALKANE_ATTEMPTS_PREFIX}${userId}`);
      if (attRaw) localAttempts = JSON.parse(attRaw);
      const wRaw = localStorage.getItem(`${STORAGE_KEY_ALKANE_WRONG_PREFIX}${userId}`);
      if (wRaw) localWrong = JSON.parse(wRaw);
    } catch {
      // Ignore parse errors
    }

    try {
      const res = await fetch(`/api/alkane-practice/state/${encodeURIComponent(userId)}`);
      if (!res.ok) throw new Error('Server fetch failed');
      const data = await res.json();
      const serverActive: AlkaneActiveSession | null = data.activeSession || null;
      const serverAttempts: AlkaneExamAttempt[] = Array.isArray(data.attempts) ? data.attempts : [];
      const serverWrong: string[] = Array.isArray(data.savedWrongCodes) ? data.savedWrongCodes : [];

      // Merge attempts by ID without duplicates
      const attemptMap = new Map<string, AlkaneExamAttempt>();
      for (const a of [...serverAttempts, ...localAttempts]) {
        if (a && a.id && a.userId === userId) {
          attemptMap.set(a.id, a);
        }
      }
      const mergedAttempts = Array.from(attemptMap.values()).sort(
        (a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt)
      );

      // Active session: prefer whichever exists (and is not already submitted in mergedAttempts)
      const activeCandidate = serverActive || localActive;
      const validActive =
        activeCandidate && activeCandidate.userId === userId ? activeCandidate : null;

      const mergedWrong = Array.from(new Set([...serverWrong, ...localWrong]));

      try {
        if (validActive) {
          localStorage.setItem(`${STORAGE_KEY_ALKANE_ACTIVE_PREFIX}${userId}`, JSON.stringify(validActive));
        } else {
          localStorage.removeItem(`${STORAGE_KEY_ALKANE_ACTIVE_PREFIX}${userId}`);
        }
        localStorage.setItem(`${STORAGE_KEY_ALKANE_ATTEMPTS_PREFIX}${userId}`, JSON.stringify(mergedAttempts));
        localStorage.setItem(`${STORAGE_KEY_ALKANE_WRONG_PREFIX}${userId}`, JSON.stringify(mergedWrong));
      } catch {
        // Ignore storage errors
      }

      return {
        activeSession: validActive,
        attempts: mergedAttempts,
        savedWrongCodes: mergedWrong,
      };
    } catch {
      return {
        activeSession: localActive,
        attempts: localAttempts,
        savedWrongCodes: localWrong,
      };
    }
  },

  async saveAlkaneActiveSession(userId: string, activeSession: AlkaneActiveSession | null): Promise<void> {
    try {
      if (activeSession) {
        localStorage.setItem(`${STORAGE_KEY_ALKANE_ACTIVE_PREFIX}${userId}`, JSON.stringify(activeSession));
      } else {
        localStorage.removeItem(`${STORAGE_KEY_ALKANE_ACTIVE_PREFIX}${userId}`);
      }
    } catch {
      // Ignore storage errors
    }

    try {
      await fetch(`/api/alkane-practice/active/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeSession }),
      });
    } catch {
      // Local fallback already updated
    }
  },

  async submitAlkaneSession(
    userId: string,
    session: AlkaneActiveSession,
    autoSubmitted: boolean,
    clientSubmissionId?: string
  ): Promise<{ attempt: AlkaneExamAttempt; leaderboard?: LeaderboardResponse }> {
    const res = await fetch('/api/alkane-practice/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session,
        autoSubmitted,
        clientSubmissionId: clientSubmissionId || session.sessionId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.attempt) {
      throw new Error(data.error || 'Không thể lưu và chấm bài trên máy chủ.');
    }

    const graded: AlkaneExamAttempt = data.attempt;
    try {
      localStorage.removeItem(`${STORAGE_KEY_ALKANE_ACTIVE_PREFIX}${userId}`);
      const raw = localStorage.getItem(`${STORAGE_KEY_ALKANE_ATTEMPTS_PREFIX}${userId}`);
      const existing: AlkaneExamAttempt[] = raw ? JSON.parse(raw) : [];
      const filtered = existing.filter((a) => a.id !== graded.id);
      localStorage.setItem(
        `${STORAGE_KEY_ALKANE_ATTEMPTS_PREFIX}${userId}`,
        JSON.stringify([graded, ...filtered])
      );
    } catch {
      // Ignore storage errors
    }

    return { attempt: graded, leaderboard: data.leaderboard };
  },

  async saveAlkaneWrongCodes(userId: string, savedWrongCodes: string[]): Promise<void> {
    const unique = Array.from(new Set(savedWrongCodes));
    try {
      localStorage.setItem(`${STORAGE_KEY_ALKANE_WRONG_PREFIX}${userId}`, JSON.stringify(unique));
    } catch {
      // Ignore storage errors
    }

    try {
      await fetch(`/api/alkane-practice/saved-wrong/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedWrongCodes: unique }),
      });
    } catch {
      // Local fallback already updated
    }
  },

  // ================= DIAGNOSTIC INITIAL KNOWLEDGE CHECK & LEARNING GOALS =================

  async getDiagnosticLessonState(
    lessonId: number,
    userId: string
  ): Promise<DiagnosticLessonStateResponse> {
    const res = await fetch(
      `/api/diagnostic/lesson/${encodeURIComponent(String(lessonId))}/state?userId=${encodeURIComponent(userId)}`,
      { headers: getActorHeaders(userId) }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải trạng thái kiểm tra kiến thức ban đầu.');
    }
    return data as DiagnosticLessonStateResponse;
  },

  async startDiagnosticAttempt(
    userId: string,
    lessonId: number,
    attemptLabel?: DiagnosticAttemptLabel
  ): Promise<{ attempt: DiagnosticAttemptClientView; resumed: boolean }> {
    const res = await fetch('/api/diagnostic/attempts/start', {
      method: 'POST',
      headers: getActorHeaders(userId),
      body: JSON.stringify({ userId, lessonId, attemptLabel }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.attempt) {
      throw new Error(data.error || 'Không thể bắt đầu bài kiểm tra kiến thức ban đầu.');
    }
    return data;
  },

  async saveDiagnosticAnswer(
    userId: string,
    attemptId: string,
    update: {
      questionId: string;
      responseStatus: DiagnosticResponseStatus;
      selectedDisplayIndex: number | null;
    }
  ): Promise<{
    synced: boolean;
    offlineQueued: boolean;
    savedAt: string;
    attempt?: DiagnosticAttemptClientView;
  }> {
    const savedAt = new Date().toISOString();
    const item: DiagnosticAnswerDraftItem = {
      questionId: update.questionId,
      responseStatus: update.responseStatus,
      selectedDisplayIndex: update.selectedDisplayIndex,
      savedAt,
    };

    const currentDraft = readDiagnosticLocalDraft(userId, attemptId);
    currentDraft[update.questionId] = item;
    writeDiagnosticLocalDraft(userId, attemptId, currentDraft);

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const queue = readDiagnosticOfflineQueue(userId, attemptId);
      queue.push(item);
      writeDiagnosticOfflineQueue(userId, attemptId, queue);
      return { synced: false, offlineQueued: true, savedAt };
    }

    try {
      const pendingQueue = readDiagnosticOfflineQueue(userId, attemptId);
      const updatesToSend = [...pendingQueue, item];
      const res = await fetch(`/api/diagnostic/attempts/${encodeURIComponent(attemptId)}/answers`, {
        method: 'PUT',
        headers: getActorHeaders(userId),
        body: JSON.stringify({ updates: updatesToSend }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 409 || res.status === 403 || res.status === 401 || res.status === 404) {
          throw new Error(errData.error || 'Không thể lưu câu trả lời.');
        }
        throw new Error(errData.error || 'Network/server save failed');
      }
      const data = await res.json();
      writeDiagnosticOfflineQueue(userId, attemptId, []);
      return {
        synced: true,
        offlineQueued: false,
        savedAt: data.savedAt || savedAt,
        attempt: data.attempt,
      };
    } catch (err: any) {
      if (err?.message && (err.message.includes('quyền') || err.message.includes('khóa chỉnh sửa'))) {
        throw err;
      }
      const queue = readDiagnosticOfflineQueue(userId, attemptId);
      queue.push(item);
      writeDiagnosticOfflineQueue(userId, attemptId, queue);
      return { synced: false, offlineQueued: true, savedAt };
    }
  },

  async syncDiagnosticOfflineQueue(
    userId: string,
    attemptId: string
  ): Promise<{ synced: boolean; attempt?: DiagnosticAttemptClientView; pendingCount: number }> {
    const queue = readDiagnosticOfflineQueue(userId, attemptId);
    if (queue.length === 0) {
      return { synced: true, pendingCount: 0 };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { synced: false, pendingCount: queue.length };
    }
    try {
      const res = await fetch(`/api/diagnostic/attempts/${encodeURIComponent(attemptId)}/answers`, {
        method: 'PUT',
        headers: getActorHeaders(userId),
        body: JSON.stringify({ updates: queue }),
      });
      if (!res.ok) {
        return { synced: false, pendingCount: queue.length };
      }
      const data = await res.json();
      writeDiagnosticOfflineQueue(userId, attemptId, []);
      return { synced: true, attempt: data.attempt, pendingCount: 0 };
    } catch {
      return { synced: false, pendingCount: queue.length };
    }
  },

  async pauseDiagnosticAttempt(
    userId: string,
    attemptId: string
  ): Promise<DiagnosticAttemptClientView> {
    await this.syncDiagnosticOfflineQueue(userId, attemptId).catch(() => null);
    const res = await fetch(`/api/diagnostic/attempts/${encodeURIComponent(attemptId)}/pause`, {
      method: 'POST',
      headers: getActorHeaders(userId),
      body: JSON.stringify({}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.attempt) {
      throw new Error(data.error || 'Không thể tạm dừng lượt làm bài.');
    }
    return data.attempt;
  },

  async submitDiagnosticAttempt(
    userId: string,
    attemptId: string,
    clientSubmissionId: string,
    finalAnswers?: DiagnosticAnswerDraftItem[]
  ): Promise<{ attempt: DiagnosticAttemptClientView; duplicate: boolean }> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error(
        'Hiện không có kết nối mạng. Các câu trả lời đã lưu trên thiết bị và đang chờ đồng bộ — vui lòng kết nối lại mạng để nộp bài chính thức.'
      );
    }

    const syncRes = await this.syncDiagnosticOfflineQueue(userId, attemptId);
    if (!syncRes.synced) {
      throw new Error(
        'Chưa đồng bộ được các câu trả lời ngoại tuyến lên máy chủ. Câu trả lời vẫn an toàn trên thiết bị, vui lòng thử nộp lại khi kết nối ổn định.'
      );
    }

    try {
      const res = await fetch(`/api/diagnostic/attempts/${encodeURIComponent(attemptId)}/submit`, {
        method: 'POST',
        headers: getActorHeaders(userId),
        body: JSON.stringify({ clientSubmissionId, finalAnswers }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.attempt) {
        throw new Error(data.error || 'Không thể nộp bài lên máy chủ. Vui lòng thử lại.');
      }
      clearDiagnosticLocalState(userId, attemptId);
      return data;
    } catch (err: any) {
      if (err?.message && !err.message.includes('Failed to fetch')) {
        throw err;
      }
      throw new Error(
        'Mất kết nối máy chủ khi nộp bài. Đáp án đã lưu trên thiết bị, chưa ghi nhận nộp bài — vui lòng thử lại khi có mạng.'
      );
    }
  },

  async trackDiagnosticAction(
    userId: string,
    attemptId: string,
    payload: {
      actionType:
        | 'result_opened'
        | 'resource_opened'
        | 'resource_task_completed'
        | 'goal_navigated'
        | 'continued_to_lesson';
      resourceId?: string;
      resourceTitle?: string;
    }
  ) {
    try {
      const res = await fetch(`/api/diagnostic/attempts/${encodeURIComponent(attemptId)}/actions`, {
        method: 'POST',
        headers: getActorHeaders(userId),
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  async getLearningGoals(userId: string, lessonId?: number): Promise<LearningGoalItem[]> {
    const qs = lessonId ? `?lessonId=${encodeURIComponent(String(lessonId))}` : '';
    const res = await fetch(`/api/learning-goals/user/${encodeURIComponent(userId)}${qs}`, {
      headers: getActorHeaders(userId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải danh sách mục tiêu học tập.');
    }
    return data.goals || [];
  },

  async getAvailableGoalEvidences(
    userId: string,
    lessonId: number
  ): Promise<AvailableGoalEvidenceOption[]> {
    const res = await fetch(
      `/api/learning-goals/available-evidences/${encodeURIComponent(userId)}/${encodeURIComponent(String(lessonId))}`,
      { headers: getActorHeaders(userId) }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải danh sách minh chứng thực tế.');
    }
    return data.evidences || [];
  },

  async createLearningGoal(
    actorId: string,
    payload: {
      userId?: string;
      lessonId: number;
      attemptId?: string;
      knowledgeGroupId?: string;
      knowledgeGroupTitle?: string;
      title: string;
      selectionReason?: string;
      actionPlan?: string;
      successCriteria?: string;
      criterionType?: LearningGoalCriterionType;
      targetMinScore?: number;
      isCustom?: boolean;
    }
  ): Promise<LearningGoalItem> {
    const res = await fetch('/api/learning-goals', {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.goal) {
      throw new Error(data.error || 'Không thể lưu mục tiêu học tập.');
    }
    return data.goal;
  },

  async updateLearningGoal(
    actorId: string,
    goalId: string,
    updates: {
      title?: string;
      selectionReason?: string;
      actionPlan?: string;
      successCriteria?: string;
      criterionType?: LearningGoalCriterionType;
      targetMinScore?: number;
      status?: LearningGoalStatus;
      stopReason?: string;
      editNote?: string;
      selfAssessment?: {
        rating: LearningGoalSelfAssessmentRating;
        reflection: string;
      };
    }
  ): Promise<LearningGoalItem> {
    const res = await fetch(`/api/learning-goals/${encodeURIComponent(goalId)}`, {
      method: 'PUT',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(updates),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.goal) {
      throw new Error(data.error || 'Không thể cập nhật mục tiêu học tập.');
    }
    return data.goal;
  },

  async addGoalEvidence(
    actorId: string,
    goalId: string,
    payload: {
      type: 'quiz_result' | 'diagnostic_attempt' | 'experiment_progress' | 'self_note';
      referenceId?: string;
      summary?: string;
    }
  ): Promise<LearningGoalItem> {
    const res = await fetch(`/api/learning-goals/${encodeURIComponent(goalId)}/evidences`, {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.goal) {
      throw new Error(data.error || 'Không thể đính kèm minh chứng.');
    }
    return data.goal;
  },

  async verifyLearningGoal(
    actorId: string,
    goalId: string,
    payload?: {
      mode?: 'system_cross_check' | 'teacher_verification';
      teacherStatus?: 'verified_achieved' | 'not_yet_verified';
      teacherNote?: string;
    }
  ): Promise<LearningGoalItem> {
    const res = await fetch(`/api/learning-goals/${encodeURIComponent(goalId)}/verify`, {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload || { mode: 'system_cross_check' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.goal) {
      throw new Error(data.error || 'Không thể đối chiếu kiểm chứng mục tiêu.');
    }
    return data.goal;
  },

  async deleteLearningGoal(actorId: string, goalId: string): Promise<boolean> {
    const res = await fetch(`/api/learning-goals/${encodeURIComponent(goalId)}`, {
      method: 'DELETE',
      headers: getActorHeaders(actorId),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể xóa mục tiêu học tập.');
    }
    return true;
  },

  // Teacher Admin Diagnostic Management
  async getDiagnosticAdminBank(
    adminId: string,
    lessonId?: number
  ): Promise<{ tests: DiagnosticTestConfig[]; questions: DiagnosticQuestion[] }> {
    const qs = lessonId ? `?lessonId=${encodeURIComponent(String(lessonId))}` : '';
    const res = await fetch(`/api/diagnostic/admin/bank${qs}`, {
      headers: getActorHeaders(adminId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải ngân hàng câu hỏi kiểm tra ban đầu.');
    }
    return data;
  },

  async updateDiagnosticTestConfig(
    adminId: string,
    lessonId: number,
    updates: Partial<DiagnosticTestConfig>
  ): Promise<DiagnosticTestConfig> {
    const res = await fetch(`/api/diagnostic/admin/tests/${encodeURIComponent(String(lessonId))}`, {
      method: 'PUT',
      headers: getActorHeaders(adminId),
      body: JSON.stringify(updates),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.test) {
      throw new Error(data.error || 'Không thể lưu cấu hình bài kiểm tra.');
    }
    return data.test;
  },

  async createDiagnosticQuestion(
    adminId: string,
    payload: Omit<DiagnosticQuestion, 'id' | 'version' | 'isSampleData' | 'createdBy' | 'createdAt' | 'updatedAt'>
  ): Promise<DiagnosticQuestion> {
    const res = await fetch('/api/diagnostic/admin/questions', {
      method: 'POST',
      headers: getActorHeaders(adminId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.question) {
      throw new Error(data.error || 'Không thể tạo câu hỏi mới.');
    }
    return data.question;
  },

  async updateDiagnosticQuestion(
    adminId: string,
    questionId: string,
    updates: Partial<DiagnosticQuestion>
  ): Promise<DiagnosticQuestion> {
    const res = await fetch(`/api/diagnostic/admin/questions/${encodeURIComponent(questionId)}`, {
      method: 'PUT',
      headers: getActorHeaders(adminId),
      body: JSON.stringify(updates),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.question) {
      throw new Error(data.error || 'Không thể cập nhật câu hỏi.');
    }
    return data.question;
  },

  async setDiagnosticQuestionApproval(
    adminId: string,
    questionId: string,
    approvalStatus: DiagnosticApprovalStatus
  ): Promise<DiagnosticQuestion> {
    const res = await fetch(
      `/api/diagnostic/admin/questions/${encodeURIComponent(questionId)}/approval`,
      {
        method: 'PATCH',
        headers: getActorHeaders(adminId),
        body: JSON.stringify({ approvalStatus }),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.question) {
      throw new Error(data.error || 'Không thể cập nhật trạng thái duyệt.');
    }
    return data.question;
  },

  async getDiagnosticAdminTracking(
    adminId: string,
    filters: { className?: string; lessonId?: number | null; status?: string }
  ): Promise<any> {
    const params = new URLSearchParams();
    if (filters.className && filters.className !== 'ALL') params.set('className', filters.className);
    if (filters.lessonId) params.set('lessonId', String(filters.lessonId));
    if (filters.status && filters.status !== 'ALL') params.set('status', filters.status);

    const res = await fetch(`/api/diagnostic/admin/tracking?${params.toString()}`, {
      headers: getActorHeaders(adminId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải dữ liệu theo dõi lớp.');
    }
    return data;
  },

  async getDiagnosticAttemptDetail(
    adminId: string,
    attemptId: string
  ): Promise<{
    attempt: DiagnosticAttemptClientView;
    student: { id: string; fullName: string; className: string; username: string } | null;
    learningGoals: LearningGoalItem[];
  }> {
    const res = await fetch(`/api/diagnostic/admin/attempts/${encodeURIComponent(attemptId)}`, {
      headers: getActorHeaders(adminId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.attempt) {
      throw new Error(data.error || 'Không thể tải chi tiết lượt làm bài.');
    }
    return data;
  },

  async getDiagnosticExportData(
    adminId: string,
    filters: { className?: string; lessonId?: number | null; anonymize?: boolean }
  ): Promise<{ rows: Record<string, unknown>[]; anonymizeNames: boolean; count: number }> {
    const params = new URLSearchParams();
    params.set('format', 'json');
    if (filters.className && filters.className !== 'ALL') params.set('className', filters.className);
    if (filters.lessonId) params.set('lessonId', String(filters.lessonId));
    if (filters.anonymize) params.set('anonymize', 'true');

    const res = await fetch(`/api/diagnostic/admin/export?${params.toString()}`, {
      headers: getActorHeaders(adminId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể xuất dữ liệu nghiên cứu.');
    }
    return data;
  },

  async downloadDiagnosticCsv(
    adminId: string,
    filters: { className?: string; lessonId?: number | null; anonymize?: boolean }
  ): Promise<void> {
    const params = new URLSearchParams();
    params.set('format', 'csv');
    if (filters.className && filters.className !== 'ALL') params.set('className', filters.className);
    if (filters.lessonId) params.set('lessonId', String(filters.lessonId));
    if (filters.anonymize) params.set('anonymize', 'true');

    const res = await fetch(`/api/diagnostic/admin/export?${params.toString()}`, {
      headers: getActorHeaders(adminId),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể tải tệp CSV.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KiemTraBanDau_${filters.anonymize ? 'AnDanh_' : ''}${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  // ================= SELF-DIRECTED STUDY PLANNING ("LẬP KẾ HOẠCH TỰ HỌC") =================

  readStudyPlanLocalDraft(userId: string, draftKey: string): any | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY_STUDY_DRAFT_PREFIX}${userId}_${draftKey}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  writeStudyPlanLocalDraft(userId: string, draftKey: string, payload: any): void {
    try {
      localStorage.setItem(
        `${STORAGE_KEY_STUDY_DRAFT_PREFIX}${userId}_${draftKey}`,
        JSON.stringify({ ...payload, localSavedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage quota errors
    }
  },

  clearStudyPlanLocalDraft(userId: string, draftKey: string): void {
    try {
      localStorage.removeItem(`${STORAGE_KEY_STUDY_DRAFT_PREFIX}${userId}_${draftKey}`);
    } catch {
      // Ignore
    }
  },

  async getStudyPlanOverview(userId: string): Promise<{
    plans: StudyPlanItem[];
    tasks: StudyTaskItem[];
    artifacts: StudyArtifact[];
    notes: StudyNoteItem[];
    teacherAssignments: TeacherAssignment[];
    learningGoals: LearningGoalItem[];
    availableSources: StudyPlanAvailableLinkSource[];
    events: StudyPlanEvent[];
  }> {
    const res = await fetch(`/api/study-plans/overview/${encodeURIComponent(userId)}`, {
      headers: getActorHeaders(userId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải dữ liệu Kế hoạch của tôi.');
    }
    return data;
  },

  async createStudyPlan(
    actorId: string,
    payload: {
      userId?: string;
      scope: StudyPlanScope;
      lessonId?: number;
      weekStartDate?: string;
      weekEndDate?: string;
      title: string;
      goalIds: string[];
      sessionTimeBudgets?: Record<string, number>;
      selfCheck?: StudyPlanSelfCheck;
      tasks: Partial<StudyTaskItem>[];
      confirm: boolean;
      clientRequestId?: string;
    }
  ): Promise<{ plan: StudyPlanItem; tasks: StudyTaskItem[]; duplicate?: boolean }> {
    const res = await fetch('/api/study-plans', {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.plan) {
      throw new Error(data.error || 'Không thể lưu kế hoạch tự học.');
    }
    return data;
  },

  async updateStudyPlan(
    actorId: string,
    planId: string,
    payload: {
      mode: 'draft_save' | 'confirm' | 'adjust';
      expectedVersion?: number;
      expectedUpdatedAt?: string;
      scope?: StudyPlanScope;
      lessonId?: number;
      weekStartDate?: string;
      weekEndDate?: string;
      title?: string;
      goalIds?: string[];
      sessionTimeBudgets?: Record<string, number>;
      selfCheck?: StudyPlanSelfCheck;
      tasks?: Partial<StudyTaskItem>[];
      reason?: string;
    }
  ): Promise<{ plan: StudyPlanItem; tasks: StudyTaskItem[] }> {
    const res = await fetch(`/api/study-plans/${encodeURIComponent(planId)}`, {
      method: 'PUT',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.plan) {
      const err: any = new Error(data.error || 'Không thể cập nhật kế hoạch.');
      if (data.conflict) {
        err.conflict = true;
        err.latestPlan = data.latestPlan;
        err.latestTasks = data.latestTasks;
      }
      throw err;
    }
    return data;
  },

  async deleteStudyPlan(actorId: string, planId: string): Promise<boolean> {
    const res = await fetch(`/api/study-plans/${encodeURIComponent(planId)}`, {
      method: 'DELETE',
      headers: getActorHeaders(actorId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể xóa bản nháp kế hoạch.');
    }
    return true;
  },

  async saveStudyPlanReflection(
    actorId: string,
    planId: string,
    payload: {
      completedSummary: string;
      unfinishedReason: string;
      nextPlanChange: string;
      carryOverTaskIds?: string[];
      targetPlanId?: string;
      createNewPlan?: {
        scope: StudyPlanScope;
        title: string;
        lessonId?: number;
        weekStartDate?: string;
        weekEndDate?: string;
      };
    }
  ): Promise<{ plan: StudyPlanItem; targetPlan: StudyPlanItem | null; carriedTaskIds: string[] }> {
    const res = await fetch(`/api/study-plans/${encodeURIComponent(planId)}/reflection`, {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.plan) {
      throw new Error(data.error || 'Không thể lưu phần nhìn lại kế hoạch.');
    }
    return data;
  },

  async addStudyPlanTeacherFeedback(
    adminId: string,
    planId: string,
    comment: string
  ): Promise<StudyPlanItem> {
    const res = await fetch(`/api/study-plans/${encodeURIComponent(planId)}/teacher-feedback`, {
      method: 'POST',
      headers: getActorHeaders(adminId),
      body: JSON.stringify({ comment }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.plan) {
      throw new Error(data.error || 'Không thể gửi nhận xét giáo viên.');
    }
    return data.plan;
  },

  async updateStudyTask(
    actorId: string,
    taskId: string,
    payload: {
      action: 'start' | 'complete' | 'stop' | 'reopen' | 'edit' | 'teacher_review';
      expectedVersion?: number;
      difficultyNote?: string;
      actualMinutes?: number | null;
      activeSessionSeconds?: number | null;
      stopReason?: string;
      teacherNote?: string;
      inlineTextArtifact?: { title?: string; textContent: string };
      updates?: Partial<StudyTaskItem>;
    }
  ): Promise<{ task: StudyTaskItem; plan: StudyPlanItem | null; artifacts: StudyArtifact[] }> {
    const res = await fetch(`/api/study-tasks/${encodeURIComponent(taskId)}`, {
      method: 'PUT',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.task) {
      const err: any = new Error(data.error || 'Không thể cập nhật nhiệm vụ.');
      if (data.conflict) {
        err.conflict = true;
        err.latestTask = data.latestTask;
      }
      throw err;
    }
    return data;
  },

  async createStudyArtifact(
    actorId: string,
    payload: {
      userId?: string;
      type: StudyArtifactType;
      title: string;
      lessonId?: number;
      referenceId?: string;
      textContent?: string;
      fileName?: string;
      mimeType?: string;
      fileBase64?: string;
      taskIds?: string[];
      clientRequestId?: string;
    }
  ): Promise<{ artifact: StudyArtifact; duplicate?: boolean }> {
    const res = await fetch('/api/study-artifacts', {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.artifact) {
      throw new Error(data.error || 'Không thể lưu sản phẩm học tập.');
    }
    return data;
  },

  async linkExistingStudyArtifact(
    actorId: string,
    artifactId: string,
    taskIds: string[]
  ): Promise<StudyArtifact> {
    const res = await fetch(`/api/study-artifacts/${encodeURIComponent(artifactId)}/link`, {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify({ taskIds }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.artifact) {
      throw new Error(data.error || 'Không thể liên kết sản phẩm học tập.');
    }
    return data.artifact;
  },

  async fetchStudyUploadBlobUrl(actorId: string, artifactId: string): Promise<string> {
    const res = await fetch(`/api/study-uploads/${encodeURIComponent(artifactId)}`, {
      headers: getActorHeaders(actorId),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể mở tệp sản phẩm.');
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  async createStudyNote(
    actorId: string,
    payload: { userId?: string; lessonId?: number; title: string; content: string }
  ): Promise<StudyNoteItem> {
    const res = await fetch('/api/study-notes', {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.note) {
      throw new Error(data.error || 'Không thể lưu ghi chú.');
    }
    return data.note;
  },

  async deleteStudyNote(actorId: string, noteId: string): Promise<boolean> {
    const res = await fetch(`/api/study-notes/${encodeURIComponent(noteId)}`, {
      method: 'DELETE',
      headers: getActorHeaders(actorId),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể xóa ghi chú.');
    }
    return true;
  },

  async createTeacherAssignment(
    adminId: string,
    payload: {
      lessonId: number;
      title: string;
      description?: string;
      targetClass: string;
      dueAt: string;
    }
  ): Promise<TeacherAssignment> {
    const res = await fetch('/api/teacher-assignments', {
      method: 'POST',
      headers: getActorHeaders(adminId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.assignment) {
      throw new Error(data.error || 'Không thể tạo hạn nộp giáo viên.');
    }
    return data.assignment;
  },

  async deleteTeacherAssignment(adminId: string, id: string): Promise<boolean> {
    const res = await fetch(`/api/teacher-assignments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getActorHeaders(adminId),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể xóa hạn nộp.');
    }
    return true;
  },

  async getStudyPlanAdminOverview(
    adminId: string,
    filters: {
      className?: string;
      lessonId?: number | null;
      status?: string;
      scope?: string;
      weekStartDate?: string;
    }
  ): Promise<{
    availableClasses: string[];
    students: Array<{ id: string; fullName: string; className: string; username: string }>;
    plans: StudyPlanItem[];
    tasks: StudyTaskItem[];
    artifacts: StudyArtifact[];
    learningGoals: LearningGoalItem[];
    teacherAssignments: TeacherAssignment[];
  }> {
    const params = new URLSearchParams();
    if (filters.className && filters.className !== 'ALL') params.set('className', filters.className);
    if (filters.lessonId) params.set('lessonId', String(filters.lessonId));
    if (filters.status && filters.status !== 'ALL') params.set('status', filters.status);
    if (filters.scope && filters.scope !== 'ALL') params.set('scope', filters.scope);
    if (filters.weekStartDate) params.set('weekStartDate', filters.weekStartDate);

    const res = await fetch(`/api/study-plans/admin/overview?${params.toString()}`, {
      headers: getActorHeaders(adminId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải dữ liệu theo dõi kế hoạch tự học.');
    }
    return data;
  },

  async getStudyPlanExportData(
    adminId: string,
    filters: { className?: string; lessonId?: number | null; anonymize?: boolean }
  ): Promise<{ rows: Record<string, unknown>[]; anonymizeNames: boolean; count: number }> {
    const params = new URLSearchParams();
    params.set('format', 'json');
    if (filters.className && filters.className !== 'ALL') params.set('className', filters.className);
    if (filters.lessonId) params.set('lessonId', String(filters.lessonId));
    if (filters.anonymize) params.set('anonymize', 'true');

    const res = await fetch(`/api/study-plans/admin/export?${params.toString()}`, {
      headers: getActorHeaders(adminId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể xuất dữ liệu kế hoạch tự học.');
    }
    return data;
  },

  async downloadStudyPlanCsv(
    adminId: string,
    filters: { className?: string; lessonId?: number | null; anonymize?: boolean }
  ): Promise<void> {
    const params = new URLSearchParams();
    params.set('format', 'csv');
    if (filters.className && filters.className !== 'ALL') params.set('className', filters.className);
    if (filters.lessonId) params.set('lessonId', String(filters.lessonId));
    if (filters.anonymize) params.set('anonymize', 'true');

    const res = await fetch(`/api/study-plans/admin/export?${params.toString()}`, {
      headers: getActorHeaders(adminId),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể tải tệp CSV kế hoạch.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KeHoachTuHoc_${filters.anonymize ? 'AnDanh_' : ''}${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  // ================= STUDENT SUPPORT THREADS, ATTACHMENTS & NOTIFICATIONS =================

  saveSupportDraft(userId: string, draftKey: string, payload: Record<string, unknown>) {
    try {
      localStorage.setItem(
        `${STORAGE_KEY_SUPPORT_DRAFT_PREFIX}${userId}_${draftKey}`,
        JSON.stringify({ ...payload, savedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage quota errors
    }
  },

  loadSupportDraft<T = Record<string, unknown>>(userId: string, draftKey: string): T | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY_SUPPORT_DRAFT_PREFIX}${userId}_${draftKey}`);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },

  clearSupportDraft(userId: string, draftKey: string) {
    try {
      localStorage.removeItem(`${STORAGE_KEY_SUPPORT_DRAFT_PREFIX}${userId}_${draftKey}`);
    } catch {
      // Ignore
    }
  },

  async getSupportUploadConfig(): Promise<SupportUploadConfig> {
    try {
      const res = await fetch('/api/support/config');
      if (res.ok) return await res.json();
    } catch {
      // Fallback to exact defaults matching server
    }
    return {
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
  },

  async getSupportLinkableWorks(
    actorId: string,
    studentId?: string
  ): Promise<SupportLinkedResource[]> {
    const qs = studentId ? `?studentId=${encodeURIComponent(studentId)}` : '';
    const res = await fetch(`/api/support/linkable-works${qs}`, {
      headers: getActorHeaders(actorId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải danh sách bài làm và ghi chú.');
    }
    return data.works || [];
  },

  async getSupportThreads(
    actorId: string,
    filters?: {
      className?: string;
      lessonId?: number | null;
      status?: string;
      unreadOnly?: boolean;
      contextType?: string;
      contextRefId?: string;
      search?: string;
    }
  ): Promise<{
    threads: SupportThread[];
    unreadCount: number;
    availableClasses: string[];
  }> {
    const params = new URLSearchParams();
    if (filters?.className && filters.className !== 'ALL') params.set('className', filters.className);
    if (filters?.lessonId) params.set('lessonId', String(filters.lessonId));
    if (filters?.status && filters.status !== 'ALL') params.set('status', filters.status);
    if (filters?.unreadOnly) params.set('unreadOnly', 'true');
    if (filters?.contextType && filters.contextType !== 'ALL') params.set('contextType', filters.contextType);
    if (filters?.contextRefId) params.set('contextRefId', filters.contextRefId);
    if (filters?.search) params.set('search', filters.search);

    const qs = params.toString();
    const res = await fetch(`/api/support/threads${qs ? `?${qs}` : ''}`, {
      headers: getActorHeaders(actorId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải danh sách trao đổi với giáo viên.');
    }
    return data;
  },

  async getSupportThreadDetail(
    actorId: string,
    threadId: string,
    options?: { peek?: boolean }
  ): Promise<{
    thread: SupportThread;
    messages: SupportMessage[];
    attachments: SupportAttachment[];
    events: SupportThreadEvent[];
  }> {
    const qs = options?.peek ? '?peek=1' : '';
    const res = await fetch(`/api/support/threads/${encodeURIComponent(threadId)}${qs}`, {
      headers: getActorHeaders(actorId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải nội dung trao đổi.');
    }
    return data;
  },

  async createSupportThread(
    actorId: string,
    payload: {
      title: string;
      contextType: SupportContextType;
      contextLessonId?: number;
      contextRefId?: string;
      contextLabel: string;
      whatIsStuck: string;
      whatTried: string;
      triedMode: SupportTriedMode;
      linkedInitialWork?: SupportLinkedResource | null;
      attachmentIds?: string[];
      clientRequestId: string;
    }
  ): Promise<{
    thread: SupportThread;
    messages: SupportMessage[];
    attachments: SupportAttachment[];
    duplicate?: boolean;
  }> {
    const res = await fetch('/api/support/threads', {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.thread) {
      throw new Error(data.error || 'Không thể gửi thắc mắc lên máy chủ.');
    }
    return data;
  },

  async postSupportMessage(
    actorId: string,
    threadId: string,
    payload: {
      content: string;
      quotedMessageId?: string | null;
      attachmentIds?: string[];
      linkedResources?: SupportLinkedResource[];
      clientRequestId: string;
    }
  ): Promise<{
    thread: SupportThread;
    message: SupportMessage;
    attachments: SupportAttachment[];
    duplicate?: boolean;
  }> {
    const res = await fetch(`/api/support/threads/${encodeURIComponent(threadId)}/messages`, {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.message) {
      throw new Error(data.error || 'Không thể gửi tin nhắn.');
    }
    return data;
  },

  async editSupportMessage(
    actorId: string,
    messageId: string,
    content: string
  ): Promise<{ message: SupportMessage; thread: SupportThread }> {
    const res = await fetch(`/api/support/messages/${encodeURIComponent(messageId)}`, {
      method: 'PUT',
      headers: getActorHeaders(actorId),
      body: JSON.stringify({ content }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.message) {
      throw new Error(data.error || 'Không thể chỉnh sửa tin nhắn.');
    }
    return data;
  },

  async resolveSupportThread(
    actorId: string,
    threadId: string,
    payload: {
      resolutionNote: string;
      linkedWork?: SupportLinkedResource | null;
      attachmentIds?: string[];
    }
  ): Promise<{
    thread: SupportThread;
    message: SupportMessage;
    attachments: SupportAttachment[];
  }> {
    const res = await fetch(`/api/support/threads/${encodeURIComponent(threadId)}/resolve`, {
      method: 'POST',
      headers: getActorHeaders(actorId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.thread) {
      throw new Error(data.error || 'Không thể xác nhận đã hiểu.');
    }
    return data;
  },

  async uploadSupportAttachment(
    actorId: string,
    file: File,
    options?: {
      threadId?: string | null;
      onProgress?: (percent: number) => void;
    }
  ): Promise<SupportAttachment> {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Không đọc được tệp "${file.name}".`));
      reader.readAsDataURL(file);
    });

    return await new Promise<SupportAttachment>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/support/attachments', true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      if (actorId) xhr.setRequestHeader('x-user-id', actorId);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && options?.onProgress) {
          const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
          options.onProgress(pct);
        }
      };

      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText || '{}');
          if (xhr.status >= 200 && xhr.status < 300 && data.attachment) {
            options?.onProgress?.(100);
            resolve(data.attachment);
          } else {
            reject(new Error(data.error || `Tải tệp "${file.name}" thất bại.`));
          }
        } catch {
          reject(new Error(`Tải tệp "${file.name}" thất bại.`));
        }
      };

      xhr.onerror = () => {
        reject(new Error(`Mất kết nối khi tải tệp "${file.name}".`));
      };

      xhr.send(
        JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          fileBase64: base64,
          threadId: options?.threadId || null,
        })
      );
    });
  },

  async fetchSupportAttachmentBlobUrl(actorId: string, attachmentId: string): Promise<string> {
    const res = await fetch(`/api/support/attachments/${encodeURIComponent(attachmentId)}`, {
      headers: getActorHeaders(actorId),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể tải tệp đính kèm.');
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  async downloadSupportAttachment(actorId: string, attachment: SupportAttachment): Promise<void> {
    const res = await fetch(
      `/api/support/attachments/${encodeURIComponent(attachment.id)}?download=1`,
      { headers: getActorHeaders(actorId) }
    );
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Không thể tải xuống tệp.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = attachment.originalName || 'tai-lieu-dinh-kem';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  async getNotifications(
    userId: string
  ): Promise<{ notifications: AppNotification[]; unreadCount: number }> {
    const res = await fetch(`/api/notifications/${encodeURIComponent(userId)}`, {
      headers: getActorHeaders(userId),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể tải thông báo.');
    }
    return data;
  },

  async markNotificationsRead(
    userId: string,
    payload: { notificationId?: string; markAll?: boolean; threadId?: string }
  ): Promise<{ success: boolean; unreadCount: number }> {
    const res = await fetch('/api/notifications/read', {
      method: 'POST',
      headers: getActorHeaders(userId),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Không thể cập nhật thông báo.');
    }
    return data;
  },

  connectSupportWebSocket(
    userId: string,
    onEvent: (event: {
      type: string;
      thread?: SupportThread;
      message?: SupportMessage;
      attachments?: SupportAttachment[];
      notification?: AppNotification;
    }) => void
  ): () => void {
    if (typeof window === 'undefined' || !userId) return () => {};
    let ws: WebSocket | null = null;
    let closedByCaller = false;
    let reconnectTimer: number | null = null;

    const connect = () => {
      if (closedByCaller) return;
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const url = `${protocol}//${window.location.host}/api/support-ws?userId=${encodeURIComponent(userId)}`;
        ws = new WebSocket(url);
        ws.onmessage = (evt) => {
          try {
            const parsed = JSON.parse(evt.data);
            if (parsed && typeof parsed.type === 'string') {
              onEvent(parsed);
            }
          } catch {
            // Ignore malformed push message
          }
        };
        ws.onclose = () => {
          if (!closedByCaller) {
            reconnectTimer = window.setTimeout(connect, 4000);
          }
        };
      } catch {
        // Ignore WS failure; REST polling/refetch remains active
      }
    };

    connect();

    return () => {
      closedByCaller = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      try {
        ws?.close();
      } catch {
        // Ignore
      }
    };
  },
};
