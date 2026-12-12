import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  FileSpreadsheet, 
  Lock, 
  Unlock, 
  Trash2, 
  Key, 
  Search, 
  BarChart3, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff,
  Download, 
  Sparkles,
  TrendingUp,
  Award,
  RefreshCw,
  X,
  Edit,
  Filter,
  Copy,
  BookOpen,
  Check,
  GraduationCap,
  SlidersHorizontal,
  Trophy,
  CalendarCheck2,
  MessageSquareHeart,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { User, QuizResult, TeacherSettings } from '../types';
import { apiService } from '../services/api';
import { UserAvatar } from './UserAvatar';
import { CURRICULUM_DATA } from '../data/curriculum';
import { LESSON_DETAILS } from '../data/lessonDetails';
import { ALKANE_EXAM_TITLE } from '../data/alkanePracticeBank';
import { DEFAULT_TEACHER_SETTINGS } from '../utils/leaderboardRanking';
import { HonorBoardSection } from './QuizResultHonorBoard';
import { DiagnosticAdminPanel } from './DiagnosticAdminPanel';
import { StudyPlanAdminPanel } from './StudyPlanAdminPanel';
import { SupportAdminPanel } from './SupportAdminPanel';

interface AdminDashboardProps {
  currentUser: User;
  initialSection?: 'overview' | 'diagnostic' | 'study-plans' | 'support';
  initialSupportThreadId?: string | null;
  unreadSupportCount?: number;
  onUnreadSupportCountChange?: (count: number) => void;
  onOpenAppResource?: (lessonId: number, tab?: 'theory' | 'experiments' | 'quiz') => void;
  liveTick?: number;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  initialSection = 'overview',
  initialSupportThreadId = null,
  unreadSupportCount = 0,
  onUnreadSupportCountChange,
  onOpenAppResource,
  liveTick = 0,
}) => {
  const [adminSection, setAdminSection] = useState<'overview' | 'diagnostic' | 'study-plans' | 'support'>(
    initialSection
  );

  useEffect(() => {
    if (initialSection) {
      setAdminSection(initialSection);
    }
  }, [initialSection, initialSupportThreadId]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState('ALL');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Teacher visibility & ranking settings
  const [teacherSettings, setTeacherSettings] = useState<TeacherSettings>(DEFAULT_TEACHER_SETTINGS);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsVersion, setSettingsVersion] = useState(0);

  // Exam selector for live Honor Board preview
  const examOptions = React.useMemo(() => {
    const list: { key: string; label: string }[] = [
      { key: 'alkane_exam:default', label: `${ALKANE_EXAM_TITLE} (Đề chuẩn)` },
      { key: 'alkane_exam:custom', label: `${ALKANE_EXAM_TITLE} (Đề tự chọn)` },
    ];
    for (const ch of CURRICULUM_DATA) {
      for (const l of ch.lessons) {
        const detail = LESSON_DETAILS[l.id];
        if (detail && detail.quiz && detail.quiz.length > 0) {
          list.push({
            key: `lesson_quiz:${l.id}`,
            label: `Bài ${l.id}: ${l.title}`,
          });
        }
      }
    }
    return list;
  }, []);
  const [selectedHonorExamKey, setSelectedHonorExamKey] = useState<string>('lesson_quiz:15');

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userQuizHistory, setUserQuizHistory] = useState<QuizResult[]>([]);
  
  // Modals
  const [showAddSingleModal, setShowAddSingleModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState<string | null>(null);

  // Edit Student Modal
  const [editStudent, setEditStudent] = useState<User | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editClass, setEditClass] = useState('');
  const [editSchool, setEditSchool] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editStatus, setEditStatus] = useState<'active' | 'locked'>('active');
  const [editXp, setEditXp] = useState(0);

  // Single Add Form
  const [singleFullName, setSingleFullName] = useState('');
  const [singleClass, setSingleClass] = useState('11A1');
  const [singleSchool, setSingleSchool] = useState('THPT Nam Trực');
  const [singleUsername, setSingleUsername] = useState('');
  const [singlePassword, setSinglePassword] = useState('123456');

  // Bulk Add Form
  const [bulkText, setBulkText] = useState('');
  const [bulkResult, setBulkResult] = useState<{ addedCount: number; skipped: string[] } | null>(null);

  // Reset Password input
  const [newPassword, setNewPassword] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [allUsers, systemStats, settings] = await Promise.all([
        apiService.getAllUsers(),
        apiService.getStats(),
        apiService.getTeacherSettings().catch(() => DEFAULT_TEACHER_SETTINGS),
      ]);
      setUsers(allUsers);
      setStats(systemStats);
      setTeacherSettings(settings);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateTeacherSetting = async (patch: Partial<TeacherSettings>) => {
    const previous = teacherSettings;
    const optimistic = { ...teacherSettings, ...patch };
    setTeacherSettings(optimistic);
    setIsSavingSettings(true);
    setSettingsError(null);
    try {
      const saved = await apiService.updateTeacherSettings(currentUser.id, patch);
      setTeacherSettings(saved);
      setSettingsVersion((v) => v + 1);
      setActionMessage('Đã lưu cài đặt hiển thị kết quả và bảng vinh danh.');
    } catch (err: any) {
      setTeacherSettings(previous);
      setSettingsError(err?.message || 'Không thể lưu cài đặt. Vui lòng thử lại.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSelectUser = async (u: User) => {
    setSelectedUser(u);
    try {
      const hist = await apiService.getUserQuizResults(u.id);
      setUserQuizHistory(hist);
    } catch {
      setUserQuizHistory([]);
    }
  };

  const handleToggleLock = async (u: User) => {
    const newStatus = u.status === 'active' ? 'locked' : 'active';
    try {
      const updated = await apiService.updateUser(u.id, { status: newStatus });
      setUsers((prev) => prev.map((item) => (item.id === u.id ? updated : item)));
      if (selectedUser?.id === u.id) setSelectedUser(updated);
      setActionMessage(`Đã ${newStatus === 'locked' ? 'khoá' : 'mở khoá'} tài khoản ${u.fullName}.`);
    } catch (err: any) {
      alert(err.message || 'Lỗi thao tác');
    }
  };

  const handleResetPassword = async (userId: string) => {
    if (!newPassword.trim()) {
      alert('Vui lòng nhập mật khẩu mới.');
      return;
    }
    try {
      await apiService.updateUser(userId, { password: newPassword.trim() });
      setShowResetPasswordModal(null);
      setNewPassword('');
      loadData();
      setActionMessage('Đặt lại mật khẩu thành công.');
    } catch (err: any) {
      alert(err.message || 'Lỗi đặt lại mật khẩu');
    }
  };

  const handleOpenEditStudent = (u: User) => {
    setEditStudent(u);
    setEditFullName(u.fullName);
    setEditClass(u.className);
    setEditSchool(u.schoolName);
    setEditPassword(u.password || '123456');
    setEditStatus(u.status);
    setEditXp(u.xp || 0);
  };

  const handleSaveEditStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudent) return;

    try {
      const updated = await apiService.updateUser(editStudent.id, {
        fullName: editFullName.trim(),
        className: editClass.trim(),
        schoolName: editSchool.trim(),
        password: editPassword,
        status: editStatus,
        xp: editXp,
        level: Math.floor(editXp / 150) + 1,
      });

      setUsers((prev) => prev.map((u) => (u.id === editStudent.id ? updated : u)));
      if (selectedUser?.id === editStudent.id) {
        setSelectedUser(updated);
      }
      setEditStudent(null);
      setActionMessage(`Đã cập nhật thông tin học sinh ${updated.fullName}.`);
    } catch (err: any) {
      alert(err.message || 'Lỗi cập nhật học sinh');
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    if (window.confirm(`Thầy Khiêm có chắc chắn muốn xoá tài khoản học sinh "${name}" không?`)) {
      try {
        await apiService.deleteUser(userId);
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        if (selectedUser?.id === userId) setSelectedUser(null);
        setActionMessage(`Đã xoá tài khoản ${name}.`);
      } catch (err: any) {
        alert(err.message || 'Lỗi xoá tài khoản');
      }
    }
  };

  const handleCreateSingleStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newU = await apiService.createUser({
        fullName: singleFullName.trim(),
        className: singleClass.trim(),
        schoolName: singleSchool.trim(),
        username: singleUsername.trim(),
        password: singlePassword,
        role: 'student',
      });
      setUsers((prev) => [...prev, newU]);
      setShowAddSingleModal(false);
      setSingleFullName('');
      setSingleUsername('');
      setActionMessage(`Tạo thành công học sinh ${newU.fullName}.`);
    } catch (err: any) {
      alert(err.message || 'Lỗi tạo học sinh');
    }
  };

  const handleBulkCreate = async () => {
    if (!bulkText.trim()) {
      alert('Vui lòng nhập danh sách học sinh.');
      return;
    }

    const lines = bulkText.split('\n').filter((l) => l.trim().length > 0);
    const accounts = lines.map((line) => {
      const parts = line.split(',').map((p) => p.trim());
      return {
        fullName: parts[0] || 'Học sinh',
        className: parts[1] || '11A1',
        schoolName: parts[2] || 'THPT Nam Trực',
        username: parts[3] || `hs_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        password: parts[4] || '123456',
      };
    });

    try {
      const res = await apiService.bulkCreateUsers(accounts);
      setBulkResult({ addedCount: res.addedCount, skipped: res.skipped });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Lỗi tạo hàng loạt');
    }
  };

  const toggleRevealPassword = (userId: string) => {
    setRevealedPasswords((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Export to Excel
  const handleExportExcel = () => {
    const students = users.filter((u) => u.role === 'student');
    const dataForExcel = students.map((s, index) => ({
      'STT': index + 1,
      'Họ và tên': s.fullName,
      'Lớp': s.className,
      'Trường': s.schoolName,
      'Tên đăng nhập': s.username,
      'Mật khẩu': s.password || '(Bảo mật)',
      'Trạng thái': s.status === 'active' ? 'Đang hoạt động' : 'Đã khoá',
      'Cấp độ': s.level || 1,
      'Điểm XP': s.xp || 0,
      'Chuỗi ngày học': s.streak || 0,
      'Số bài hoàn thành': s.completedLessons?.length || 0,
      'Điểm TB kiểm tra': s.averageScore !== null ? s.averageScore : 'Chưa thi',
      'Ngày tham gia': s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Danh_Sach_Hoc_Sinh');

    XLSX.writeFile(workbook, `HocHoaThầyKhiêm_DanhSachHocSinh_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const studentList = users.filter((u) => u.role === 'student');

  // Unique classes and schools for filtering
  const uniqueClasses = Array.from(new Set(studentList.map((s) => s.className).filter(Boolean))).sort();
  const uniqueSchools = Array.from(new Set(studentList.map((s) => s.schoolName).filter(Boolean))).sort();

  const filteredStudents = studentList.filter((s) => {
    const matchesSearch = 
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.schoolName && s.schoolName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesClass = selectedClassFilter === 'ALL' || s.className === selectedClassFilter;
    const matchesSchool = selectedSchoolFilter === 'ALL' || s.schoolName === selectedSchoolFilter;

    return matchesSearch && matchesClass && matchesSchool;
  });

  return (
    <div className="space-y-6">
      {/* Action Notification Message */}
      {actionMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{actionMessage}</span>
          </div>
          <button onClick={() => setActionMessage(null)} className="text-emerald-600 hover:text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-amber-700 via-amber-600 to-orange-700 text-white shadow-xl shadow-amber-600/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold text-amber-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Khu vực Quản trị Giáo viên</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight">
            Bảng Điều Khiển Của Thầy Lê Thiện Khiêm
          </h2>
          <p className="text-amber-100 text-xs md:text-sm mt-1">
            Quản lý học sinh nội bộ, theo dõi tiến độ học tập, kết quả quiz và phân tích chất lượng môn Hoá học 11.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="btn-admin-refresh"
            onClick={loadData}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Tải lại dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            id="btn-admin-add-single"
            onClick={() => setShowAddSingleModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-amber-900 hover:bg-amber-50 font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
          >
            <UserPlus className="w-4 h-4 text-amber-600" />
            <span>Thêm 1 Học Sinh</span>
          </button>
          <button
            id="btn-admin-bulk-create"
            onClick={() => setShowBulkModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-2 transition-all"
          >
            <Users className="w-4 h-4" />
            <span>Tạo Hàng Loạt</span>
          </button>
          <button
            id="btn-admin-export-excel"
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Xuất Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Section Switcher: Overview, Diagnostic, Study Plans, and Support */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <button
          id="btn-admin-tab-overview"
          type="button"
          onClick={() => setAdminSection('overview')}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            adminSection === 'overview'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>Quản lý học sinh &amp; Điểm Quiz</span>
        </button>
        <button
          id="btn-admin-tab-diagnostic"
          type="button"
          onClick={() => setAdminSection('diagnostic')}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            adminSection === 'diagnostic'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'text-slate-700 hover:bg-[#EFF6FF]'
          }`}
        >
          <BarChart3 className="w-4 h-4 shrink-0" />
          <span>Kiểm tra ban đầu &amp; Nghiên cứu</span>
        </button>
        <button
          id="btn-admin-tab-study-plans"
          type="button"
          onClick={() => setAdminSection('study-plans')}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            adminSection === 'study-plans'
              ? 'bg-[#0D9488] text-white shadow-xs'
              : 'text-slate-700 hover:bg-[#F0FDFA]'
          }`}
        >
          <CalendarCheck2 className="w-4 h-4 shrink-0" />
          <span>Kế hoạch tự học &amp; Hướng dẫn</span>
        </button>
        <button
          id="btn-admin-tab-support"
          type="button"
          onClick={() => setAdminSection('support')}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            adminSection === 'support'
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'text-slate-700 hover:bg-[#EFF6FF]'
          }`}
        >
          <MessageSquareHeart className="w-4 h-4 shrink-0" />
          <span>Thắc mắc của học sinh</span>
          {unreadSupportCount > 0 && (
            <span
              className={`text-[11px] px-2 py-0.5 rounded-md font-extrabold tabular-nums ${
                adminSection === 'support'
                  ? 'bg-white text-[#1D4ED8]'
                  : 'bg-[#EFF6FF] text-[#2563EB]'
              }`}
            >
              {unreadSupportCount}
            </span>
          )}
        </button>
      </div>

      {adminSection === 'diagnostic' ? (
        <DiagnosticAdminPanel currentUser={currentUser} />
      ) : adminSection === 'study-plans' ? (
        <StudyPlanAdminPanel currentUser={currentUser} />
      ) : adminSection === 'support' ? (
        <SupportAdminPanel
          currentUser={currentUser}
          initialThreadId={initialSupportThreadId}
          onOpenAppResource={onOpenAppResource}
          onUnreadCountChange={onUnreadSupportCountChange}
          liveTick={liveTick}
        />
      ) : (
      <>
      {/* Overview Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Tổng số học sinh</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">
              {stats?.totalStudents ?? studentList.length}
            </div>
            <div className="text-[11px] text-emerald-600 mt-1 font-semibold">
              {stats?.activeStudents ?? studentList.filter((s) => s.status === 'active').length} đang hoạt động
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Tổng lượt hoàn thành bài</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">
              {stats?.totalCompletedLessons ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Tính trên 25 bài học toàn khoá
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Điểm trung bình hệ thống</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">
              {stats?.averageSystemScore !== null && stats?.averageSystemScore !== undefined
                ? `${stats.averageSystemScore}/10`
                : 'Chưa có'}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {stats?.totalQuizAttempts || 0} lượt nộp bài kiểm tra
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Tổng XP toàn lớp</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">
              {stats?.totalXP ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Động lực học tập gamification
            </div>
          </div>
        </div>
      </div>

      {/* Teacher Visibility & Ranking Policy Settings + Live Honor Board Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Settings Panel */}
        <section
          aria-label="Cài đặt hiển thị kết quả và bảng vinh danh"
          className="xl:col-span-5 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Cài đặt kết quả &amp; Bảng vinh danh
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kiểm soát quyền xem bảng xếp hạng, đáp án sau nộp bài và quy tắc tính điểm.
                </p>
              </div>
            </div>
            {isSavingSettings && (
              <span className="text-xs font-semibold text-amber-700 shrink-0">Đang lưu...</span>
            )}
          </div>

          {settingsError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{settingsError}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Toggle 1: Show Leaderboard to Students */}
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-slate-800">
                  Cho học sinh xem bảng xếp hạng
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Khi tắt, học sinh vẫn xem được điểm cá nhân nhưng ẩn bảng vinh danh và danh sách bạn cùng lớp.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={teacherSettings.showLeaderboardToStudents}
                disabled={isSavingSettings}
                onClick={() =>
                  void handleUpdateTeacherSetting({
                    showLeaderboardToStudents: !teacherSettings.showLeaderboardToStudents,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  teacherSettings.showLeaderboardToStudents ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    teacherSettings.showLeaderboardToStudents ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </label>

            {/* Toggle 2: Show Answers After Submit */}
            <label className="flex items-start justify-between gap-4 pt-3 border-t border-slate-100 cursor-pointer">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-slate-800">
                  Cho học sinh xem đáp án &amp; lời giải sau khi nộp bài
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Khi tắt, nút &ldquo;Xem bài làm&rdquo; chỉ hiển thị phần học sinh đã chọn và ẩn đáp án đúng.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={teacherSettings.showAnswersAfterSubmit}
                disabled={isSavingSettings}
                onClick={() =>
                  void handleUpdateTeacherSetting({
                    showAnswersAfterSubmit: !teacherSettings.showAnswersAfterSubmit,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  teacherSettings.showAnswersAfterSubmit ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    teacherSettings.showAnswersAfterSubmit ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </label>

            {/* Select 3: Multi-attempt policy */}
            <div className="pt-3 border-t border-slate-100 space-y-1.5">
              <label
                htmlFor="teacher-multi-attempt-policy"
                className="block text-sm font-bold text-slate-800"
              >
                Quy tắc xếp hạng khi học sinh làm nhiều lượt
              </label>
              <select
                id="teacher-multi-attempt-policy"
                disabled={isSavingSettings}
                value={teacherSettings.rankingPolicy}
                onChange={(e) =>
                  void handleUpdateTeacherSetting({
                    rankingPolicy: e.target.value as 'best' | 'latest',
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="best">Xếp hạng theo kết quả tốt nhất (Mặc định)</option>
                <option value="latest">Xếp hạng theo lần làm bài gần nhất</option>
              </select>
            </div>

            {/* Select 4: Leaderboard scope */}
            <div className="pt-3 border-t border-slate-100 space-y-1.5">
              <label
                htmlFor="teacher-leaderboard-scope"
                className="block text-sm font-bold text-slate-800"
              >
                Phạm vi bảng vinh danh học sinh được xem
              </label>
              <select
                id="teacher-leaderboard-scope"
                disabled={isSavingSettings}
                value={teacherSettings.leaderboardScope}
                onChange={(e) =>
                  void handleUpdateTeacherSetting({
                    leaderboardScope: e.target.value as 'class' | 'all',
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="class">Chỉ xếp hạng trong cùng lớp của học sinh</option>
                <option value="all">Xếp hạng toàn khối (học sinh thấy tất cả các lớp)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Live Exam Honor Board Viewer */}
        <section
          aria-label="Tra cứu bảng vinh danh theo bài kiểm tra"
          className="xl:col-span-7 space-y-4"
        >
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFF6D6] border border-[#E6C86E] text-[#8C6407] flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Bảng vinh danh theo bài kiểm tra
                </h3>
                <p className="text-xs text-slate-500">
                  Chọn bài kiểm tra để xem Top 3, danh sách hoàn thành và lọc theo từng lớp.
                </p>
              </div>
            </div>

            <select
              aria-label="Chọn bài kiểm tra để xem bảng vinh danh"
              value={selectedHonorExamKey}
              onChange={(e) => setSelectedHonorExamKey(e.target.value)}
              className="w-full sm:w-64 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {examOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <HonorBoardSection
            key={`${selectedHonorExamKey}-${settingsVersion}`}
            examKey={selectedHonorExamKey}
            currentUser={currentUser}
          />
        </section>
      </div>

      {/* Main Content: Student List & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Student Table & Filters */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4">
            
            {/* Header & Filter Controls */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    Danh Sách Học Sinh ({filteredStudents.length} / {studentList.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Quản lý tài khoản nội bộ, tra cứu mật khẩu, phân lớp và theo dõi tiến độ
                  </p>
                </div>

                {(searchTerm || selectedClassFilter !== 'ALL' || selectedSchoolFilter !== 'ALL') && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedClassFilter('ALL');
                      setSelectedSchoolFilter('ALL');
                    }}
                    className="text-xs text-amber-700 hover:text-amber-800 font-bold self-start sm:self-auto underline"
                  >
                    Xoá tất cả bộ lọc
                  </button>
                )}
              </div>

              {/* Filter Bar: Search + Lọc Lớp + Lọc Trường */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                {/* Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tìm tên, username..."
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Filter Lớp */}
                <div className="relative">
                  <select
                    value={selectedClassFilter}
                    onChange={(e) => setSelectedClassFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none"
                  >
                    <option value="ALL">Tất cả các lớp ({studentList.length})</option>
                    {uniqueClasses.map((cls) => {
                      const count = studentList.filter((s) => s.className === cls).length;
                      return (
                        <option key={cls} value={cls}>
                          Lớp {cls} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Filter Trường */}
                <div className="relative">
                  <select
                    value={selectedSchoolFilter}
                    onChange={(e) => setSelectedSchoolFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none"
                  >
                    <option value="ALL">Tất cả trường học</option>
                    {uniqueSchools.map((sch) => {
                      const count = studentList.filter((s) => s.schoolName === sch).length;
                      return (
                        <option key={sch} value={sch}>
                          {sch} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Học sinh</th>
                    <th className="p-3">Tài khoản & MK</th>
                    <th className="p-3">Lớp / Trường</th>
                    <th className="p-3">Tiến độ</th>
                    <th className="p-3">Điểm TB</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        Chưa có học sinh nào phù hợp với bộ lọc tìm kiếm.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s) => {
                      const isSelected = selectedUser?.id === s.id;
                      const isPassRevealed = !!revealedPasswords[s.id];

                      return (
                        <tr 
                          key={s.id} 
                          className={`hover:bg-slate-50/80 transition-colors ${
                            isSelected ? 'bg-amber-50/60' : ''
                          }`}
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <UserAvatar
                                fullName={s.fullName}
                                role={s.role}
                                avatarUrl={s.avatarUrl}
                                avatarConfig={s.avatarConfig}
                                size="xs"
                              />
                              <div>
                                <div className="font-bold text-slate-900">{s.fullName}</div>
                                <div className="text-[10px] text-slate-400">Tham gia: {s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : 'N/A'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-800">
                              <span className="font-bold">@{s.username}</span>
                              <button
                                onClick={() => handleCopyText(s.username, `user_${s.id}`)}
                                title="Sao chép tên đăng nhập"
                                className="text-slate-400 hover:text-slate-600"
                              >
                                {copiedField === `user_${s.id}` ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[11px]">
                              <span className="text-slate-500 font-mono">
                                {isPassRevealed ? s.password || '123456' : '••••••'}
                              </span>
                              <button
                                onClick={() => toggleRevealPassword(s.id)}
                                title={isPassRevealed ? 'Ẩn mật khẩu' : 'Xem mật khẩu'}
                                className="text-slate-400 hover:text-amber-700"
                              >
                                {isPassRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>
                              <button
                                onClick={() => handleCopyText(s.password || '123456', `pass_${s.id}`)}
                                title="Sao chép mật khẩu"
                                className="text-slate-400 hover:text-slate-600"
                              >
                                {copiedField === `pass_${s.id}` ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                              {s.className}
                            </span>
                            <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{s.schoolName}</div>
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-blue-700">{s.completedLessons?.length || 0}/25 bài</div>
                            <div className="text-[10px] text-slate-400">{s.xp || 0} XP • Cấp {s.level || 1}</div>
                          </td>
                          <td className="p-3">
                            {s.averageScore !== null ? (
                              <span className="font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                {s.averageScore}/10
                              </span>
                            ) : (
                              <span className="text-slate-400 italic">Chưa thi</span>
                            )}
                          </td>
                          <td className="p-3">
                            {s.status === 'active' ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Hoạt động
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                                Bị khoá
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleSelectUser(s)}
                                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200"
                                title="Xem chi tiết tiến độ & bài thi"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleOpenEditStudent(s)}
                                className="p-1.5 rounded-lg text-slate-600 hover:text-amber-700 hover:bg-amber-50"
                                title="Sửa thông tin học sinh"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleToggleLock(s)}
                                className={`p-1.5 rounded-lg ${
                                  s.status === 'active' 
                                    ? 'text-slate-500 hover:text-amber-600 hover:bg-amber-50' 
                                    : 'text-rose-600 hover:bg-rose-50'
                                }`}
                                title={s.status === 'active' ? 'Khoá tài khoản' : 'Mở khoá tài khoản'}
                              >
                                {s.status === 'active' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                onClick={() => setShowResetPasswordModal(s.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                                title="Đặt lại mật khẩu"
                              >
                                <Key className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(s.id, s.fullName)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                title="Xoá học sinh"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Student Detail & Progress Breakdown & Quiz History */}
        <div className="space-y-4">
          {selectedUser ? (
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="font-bold text-sm text-slate-800">Chi Tiết Hồ Sơ Học Sinh</div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditStudent(selectedUser)}
                    className="p-1.5 rounded-md text-amber-700 hover:bg-amber-50 text-xs font-bold flex items-center gap-1"
                    title="Sửa thông tin"
                  >
                    <Edit className="w-3.5 h-3.5" /> Sửa
                  </button>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Account Credentials Card */}
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Họ và tên:</span>
                  <span className="font-bold text-slate-900">{selectedUser.fullName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Tên đăng nhập:</span>
                  <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                    <span>@{selectedUser.username}</span>
                    <button
                      onClick={() => handleCopyText(selectedUser.username, 'sel_user')}
                      className="text-amber-800 hover:text-amber-950"
                      title="Sao chép username"
                    >
                      {copiedField === 'sel_user' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Mật khẩu:</span>
                  <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800 bg-white/80 px-2 py-0.5 rounded border border-amber-200">
                    <span>{selectedUser.password || '123456'}</span>
                    <button
                      onClick={() => handleCopyText(selectedUser.password || '123456', 'sel_pass')}
                      className="text-amber-800 hover:text-amber-950"
                      title="Sao chép mật khẩu"
                    >
                      {copiedField === 'sel_pass' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Lớp & Trường:</span>
                  <span className="font-semibold text-slate-800">{selectedUser.className} • {selectedUser.schoolName}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-amber-200/60">
                  <span className="text-slate-600">Cấp độ & XP:</span>
                  <span className="font-bold text-amber-800">Cấp {selectedUser.level || 1} ({selectedUser.xp || 0} XP)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Chuỗi ngày học:</span>
                  <span className="font-bold text-orange-600">{selectedUser.streak || 0} ngày liên tiếp</span>
                </div>
              </div>

              {/* Progress Overview (25 lessons across 6 chapters) */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                    Tiến độ hoàn thành bài học
                  </span>
                  <span className="font-bold text-xs text-blue-700">
                    {selectedUser.completedLessons?.length || 0} / 25 bài ({Math.round(((selectedUser.completedLessons?.length || 0) / 25) * 100)}%)
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round(((selectedUser.completedLessons?.length || 0) / 25) * 100))}%` }}
                  />
                </div>

                {/* Chapter breakdown */}
                <div className="space-y-1.5 text-[11px]">
                  {CURRICULUM_DATA.map((ch) => {
                    const chapterLessonIds = ch.lessons.map((l) => l.id);
                    const completedInChapter = chapterLessonIds.filter((id) => selectedUser.completedLessons?.includes(id)).length;
                    const isChapterComplete = completedInChapter === chapterLessonIds.length;

                    return (
                      <div key={ch.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-medium text-slate-700 truncate pr-2">
                          {ch.title}
                        </span>
                        <span className={`font-bold shrink-0 px-1.5 py-0.5 rounded text-[10px] ${
                          isChapterComplete ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {completedInChapter}/{chapterLessonIds.length} bài
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quiz History */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                    Lịch sử kiểm tra ({userQuizHistory.length})
                  </span>
                  {selectedUser.averageScore !== null && (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Điểm TB: {selectedUser.averageScore}/10
                    </span>
                  )}
                </div>

                {userQuizHistory.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 text-center text-xs text-slate-400">
                    Học sinh chưa nộp bài kiểm tra nào.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {userQuizHistory.map((hist) => {
                      const lessonDetail = LESSON_DETAILS[hist.lessonId];
                      return (
                        <div key={hist.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800">
                              Bài {hist.lessonId}: {lessonDetail?.title || `Bài học ${hist.lessonId}`}
                            </span>
                            <span className={`font-black px-2 py-0.5 rounded text-[11px] ${
                              hist.score >= 8 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : hist.score >= 5 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-rose-100 text-rose-800'
                            }`}>
                              {hist.score} / 10 điểm
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-500 flex items-center justify-between">
                            <span>Đúng {hist.correctCount}/{hist.totalQuestions} câu</span>
                            <span>{new Date(hist.createdAt).toLocaleString('vi-VN')}</span>
                          </div>

                          {hist.recognitionScore && (
                            <div className="grid grid-cols-3 gap-1 pt-1 text-[10px] text-slate-600 font-medium">
                              <div className="bg-white p-1 rounded border border-slate-200 text-center">
                                NB: {hist.recognitionScore.correct}/{hist.recognitionScore.total}
                              </div>
                              <div className="bg-white p-1 rounded border border-slate-200 text-center">
                                TH: {hist.understandingScore?.correct ?? '-'}/{hist.understandingScore?.total ?? '-'}
                              </div>
                              <div className="bg-white p-1 rounded border border-slate-200 text-center">
                                VD: {hist.applicationScore?.correct ?? '-'}/{hist.applicationScore?.total ?? '-'}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs text-center text-xs text-slate-400 py-12">
              <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="font-medium text-slate-600">Chưa chọn học sinh</p>
              <p className="text-[11px] mt-1">
                Bấm vào biểu tượng con mắt ở cột "Thao tác" để xem chi tiết tài khoản, mật khẩu, tiến độ học tập và lịch sử thi.
              </p>
            </div>
          )}

          {/* Quick Teacher Note */}
          <div className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-2">
            <div className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Ghi chú quản trị của Thầy Khiêm</span>
            </div>
            <p className="text-amber-800 leading-relaxed text-[11px]">
              Tất cả các tài khoản học sinh được cấp đều có thể tự do đăng nhập, học bài và làm kiểm tra trực tuyến. Khi xuất file Excel, toàn bộ thông tin tên đăng nhập, mật khẩu, điểm và tiến độ sẽ được xuất tự động để thầy tiện báo cáo chuyên môn.
            </p>
          </div>
        </div>

      </div>

      {/* MODAL: Sửa thông tin học sinh */}
      {editStudent && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 border border-slate-100 shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Edit className="w-4 h-4 text-amber-600" />
                <h3 className="font-bold text-base text-slate-800">Sửa Tài Khoản Học Sinh</h3>
              </div>
              <button onClick={() => setEditStudent(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStudent} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Tên đăng nhập (Cố định)</label>
                <input
                  type="text"
                  value={editStudent.username}
                  disabled
                  className="w-full px-3 py-2 bg-slate-100 text-slate-500 border border-slate-200 rounded-xl cursor-not-allowed font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Họ và tên *</label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Lớp *</label>
                  <input
                    type="text"
                    value={editClass}
                    onChange={(e) => setEditClass(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Trường *</label>
                  <input
                    type="text"
                    value={editSchool}
                    onChange={(e) => setEditSchool(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Mật khẩu mới (hoặc giữ nguyên)</label>
                <input
                  type="text"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Điểm XP</label>
                  <input
                    type="number"
                    value={editXp}
                    onChange={(e) => setEditXp(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Trạng thái tài khoản</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as 'active' | 'locked')}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 font-bold"
                  >
                    <option value="active">Hoạt động</option>
                    <option value="locked">Bị khoá</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditStudent(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Thêm 1 học sinh */}
      {showAddSingleModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 border border-slate-100 shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-800">Thêm Mới 1 Học Sinh</h3>
              <button onClick={() => setShowAddSingleModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSingleStudent} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Họ và tên *</label>
                <input
                  type="text"
                  value={singleFullName}
                  onChange={(e) => setSingleFullName(e.target.value)}
                  placeholder="Nguyễn Văn B"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Lớp *</label>
                  <input
                    type="text"
                    value={singleClass}
                    onChange={(e) => setSingleClass(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Trường *</label>
                  <input
                    type="text"
                    value={singleSchool}
                    onChange={(e) => setSingleSchool(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Tên đăng nhập *</label>
                <input
                  type="text"
                  value={singleUsername}
                  onChange={(e) => setSingleUsername(e.target.value)}
                  placeholder="nguyenvanb"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Mật khẩu ban đầu *</label>
                <input
                  type="text"
                  value={singlePassword}
                  onChange={(e) => setSinglePassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSingleModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                >
                  Tạo học sinh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Bulk Create */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="w-full max-w-xl bg-white rounded-3xl p-6 border border-slate-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-800">Tạo Hàng Loạt Học Sinh</h3>
                <p className="text-xs text-slate-500">Mỗi dòng tương ứng với 1 học sinh theo định dạng CSV</p>
              </div>
              <button onClick={() => setShowBulkModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-600 font-mono leading-relaxed">
              <strong>Định dạng mỗi dòng:</strong><br />
              HoVaTen, Lop, Truong, Username, MatKhau<br />
              <em>Ví dụ:</em><br />
              Nguyễn Văn A, 11A1, THPT Nam Trực, anv11, 123456<br />
              Trần Thị B, 11A2, THPT Nam Trực, btt11, 123456
            </div>

            <textarea
              rows={6}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Dán danh sách học sinh vào đây..."
              className="w-full p-3 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
            />

            {bulkResult && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-emerald-700">✓ Đã tạo thành công {bulkResult.addedCount} học sinh.</div>
                {bulkResult.skipped.length > 0 && (
                  <div className="text-amber-700">
                    Bỏ qua {bulkResult.skipped.length} dòng do trùng username: {bulkResult.skipped.join(', ')}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setShowBulkModal(false);
                  setBulkResult(null);
                  setBulkText('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleBulkCreate}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
              >
                Tiến hành tạo hàng loạt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Reset Password */}
      {showResetPasswordModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 border border-slate-100 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-slate-800">Đặt Lại Mật Khẩu</h3>
            <p className="text-xs text-slate-500">Nhập mật khẩu mới cho tài khoản học sinh đã chọn.</p>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nhập mật khẩu mới..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setShowResetPasswordModal(null);
                  setNewPassword('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                onClick={() => handleResetPassword(showResetPasswordModal)}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                Cập nhật mật khẩu
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
};
