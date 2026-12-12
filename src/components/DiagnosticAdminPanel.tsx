import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  Edit,
  Eye,
  FileSpreadsheet,
  Filter,
  Plus,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Users,
  X,
  AlertCircle,
  BarChart3,
  ShieldCheck,
  History,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  DiagnosticApprovalStatus,
  DiagnosticAttemptClientView,
  DiagnosticQuestion,
  DiagnosticQuestionKind,
  DiagnosticSubmittedQuestionView,
  DiagnosticTestConfig,
  LearningGoalItem,
  User,
} from '../types';
import { apiService } from '../services/api';
import { CURRICULUM_DATA } from '../data/curriculum';
import {
  getAttemptLabelText,
  getGoalSelfAssessmentText,
  getGoalStatusText,
  getGoalVerificationStatusText,
  normalizeLearningGoal,
} from '../utils/diagnosticEngine';

interface DiagnosticAdminPanelProps {
  currentUser: User;
}

type AdminDiagTab = 'bank' | 'tracking' | 'analytics';

const ALL_LESSONS = CURRICULUM_DATA.flatMap((ch) =>
  ch.lessons.map((l) => ({ id: l.id, title: `Bài ${l.lessonNumber}: ${l.title}` }))
);

export const DiagnosticAdminPanel: React.FC<DiagnosticAdminPanelProps> = ({ currentUser }) => {
  const [subTab, setSubTab] = useState<AdminDiagTab>('bank');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Bank & Test Config State
  const [selectedLessonId, setSelectedLessonId] = useState<number>(1);
  const [tests, setTests] = useState<DiagnosticTestConfig[]>([]);
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'teacher' | 'sample'>('ALL');
  const [approvalFilter, setApprovalFilter] = useState<'ALL' | DiagnosticApprovalStatus>('ALL');
  const [isLoadingBank, setIsLoadingBank] = useState(false);

  // Config draft state
  const [cfgTitle, setCfgTitle] = useState('');
  const [cfgPurpose, setCfgPurpose] = useState('');
  const [cfgQuestionCount, setCfgQuestionCount] = useState(6);
  const [cfgEstimatedMinutes, setCfgEstimatedMinutes] = useState(6);
  const [cfgAllowRetake, setCfgAllowRetake] = useState(true);
  const [cfgIncludeSample, setCfgIncludeSample] = useState(true);
  const [cfgClassEnabled, setCfgClassEnabled] = useState(false);
  const [cfgMinHigh, setCfgMinHigh] = useState(80);
  const [cfgMinMid, setCfgMinMid] = useState(50);
  const [cfgLabelHigh, setCfgLabelHigh] = useState('Vững kiến thức nền ở bộ câu hỏi này');
  const [cfgLabelMid, setCfgLabelMid] = useState('Đáp ứng mức cơ bản, cần củng cố thêm');
  const [cfgLabelSupport, setCfgLabelSupport] = useState('Cần ưu tiên ôn lại kiến thức nền');
  const [cfgBasisNote, setCfgBasisNote] = useState(
    'Chỉ căn cứ trên tỉ lệ trả lời đúng các câu hỏi trong lượt kiểm tra này.'
  );
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  // Question Modal (Create or Edit)
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<DiagnosticQuestion | null>(null);
  const [qKind, setQKind] = useState<DiagnosticQuestionKind>('foundation');
  const [qGroupTitle, setQGroupTitle] = useState('');
  const [qContent, setQContent] = useState('');
  const [qOptions, setQOptions] = useState<string[]>(['', '', '', '']);
  const [qCorrectAnswer, setQCorrectAnswer] = useState<number>(0);
  const [qExplanation, setQExplanation] = useState('');
  const [qApproval, setQApproval] = useState<DiagnosticApprovalStatus>('approved');
  const [qResourceTitle, setQResourceTitle] = useState('');
  const [qResourceTab, setQResourceTab] = useState<'theory' | 'experiments' | 'quiz'>('theory');
  const [qResourceDesc, setQResourceDesc] = useState('');
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);

  // Tracking & Analytics State
  const [trackingClass, setTrackingClass] = useState('ALL');
  const [trackingLesson, setTrackingLesson] = useState<string>('ALL');
  const [trackingStatus, setTrackingStatus] = useState<'ALL' | 'not_started' | 'in_progress' | 'submitted'>('ALL');
  const [trackingData, setTrackingData] = useState<any>(null);
  const [isLoadingTracking, setIsLoadingTracking] = useState(false);
  const [anonymizeExport, setAnonymizeExport] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Attempt Detail Modal
  const [detailData, setDetailData] = useState<{
    attempt: DiagnosticAttemptClientView;
    student: { id: string; fullName: string; className: string; username: string } | null;
    learningGoals: LearningGoalItem[];
  } | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [verifyingGoalId, setVerifyingGoalId] = useState<string | null>(null);
  const [teacherNoteByGoal, setTeacherNoteByGoal] = useState<Record<string, string>>({});
  const [expandedAdminHistoryGoalId, setExpandedAdminHistoryGoalId] = useState<string | null>(null);

  const loadBank = async (lid = selectedLessonId) => {
    setIsLoadingBank(true);
    try {
      const data = await apiService.getDiagnosticAdminBank(currentUser.id, lid);
      setTests(data.tests);
      setQuestions(data.questions);
      const cfg = data.tests[0];
      if (cfg) {
        setCfgTitle(cfg.title);
        setCfgPurpose(cfg.purpose);
        setCfgQuestionCount(cfg.questionCount);
        setCfgEstimatedMinutes(cfg.estimatedMinutes);
        setCfgAllowRetake(cfg.allowRetake);
        setCfgIncludeSample(cfg.includeSampleQuestions);
        setCfgClassEnabled(Boolean(cfg.classificationRule?.enabled));
        if (cfg.classificationRule) {
          setCfgMinHigh(cfg.classificationRule.minPercentHigh);
          setCfgMinMid(cfg.classificationRule.minPercentMid);
          setCfgLabelHigh(cfg.classificationRule.labelHigh);
          setCfgLabelMid(cfg.classificationRule.labelMid);
          setCfgLabelSupport(cfg.classificationRule.labelSupport);
          setCfgBasisNote(cfg.classificationRule.basisNote);
        }
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi tải ngân hàng câu hỏi.' });
    } finally {
      setIsLoadingBank(false);
    }
  };

  const loadTracking = async () => {
    setIsLoadingTracking(true);
    try {
      const data = await apiService.getDiagnosticAdminTracking(currentUser.id, {
        className: trackingClass,
        lessonId: trackingLesson === 'ALL' ? null : Number(trackingLesson),
        status: trackingStatus,
      });
      setTrackingData(data);
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi tải dữ liệu theo dõi học sinh.' });
    } finally {
      setIsLoadingTracking(false);
    }
  };

  useEffect(() => {
    void loadBank(selectedLessonId);
  }, [selectedLessonId]);

  useEffect(() => {
    if (subTab === 'tracking' || subTab === 'analytics') {
      void loadTracking();
    }
  }, [subTab, trackingClass, trackingLesson, trackingStatus]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (sourceFilter === 'teacher' && q.isSampleData) return false;
      if (sourceFilter === 'sample' && !q.isSampleData) return false;
      if (approvalFilter !== 'ALL' && q.approvalStatus !== approvalFilter) return false;
      return true;
    });
  }, [questions, sourceFilter, approvalFilter]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    setMessage(null);
    try {
      await apiService.updateDiagnosticTestConfig(currentUser.id, selectedLessonId, {
        title: cfgTitle,
        purpose: cfgPurpose,
        questionCount: Number(cfgQuestionCount),
        estimatedMinutes: Number(cfgEstimatedMinutes),
        allowRetake: cfgAllowRetake,
        includeSampleQuestions: cfgIncludeSample,
        classificationRule: {
          enabled: cfgClassEnabled,
          minPercentHigh: Number(cfgMinHigh),
          minPercentMid: Number(cfgMinMid),
          labelHigh: cfgLabelHigh,
          labelMid: cfgLabelMid,
          labelSupport: cfgLabelSupport,
          basisNote: cfgBasisNote,
        },
      });
      setMessage({ type: 'success', text: `Đã lưu cấu hình bài kiểm tra ban đầu cho Bài ${selectedLessonId}.` });
      void loadBank(selectedLessonId);
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Không thể lưu cấu hình.' });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const openCreateQuestion = () => {
    setEditingQuestion(null);
    setQKind('foundation');
    setQGroupTitle('');
    setQContent('');
    setQOptions(['', '', '', '']);
    setQCorrectAnswer(0);
    setQExplanation('');
    setQApproval('approved');
    setQResourceTitle(`Xem lại Kiến thức cốt lõi Bài ${selectedLessonId}`);
    setQResourceTab('theory');
    setQResourceDesc('Đọc kỹ phần định nghĩa, cấu tạo và ví dụ minh họa.');
    setShowQuestionModal(true);
  };

  const openEditQuestion = (q: DiagnosticQuestion) => {
    setEditingQuestion(q);
    setQKind(q.questionKind);
    setQGroupTitle(q.knowledgeGroupTitle);
    setQContent(q.content);
    setQOptions(q.options.length >= 4 ? [...q.options] : [...q.options, '', '', ''].slice(0, 4));
    setQCorrectAnswer(q.correctAnswer);
    setQExplanation(q.explanation);
    setQApproval(q.approvalStatus);
    const firstRes = q.remedialResources?.[0];
    setQResourceTitle(firstRes?.title || `Xem lại Bài ${selectedLessonId}`);
    setQResourceTab(firstRes?.targetTab || 'theory');
    setQResourceDesc(firstRes?.description || '');
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedOpts = qOptions.map((o) => o.trim()).filter(Boolean);
    if (!qContent.trim() || cleanedOpts.length < 2) {
      setMessage({ type: 'error', text: 'Vui lòng nhập nội dung câu hỏi và ít nhất 2 phương án.' });
      return;
    }

    setIsSavingQuestion(true);
    setMessage(null);
    const groupTitle = qGroupTitle.trim() || 'Kiến thức trọng tâm bài học';
    const groupId = groupTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `group-${selectedLessonId}`;

    const remedialResources = qResourceTitle.trim()
      ? [
          {
            id: `res-custom-${selectedLessonId}-${Date.now().toString(36)}`,
            title: qResourceTitle.trim(),
            type: qResourceTab === 'experiments' ? ('experiment' as const) : ('theory' as const),
            targetLessonId: selectedLessonId,
            targetTab: qResourceTab,
            description: qResourceDesc.trim() || 'Ôn tập lại phần kiến thức liên quan trong bài học.',
          },
        ]
      : [];

    try {
      if (editingQuestion) {
        await apiService.updateDiagnosticQuestion(currentUser.id, editingQuestion.id, {
          questionKind: qKind,
          knowledgeGroupId: editingQuestion.knowledgeGroupId || groupId,
          knowledgeGroupTitle: groupTitle,
          content: qContent.trim(),
          options: cleanedOpts,
          correctAnswer: Math.min(qCorrectAnswer, cleanedOpts.length - 1),
          explanation: qExplanation.trim(),
          remedialResources,
          approvalStatus: qApproval,
        });
        setMessage({ type: 'success', text: 'Đã cập nhật câu hỏi (tự động tăng phiên bản nếu đã có học sinh làm).' });
      } else {
        await apiService.createDiagnosticQuestion(currentUser.id, {
          lessonId: selectedLessonId,
          questionKind: qKind,
          knowledgeGroupId: groupId,
          knowledgeGroupTitle: groupTitle,
          content: qContent.trim(),
          options: cleanedOpts,
          correctAnswer: Math.min(qCorrectAnswer, cleanedOpts.length - 1),
          explanation: qExplanation.trim(),
          remedialResources,
          approvalStatus: qApproval,
        });
        setMessage({ type: 'success', text: 'Đã thêm câu hỏi mới do giáo viên tạo.' });
      }
      setShowQuestionModal(false);
      void loadBank(selectedLessonId);
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi lưu câu hỏi.' });
    } finally {
      setIsSavingQuestion(false);
    }
  };

  const handleQuickApproval = async (questionId: string, approvalStatus: DiagnosticApprovalStatus) => {
    try {
      await apiService.setDiagnosticQuestionApproval(currentUser.id, questionId, approvalStatus);
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, approvalStatus } : q))
      );
      setMessage({ type: 'success', text: 'Đã cập nhật trạng thái duyệt câu hỏi.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi cập nhật trạng thái duyệt.' });
    }
  };

  const handleInspectAttempt = async (attemptId: string) => {
    setIsLoadingDetail(true);
    try {
      const data = await apiService.getDiagnosticAttemptDetail(currentUser.id, attemptId);
      setDetailData(data);
      setExpandedAdminHistoryGoalId(null);
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Không thể tải chi tiết bài làm.' });
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleTeacherVerifyGoal = async (
    goalId: string,
    payload: {
      mode: 'system_cross_check' | 'teacher_verification';
      teacherStatus?: 'verified_achieved' | 'not_yet_verified';
    }
  ) => {
    setVerifyingGoalId(goalId);
    setMessage(null);
    try {
      const updated = await apiService.verifyLearningGoal(currentUser.id, goalId, {
        ...payload,
        teacherNote: (teacherNoteByGoal[goalId] || '').trim() || undefined,
      });
      setDetailData((prev) =>
        prev
          ? {
              ...prev,
              learningGoals: prev.learningGoals.map((g) => (g.id === updated.id ? updated : g)),
            }
          : prev
      );
      setMessage({ type: 'success', text: 'Đã cập nhật kết quả kiểm chứng mục tiêu.' });
      void loadTracking();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Không thể cập nhật kiểm chứng mục tiêu.' });
    } finally {
      setVerifyingGoalId(null);
    }
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      await apiService.downloadDiagnosticCsv(currentUser.id, {
        className: trackingClass,
        lessonId: trackingLesson === 'ALL' ? null : Number(trackingLesson),
        anonymize: anonymizeExport,
      });
      setMessage({ type: 'success', text: 'Đã tải xuống tệp CSV dữ liệu nghiên cứu.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi xuất CSV.' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const { rows } = await apiService.getDiagnosticExportData(currentUser.id, {
        className: trackingClass,
        lessonId: trackingLesson === 'ALL' ? null : Number(trackingLesson),
        anonymize: anonymizeExport,
      });
      const ws = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ 'Thông báo': 'Chưa có lượt làm bài nào' }]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'KiemTraBanDau');
      XLSX.writeFile(
        wb,
        `KiemTraBanDau_${anonymizeExport ? 'AnDanh_' : ''}${new Date().toISOString().slice(0, 10)}.xlsx`
      );
      setMessage({ type: 'success', text: 'Đã xuất tệp Excel (.xlsx) dữ liệu nghiên cứu.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Lỗi xuất Excel.' });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-2 ${
            message.type === 'success'
              ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button type="button" onClick={() => setMessage(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-navigation for Diagnostic Admin */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <button
          type="button"
          onClick={() => setSubTab('bank')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
            subTab === 'bank'
              ? 'bg-[#2563EB] text-white'
              : 'text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Ngân hàng &amp; Cấu hình đề</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('tracking')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
            subTab === 'tracking'
              ? 'bg-[#2563EB] text-white'
              : 'text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Theo dõi &amp; Bài làm học sinh</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('analytics')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
            subTab === 'analytics'
              ? 'bg-[#2563EB] text-white'
              : 'text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Thống kê &amp; Xuất nghiên cứu</span>
        </button>
      </div>

      {/* TAB 1: QUESTION BANK & TEST CONFIG */}
      {subTab === 'bank' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Test Config per Lesson */}
          <form
            onSubmit={handleSaveConfig}
            className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Cấu hình bài kiểm tra ban đầu
                </h3>
              </div>
              {tests[0] && (
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  v{tests[0].version}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Chọn bài học / chủ đề
              </label>
              <select
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-800"
              >
                {ALL_LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tên bài kiểm tra hiển thị
              </label>
              <input
                type="text"
                value={cfgTitle}
                onChange={(e) => setCfgTitle(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mô tả mục đích ngắn
              </label>
              <textarea
                rows={2}
                value={cfgPurpose}
                onChange={(e) => setCfgPurpose(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số câu hỏi mỗi lượt
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={cfgQuestionCount}
                  onChange={(e) => setCfgQuestionCount(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Thời gian ước tính (phút)
                </label>
                <input
                  type="number"
                  min={1}
                  max={45}
                  value={cfgEstimatedMinutes}
                  onChange={(e) => setCfgEstimatedMinutes(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="font-bold text-slate-800">Cho phép làm lại sau phản hồi</span>
                <input
                  type="checkbox"
                  checked={cfgAllowRetake}
                  onChange={(e) => setCfgAllowRetake(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="font-bold text-slate-800">
                  Bao gồm bộ câu hỏi mẫu hệ thống
                </span>
                <input
                  type="checkbox"
                  checked={cfgIncludeSample}
                  onChange={(e) => setCfgIncludeSample(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="font-bold text-slate-800">
                  Hiển thị mức phân loại nhóm kiến thức (tùy chọn)
                </span>
                <input
                  type="checkbox"
                  checked={cfgClassEnabled}
                  onChange={(e) => setCfgClassEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB]"
                />
              </label>
            </div>

            {cfgClassEnabled && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <div className="font-bold text-slate-700">
                  Quy tắc &amp; căn cứ phân loại (chỉ hiển thị khi bật)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">Ngưỡng cao (%)</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={cfgMinHigh}
                      onChange={(e) => setCfgMinHigh(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">Ngưỡng trung bình (%)</label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={cfgMinMid}
                      onChange={(e) => setCfgMinMid(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={cfgLabelHigh}
                  onChange={(e) => setCfgLabelHigh(e.target.value)}
                  placeholder="Nhãn mức cao"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                />
                <input
                  type="text"
                  value={cfgLabelMid}
                  onChange={(e) => setCfgLabelMid(e.target.value)}
                  placeholder="Nhãn mức cơ bản"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                />
                <input
                  type="text"
                  value={cfgLabelSupport}
                  onChange={(e) => setCfgLabelSupport(e.target.value)}
                  placeholder="Nhãn cần củng cố"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                />
                <input
                  type="text"
                  value={cfgBasisNote}
                  onChange={(e) => setCfgBasisNote(e.target.value)}
                  placeholder="Ghi chú căn cứ phân loại"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isSavingConfig}
              className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingConfig ? 'Đang lưu cấu hình...' : 'Lưu cấu hình bài kiểm tra'}</span>
            </button>
          </form>

          {/* Right: Question Bank List */}
          <div className="xl:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Ngân hàng câu hỏi Bài {selectedLessonId} ({filteredQuestions.length}/{questions.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chỉ câu hỏi có trạng thái &ldquo;Đã duyệt&rdquo; mới được dùng trong bài kiểm tra chính thức.
                </p>
              </div>

              <button
                type="button"
                onClick={openCreateQuestion}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm câu hỏi mới</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Filter className="w-3.5 h-3.5" />
                <span>Nguồn:</span>
              </div>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="ALL">Tất cả nguồn</option>
                <option value="teacher">Giáo viên tạo</option>
                <option value="sample">Dữ liệu mẫu</option>
              </select>

              <select
                value={approvalFilter}
                onChange={(e) => setApprovalFilter(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="ALL">Tất cả trạng thái duyệt</option>
                <option value="approved">Đã duyệt</option>
                <option value="draft">Chờ duyệt / Nháp</option>
                <option value="archived">Lưu trữ</option>
              </select>
            </div>

            {isLoadingBank ? (
              <div className="p-8 text-center text-xs text-slate-500">Đang tải câu hỏi...</div>
            ) : (
              <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                {filteredQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 tabular-nums">
                          {q.id} · v{q.version}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md border ${
                            q.isSampleData
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-blue-50 border-blue-200 text-blue-800'
                          }`}
                        >
                          {q.isSampleData ? 'Dữ liệu mẫu' : 'Giáo viên tạo'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                          {q.questionKind === 'foundation' ? 'Kiến thức nền' : 'Thăm dò'}
                        </span>
                        <span className="text-[#0F766E]">{q.knowledgeGroupTitle}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label="Trạng thái duyệt câu hỏi"
                          value={q.approvalStatus}
                          onChange={(e) =>
                            void handleQuickApproval(
                              q.id,
                              e.target.value as DiagnosticApprovalStatus
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                            q.approvalStatus === 'approved'
                              ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
                              : q.approvalStatus === 'draft'
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-slate-100 border-slate-200 text-slate-500'
                          }`}
                        >
                          <option value="approved">Đã duyệt</option>
                          <option value="draft">Chờ duyệt</option>
                          <option value="archived">Lưu trữ</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => openEditQuestion(q)}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#2563EB] cursor-pointer"
                          title="Chỉnh sửa câu hỏi"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-slate-900">{q.content}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {q.options.map((opt, idx) => (
                        <div
                          key={idx}
                          className={`px-2.5 py-1.5 rounded-lg border ${
                            idx === q.correctAnswer
                              ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E] font-bold'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}. {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2 & TAB 3 SHARED FILTER BAR */}
      {(subTab === 'tracking' || subTab === 'analytics') && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 min-w-[260px]">
              <select
                aria-label="Lọc theo lớp"
                value={trackingClass}
                onChange={(e) => setTrackingClass(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="ALL">Tất cả các lớp</option>
                {(trackingData?.availableClasses || []).map((c: string) => (
                  <option key={c} value={c}>
                    Lớp {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Lọc theo bài học"
                value={trackingLesson}
                onChange={(e) => setTrackingLesson(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="ALL">Tất cả 25 bài học</option>
                {ALL_LESSONS.map((l) => (
                  <option key={l.id} value={String(l.id)}>
                    {l.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Lọc theo trạng thái làm bài"
                value={trackingStatus}
                onChange={(e) => setTrackingStatus(e.target.value as any)}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="submitted">Đã nộp</option>
                <option value="in_progress">Đang làm</option>
                <option value="not_started">Chưa bắt đầu</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => void loadTracking()}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTracking ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: STUDENT TRACKING */}
      {subTab === 'tracking' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Học sinh</th>
                  <th className="p-3">Lớp</th>
                  <th className="p-3">Trạng thái</th>
                  <th className="p-3">Các lượt làm</th>
                  <th className="p-3">Mục tiêu học tập</th>
                  <th className="p-3 text-right">Xem bài làm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoadingTracking ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      Đang tải dữ liệu theo dõi...
                    </td>
                  </tr>
                ) : !trackingData?.studentRows?.length ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      Không có học sinh nào khớp bộ lọc hiện tại.
                    </td>
                  </tr>
                ) : (
                  trackingData.studentRows.map((row: any) => (
                    <tr key={row.student.id} className="hover:bg-slate-50/70">
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{row.student.fullName}</div>
                        <div className="text-[11px] text-slate-400">@{row.student.username}</div>
                      </td>
                      <td className="p-3 font-bold text-slate-700">{row.student.className}</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                            row.status === 'submitted'
                              ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
                              : row.status === 'in_progress'
                              ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {row.status === 'submitted'
                            ? 'Đã nộp'
                            : row.status === 'in_progress'
                            ? 'Đang làm'
                            : 'Chưa bắt đầu'}
                        </span>
                      </td>
                      <td className="p-3">
                        {row.attempts.length === 0 ? (
                          <span className="text-slate-400">Chưa có lượt nào</span>
                        ) : (
                          <div className="space-y-1">
                            {row.attempts.slice(0, 3).map((att: any) => (
                              <div key={att.id} className="flex flex-wrap items-center gap-1.5">
                                <span className="font-bold text-slate-800">
                                  Bài {att.lessonId} · Lượt {att.attemptNumber}
                                </span>
                                {att.isInitialBaseline && (
                                  <span className="text-[10px] font-bold text-[#2563EB]">
                                    (Xuất phát)
                                  </span>
                                )}
                                {att.result && (
                                  <span className="text-slate-600 tabular-nums">
                                    · {att.result.correctCount}/{att.result.totalQuestions} đúng
                                    {att.result.dontKnowCount > 0
                                      ? ` · ${att.result.dontKnowCount} chưa biết`
                                      : ''}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 tabular-nums">
                        {row.goalsCount > 0 ? (
                          <div className="space-y-0.5 text-[11px]">
                            <div className="font-bold text-[#92400E]">
                              Tự ĐG: {row.achievedGoalsCount}/{row.goalsCount}
                            </div>
                            <div className="font-bold text-[#0F766E]">
                              Kiểm chứng: {row.verifiedGoalsCount ?? 0}/{row.goalsCount}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Chưa chọn</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {row.attempts.length > 0 && (
                          <div className="flex flex-wrap justify-end gap-1.5">
                            {row.attempts.slice(0, 2).map((att: any) => (
                              <button
                                key={att.id}
                                type="button"
                                disabled={isLoadingDetail}
                                onClick={() => void handleInspectAttempt(att.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>
                                  Bài {att.lessonId} (L{att.attemptNumber})
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ANALYTICS & RESEARCH EXPORT */}
      {subTab === 'analytics' && (
        <div className="space-y-6">
          {/* Totals & Export Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="grid grid-cols-3 gap-3 flex-1">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 font-semibold">Học sinh thuộc phạm vi</div>
                  <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
                    {trackingData?.totals?.students ?? 0}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4]">
                  <div className="text-xs text-[#0F766E] font-semibold">Lượt đã nộp</div>
                  <div className="text-2xl font-black text-[#0F766E] mt-1 tabular-nums">
                    {trackingData?.totals?.submittedAttempts ?? 0}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
                  <div className="text-xs text-[#92400E] font-semibold">Lượt đang làm</div>
                  <div className="text-2xl font-black text-[#92400E] mt-1 tabular-nums">
                    {trackingData?.totals?.inProgressAttempts ?? 0}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#EFF6FF]/60 border border-[#BFDBFE] space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-[#1E293B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={anonymizeExport}
                    onChange={(e) => setAnonymizeExport(e.target.checked)}
                    className="w-4 h-4 accent-[#2563EB]"
                  />
                  <span>Ẩn họ tên (dùng Mã học sinh phục vụ nghiên cứu)</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleExportCsv()}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Xuất CSV nghiên cứu</span>
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleExportExcel()}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Xuất Excel (.xlsx)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Difficult Knowledge Groups */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
              <h4 className="text-base font-extrabold text-slate-900">
                Nhóm kiến thức học sinh hay gặp khó khăn
              </h4>
              {!trackingData?.difficultKnowledgeGroups?.length ? (
                <p className="text-xs text-slate-500">Chưa có dữ liệu lượt đã nộp.</p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {trackingData.difficultKnowledgeGroups.map((g: any, i: number) => {
                    const diffRate =
                      g.totalResponses > 0
                        ? Math.round(((g.wrongCount + g.dontKnowCount) / g.totalResponses) * 100)
                        : 0;
                    return (
                      <div
                        key={`${g.lessonId}-${g.groupId}-${i}`}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900">
                            Bài {g.lessonId} · {g.groupTitle}
                          </span>
                          <span className="font-extrabold text-rose-700 tabular-nums shrink-0">
                            {diffRate}% chưa vững
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-amber-500 rounded-full"
                            style={{ width: `${diffRate}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-slate-600 tabular-nums flex flex-wrap gap-x-3">
                          <span>Đúng: {g.correctCount}</span>
                          <span>Sai: {g.wrongCount}</span>
                          <span>Chưa biết: {g.dontKnowCount}</span>
                          <span>Bỏ trống: {g.unansweredCount}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Difficult Questions */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
              <h4 className="text-base font-extrabold text-slate-900">
                Câu hỏi có tỉ lệ sai / &ldquo;Em chưa biết&rdquo; cao
              </h4>
              {!trackingData?.difficultQuestions?.length ? (
                <p className="text-xs text-slate-500">Chưa có dữ liệu lượt đã nộp.</p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {trackingData.difficultQuestions.map((q: any) => {
                    const diffRate =
                      q.totalAttempts > 0
                        ? Math.round(((q.wrongCount + q.dontKnowCount) / q.totalAttempts) * 100)
                        : 0;
                    return (
                      <div
                        key={q.questionId}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-900 line-clamp-2">
                            [Bài {q.lessonId}] {q.content}
                          </span>
                          <span className="font-extrabold text-rose-700 tabular-nums shrink-0">
                            {diffRate}%
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 tabular-nums flex flex-wrap gap-x-3">
                          <span>Tổng lượt: {q.totalAttempts}</span>
                          <span>Sai: {q.wrongCount}</span>
                          <span>Chưa biết: {q.dontKnowCount}</span>
                          <span>Đổi đáp án: {q.totalChanges} lần</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE / EDIT QUESTION */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveQuestion}
            className="w-full max-w-2xl bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingQuestion ? 'Chỉnh sửa câu hỏi kiểm tra ban đầu' : `Thêm câu hỏi mới · Bài ${selectedLessonId}`}
              </h3>
              <button
                type="button"
                onClick={() => setShowQuestionModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Loại câu hỏi</label>
                <select
                  value={qKind}
                  onChange={(e) => setQKind(e.target.value as DiagnosticQuestionKind)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                >
                  <option value="foundation">Kiến thức nền</option>
                  <option value="probe">Thăm dò bài sắp học</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nhóm kiến thức</label>
                <input
                  type="text"
                  value={qGroupTitle}
                  onChange={(e) => setQGroupTitle(e.target.value)}
                  placeholder="Ví dụ: Tính chất hóa học của phenol"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Trạng thái duyệt</label>
                <select
                  value={qApproval}
                  onChange={(e) => setQApproval(e.target.value as DiagnosticApprovalStatus)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-bold"
                >
                  <option value="approved">Đã duyệt (Dùng chính thức)</option>
                  <option value="draft">Chờ duyệt / Nháp</option>
                  <option value="archived">Lưu trữ</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nội dung câu hỏi
              </label>
              <textarea
                rows={2}
                value={qContent}
                onChange={(e) => setQContent(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">
                Các phương án (chọn nút tròn để đánh dấu đáp án đúng)
              </div>
              {qOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="diag_correct_opt"
                    checked={qCorrectAnswer === idx}
                    onChange={() => setQCorrectAnswer(idx)}
                    className="w-4 h-4 accent-[#0D9488]"
                  />
                  <span className="text-xs font-extrabold w-5">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) =>
                      setQOptions((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                    }
                    placeholder={`Phương án ${String.fromCharCode(65 + idx)}`}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs sm:text-sm"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Giải thích (chỉ hiện sau khi học sinh nộp bài)
              </label>
              <textarea
                rows={2}
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-700">Học liệu củng cố gợi ý khi làm sai / chưa biết</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={qResourceTitle}
                  onChange={(e) => setQResourceTitle(e.target.value)}
                  placeholder="Tiêu đề học liệu"
                  className="sm:col-span-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white"
                />
                <select
                  value={qResourceTab}
                  onChange={(e) => setQResourceTab(e.target.value as any)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-bold"
                >
                  <option value="theory">Tab Kiến thức cốt lõi</option>
                  <option value="experiments">Tab Thí nghiệm</option>
                  <option value="quiz">Tab Quiz 10 câu</option>
                </select>
              </div>
              <input
                type="text"
                value={qResourceDesc}
                onChange={(e) => setQResourceDesc(e.target.value)}
                placeholder="Hướng dẫn tự ôn ngắn gọn..."
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowQuestionModal(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSavingQuestion}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
              >
                {isSavingQuestion ? 'Đang lưu...' : 'Lưu câu hỏi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: ATTEMPT DETAIL INSPECTOR */}
      {detailData && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Chi tiết bài làm: {detailData.student?.fullName || detailData.attempt.userId} (Lớp{' '}
                  {detailData.student?.className || 'N/A'})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bài {detailData.attempt.lessonId} · Lượt {detailData.attempt.attemptNumber} (
                  {getAttemptLabelText(detailData.attempt.attemptLabel)}) · Đề v
                  {detailData.attempt.testVersion}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailData(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailData.attempt.result && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]">
                  <div className="text-[#0F766E] font-semibold">Đúng</div>
                  <div className="text-lg font-black text-[#0F766E] tabular-nums">
                    {detailData.attempt.result.correctCount}/{detailData.attempt.result.totalQuestions}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <div className="text-rose-800 font-semibold">Sai</div>
                  <div className="text-lg font-black text-rose-800 tabular-nums">
                    {detailData.attempt.result.wrongCount}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
                  <div className="text-[#92400E] font-semibold">Em chưa biết</div>
                  <div className="text-lg font-black text-[#92400E] tabular-nums">
                    {detailData.attempt.result.dontKnowCount}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-600 font-semibold">Bỏ trống</div>
                  <div className="text-lg font-black text-slate-700 tabular-nums">
                    {detailData.attempt.result.unansweredCount}
                  </div>
                </div>
              </div>
            )}

            {/* Post-result actions & Goals */}
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="font-bold text-slate-800">Hành động sau xem kết quả:</span>
                <span>
                  Mở học liệu: <strong>{detailData.attempt.postActions.openedResources.length}</strong> lượt
                </span>
                <span>
                  Hoàn thành nhiệm vụ:{' '}
                  <strong>{detailData.attempt.postActions.taskCompletedResources.length}</strong>
                </span>
                <span>
                  Mở mục tiêu: <strong>{detailData.attempt.postActions.goalNavigatedAt.length}</strong> · Tiếp tục học:{' '}
                  <strong>{detailData.attempt.postActions.continuedToLessonAt.length}</strong>
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-slate-800">
                  Mục tiêu học tập &amp; Đối chiếu kiểm chứng ({detailData.learningGoals.length})
                </div>
                {detailData.learningGoals.length === 0 ? (
                  <div className="text-slate-500">Học sinh chưa chọn mục tiêu cho bài này.</div>
                ) : (
                  <div className="space-y-3">
                    {detailData.learningGoals.map((rawGoal) => {
                      const g = normalizeLearningGoal(rawGoal);
                      const isVerifying = verifyingGoalId === g.id;
                      const ver = g.verificationResult;
                      const evidences = g.evidences || [];
                      const revisions = g.revisionHistory || [];
                      const isHistoryOpen = expandedAdminHistoryGoalId === g.id;

                      return (
                        <div
                          key={g.id}
                          className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="font-extrabold text-slate-900 text-xs sm:text-sm">
                                {g.title}{' '}
                                <span className="text-[11px] font-bold text-slate-500">
                                  (v{g.version || 1} · {getGoalStatusText(g.status)})
                                </span>
                              </div>
                              {g.selectionReason && (
                                <div className="text-slate-600 mt-0.5">
                                  <strong>Lí do:</strong> {g.selectionReason}
                                </div>
                              )}
                              {g.successCriteria && (
                                <div className="text-[#0F766E] mt-0.5">
                                  <strong>Tiêu chí:</strong> {g.successCriteria}
                                </div>
                              )}
                              {g.status === 'stopped' && g.stopReason && (
                                <div className="text-rose-700 mt-0.5">
                                  <strong>Lí do dừng:</strong> {g.stopReason}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col items-end gap-1 text-[11px] font-bold">
                              <span className="px-2 py-0.5 rounded-lg bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]">
                                {g.selfAssessment
                                  ? getGoalSelfAssessmentText(g.selfAssessment.rating)
                                  : 'Chưa tự đánh giá'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-lg border ${
                                  ver?.status === 'verified_achieved'
                                    ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
                                    : ver?.status === 'not_yet_verified'
                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {getGoalVerificationStatusText(ver?.status || 'unverified')}
                              </span>
                            </div>
                          </div>

                          {g.selfAssessment?.reflection && (
                            <div className="p-2 rounded-xl bg-[#FFFBEB]/60 border border-[#FDE68A] text-slate-700">
                              <strong>Tự nhận xét của HS:</strong> {g.selfAssessment.reflection}
                            </div>
                          )}

                          {ver?.basis && (
                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
                              <strong>Căn cứ kiểm chứng:</strong> {ver.basis}
                            </div>
                          )}

                          <div className="text-[11px] text-slate-600">
                            Minh chứng đính kèm: <strong>{evidences.length}</strong>
                            {evidences.length > 0 && (
                              <span>
                                {' '}
                                ({evidences.map((e) => e.summary).join(' ; ')})
                              </span>
                            )}
                          </div>

                          {/* Teacher verification controls */}
                          <div className="pt-2 border-t border-slate-100 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={teacherNoteByGoal[g.id] ?? ''}
                                onChange={(e) =>
                                  setTeacherNoteByGoal((prev) => ({
                                    ...prev,
                                    [g.id]: e.target.value,
                                  }))
                                }
                                placeholder="Nhận xét xác nhận của giáo viên (tùy chọn)..."
                                className="flex-1 min-w-[180px] min-h-[36px] px-2.5 py-1 rounded-xl border border-slate-200 text-xs"
                              />
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={() =>
                                  void handleTeacherVerifyGoal(g.id, {
                                    mode: 'teacher_verification',
                                    teacherStatus: 'verified_achieved',
                                  })
                                }
                                className="min-h-[36px] px-3 py-1 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>GV xác nhận đạt</span>
                              </button>
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={() =>
                                  void handleTeacherVerifyGoal(g.id, {
                                    mode: 'teacher_verification',
                                    teacherStatus: 'not_yet_verified',
                                  })
                                }
                                className="min-h-[36px] px-3 py-1 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 font-bold cursor-pointer"
                              >
                                Chưa đạt
                              </button>
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={() =>
                                  void handleTeacherVerifyGoal(g.id, {
                                    mode: 'system_cross_check',
                                  })
                                }
                                className="min-h-[36px] px-3 py-1 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] font-bold cursor-pointer"
                              >
                                Đối chiếu hệ thống
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedAdminHistoryGoalId(isHistoryOpen ? null : g.id)
                                }
                                className="min-h-[36px] px-2.5 py-1 rounded-xl border border-slate-200 text-slate-600 font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <History className="w-3.5 h-3.5" />
                                <span>Lịch sử ({revisions.length})</span>
                              </button>
                            </div>

                            {isHistoryOpen && (
                              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 max-h-40 overflow-y-auto">
                                {[...revisions].reverse().map((rev, rIdx) => (
                                  <div key={rIdx} className="text-[11px] text-slate-700">
                                    <strong>v{rev.version}</strong> ({rev.action}) ·{' '}
                                    {new Date(rev.changedAt).toLocaleString('vi-VN')}
                                    {rev.note ? ` — ${rev.note}` : ''}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Question answers */}
            <div className="space-y-2.5 text-xs">
              <div className="font-bold text-slate-800">Chi tiết từng câu trả lời</div>
              {(detailData.attempt.questions as DiagnosticSubmittedQuestionView[]).map((q, idx) => {
                const ans = detailData.attempt.answers?.[q.id];
                const chosenStr =
                  ans?.responseStatus === 'answered' && typeof ans.selectedDisplayIndex === 'number'
                    ? `${String.fromCharCode(65 + ans.selectedDisplayIndex)}. ${q.displayOptions[ans.selectedDisplayIndex] || ''}`
                    : ans?.responseStatus === 'dont_know'
                    ? 'Em chưa biết'
                    : 'Bỏ trống';
                return (
                  <div key={q.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                      <span>
                        Câu {idx + 1} ({q.knowledgeGroupTitle})
                      </span>
                      <span className="tabular-nums text-slate-500">
                        Đổi đáp án: {ans?.changeCount ?? 0} lần
                      </span>
                    </div>
                    <div className="text-slate-900 font-semibold">{q.content}</div>
                    <div>
                      Học sinh chọn: <strong>{chosenStr}</strong>
                      {typeof q.correctDisplayIndex === 'number' && (
                        <>
                          {' '}
                          · Đáp án đúng:{' '}
                          <strong className="text-[#0F766E]">
                            {String.fromCharCode(65 + q.correctDisplayIndex)}
                          </strong>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
