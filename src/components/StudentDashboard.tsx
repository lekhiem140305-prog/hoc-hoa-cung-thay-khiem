import React from 'react';
import {
  Zap,
  Flame,
  TrendingUp,
  Award,
  BookOpen,
  ArrowRight,
  FlaskConical,
} from 'lucide-react';
import { PublicTeacherSummary, User } from '../types';
import { CURRICULUM_DATA } from '../data/curriculum';
import {
  ChapterLabIcon,
  DigitalLabHeroIllustration,
  LessonTopicSvg,
} from './ChemistryLabVectors';
import { UserAvatar } from './UserAvatar';
import { getTeacherStatusMeta } from '../utils/avatarSystem';

interface StudentDashboardProps {
  currentUser: User;
  teacherSummary?: PublicTeacherSummary | null;
  onNavigateToLessons: () => void;
  onSelectLesson: (lessonId: number) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  currentUser,
  teacherSummary,
  onNavigateToLessons,
  onSelectLesson,
}) => {
  const totalCurriculumLessons = 25;
  const completedCount = currentUser.completedLessons?.length || 0;
  const progressPercent = Math.round((completedCount / totalCurriculumLessons) * 100);

  const hasLearningHistory =
    completedCount > 0 || (currentUser.currentLesson !== null && currentUser.currentLesson !== undefined);

  // Nearest lesson when the student has history
  const nextLessonId =
    currentUser.currentLesson ||
    (currentUser.completedLessons && currentUser.completedLessons.length > 0
      ? Math.min(25, Math.max(...currentUser.completedLessons) + 1)
      : 1);

  let nextLesson = null;
  for (const chap of CURRICULUM_DATA) {
    const found = chap.lessons.find((l) => l.id === nextLessonId);
    if (found) {
      nextLesson = found;
      break;
    }
  }

  return (
    <div className="space-y-6">
      {/* Digital Chemistry Lab Welcome Banner */}
      <section
        aria-label="Giới thiệu phòng thí nghiệm số"
        className="rounded-[22px] bg-gradient-to-br from-white via-[#EFF6FF] to-[#F0FDFA] border border-[#E2E8F0] p-4 sm:p-6 md:p-8 shadow-xs relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-white/90 border border-[#BFDBFE] text-xs font-bold text-[#2563EB]">
              <FlaskConical className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>Phòng thí nghiệm số · Hóa học 11 (KNTT)</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-tight leading-snug">
              Xin chào, {currentUser.fullName}
            </h2>

            <p className="text-base sm:text-[17px] font-semibold text-[#1D4ED8] leading-relaxed">
              Khám phá Hóa học, chủ động từng bài học.
            </p>

            <p className="text-sm text-[#64748B] leading-relaxed">
              Hệ thống bài giảng trực quan, thí nghiệm quan sát 4 bước và bài kiểm tra phân hóa cùng Thầy Lê Thiện Khiêm.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {hasLearningHistory ? (
                <>
                  <button
                    id="btn-dash-continue-lesson"
                    type="button"
                    onClick={() => onSelectLesson(nextLessonId)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Tiếp tục học (Bài {nextLessonId})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateToLessons}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] text-[#1E293B] font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Danh mục 25 bài</span>
                  </button>
                </>
              ) : (
                <button
                  id="btn-dash-continue-lesson"
                  type="button"
                  onClick={onNavigateToLessons}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Bắt đầu học</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Vector Cluster: Erlenmeyer flask, test tube, droplet, molecular model */}
          <div className="hidden sm:flex items-center justify-center shrink-0">
            <DigitalLabHeroIllustration className="w-56 md:w-64 lg:w-72 h-auto" />
          </div>
        </div>
      </section>

      {/* Metric Stats Cards (Real Data Only, Honest Empty States) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* XP Card */}
        <div className="lab-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Điểm kinh nghiệm</span>
            <div className="w-9 h-9 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] flex items-center justify-center">
              <Zap className="w-4 h-4 fill-[#F59E0B]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B] tabular-nums">
              {currentUser.xp || 0}{' '}
              <span className="text-xs font-semibold text-[#64748B]">XP</span>
            </div>
            <div className="text-xs text-[#64748B] mt-1">Cấp độ {currentUser.level || 1}</div>
          </div>
        </div>

        {/* Streak Card */}
        <div className="lab-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Chuỗi ngày học</span>
            <div className="w-9 h-9 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] flex items-center justify-center">
              <Flame className="w-4 h-4 fill-[#F59E0B]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B] tabular-nums">
              {currentUser.streak || 0}{' '}
              <span className="text-xs font-semibold text-[#64748B]">ngày</span>
            </div>
            <div className="text-xs text-[#64748B] mt-1">
              {currentUser.streak && currentUser.streak > 0 ? 'Duy trì đều đặn' : 'Chưa có chuỗi học'}
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <div className="lab-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Tiến độ chương trình</span>
            <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B] tabular-nums">
              {progressPercent}%
            </div>
            <div className="text-xs text-[#64748B] mt-1">
              Hoàn thành {completedCount}/{totalCurriculumLessons} bài
            </div>
          </div>
        </div>

        {/* Average Score Card */}
        <div className="lab-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Điểm kiểm tra TB</span>
            <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B] tabular-nums">
              {currentUser.averageScore !== null && currentUser.averageScore !== undefined
                ? `${currentUser.averageScore}/10`
                : 'Chưa có'}
            </div>
            <div className="text-xs text-[#64748B] mt-1">
              {currentUser.averageScore !== null && currentUser.averageScore !== undefined
                ? 'Trung bình các bài quiz'
                : 'Chưa làm bài kiểm tra nào'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Current Lesson & 6-Chapter Progress */}
      <div className="space-y-6">
        <div className="lab-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
              <h3 className="font-extrabold text-[#1E293B] text-base sm:text-lg">
                {hasLearningHistory ? 'Bài học gần nhất' : 'Bài học gợi ý khởi đầu'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onNavigateToLessons}
              className="min-h-[44px] px-2.5 text-sm font-bold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Xem tất cả 25 bài</span>
              <ArrowRight className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>

          {nextLesson ? (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F5F8FF] border border-[#E2E8F0] hover:border-[#2563EB]/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <LessonTopicSvg lessonId={nextLesson.id} className="w-12 h-12 shrink-0" />
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                      Bài {nextLesson.lessonNumber}
                    </span>
                    <span className="text-xs text-[#64748B]">{nextLesson.pageRange}</span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-[#1E293B] leading-snug">
                    {nextLesson.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-relaxed">
                    {nextLesson.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  id={`btn-start-lesson-${nextLesson.id}`}
                  type="button"
                  onClick={() => onSelectLesson(nextLesson.id)}
                  className="w-full md:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{hasLearningHistory ? 'Tiếp tục học' : 'Bắt đầu học'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-[#64748B] text-sm">
              Chưa có dữ liệu bài học.
            </div>
          )}

          {/* Quick Curriculum Chapter Status */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] mb-3.5">
              Tiến độ 6 Chương Hóa học 11
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CURRICULUM_DATA.map((ch) => {
                const chLessons = ch.lessons.map((l) => l.id);
                const chCompleted = chLessons.filter((id) =>
                  currentUser.completedLessons?.includes(id)
                ).length;
                const chTotal = chLessons.length;
                const chPct = Math.round((chCompleted / chTotal) * 100);
                const isDone = chCompleted === chTotal;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={onNavigateToLessons}
                    className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ChapterLabIcon chapterId={ch.id} className="w-10 h-10 shrink-0" />
                      <div className="min-w-0 pr-1">
                        <div className="text-xs sm:text-sm font-bold text-[#1E293B] truncate">
                          {ch.title}
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate">{ch.subtitle}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right tabular-nums">
                        <span className={`text-xs font-extrabold ${isDone ? 'text-[#0D9488]' : 'text-[#1E293B]'}`}>
                          {chCompleted}/{chTotal}
                        </span>
                        <span className="text-[11px] text-[#64748B] ml-1">bài</span>
                      </div>
                      <div className="w-16 bg-[#E2E8F0] rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            isDone ? 'bg-[#0D9488]' : 'bg-[#2563EB]'
                          }`}
                          style={{ width: `${chPct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Teacher Khiêm's Quote */}
        {(() => {
          const teacherInfo =
            currentUser.role === 'admin'
              ? {
                  fullName: currentUser.fullName,
                  avatarUrl: currentUser.avatarUrl,
                  avatarConfig: currentUser.avatarConfig,
                  teacherStatus: currentUser.teacherStatus,
                }
              : teacherSummary;
          const statusMeta = getTeacherStatusMeta(teacherInfo?.teacherStatus || 'online');
          return (
            <div className="p-5 md:p-6 rounded-[20px] bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0FDFA] border border-[#BFDBFE]/80 flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
              <div className="flex items-center gap-3.5 shrink-0">
                <UserAvatar
                  fullName={teacherInfo?.fullName || 'Lê Thiện Khiêm'}
                  role="admin"
                  avatarUrl={teacherInfo?.avatarUrl}
                  avatarConfig={teacherInfo?.avatarConfig}
                  teacherStatus={teacherInfo?.teacherStatus}
                  size="md"
                  showVerifiedTeacherBadge
                />
                <div>
                  <div className="text-xs sm:text-sm font-bold text-[#1E293B]">
                    Lời nhắn từ {teacherInfo?.fullName || 'Thầy Khiêm'}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#2563EB]">
                      Giáo viên hướng dẫn
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${statusMeta.pillClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotColorClass}`} />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-[#1E293B] italic leading-relaxed">
                “Học Hóa 11 không chỉ là nhớ phương trình, mà là thấu hiểu bản chất vi mô của các liên kết và quan sát hiện tượng tự nhiên. Chúc các em luôn giữ vững ngọn lửa say mê khoa học!”
              </p>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
