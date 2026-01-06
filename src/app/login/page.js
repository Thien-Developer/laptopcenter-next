'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();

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
          className="flex items-center gap-2 text-gray-400 hover:text-[#D32F2F] mb-6 transition-colors group"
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
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl mb-6 text-xs font-semibold border border-red-100 italic">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#D32F2F] transition-colors" size={20} />
                <input 
                  type="email" required 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#D32F2F] outline-none text-sm transition-all"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">Mật khẩu</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#D32F2F] transition-colors" size={20} />
                <input 
                  type="password" required 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#D32F2F] outline-none text-sm transition-all"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full bg-[#D32F2F] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all duration-300 flex items-center justify-center gap-2 mt-4 shadow-xl shadow-red-100 disabled:bg-gray-400 disabled:shadow-none"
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

          <div className="mt-10 pt-8 border-t border-gray-50 text-center">
            <p className="text-sm text-gray-500 font-medium">
              Chưa có tài khoản?{' '}
              <Link href="/register" className="text-[#D32F2F] font-bold hover:text-black transition-colors underline-offset-8 hover:underline">
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;