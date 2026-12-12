import React, { useEffect, useState } from 'react';
import {
  PenTool,
  ArrowRight,
  Eye,
  FlaskConical,
  Layers,
  MessageSquareHeart,
} from 'lucide-react';
import { SupportLaunchContext, User } from '../types';
import { AlkanePracticeExam } from './AlkanePracticeExam';

interface PracticeViewProps {
  currentUser: User;
  onSelectLesson: (lessonId: number) => void;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

type PracticeChapterKey = 'chapter-4' | 'chapter-1';

export const PracticeView: React.FC<PracticeViewProps> = ({
  currentUser,
  onSelectLesson,
  onOpenSupportModal,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<PracticeChapterKey>(() => {
    try {
      const saved = sessionStorage.getItem(`chem_practice_chapter_${currentUser.id}`);
      if (saved === 'chapter-1' || saved === 'chapter-4') return saved;
    } catch {
      // Ignore storage error
    }
    return 'chapter-4';
  });
  const [activeFilter, setActiveFilter] = useState<number | 'all'>('all');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      sessionStorage.setItem(`chem_practice_chapter_${currentUser.id}`, selectedChapter);
    } catch {
      // Ignore storage error
    }
  }, [currentUser.id, selectedChapter]);

  const allExercises = [
    {
      id: 'ex-1-1',
      lessonId: 1,
      lessonTitle: 'Bài 1: Khái niệm về cân bằng hoá học',
      problem:
        'Cho phản ứng: N₂(k) + 3H₂(k) ⇌ 2NH₃(k) (ΔrH°₂₉₈ = -92 kJ). Để tăng hiệu suất tổng hợp NH₃, người ta nên tăng hay giảm nhiệt độ? Tăng hay giảm áp suất?',
      solution:
        'Theo nguyên lí Le Chatelier:\n1. Nhiệt độ: Phản ứng thuận toả nhiệt (ΔrH° < 0). Để cân bằng chuyển dịch theo chiều thuận (tạo thêm NH₃), cần GIẢM nhiệt độ.\n2. Áp suất: Số mol khí vế trái (1 + 3 = 4 mol) lớn hơn vế phải (2 mol). Để cân bằng chuyển dịch sang chiều thuận (chiều làm giảm số mol khí), cần TĂNG áp suất chung của hệ.',
    },
    {
      id: 'ex-1-2',
      lessonId: 1,
      lessonTitle: 'Bài 1: Khái niệm về cân bằng hoá học',
      problem: 'Viết biểu thức hằng số cân bằng Kc cho phản ứng: CaCO₃(r) ⇌ CaO(r) + CO₂(k).',
      solution:
        'Trong hệ dị thể, nồng độ chất rắn (CaCO₃ và CaO) là hằng số và được quy ước bằng 1 trong biểu thức Kc.\nDo đó: Kc = [CO₂].',
    },
    {
      id: 'ex-2-1',
      lessonId: 2,
      lessonTitle: 'Bài 2: Cân bằng trong dung dịch nước',
      problem: 'Tính pH của dung dịch Ba(OH)₂ có nồng độ 0,005 M.',
      solution:
        'Ba(OH)₂ là base mạnh, điện li hoàn toàn:\nBa(OH)₂ → Ba²⁺ + 2OH⁻\n[OH⁻] = 2 × [Ba(OH)₂] = 2 × 0,005 = 0,01 M = 10⁻² M.\nTa có: pOH = -log[OH⁻] = 2.\n=> pH = 14 - pOH = 14 - 2 = 12.\nKết luận: Dung dịch có pH = 12 (môi trường kiềm).',
    },
    {
      id: 'ex-2-2',
      lessonId: 2,
      lessonTitle: 'Bài 2: Cân bằng trong dung dịch nước',
      problem:
        'Giải thích tại sao dung dịch muối AlCl₃ làm quỳ tím hoá đỏ nhạt, còn dung dịch Na₂CO₃ làm quỳ tím hoá xanh.',
      solution:
        'Do hiện tượng thuỷ phân của ion:\n- Với AlCl₃: Ion Al³⁺ thuỷ phân trong nước tạo môi trường acid: Al³⁺ + H₂O ⇌ Al(OH)²⁺ + H⁺ => [H⁺] > [OH⁻] => pH < 7, làm quỳ tím hoá đỏ nhạt.\n- Với Na₂CO₃: Ion CO₃²⁻ nhận proton từ nước tạo môi trường base: CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻ => [OH⁻] > [H⁺] => pH > 7, làm quỳ tím hoá xanh.',
    },
    {
      id: 'ex-3-1',
      lessonId: 3,
      lessonTitle: 'Bài 3: Ôn tập chương 1',
      problem:
        'Trộn 100 mL dung dịch HCl 0,1 M với 100 mL dung dịch NaOH 0,15 M. Tính pH của dung dịch sau phản ứng.',
      solution:
        'n(H⁺) = n(HCl) = 0,1 × 0,1 = 0,01 mol.\nn(OH⁻) = n(NaOH) = 0,1 × 0,15 = 0,015 mol.\nPhản ứng: H⁺ + OH⁻ → H₂O.\nSau phản ứng OH⁻ dư: n(OH⁻ dư) = 0,015 - 0,01 = 0,005 mol.\nThể tích dung dịch sau khi trộn: V = 100 + 100 = 200 mL = 0,2 L.\n[OH⁻ dư] = 0,005 / 0,2 = 0,025 M.\npOH = -log(0,025) ≈ 1,60.\n=> pH = 14 - 1,60 = 12,40.',
    },
  ];

  const filtered =
    activeFilter === 'all'
      ? allExercises
      : allExercises.filter((e) => e.lessonId === activeFilter);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="lab-card p-6 md:p-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[#2563EB] text-xs font-bold mb-1.5">
            <PenTool className="w-3.5 h-3.5" />
            <span>Khu Vực Luyện Tập Chuyên Sâu · Hóa học 11</span>
          </div>
          <h2 className="text-2xl font-black text-[#1E293B] tracking-tight">
            Kho Đề Luyện Tập & Bài Tập Theo Chương
          </h2>
          <p className="text-xs md:text-sm text-[#64748B] mt-1">
            Luyện đề theo cấu trúc thi tốt nghiệp THPT mới và bài tập tự luận hướng dẫn chi tiết từng bước.
          </p>
        </div>
      </div>

      {/* Chapter Hierarchy Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSelectedChapter('chapter-4')}
          className={`min-h-[44px] p-4 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
            selectedChapter === 'chapter-4'
              ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-sm'
              : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:border-[#93C5FD]'
          }`}
        >
          <div className="space-y-1">
            <div
              className={`text-xs font-bold flex items-center gap-1.5 ${
                selectedChapter === 'chapter-4' ? 'text-blue-100' : 'text-[#2563EB]'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Chương 4. Hydrocarbon</span>
            </div>
            <div className="text-sm sm:text-base font-black">
              Bài 15. Alkane — Đề luyện 28 câu (50 phút)
            </div>
          </div>
          <span
            className={`text-[11px] font-bold shrink-0 ${
              selectedChapter === 'chapter-4' ? 'text-blue-100' : 'text-[#0D9488]'
            }`}
          >
            Mới
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedChapter('chapter-1')}
          className={`min-h-[44px] p-4 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
            selectedChapter === 'chapter-1'
              ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-sm'
              : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:border-[#93C5FD]'
          }`}
        >
          <div className="space-y-1">
            <div
              className={`text-xs font-bold flex items-center gap-1.5 ${
                selectedChapter === 'chapter-1' ? 'text-blue-100' : 'text-[#64748B]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Chương 1. Cân bằng hoá học</span>
            </div>
            <div className="text-sm sm:text-base font-black">
              Bài 1 – 3 — Tự luận & Hướng dẫn giải ({allExercises.length} bài)
            </div>
          </div>
        </button>
      </div>

      {/* Chapter 4 -> Bài 15. Alkane */}
      {selectedChapter === 'chapter-4' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-xs font-bold text-[#64748B]">
              Đường dẫn: Luyện tập → Chương 4. Hydrocarbon → <span className="text-[#1E293B]">Bài 15. Alkane</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectLesson(15)}
              className="min-h-[44px] px-2 text-sm md:text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 cursor-pointer"
            >
              <span>Mở bài học Bài 15. Alkane</span>
              <ArrowRight className="w-4 h-4 md:w-3.5 md:h-3.5" />
            </button>
          </div>

          <AlkanePracticeExam
            currentUser={currentUser}
            onOpenSupportModal={onOpenSupportModal}
          />
        </div>
      )}

      {/* Chapter 1 Exercises */}
      {selectedChapter === 'chapter-1' && (
        <div className="space-y-5">
          {/* Filter Tabs */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm md:text-xs font-bold shrink-0 transition-all cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-[#F5F8FF]'
              }`}
            >
              Tất cả bài tập ({allExercises.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter(1)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm md:text-xs font-bold shrink-0 transition-all cursor-pointer ${
                activeFilter === 1
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-[#F5F8FF]'
              }`}
            >
              Bài 1: Cân bằng hoá học
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter(2)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm md:text-xs font-bold shrink-0 transition-all cursor-pointer ${
                activeFilter === 2
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-[#F5F8FF]'
              }`}
            >
              Bài 2: Cân bằng trong nước
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter(3)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm md:text-xs font-bold shrink-0 transition-all cursor-pointer ${
                activeFilter === 3
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-[#F5F8FF]'
              }`}
            >
              Bài 3: Ôn tập chương 1
            </button>
          </div>

          {/* Exercises Cards */}
          <div className="space-y-4">
            {filtered.map((item, index) => {
              const isShown = revealed[item.id] ?? false;

              return (
                <div
                  key={item.id}
                  className="lab-card p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] font-bold text-xs flex items-center justify-center tabular-nums">
                        {index + 1}
                      </span>
                      <span className="text-xs font-bold text-[#64748B]">
                        {item.lessonTitle}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectLesson(item.lessonId)}
                      className="min-h-[44px] md:min-h-[40px] px-2 text-sm md:text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 cursor-pointer"
                    >
                      <span>Mở toàn bộ bài học</span>
                      <ArrowRight className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-[#1E293B] leading-relaxed">
                    {item.problem}
                  </p>

                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealed((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-sm md:text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4 md:w-3.5 md:h-3.5" />
                        <span>
                          {isShown
                            ? 'Ẩn hướng dẫn giải'
                            : 'Xem hướng dẫn giải mẫu Thầy Khiêm'}
                        </span>
                      </button>

                      {onOpenSupportModal && currentUser.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenSupportModal({
                              contextType: 'practice_exercise',
                              contextLessonId: item.lessonId,
                              contextRefId: item.id,
                              contextLabel: `Luyện tập · ${item.lessonTitle}`,
                              defaultTitle: `Thắc mắc bài tập ${item.lessonTitle}`,
                            })
                          }
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-sm md:text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <MessageSquareHeart className="w-4 h-4 md:w-3.5 md:h-3.5 shrink-0" />
                          <span>Gửi thắc mắc</span>
                        </button>
                      )}
                    </div>

                    {isShown && (
                      <div className="mt-3 p-4 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-xs text-[#1E293B] whitespace-pre-line leading-relaxed">
                        <div className="font-bold text-[#0F766E] mb-1">
                          Lời giải chi tiết:
                        </div>
                        {item.solution}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

