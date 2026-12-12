import React, { useState } from 'react';
import {
  CheckCircle2,
  PlayCircle,
  BookOpen,
  Zap,
  ArrowRight,
  Lock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CURRICULUM_DATA } from '../data/curriculum';
import { User } from '../types';
import { ChapterLabIcon, LessonTopicSvg } from './ChemistryLabVectors';

interface LessonCatalogProps {
  currentUser: User;
  onSelectLesson: (lessonId: number) => void;
}

export const LessonCatalog: React.FC<LessonCatalogProps> = ({
  currentUser,
  onSelectLesson,
}) => {
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
    5: false,
    6: false,
  });

  const toggleChapter = (chapterId: number) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  // Honest status backed strictly by user record
  const getLessonStatus = (lessonId: number): 'completed' | 'current' | 'not_started' => {
    const isCompleted = currentUser.completedLessons?.includes(lessonId);
    if (isCompleted) return 'completed';
    if (currentUser.currentLesson === lessonId) return 'current';
    return 'not_started';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="lab-card p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-bold mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Toàn bộ 6 Chương · 25 Bài học</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-tight">
            Danh mục bài học Hóa học 11
          </h2>
          <p className="text-sm text-[#64748B] mt-1 max-w-2xl leading-relaxed">
            Bộ sách Kết nối tri thức với cuộc sống. Mỗi bài gồm 3 phần: Kiến thức cốt lõi, Thí nghiệm &amp; Khám phá, và Kiểm tra 10 câu (Quiz).
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 bg-[#F5F8FF] p-4 rounded-2xl border border-[#E2E8F0]">
          <div className="text-center">
            <div className="text-lg font-extrabold text-[#2563EB] tabular-nums">
              {currentUser.completedLessons?.length || 0}/25
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">Đã hoàn thành</div>
          </div>
          <div className="w-px h-8 bg-[#E2E8F0]" />
          <div className="text-center">
            <div className="text-lg font-extrabold text-[#92400E] tabular-nums">
              {currentUser.xp || 0}
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">Tổng XP tích lũy</div>
          </div>
        </div>
      </div>

      {/* Chapters Accordion List */}
      <div className="space-y-4">
        {CURRICULUM_DATA.map((chapter) => {
          const isExpanded = expandedChapters[chapter.id] ?? false;
          const chapterCompletedCount = chapter.lessons.filter((l) =>
            currentUser.completedLessons?.includes(l.id)
          ).length;
          const totalLessonsInChapter = chapter.lessons.length;
          const chapterPercent = Math.round((chapterCompletedCount / totalLessonsInChapter) * 100);
          const isChapterFullyDone = chapterCompletedCount === totalLessonsInChapter;

          return (
            <div
              key={chapter.id}
              className="lab-card overflow-hidden transition-all"
            >
              {/* Chapter Header */}
              <button
                type="button"
                onClick={() => toggleChapter(chapter.id)}
                aria-expanded={isExpanded}
                className="w-full p-5 md:p-6 text-left flex items-center justify-between gap-4 hover:bg-[#F5F8FF]/60 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <ChapterLabIcon chapterId={chapter.id} className="w-12 h-12 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                        {chapter.subtitle}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]">
                        {chapter.lessons.length} bài · 10 câu quiz/bài
                      </span>
                    </div>
                    <h3 className="text-base md:text-xl font-extrabold text-[#1E293B] mt-1 leading-snug">
                      {chapter.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1 line-clamp-1 max-w-2xl">
                      {chapter.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:flex items-center gap-2.5">
                    <span className={`text-xs font-extrabold tabular-nums ${
                      isChapterFullyDone ? 'text-[#0D9488]' : 'text-[#1E293B]'
                    }`}>
                      {chapterCompletedCount}/{totalLessonsInChapter} bài
                    </span>
                    <div className="w-16 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isChapterFullyDone ? 'bg-[#0D9488]' : 'bg-[#2563EB]'
                        }`}
                        style={{ width: `${chapterPercent}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-[#F5F8FF] border border-[#E2E8F0] flex items-center justify-center text-[#64748B]">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </button>

              {/* Lesson Cards inside Chapter */}
              {isExpanded && (
                <div className="p-4 md:p-6 pt-4 border-t border-[#E2E8F0] bg-[#F5F8FF]/45 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {chapter.lessons.map((lesson) => {
                    const status = getLessonStatus(lesson.id);

                    return (
                      <article
                        key={lesson.id}
                        className={`rounded-[18px] p-5 bg-white border flex flex-col justify-between lab-card-hover ${
                          status === 'completed'
                            ? 'border-[#99F6E4]'
                            : status === 'current'
                            ? 'border-[#93C5FD] ring-1 ring-[#2563EB]/20'
                            : 'border-[#E2E8F0]'
                        }`}
                      >
                        <div className="space-y-3">
                          {/* 1. Lesson Number + Title & 2. Small Chemistry SVG */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                                <span>BÀI {lesson.lessonNumber}</span>
                                {lesson.pageRange && (
                                  <>
                                    <span className="text-slate-300" aria-hidden="true">·</span>
                                    <span className="text-[#64748B] font-semibold normal-case">
                                      {lesson.pageRange}
                                    </span>
                                  </>
                                )}
                              </div>
                              <h4 className="text-base font-extrabold text-[#1E293B] leading-snug">
                                {lesson.title}
                              </h4>
                            </div>

                            <LessonTopicSvg lessonId={lesson.id} className="w-11 h-11 shrink-0" />
                          </div>

                          {/* 3. One-sentence Intro */}
                          <p className="text-sm text-[#64748B] line-clamp-2 leading-relaxed">
                            {lesson.description}
                          </p>

                          {/* 4. Status (Icon + Text) & XP */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            {status === 'completed' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488]" />
                                <span>Đã hoàn thành</span>
                              </span>
                            )}
                            {status === 'current' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                                <PlayCircle className="w-3.5 h-3.5 text-[#2563EB]" />
                                <span>Đang học</span>
                              </span>
                            )}
                            {status === 'not_started' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]">
                                <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
                                <span>Chưa học</span>
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#78350F] bg-[#FFFBEB] px-2.5 py-1 rounded-lg border border-[#FDE68A]">
                              <Zap className="w-3.5 h-3.5 text-[#D97706] fill-[#F59E0B]" />
                              <span>+{lesson.xpReward} XP</span>
                            </span>
                          </div>

                          {/* 5. Valid Progress Bar ONLY when completed (never fake 2/3 or invented percentages) */}
                          {status === 'completed' && (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-[#0F766E]">
                                <span>Hoàn thành bài kiểm tra</span>
                                <span className="tabular-nums">100%</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-[#CCFBF1] overflow-hidden">
                                <div className="h-full w-full rounded-full bg-[#0D9488]" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 6. Action Button */}
                        <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
                          {lesson.isReady ? (
                            <button
                              id={`btn-catalog-learn-${lesson.id}`}
                              type="button"
                              onClick={() => onSelectLesson(lesson.id)}
                              className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                                status === 'completed'
                                  ? 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                                  : status === 'current'
                                  ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-xs'
                                  : 'bg-[#EFF6FF] hover:bg-[#2563EB] text-[#1D4ED8] hover:text-white border border-[#BFDBFE] hover:border-[#2563EB]'
                              }`}
                            >
                              <span>
                                {status === 'completed'
                                  ? 'Ôn lại bài'
                                  : status === 'current'
                                  ? 'Tiếp tục học'
                                  : 'Bắt đầu học'}
                              </span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <div className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-[#F8FAFC] text-[#64748B] font-semibold text-xs flex items-center justify-center gap-1.5 border border-[#E2E8F0]">
                              <Lock className="w-3.5 h-3.5" />
                              <span>Sẽ mở ở giai đoạn tiếp theo</span>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
