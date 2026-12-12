import React, { useState } from 'react';
import { 
  FileCheck2, 
  Award, 
  Clock, 
  ArrowRight,
  BookOpen,
  CheckCircle2
} from 'lucide-react';
import { LESSON_DETAILS } from '../data/lessonDetails';
import { QuizEngine } from './QuizEngine';
import { QuizResult, SupportLaunchContext, User } from '../types';

interface ExamViewProps {
  currentUser: User;
  onQuizCompleted: (result: QuizResult, updatedUser: Partial<User>) => void;
  onNavigateToLessons: () => void;
  onOpenSupportModal?: (ctx: SupportLaunchContext) => void;
}

export const ExamView: React.FC<ExamViewProps> = ({
  currentUser,
  onQuizCompleted,
  onNavigateToLessons,
  onOpenSupportModal,
}) => {
  const [activeExam, setActiveExam] = useState<number | null>(null);

  const selectedExamLesson = activeExam ? LESSON_DETAILS[activeExam] : null;
  const selectedExamTitle =
    activeExam === 1
      ? 'Đề Kiểm Tra 15 Phút · Bài 1: Khái Niệm Về Cân Bằng Hoá Học'
      : 'Đề Kiểm Tra Tổng Hợp Chương 1: Cân Bằng Hoá Học';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Banner */}
      <div className="lab-card p-6 md:p-8">
        <div>
          <div className="text-xs font-bold text-[#0F766E] mb-1.5 flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4" />
            <span>Đánh Giá Năng Lực &amp; Kiểm Tra Chuẩn Hoá</span>
          </div>
          <h2 className="text-2xl font-black text-[#1E293B] tracking-tight">
            Kỳ Kiểm Tra Môn Hóa Học 11
          </h2>
          <p className="text-xs md:text-sm text-[#64748B] mt-1">
            Đề thi phân bố chuẩn mực ma trận: 3 Nhận biết, 4 Thông hiểu, 3 Vận dụng. Đạt điểm 8+ để nâng cao điểm xếp hạng trên bảng vinh danh!
          </p>
        </div>
      </div>

      {activeExam && selectedExamLesson ? (
        <div>
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setActiveExam(null)}
              className="min-h-[44px] px-2 text-sm md:text-xs font-bold text-[#64748B] hover:text-[#1E293B] underline cursor-pointer"
            >
              ← Trở về danh sách đề kiểm tra
            </button>
          </div>
          <QuizEngine
            lessonId={activeExam}
            lessonTitle={selectedExamTitle}
            questions={selectedExamLesson.quiz}
            currentUser={currentUser}
            onQuizCompleted={onQuizCompleted}
            onBackToLesson={() => setActiveExam(null)}
            onOpenSupportModal={onOpenSupportModal}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Exam Card 1 */}
          <div className="lab-card p-6 md:p-8 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#2563EB]">
                  Đề kiểm tra 15 phút
                </span>
                <span className="text-[#92400E] tabular-nums">+100 XP</span>
              </div>

              <h3 className="text-lg font-bold text-[#1E293B]">
                Bài 1: Khái Niệm Về Cân Bằng Hoá Học
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Đánh giá sự am hiểu về cân bằng động, viết hằng số Kc và dự đoán chiều chuyển dịch cân bằng theo Le Chatelier.
              </p>

              <div className="p-3.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl text-xs space-y-1 text-[#1E293B]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Số lượng câu hỏi:</span>
                  <span className="font-bold text-[#1E293B]">10 câu cố định</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Ma trận:</span>
                  <span className="font-bold text-[#1E293B]">3 NB · 4 TH · 3 VD</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveExam(1)}
              className="w-full min-h-[44px] py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm md:text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <span>VÀO LÀM BÀI KIỂM TRA BÀI 1</span>
              <ArrowRight className="w-4 h-4 md:w-3.5 md:h-3.5" />
            </button>
          </div>

          {/* Exam Card 2: Chapter 1 Review Exam */}
          <div className="lab-card p-6 md:p-8 space-y-4 flex flex-col justify-between border-[#99F6E4]">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#0F766E]">
                  Đề kiểm tra tổng hợp Chương 1
                </span>
                <span className="text-[#92400E] tabular-nums">+150 XP</span>
              </div>

              <h3 className="text-lg font-bold text-[#1E293B]">
                Bài 3: Kiểm Tra Toàn Diện Chương 1 (Cân Bằng & Nước)
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Bài kiểm tra trọng tâm bao quát toàn bộ kiến thức: cân bằng hoá học, hằng số Kc, tích số ion của nước, tính pH dung dịch và thuỷ phân muối.
              </p>

              <div className="p-3.5 bg-[#F0FDFA] border border-[#99F6E4] rounded-2xl text-xs space-y-1 text-[#1E293B]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Số lượng câu hỏi:</span>
                  <span className="font-bold text-[#0F766E]">10 câu phân hoá cao</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Mục tiêu hoàn thành:</span>
                  <span className="font-bold text-[#0F766E]">Tổng kết kiến thức Chương 1</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveExam(3)}
              className="w-full min-h-[44px] py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm md:text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <span>VÀO LÀM ĐỀ TỔNG HỢP CHƯƠNG 1</span>
              <ArrowRight className="w-4 h-4 md:w-3.5 md:h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
