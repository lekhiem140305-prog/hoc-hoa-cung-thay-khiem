import React, { useState } from 'react';
import { 
  FlaskConical, 
  Lock, 
  User as UserIcon, 
  ArrowRight, 
  ShieldCheck, 
  GraduationCap,
  AlertCircle
} from 'lucide-react';
import { apiService } from '../services/api';
import { User } from '../types';

interface LoginModalProps {
  onLoginSuccess: (user: User) => void;
  onOpenRegister: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  onLoginSuccess,
  onOpenRegister,
}) => {
  const [activeRoleTab, setActiveRoleTab] = useState<'student' | 'admin'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await apiService.login(username.trim(), password, activeRoleTab);
      onLoginSuccess(user);
    } catch (err: any) {
      setErrorMsg(err.message || 'Đăng nhập không thành công.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFillAdmin = () => {
    setActiveRoleTab('admin');
    setUsername('Lethienkhiem');
    setPassword('140305');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F8FF] via-[#EFF6FF] to-[#F0FDFA] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[24px] shadow-xl shadow-blue-950/5 overflow-hidden border border-[#E2E8F0] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Branding */}
        <div className="bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#0D9488] p-7 sm:p-8 text-white text-center relative">
          <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md mx-auto flex items-center justify-center mb-3 shadow-inner border border-white/20">
            <FlaskConical className="w-9 h-9 text-white" />
          </div>
          <div className="text-[11px] uppercase tracking-widest text-teal-100 font-bold mb-1">
            Hóa học 11 · Kết nối tri thức
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Học Hóa cùng Thầy Khiêm
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">
            Phòng thí nghiệm số, bài giảng trực quan &amp; luyện tập
          </p>
        </div>

        {/* Role Tabs */}
        <div className="grid grid-cols-2 p-1.5 m-4 bg-slate-100 rounded-2xl">
          <button
            id="tab-role-student"
            type="button"
            onClick={() => {
              setActiveRoleTab('student');
              setErrorMsg(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeRoleTab === 'student'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>HỌC SINH</span>
          </button>
          <button
            id="tab-role-admin"
            type="button"
            onClick={() => {
              setActiveRoleTab('admin');
              setErrorMsg(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeRoleTab === 'admin'
                ? 'bg-white text-amber-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>GIÁO VIÊN / ADMIN</span>
          </button>
        </div>

        {/* Form Container */}
        <div className="p-6 pt-2">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tên đăng nhập
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="input-login-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={activeRoleTab === 'admin' ? 'Nhập username Admin' : 'Nhập tên đăng nhập của em'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="input-login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <button
              id="btn-submit-login"
              type="submit"
              disabled={isLoading}
              className={`w-full min-h-[46px] py-3 px-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
                activeRoleTab === 'admin'
                  ? 'bg-[#D97706] hover:bg-[#B45309]'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
              } disabled:opacity-60`}
            >
              {isLoading ? (
                <span className="inline-block animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <span>ĐĂNG NHẬP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Helper for Admin Credentials */}
          {activeRoleTab === 'admin' && (
            <div className="mt-4 p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#78350F] flex items-center justify-between">
              <div>
                <span className="font-bold">Gợi ý Admin: </span>
                <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">Lethienkhiem</code> / <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">140305</code>
              </div>
              <button
                type="button"
                onClick={handleQuickFillAdmin}
                className="text-xs font-bold text-[#92400E] hover:text-[#78350F] underline ml-2 shrink-0 cursor-pointer"
              >
                Điền nhanh
              </button>
            </div>
          )}

          {/* Student Register Switch */}
          {activeRoleTab === 'student' && (
            <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center">
              <p className="text-xs text-[#64748B] mb-2">Chưa có tài khoản học sinh?</p>
              <button
                id="btn-switch-register"
                type="button"
                onClick={onOpenRegister}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 text-[#2563EB] hover:bg-[#EFF6FF] font-bold text-xs transition-colors cursor-pointer"
              >
                ĐĂNG KÝ TÀI KHOẢN HỌC SINH MỚI
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="py-3 px-6 bg-[#F8FAFC] text-center border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
          Giáo viên: Lê Thiện Khiêm · Nền tảng học tập an toàn
        </div>
      </div>
    </div>
  );
};
