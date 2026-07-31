'use client';

import { useState, useEffect, useRef } from 'react';
import { Menu, Loader2, Mail, ShieldCheck } from 'lucide-react';
import Sidebar from './components/Sidebar';
import { ROLE_LABELS } from '@/lib/roles';

export default function AdminLayout({ children }) {
  const [isSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [me, setMe] = useState(null);
  const [meLoading, setMeLoading] = useState(true);
  const [showProfileCard, setShowProfileCard] = useState(false);
  const profileRef = useRef(null);

  // Đóng popover avatar khi bấm ra ngoài
  useEffect(() => {
    if (!showProfileCard) return;
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileCard(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileCard]);

  // Theo dõi breakpoint bằng matchMedia thật (JS) thay vì class Tailwind
  // md:/lg: — dev server đôi khi không compile kịp các class responsive,
  // khiến sidebar admin đè lên nội dung. matchMedia luôn đúng bất kể CSS
  // có compile hay không.
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);

  // Lấy role của người đang đăng nhập để Sidebar ẩn/hiện menu đúng quyền.
  // proxy.js đã chặn ở tầng middleware (chỉ role admin-tier mới vào được
  // /admin/*), đây chỉ là lớp UI — mọi API vẫn tự kiểm tra quyền riêng.
  useEffect(() => {
    fetch('/api/users/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setMe(data))
      .catch(() => setMe(null))
      .finally(() => setMeLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        isDesktop={isDesktop}
        role={me?.role ?? null}
      />

      <main
        className="flex-1 transition-all duration-300 p-4 md:p-8"
        style={{ marginLeft: isDesktop ? (isSidebarOpen ? 280 : 80) : 0 }}
      >
        <div className="flex items-center justify-between mb-6 md:mb-0">
          {!isDesktop && (
            <button
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Mở menu"
              className="shrink-0 p-2.5 bg-white border border-gray-100 rounded-xl shadow-sm text-gray-600 hover:text-brand-600 transition-colors"
            >
              <Menu size={20} />
            </button>
          )}
          {me && (
            <div className="relative ml-auto" ref={profileRef}>
              <button
                type="button"
                onClick={() => setShowProfileCard((v) => !v)}
                className="flex items-center gap-3 bg-white p-1.5 pr-4 rounded-2xl border border-gray-100 shadow-sm hover:border-brand-200 transition-colors"
              >
                <div className="w-8 h-8 bg-brand-600 text-white rounded-xl flex items-center justify-center font-bold text-xs">
                  {me.name?.charAt(0)?.toUpperCase() || 'A'}
                </div>
                <span className="text-sm font-bold text-gray-700">{me.name}</span>
              </button>

              {showProfileCard && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-gray-100 shadow-xl p-6 z-50 animate-in fade-in zoom-in-95 duration-150 origin-top-right">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-brand-600 text-white rounded-3xl flex items-center justify-center font-black text-2xl shadow-lg shadow-brand-100">
                      {me.name?.charAt(0)?.toUpperCase() || 'A'}
                    </div>
                    <p className="mt-4 font-black text-gray-800 text-base">{me.name}</p>
                    <span className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 bg-brand-50 text-brand-600 rounded-full text-[10px] font-black uppercase tracking-wider">
                      <ShieldCheck size={12} /> {ROLE_LABELS[me.role] || 'Admin'}
                    </span>
                  </div>
                  <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                      <Mail size={14} className="text-gray-300 shrink-0" />
                      <span className="truncate">{me.email}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {meLoading ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
            <p className="text-gray-400 font-medium">Đang tải...</p>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
