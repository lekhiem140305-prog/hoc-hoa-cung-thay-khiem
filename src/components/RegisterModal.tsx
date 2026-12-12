import React, { useState } from 'react';
import { 
  FlaskConical, 
  ArrowLeft, 
  UserPlus, 
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { apiService } from '../services/api';
import { User } from '../types';

interface RegisterModalProps {
  onRegisterSuccess: (user: User) => void;
  onBackToLogin: () => void;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  onRegisterSuccess,
  onBackToLogin,
}) => {
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('11A1');
  const [schoolName, setSchoolName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !className.trim() || !schoolName.trim() || !username.trim() || !password) {
      setErrorMsg('Vui lòng điền đầy đủ các thông tin bắt buộc có dấu (*).');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu nhập lại không khớp. Vui lòng kiểm tra lại.');
      return;
    }

    if (password.length < 4) {
      setErrorMsg('Mật khẩu phải có ít nhất 4 kí tự.');
      return;
    }

    setIsLoading(true);
    try {
      const newUser = await apiService.register({
        fullName: fullName.trim(),
        className: className.trim(),
        schoolName: schoolName.trim(),
        username: username.trim(),
        password,
      });
      onRegisterSuccess(newUser);
    } catch (err: any) {
      setErrorMsg(err.message || 'Đăng ký không thành công.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F8FF] via-[#EFF6FF] to-[#F0FDFA] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-[24px] shadow-xl shadow-blue-950/5 overflow-hidden border border-[#E2E8F0] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Branding */}
        <div className="bg-gradient-to-r from-[#2563EB] to-[#0D9488] p-6 text-white text-center relative">
          <button
            type="button"
            onClick={onBackToLogin}
            className="absolute left-4 top-4 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            title="Quay lại đăng nhập"
            aria-label="Quay lại đăng nhập"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-md mx-auto flex items-center justify-center mb-2 shadow-inner border border-white/20">
            <FlaskConical className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">
            Đăng Ký Tài Khoản Học Sinh
          </h2>
          <p className="text-xs text-blue-100 mt-0.5">
            Học Hóa cùng Thầy Khiêm · Hóa học 11
          </p>
        </div>

        {/* Form */}
        <div className="p-6 md:p-8">
          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Họ và tên <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Văn An"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lớp <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-classname"
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Ví dụ: 11A1"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Trường <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-schoolname"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Ví dụ: THPT Nam Trực"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tên đăng nhập <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Chọn tên đăng nhập (viết liền, không dấu)"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mật khẩu <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mật khẩu"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nhập lại mật khẩu <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-confirmpassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-[11px] text-blue-800 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Quy định tài khoản học tập:</span>
              </div>
              <p className="text-blue-700">
                Không cần email hay số điện thoại. Dữ liệu học tập và điểm thi sẽ gắn liền với tên đăng nhập của em.
              </p>
            </div>

            <button
              id="btn-submit-register"
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[46px] py-3 px-4 rounded-xl text-white font-bold text-sm bg-[#2563EB] hover:bg-[#1D4ED8] shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <span className="inline-block animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>TẠO TÀI KHOẢN</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              id="btn-back-to-login"
              type="button"
              onClick={onBackToLogin}
              className="min-h-[40px] px-3 text-xs font-semibold text-[#64748B] hover:text-[#1E293B] transition-colors cursor-pointer"
            >
              Đã có tài khoản? <span className="text-[#2563EB] underline">Đăng nhập ngay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
