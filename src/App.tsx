/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppNotification,
  LearningGoalItem,
  PublicTeacherSummary,
  QuizResult,
  StudyPlanItem,
  SupportLaunchContext,
  TeacherPresenceStatus,
  User,
} from './types';
import { apiService } from './services/api';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LoginModal } from './components/LoginModal';
import { RegisterModal } from './components/RegisterModal';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { LessonCatalog } from './components/LessonCatalog';
import { LessonDetailView, LessonTab, sanitizeLessonTab } from './components/LessonDetailView';
import { PracticeView } from './components/PracticeView';
import { ExamView } from './components/ExamView';
import { ProfileSubTab, ProfileView } from './components/ProfileView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { MySupportThreadsView } from './components/MySupportThreadsView';
import { SupportThreadModal } from './components/SupportThreadModal';
import { AvatarCustomizerModal } from './components/AvatarCustomizerModal';
import { CompanionFloatingWidget } from './components/CompanionFloatingWidget';
import { LabCornerWatermark } from './components/ChemistryLabVectors';
import { LESSON_DETAILS } from './data/lessonDetails';
import {
  AVATAR_FRAME_TIERS,
  AvatarFrameTierInfo,
  evaluateAvatarFrameUnlocks,
  getFrameCelebrationAckedLocal,
  markFrameCelebrationAckedLocal,
  mergeUserWithLocalAvatar,
  normalizeUserAvatarData,
  saveTeacherPublicLocal,
  saveUserAvatarLocal,
} from './utils/avatarSystem';
import {
  evaluateCompanionMood,
  mergeUserWithLocalCompanion,
  pickRandomVoiceLine,
} from './utils/companionSystem';
import { speakCompanionLine } from './utils/companionAudio';
import { Check, Sparkles, X } from 'lucide-react';

const VALID_APP_TABS = new Set(['home', 'lessons', 'practice', 'exam', 'plans', 'support', 'profile', 'admin']);

function sanitizeAppTab(tab: unknown, isAdmin: boolean): string {
  if (typeof tab === 'string') {
    const normalized = tab.trim().toLowerCase();
    if (normalized === 'review' || normalized === 'on-tap') return 'lessons';
    if (normalized === 'badges' || normalized === 'achievements' || normalized === 'thanh-tich' || normalized === 'huy-hieu') {
      return 'home';
    }
    if (VALID_APP_TABS.has(normalized)) {
      if (normalized === 'admin' && !isAdmin) return 'home';
      return normalized;
    }
  }
  return 'home';
}

interface LegacyUrlResolution {
  redirectTab?: 'lessons' | 'home';
  lessonId?: number;
  lessonTab?: LessonTab;
}

function consumeLegacyUrlAndSanitize(): LegacyUrlResolution {
  if (typeof window === 'undefined') return {};
  try {
    const url = new URL(window.location.href);
    const pathname = url.pathname;
    const hashClean = url.hash.replace(/^#\/?/, '').toLowerCase();
    const lessonParam = url.searchParams.get('lesson') || url.searchParams.get('lessonId');
    const tabParam = (
      url.searchParams.get('tab') ||
      url.searchParams.get('lessonTab') ||
      url.searchParams.get('view') ||
      url.searchParams.get('section') ||
      ''
    ).toLowerCase();
    const pathMatch = pathname.match(/\/lessons?\/(\d+)(?:\/(theory|experiments|tips|practice|quiz))?/i);

    const resolvedLessonId = pathMatch
      ? Number(pathMatch[1])
      : lessonParam && !Number.isNaN(Number(lessonParam))
      ? Number(lessonParam)
      : null;

    if (resolvedLessonId && LESSON_DETAILS[resolvedLessonId]) {
      const rawTab =
        pathMatch?.[2] ||
        tabParam ||
        (['tips', 'practice', 'theory', 'experiments', 'quiz'].includes(hashClean) ? hashClean : null);
      const safeTab = sanitizeLessonTab(rawTab);
      if (rawTab && rawTab !== safeTab) {
        url.searchParams.delete('tab');
        url.searchParams.delete('lessonTab');
        if (hashClean === 'tips' || hashClean === 'practice') url.hash = '';
        if (pathMatch?.[2]) url.pathname = `/lesson/${resolvedLessonId}`;
        window.history.replaceState({}, '', url.toString());
      }
      return { lessonId: resolvedLessonId, lessonTab: safeTab };
    }

    const isLegacyReviewPath = /^\/(review|on-tap)(\/|$)/i.test(pathname);
    const isLegacyReviewHash = /^(review|on-tap)(\/|$)/i.test(hashClean);
    const isLegacyReviewParam = tabParam === 'review' || tabParam === 'on-tap';

    if (isLegacyReviewPath || isLegacyReviewHash || isLegacyReviewParam) {
      if (isLegacyReviewPath) url.pathname = '/';
      if (isLegacyReviewHash) url.hash = '';
      url.searchParams.delete('tab');
      url.searchParams.delete('lessonTab');
      url.searchParams.delete('view');
      url.searchParams.delete('section');
      window.history.replaceState({}, '', url.toString());
      return { redirectTab: 'lessons' };
    }

    const isLegacyBadgesPath = /^\/(badges|achievements|thanh-tich|huy-hieu)(\/|$)/i.test(pathname);
    const isLegacyBadgesHash = /^(badges|achievements|thanh-tich|huy-hieu)(\/|$)/i.test(hashClean);
    const isLegacyBadgesParam = ['badges', 'achievements', 'thanh-tich', 'huy-hieu'].includes(tabParam);

    if (isLegacyBadgesPath || isLegacyBadgesHash || isLegacyBadgesParam) {
      if (isLegacyBadgesPath) url.pathname = '/';
      if (isLegacyBadgesHash) url.hash = '';
      url.searchParams.delete('tab');
      url.searchParams.delete('lessonTab');
      url.searchParams.delete('view');
      url.searchParams.delete('section');
      window.history.replaceState({}, '', url.toString());
      return { redirectTab: 'home' };
    }

    const isLegacyAiOrTab =
      tabParam === 'tips' ||
      tabParam === 'practice' ||
      /\/(ai|ai-chat|assistant|tro-ly-ai)\b/i.test(pathname) ||
      ['ai', 'ai-chat', 'assistant', 'tro-ly-ai'].includes(hashClean);

    if (isLegacyAiOrTab) {
      if (/\/(ai|ai-chat|assistant|tro-ly-ai)\b/i.test(pathname)) {
        url.pathname = '/';
      }
      url.searchParams.delete('tab');
      url.searchParams.delete('lessonTab');
      if (['tips', 'practice', 'ai', 'ai-chat', 'assistant', 'tro-ly-ai'].includes(hashClean)) {
        url.hash = '';
      }
      window.history.replaceState({}, '', url.toString());
      return { redirectTab: 'home' };
    }
  } catch {
    // Ignore URL parsing issues
  }
  return {};
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // App Navigation State
  const [activeTab, setActiveTab] = useState<string>('home');
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('info');
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [lessonInitialTab, setLessonInitialTab] = useState<LessonTab>('theory');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [plannerSeed, setPlannerSeed] = useState<{
    goal?: LearningGoalItem | null;
    planId?: string | null;
    nonce: number;
  } | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const [liveSupportTick, setLiveSupportTick] = useState(0);
  const [supportModalLaunch, setSupportModalLaunch] = useState<SupportLaunchContext | null>(null);
  const [selectedSupportThreadId, setSelectedSupportThreadId] = useState<string | null>(null);
  const [adminInitialSection, setAdminInitialSection] = useState<
    'overview' | 'diagnostic' | 'study-plans' | 'support'
  >('overview');
  const [adminSupportThreadId, setAdminSupportThreadId] = useState<string | null>(null);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [teacherSummary, setTeacherSummary] = useState<PublicTeacherSummary | null>(null);
  const [unlockedFrameToast, setUnlockedFrameToast] = useState<AvatarFrameTierInfo | null>(null);
  const pendingUrlResolutionRef = useRef<LegacyUrlResolution | null>(null);

  const checkFrameUnlockCelebration = useCallback((user: User) => {
    if (!user || user.role === 'admin') return;
    const { unlockedLevels } = evaluateAvatarFrameUnlocks(user);
    const acked = new Set(getFrameCelebrationAckedLocal(user.id));
    const newlyUnlocked = unlockedLevels
      .filter((lvl) => lvl >= 2 && !acked.has(lvl))
      .sort((a, b) => b - a);
    if (newlyUnlocked.length > 0) {
      const topTier = AVATAR_FRAME_TIERS.find((t) => t.level === newlyUnlocked[0]) || null;
      if (topTier) {
        setUnlockedFrameToast(topTier);
      }
    }
  }, []);

  const refreshTeacherSummary = useCallback(async () => {
    const summary = await apiService.getTeacherPublicProfile();
    if (summary) setTeacherSummary(summary);
  }, []);

  // Restore user session on mount & resolve legacy URLs cleanly
  useEffect(() => {
    const urlRes = consumeLegacyUrlAndSanitize();
    pendingUrlResolutionRef.current = urlRes;

    const initAuth = async () => {
      const savedUserId = apiService.getCurrentUserId();
      if (savedUserId) {
        try {
          const fetchedUser = await apiService.getUser(savedUserId);
          const user = mergeUserWithLocalCompanion(mergeUserWithLocalAvatar(fetchedUser));
          setCurrentUser(user);
          checkFrameUnlockCelebration(user);
          void refreshTeacherSummary();
          const isAdmin = user.role === 'admin';

          if (urlRes.lessonId) {
            setActiveTab('lessons');
            setSelectedLessonId(urlRes.lessonId);
            setLessonInitialTab(urlRes.lessonTab || 'theory');
            pendingUrlResolutionRef.current = null;
          } else if (urlRes.redirectTab) {
            setActiveTab(urlRes.redirectTab);
            setSelectedLessonId(null);
            setLessonInitialTab('theory');
            pendingUrlResolutionRef.current = null;
          } else if (isAdmin) {
            const savedNavRaw = sessionStorage.getItem(`chem_nav_${user.id}`);
            if (savedNavRaw) {
              try {
                const savedNav = JSON.parse(savedNavRaw);
                if (savedNav.activeTab) {
                  setActiveTab(sanitizeAppTab(savedNav.activeTab, true));
                } else {
                  setActiveTab('admin');
                }
                if (typeof savedNav.selectedLessonId === 'number' && LESSON_DETAILS[savedNav.selectedLessonId]) {
                  setSelectedLessonId(savedNav.selectedLessonId);
                }
                if (savedNav.lessonInitialTab) {
                  setLessonInitialTab(sanitizeLessonTab(savedNav.lessonInitialTab));
                }
              } catch {
                setActiveTab('admin');
              }
            } else {
              setActiveTab('admin');
            }
          } else {
            const savedNavRaw = sessionStorage.getItem(`chem_nav_${user.id}`);
            if (savedNavRaw) {
              try {
                const savedNav = JSON.parse(savedNavRaw);
                if (savedNav.activeTab) {
                  setActiveTab(sanitizeAppTab(savedNav.activeTab, false));
                }
                if (typeof savedNav.selectedLessonId === 'number' && LESSON_DETAILS[savedNav.selectedLessonId]) {
                  setSelectedLessonId(savedNav.selectedLessonId);
                }
                if (savedNav.lessonInitialTab) {
                  setLessonInitialTab(sanitizeLessonTab(savedNav.lessonInitialTab));
                }
              } catch {
                setActiveTab('home');
              }
            } else {
              setActiveTab('home');
            }
          }
        } catch (err) {
          console.warn('Session expired or user not found, clearing:', err);
          apiService.setCurrentUserId(null);
          setCurrentUser(null);
        }
      }
      void refreshTeacherSummary();
      setIsLoadingUser(false);
    };

    initAuth();
  }, [checkFrameUnlockCelebration, refreshTeacherSummary]);

  // Guard against browser history / hash changes pointing to removed routes
  useEffect(() => {
    const handleHistoryChange = () => {
      const urlRes = consumeLegacyUrlAndSanitize();
      if (urlRes.lessonId) {
        setActiveTab('lessons');
        setSelectedLessonId(urlRes.lessonId);
        setLessonInitialTab(urlRes.lessonTab || 'theory');
      } else if (urlRes.redirectTab) {
        setActiveTab(urlRes.redirectTab);
        setSelectedLessonId(null);
        setLessonInitialTab('theory');
      }
    };

    window.addEventListener('popstate', handleHistoryChange);
    window.addEventListener('hashchange', handleHistoryChange);
    return () => {
      window.removeEventListener('popstate', handleHistoryChange);
      window.removeEventListener('hashchange', handleHistoryChange);
    };
  }, []);

  // Save current navigation state per user across page reloads
  useEffect(() => {
    if (currentUser) {
      try {
        sessionStorage.setItem(
          `chem_nav_${currentUser.id}`,
          JSON.stringify({
            activeTab: sanitizeAppTab(activeTab, currentUser.role === 'admin'),
            selectedLessonId,
            lessonInitialTab,
          })
        );
      } catch {
        // Ignore sessionStorage errors
      }
    }
  }, [currentUser, activeTab, selectedLessonId, lessonInitialTab]);

  // Refresh notifications and unread support thread count
  const refreshSupportIndicators = useCallback(async (user: User | null) => {
    if (!user) return;
    try {
      const [notifRes, threadRes] = await Promise.all([
        apiService.getNotifications(user.id).catch(() => null),
        apiService.getSupportThreads(user.id).catch(() => null),
      ]);
      if (notifRes) {
        setNotifications(notifRes.notifications);
        setUnreadNotificationCount(notifRes.unreadCount);
      }
      if (threadRes) {
        setUnreadSupportCount(threadRes.unreadCount);
      }
    } catch {
      // Keep previous indicators on transient error
    }
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadNotificationCount(0);
      setUnreadSupportCount(0);
      return;
    }
    void refreshSupportIndicators(currentUser);

    const disconnectWs = apiService.connectSupportWebSocket(currentUser.id, () => {
      setLiveSupportTick((t) => t + 1);
      void refreshSupportIndicators(currentUser);
    });

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshSupportIndicators(currentUser);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const intervalId = window.setInterval(() => {
      void refreshSupportIndicators(currentUser);
    }, 30000);

    return () => {
      disconnectWs();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(intervalId);
    };
  }, [currentUser, refreshSupportIndicators]);

  const handleLoginSuccess = (rawUser: User) => {
    const user = mergeUserWithLocalCompanion(mergeUserWithLocalAvatar(rawUser));
    setCurrentUser(user);
    checkFrameUnlockCelebration(user);
    void refreshTeacherSummary();
    const pending = pendingUrlResolutionRef.current;
    pendingUrlResolutionRef.current = null;
    if (pending?.lessonId) {
      setActiveTab('lessons');
      setSelectedLessonId(pending.lessonId);
      setLessonInitialTab(pending.lessonTab || 'theory');
      return;
    }
    if (pending?.redirectTab) {
      setActiveTab(pending.redirectTab);
      setSelectedLessonId(null);
      return;
    }
    if (user.role === 'admin') {
      setActiveTab('admin');
    } else {
      setActiveTab('home');
    }
  };

  const handleRegisterSuccess = (rawUser: User) => {
    const user = mergeUserWithLocalCompanion(mergeUserWithLocalAvatar(rawUser));
    setCurrentUser(user);
    void refreshTeacherSummary();
    setActiveTab('home');
  };

  const handleLogout = () => {
    if (currentUser) {
      try {
        sessionStorage.removeItem(`chem_nav_${currentUser.id}`);
      } catch {
        // Ignore
      }
    }
    apiService.setCurrentUserId(null);
    setCurrentUser(null);
    setSelectedLessonId(null);
    setLessonInitialTab('theory');
    setSupportModalLaunch(null);
    setSelectedSupportThreadId(null);
    setAdminInitialSection('overview');
    setAdminSupportThreadId(null);
    setActiveTab('home');
  };

  const handleOpenSupportModal = (ctx: SupportLaunchContext) => {
    setSupportModalLaunch(ctx);
  };

  const handleMarkNotificationRead = async (notificationId: string) => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
    setUnreadNotificationCount((c) => Math.max(0, c - 1));
    try {
      const res = await apiService.markNotificationsRead(currentUser.id, { notificationId });
      setUnreadNotificationCount(res.unreadCount);
    } catch {
      // Ignore
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    if (!currentUser) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotificationCount(0);
    try {
      await apiService.markNotificationsRead(currentUser.id, { markAll: true });
    } catch {
      // Ignore
    }
  };

  const handleOpenNotificationThread = (threadId: string) => {
    if (!currentUser) return;
    if (currentUser.role === 'admin') {
      setAdminInitialSection('support');
      setAdminSupportThreadId(threadId);
      setActiveTab('admin');
    } else {
      setSelectedSupportThreadId(threadId);
      setActiveTab('support');
    }
  };

  const handleSelectLesson = (lessonId: number) => {
    setLessonInitialTab('theory');
    setSelectedLessonId(lessonId);
    setActiveTab('lessons');
  };

  const handleJumpToLessonExperiments = (lessonId: number) => {
    setLessonInitialTab('experiments');
    setSelectedLessonId(lessonId);
    setActiveTab('lessons');
  };

  const handleNavigateToLessonTab = (lessonId: number, tab: LessonTab) => {
    setLessonInitialTab(sanitizeLessonTab(tab));
    setSelectedLessonId(lessonId);
    setActiveTab('lessons');
  };

  const handleBackToCatalog = () => {
    setSelectedLessonId(null);
    setLessonInitialTab('theory');
  };

  const handleQuizCompleted = (result: QuizResult, updatedUser: Partial<User>) => {
    if (currentUser) {
      const merged = mergeUserWithLocalCompanion(
        mergeUserWithLocalAvatar({
          ...currentUser,
          ...updatedUser,
        })
      );
      setCurrentUser(merged);
      checkFrameUnlockCelebration(merged);
      if (merged.companion?.petLocked) {
        const mood = evaluateCompanionMood(merged);
        speakCompanionLine(pickRandomVoiceLine(mood.isTired));
      }
    }
  };

  const handleUserUpdated = (updatedRaw: User) => {
    const updated = mergeUserWithLocalCompanion(mergeUserWithLocalAvatar(updatedRaw));
    setCurrentUser(updated);
    if (updated.role === 'admin') {
      const summary: PublicTeacherSummary = {
        id: updated.id,
        fullName: updated.fullName,
        schoolName: updated.schoolName,
        avatarUrl: updated.avatarUrl,
        avatarConfig: updated.avatarConfig,
        teacherStatus: updated.teacherStatus || 'online',
      };
      setTeacherSummary(summary);
      saveTeacherPublicLocal(summary);
    }
  };

  const handleQuickTeacherStatusChange = async (nextStatus: TeacherPresenceStatus) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      const updated = await apiService.updateUser(currentUser.id, { teacherStatus: nextStatus });
      handleUserUpdated(updated);
    } catch {
      const fallback = { ...currentUser, teacherStatus: nextStatus };
      saveUserAvatarLocal(currentUser.id, {
        avatarUrl: currentUser.avatarUrl,
        avatarConfig: currentUser.avatarConfig,
        teacherStatus: nextStatus,
      });
      handleUserUpdated(fallback);
    }
  };

  const handleEquipUnlockedFrame = async (tier: AvatarFrameTierInfo) => {
    if (!currentUser) return;
    markFrameCelebrationAckedLocal(currentUser.id, [tier.level]);
    setUnlockedFrameToast(null);
    const normalized = normalizeUserAvatarData(currentUser);
    const nextConfig = {
      ...normalized,
      frameLevel: tier.level,
      updatedAt: new Date().toISOString(),
    };
    try {
      const updated = await apiService.updateUser(currentUser.id, { avatarConfig: nextConfig });
      handleUserUpdated(updated);
    } catch {
      saveUserAvatarLocal(currentUser.id, {
        avatarUrl: currentUser.avatarUrl,
        avatarConfig: nextConfig,
      });
      handleUserUpdated({ ...currentUser, avatarConfig: nextConfig });
    }
  };

  const handleOpenGoalPlanner = (
    goal: LearningGoalItem,
    linkedPlan?: StudyPlanItem | null
  ) => {
    setPlannerSeed({
      goal,
      planId: linkedPlan?.id || null,
      nonce: Date.now(),
    });
    setActiveTab('plans');
  };

  const handleOpenAppResourceFromPlanner = (
    lessonId: number,
    tab: 'theory' | 'experiments' | 'quiz' | 'diagnostic' | 'practice'
  ) => {
    if (tab === 'practice') {
      setActiveTab('practice');
      return;
    }
    if (tab === 'diagnostic') {
      setLessonInitialTab('theory');
      setSelectedLessonId(lessonId);
      setActiveTab('lessons');
      return;
    }
    handleNavigateToLessonTab(lessonId, tab);
  };

  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-[#F5F8FF] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-[#1E293B]">
          <div className="w-10 h-10 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
          <div className="text-sm font-bold text-[#64748B]">Đang khởi động Học Hóa cùng Thầy Khiêm...</div>
        </div>
      </div>
    );
  }

  // Not logged in: Show Login or Register
  if (!currentUser) {
    if (authView === 'register') {
      return (
        <RegisterModal
          onRegisterSuccess={handleRegisterSuccess}
          onBackToLogin={() => setAuthView('login')}
        />
      );
    }
    return (
      <LoginModal
        onLoginSuccess={handleLoginSuccess}
        onOpenRegister={() => setAuthView('register')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#1E293B] flex relative">
      {/* Subtle 4% corner lattice watermark only on wide desktop margins */}
      <LabCornerWatermark />

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          const safeTab = sanitizeAppTab(tab, currentUser.role === 'admin');
          setActiveTab(safeTab);
          if (safeTab === 'profile') {
            setProfileSubTab('info');
          }
          if (safeTab !== 'lessons') {
            setSelectedLessonId(null);
          }
        }}
        currentUser={currentUser}
        teacherSummary={teacherSummary}
        isOpenMobile={isMobileMenuOpen}
        setIsOpenMobile={setIsMobileMenuOpen}
        unreadSupportCount={currentUser.role === 'admin' ? 0 : unreadSupportCount}
        unreadTeacherSupportCount={currentUser.role === 'admin' ? unreadSupportCount : 0}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 relative z-10">
        {/* Sticky TopBar */}
        <TopBar
          currentUser={currentUser}
          onLogout={handleLogout}
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          onOpenAvatarModal={() => setShowAvatarModal(true)}
          onQuickTeacherStatusChange={(st) => void handleQuickTeacherStatusChange(st)}
          notifications={notifications}
          unreadNotificationCount={unreadNotificationCount}
          onMarkNotificationRead={(id) => void handleMarkNotificationRead(id)}
          onMarkAllNotificationsRead={() => void handleMarkAllNotificationsRead()}
          onOpenNotificationThread={handleOpenNotificationThread}
        />

        {/* Newly Unlocked Avatar Frame Celebration Banner */}
        {unlockedFrameToast && currentUser.role !== 'admin' && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-4 p-4 rounded-2xl bg-gradient-to-r from-[#EFF6FF] via-white to-[#FAF5FF] border border-[#BFDBFE] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={unlockedFrameToast.assetUrl}
                alt={unlockedFrameToast.name}
                className="w-12 h-12 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-[#1E293B] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>Chúc mừng! Em vừa mở khóa {unlockedFrameToast.name} ({unlockedFrameToast.badgeTitle})</span>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {unlockedFrameToast.description}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleEquipUnlockedFrame(unlockedFrameToast)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Trang bị ngay</span>
              </button>
              <button
                type="button"
                aria-label="Đóng thông báo mở khóa khung"
                onClick={() => {
                  markFrameCelebrationAckedLocal(currentUser.id, [unlockedFrameToast.level]);
                  setUnlockedFrameToast(null);
                }}
                className="min-w-[40px] min-h-[40px] rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* HOME / DASHBOARD */}
          {activeTab === 'home' && (
            <StudentDashboard
              currentUser={currentUser}
              teacherSummary={teacherSummary}
              onNavigateToLessons={() => {
                setActiveTab('lessons');
                setSelectedLessonId(null);
              }}
              onSelectLesson={handleSelectLesson}
            />
          )}

          {/* LESSONS: CATALOG OR DETAIL */}
          {activeTab === 'lessons' && (
            selectedLessonId ? (
              <LessonDetailView
                lessonId={selectedLessonId}
                currentUser={currentUser}
                initialTab={sanitizeLessonTab(lessonInitialTab)}
                onTabChange={(tab) => setLessonInitialTab(sanitizeLessonTab(tab))}
                onBackToCatalog={handleBackToCatalog}
                onQuizCompleted={handleQuizCompleted}
                onNavigateToLessonExperiments={handleJumpToLessonExperiments}
                onNavigateToLessonTab={handleNavigateToLessonTab}
                onOpenGoalPlanner={handleOpenGoalPlanner}
                onOpenSupportModal={handleOpenSupportModal}
              />
            ) : (
              <LessonCatalog
                currentUser={currentUser}
                onSelectLesson={handleSelectLesson}
              />
            )
          )}

          {/* PRACTICE */}
          {activeTab === 'practice' && (
            <PracticeView
              currentUser={currentUser}
              onSelectLesson={handleSelectLesson}
              onOpenSupportModal={handleOpenSupportModal}
            />
          )}

          {/* EXAM */}
          {activeTab === 'exam' && (
            <ExamView
              currentUser={currentUser}
              onQuizCompleted={handleQuizCompleted}
              onNavigateToLessons={() => {
                setActiveTab('lessons');
                setSelectedLessonId(null);
              }}
              onOpenSupportModal={handleOpenSupportModal}
            />
          )}

          {/* STUDY PLANNER ("Kế hoạch của tôi") */}
          {activeTab === 'plans' && (
            <StudyPlannerView
              currentUser={currentUser}
              seedGoal={plannerSeed?.goal}
              seedPlanId={plannerSeed?.planId}
              seedNonce={plannerSeed?.nonce}
              onClearSeed={() => setPlannerSeed(null)}
              onOpenAppResource={handleOpenAppResourceFromPlanner}
              onNavigateToProfileGoals={() => {
                setProfileSubTab('info');
                setActiveTab('profile');
              }}
              onOpenSupportModal={handleOpenSupportModal}
            />
          )}

          {/* MY SUPPORT THREADS ("Thắc mắc của tôi") */}
          {activeTab === 'support' && currentUser.role !== 'admin' && (
            <MySupportThreadsView
              currentUser={currentUser}
              selectedThreadId={selectedSupportThreadId}
              onSelectThreadId={setSelectedSupportThreadId}
              onOpenNewSupportModal={handleOpenSupportModal}
              onOpenAppResource={(lessonId, tab) =>
                handleNavigateToLessonTab(lessonId, tab || 'theory')
              }
              onUnreadCountChange={(count) => setUnreadSupportCount(count)}
              liveTick={liveSupportTick}
            />
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              onLogout={handleLogout}
              onUserUpdated={handleUserUpdated}
              onOpenAvatarModal={() => setShowAvatarModal(true)}
              onOpenGoalPlanner={handleOpenGoalPlanner}
              activeSubTab={profileSubTab}
              onSubTabChange={setProfileSubTab}
            />
          )}

          {/* ADMIN DASHBOARD (Only for Admin role) */}
          {activeTab === 'admin' && currentUser.role === 'admin' && (
            <AdminDashboard
              currentUser={currentUser}
              initialSection={adminInitialSection}
              initialSupportThreadId={adminSupportThreadId}
              unreadSupportCount={unreadSupportCount}
              onUnreadSupportCountChange={(count) => setUnreadSupportCount(count)}
              onOpenAppResource={(lessonId, tab) =>
                handleNavigateToLessonTab(lessonId, tab || 'theory')
              }
              liveTick={liveSupportTick}
            />
          )}
        </main>
      </div>

      {/* Context-Linked Support Modal ("Trao đổi với giáo viên") */}
      {supportModalLaunch && (
        <SupportThreadModal
          currentUser={currentUser}
          launchContext={supportModalLaunch}
          onClose={() => setSupportModalLaunch(null)}
          onThreadChanged={() => {
            void refreshSupportIndicators(currentUser);
          }}
          onOpenAppResource={(lessonId, tab) => {
            setSupportModalLaunch(null);
            handleNavigateToLessonTab(lessonId, tab || 'theory');
          }}
          liveTick={liveSupportTick}
        />
      )}

      {/* Avatar Customizer Modal (Student 2-mode + 3-tier Frames & Teacher Portrait/Status) */}
      {showAvatarModal && (
        <AvatarCustomizerModal
          currentUser={currentUser}
          onClose={() => setShowAvatarModal(false)}
          onUserUpdated={handleUserUpdated}
        />
      )}

      {/* Companion Floating Widget — shown ONLY on home, lessons, plans, support (strictly hidden on practice & exam) */}
      {['home', 'lessons', 'plans', 'support'].includes(activeTab) && (
        <CompanionFloatingWidget
          currentUser={currentUser}
          activeTab={activeTab}
          onOpenWardrobe={() => {
            setProfileSubTab('companion');
            setActiveTab('profile');
            window.setTimeout(() => {
              document
                .getElementById('companion-section')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 80);
          }}
        />
      )}
    </div>
  );
}
