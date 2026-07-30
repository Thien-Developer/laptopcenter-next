'use client';

import { useState, useEffect } from 'react';
import { Menu, Loader2 } from 'lucide-react';
import Sidebar from './components/Sidebar';

export default function AdminLayout({ children }) {
  const [isSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [me, setMe] = useState(null);
  const [meLoading, setMeLoading] = useState(true);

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
              className="shrink-0 p-2.5 bg-white border border-gray-100 rounded-xl shadow-sm text-gray-600 hover:text-red-600 transition-colors"
            >
              <Menu size={20} />
            </button>
          )}
          {me && (
            <div className="flex items-center gap-3 bg-white p-1.5 pr-4 rounded-2xl border border-gray-100 shadow-sm ml-auto">
              <div className="w-8 h-8 bg-red-600 text-white rounded-xl flex items-center justify-center font-bold text-xs">
                {me.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <span className="text-sm font-bold text-gray-700">{me.name}</span>
            </div>
          )}
        </div>

        {meLoading ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <Loader2 size={40} className="animate-spin text-red-600 mb-4" />
            <p className="text-gray-400 font-medium">Đang tải...</p>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
