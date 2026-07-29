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
          className="flex items-center gap-2 text-gray-400 hover:text-[#dc2626] mb-6 transition-colors group"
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
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl mb-6 text-xs font-semibold border border-red-100">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5 ml-1">Họ và tên</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#dc2626] transition-colors" size={20} />
                <input 
                  type="text" required
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#dc2626] outline-none text-sm transition-all"
                  placeholder="Nguyễn Văn A"
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5 ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#dc2626] transition-colors" size={20} />
                <input 
                  type="email" required
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#dc2626] outline-none text-sm transition-all"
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
                  className="w-full px-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#dc2626] outline-none text-sm transition-all"
                  placeholder="••••"
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1.5 ml-1">Xác nhận</label>
                <input 
                  type="password" required
                  className="w-full px-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-[#dc2626] outline-none text-sm transition-all"
                  placeholder="••••"
                  onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="w-full bg-[#dc2626] text-white py-4 rounded-2xl font-bold hover:bg-black transition-all duration-300 flex items-center justify-center gap-2 mt-4 shadow-xl shadow-red-100 disabled:bg-gray-400"
            >
              {loading ? "ĐANG XỬ LÝ..." : <><span className="tracking-widest">TẠO TÀI KHOẢN</span><UserPlus size={20} strokeWidth={2.5} /></>}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-gray-50 text-center">
            <p className="text-sm text-gray-500 font-medium">
              Đã có tài khoản?{' '}
              <Link href="/login" className="text-[#dc2626] font-bold hover:text-black transition-colors underline-offset-8 hover:underline">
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