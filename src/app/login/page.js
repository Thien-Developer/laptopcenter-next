'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import axios from 'axios';

const GOOGLE_ERROR_MESSAGES = {
  google_not_configured: 'Đăng nhập Google chưa được cấu hình.',
  google_invalid_state: 'Phiên đăng nhập Google không hợp lệ, vui lòng thử lại.',
  google_no_email: 'Tài khoản Google này không có email công khai.',
  google_not_allowed: 'Tài khoản quản trị không thể đăng nhập bằng Google — vui lòng dùng email/mật khẩu.',
  google_login_failed: 'Đăng nhập Google thất bại, vui lòng thử lại.',
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) setErrorMsg(GOOGLE_ERROR_MESSAGES[err] || 'Đã có lỗi xảy ra, vui lòng thử lại.');
  }, [searchParams]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      // 1. Thay đổi endpoint gọi đến API Route nội bộ của Next.js
      // API này chính là file route.js (POST) mà chúng ta đã sửa dùng Supabase trước đó
    const response = await axios.post('/api/login', { 
      email: email.trim(), 
      password: password.trim() 
    });

      if (response.data.status === "Success") {
        const userData = response.data.user;

        // 2. Lưu thông tin vào localStorage
        localStorage.setItem('userId', userData.id);
        localStorage.setItem('user', JSON.stringify(userData));

        // 3. Kích hoạt sự kiện để Header/Navbar cập nhật trạng thái login
        window.dispatchEvent(new Event('storage'));
        
        // 4. ĐIỀU HƯỚNG THEO ROLE
        // Giả định Supabase lưu: 2 = Admin, 1 = Khách hàng
        if (Number(userData.role) === 2) {
          router.push('/admin');
        } else {
          router.push('/');
        }
        
        // Làm mới trạng thái route
        router.refresh();
      }
    } catch (error) {
      // Lấy message từ server trả về (ví dụ: "Sai tài khoản hoặc mật khẩu!")
      const message = error.response?.data?.message || "Không thể kết nối đến máy chủ.";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md">
        <button 
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-gray-400 hover:text-[#0000ff] mb-6 transition-colors group"
        >
          <ArrowLeft size={18} strokeWidth={2} />
          <span className="text-sm font-medium">Trang chủ</span>
        </button>

        <div className="bg-white p-10 rounded-3xl border border-gray-100 shadow-[0_10px_40px_rgb(0,0,0,0.04)]">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Đăng nhập</h2>
            <p className="text-gray-400 text-sm mt-2 font-medium">Hệ thống dữ liệu Cloud Supabase</p>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-brand-600 bg-brand-50 p-4 rounded-xl mb-6 text-xs font-semibold border border-brand-100 italic">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#0000ff] transition-colors" size={20} />
                <input 
                  type="email" required 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#0000ff] outline-none text-sm transition-all"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">Mật khẩu</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#0000ff] transition-colors" size={20} />
                <input 
                  type="password" required 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#0000ff] outline-none text-sm transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full bg-[#0000ff] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all duration-300 flex items-center justify-center gap-2 mt-4 shadow-xl shadow-brand-100 disabled:bg-gray-400 disabled:shadow-none"
            >
              {loading ? (
                <span className="animate-pulse">ĐANG KIỂM TRA...</span>
              ) : (
                <>
                  <span className="tracking-widest">ĐĂNG NHẬP</span>
                  <LogIn size={20} />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-[11px] font-bold text-gray-300 uppercase tracking-widest">Hoặc</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          <a
            href="/api/auth/google"
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 transition-all font-bold text-sm text-gray-700"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62Z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.83.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.98v2.33A9 9 0 0 0 9 18Z"/>
              <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.66 9c0-.59.1-1.16.29-1.7V4.97H.98A9 9 0 0 0 0 9c0 1.45.35 2.83.98 4.03l2.97-2.33Z"/>
              <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .98 4.97l2.97 2.33C4.66 5.17 6.65 3.58 9 3.58Z"/>
            </svg>
            Đăng nhập với Google
          </a>

          <div className="mt-8 pt-8 border-t border-gray-50 text-center">
            <p className="text-sm text-gray-500 font-medium">
              Chưa có tài khoản?{' '}
              <Link href="/register" className="text-[#0000ff] font-bold hover:text-black transition-colors underline-offset-8 hover:underline">
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}