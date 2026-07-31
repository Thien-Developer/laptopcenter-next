'use client'; // Bắt buộc

import React, { useState } from 'react';
import { useRouter } from 'next/navigation'; // Thay cho useNavigate
import Link from 'next/link'; // Thay cho react-router-dom
import { ArrowLeft, Mail, Lock, User, UserPlus, AlertCircle } from 'lucide-react';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setErrorMsg("Mật khẩu xác nhận không khớp!");
    }
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await axios.post('/api/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      if (res.data.status === "Success") {
        alert("Đăng ký thành công!");
        router.push('/login');
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "Lỗi đăng ký. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md">
        {/* Nút quay lại trang Đăng nhập */}
        <button 
          onClick={() => router.push('/login')} 
          className="flex items-center gap-2 text-gray-400 hover:text-[#0000dd] mb-6 transition-colors group"
        >
          <ArrowLeft size={18} strokeWidth={2} />
          <span className="text-sm font-medium">Quay lại đăng nhập</span>
        </button>

        <div className="bg-white p-10 rounded-3xl border border-gray-100 shadow-[0_10px_40px_rgb(0,0,0,0.04)]">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Đăng ký</h2>
            <p className="text-gray-400 text-sm mt-2 font-medium">Tham gia cộng đồng Laptop Store ngay</p>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-brand-600 bg-brand-50 p-4 rounded-xl mb-6 text-xs font-semibold border border-brand-100">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5 ml-1">Họ và tên</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#0000dd] transition-colors" size={20} />
                <input 
                  type="text" required
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#0000dd] outline-none text-sm transition-all"
                  placeholder="Nguyễn Văn A"
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5 ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#0000dd] transition-colors" size={20} />
                <input 
                  type="email" required
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#0000dd] outline-none text-sm transition-all"
                  placeholder="example@gmail.com"
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5 ml-1">Mật khẩu</label>
                <input 
                  type="password" required
                  className="w-full px-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#0000dd] outline-none text-sm transition-all"
                  placeholder="••••"
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5 ml-1">Xác nhận</label>
                <input 
                  type="password" required
                  className="w-full px-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#0000dd] outline-none text-sm transition-all"
                  placeholder="••••"
                  onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full bg-[#0000dd] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all duration-300 flex items-center justify-center gap-2 mt-4 shadow-xl shadow-brand-100 disabled:bg-gray-400"
            >
              {loading ? "ĐANG XỬ LÝ..." : <><span className="tracking-widest">TẠO TÀI KHOẢN</span><UserPlus size={20} strokeWidth={2.5} /></>}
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
            Đăng ký với Google
          </a>

          <div className="mt-8 pt-8 border-t border-gray-50 text-center">
            <p className="text-sm text-gray-500 font-medium">
              Đã có tài khoản?{' '}
              <Link href="/login" className="text-[#0000dd] font-bold hover:text-black transition-colors underline-offset-8 hover:underline">
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;