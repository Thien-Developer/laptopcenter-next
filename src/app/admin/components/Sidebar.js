'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Package, PackagePlus, Tags, Users, ReceiptText, LogOut, Laptop, X, UserCircle,
  Boxes, UserCog, BarChart3, History, Sparkles, MessageSquareText, FileBarChart, Image as ImageIcon, Send,
} from 'lucide-react';
import { ROLES } from '@/lib/roles';

const { ADMIN, MANAGER, STAFF } = ROLES;
const ADMIN_MANAGER_STAFF = [ADMIN, MANAGER, STAFF];
const ADMIN_MANAGER = [ADMIN, MANAGER];

const MENU_SECTIONS = [
  {
    items: [
      { href: '/admin', icon: LayoutDashboard, label: 'Bảng điều khiển', roles: ADMIN_MANAGER_STAFF },
    ],
  },
  {
    title: 'Bán hàng',
    items: [
      { href: '/admin/products', icon: Package, label: 'Sản phẩm', roles: ADMIN_MANAGER_STAFF },
      { href: '/admin/products/create', icon: PackagePlus, label: 'Thêm sản phẩm', roles: ADMIN_MANAGER_STAFF },
      { href: '/admin/categories', icon: Tags, label: 'Danh mục', roles: ADMIN_MANAGER },
      { href: '/admin/orders', icon: ReceiptText, label: 'Đơn hàng', roles: ADMIN_MANAGER },
      { href: '/admin/customers', icon: UserCircle, label: 'Khách hàng', roles: ADMIN_MANAGER },
      { href: '/admin/inventory', icon: Boxes, label: 'Tồn kho', roles: ADMIN_MANAGER },
    ],
  },
  {
    title: 'Trợ lý AI',
    items: [
      { href: '/admin/ai/generator', icon: Sparkles, label: 'AI Generator', roles: ADMIN_MANAGER_STAFF },
      { href: '/admin/ai/assistant', icon: MessageSquareText, label: 'AI Assistant', roles: ADMIN_MANAGER_STAFF },
      { href: '/admin/ai/report', icon: FileBarChart, label: 'AI Report', roles: ADMIN_MANAGER },
    ],
  },
  {
    title: 'Hệ thống',
    items: [
      { href: '/admin/stats', icon: BarChart3, label: 'Thống kê', roles: ADMIN_MANAGER },
      { href: '/admin/assets', icon: ImageIcon, label: 'Banner & Ảnh', roles: ADMIN_MANAGER },
      { href: '/admin/telegram-bot', icon: Send, label: 'Telegram Bot', roles: ADMIN_MANAGER },
      { href: '/admin/staff', icon: UserCog, label: 'Nhân sự', roles: [ADMIN] },
      { href: '/admin/logs', icon: History, label: 'Audit Logs', roles: [ADMIN] },
      { href: '/admin/users', icon: Users, label: 'Tài khoản khách', roles: [ADMIN] },
    ],
  },
];

const Sidebar = ({ isSidebarOpen, isMobileOpen, onCloseMobile, isDesktop, role }) => {
  const pathname = usePathname();

  const isActive = (href) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  return (
    <>
      {/* Overlay cho drawer - CHỈ dưới 768px (mobile thật), không phải tablet */}
      {!isDesktop && isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onCloseMobile}
        />
      )}

      <motion.aside
        animate={{
          width: isSidebarOpen ? '280px' : '80px',
          x: isDesktop ? 0 : (isMobileOpen ? 0 : '-100%'),
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="fixed left-0 top-0 h-full bg-[#1A1A1A] text-white z-50 shadow-2xl flex flex-col overflow-y-auto"
      >
        {!isDesktop && (
          <button
            onClick={onCloseMobile}
            aria-label="Đóng menu"
            className="absolute top-5 right-5 text-white/50 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        )}

        {/* LOGO SECTION */}
        <div className="p-6 flex items-center gap-4 mb-4 shrink-0">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-brand-900/20">
            <Laptop size={22} strokeWidth={2.5} className="text-white" />
          </div>
          {isSidebarOpen && (
            <span className="font-black text-xl tracking-tighter uppercase">
              Laptop<span className="text-brand-500">Center</span>
            </span>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-5 pb-4">
          {MENU_SECTIONS.map((section, si) => {
            const visibleItems = section.items.filter((item) => !role || item.roles.includes(role));
            if (visibleItems.length === 0) return null;
            return (
              <div key={si} className="space-y-1.5">
                {section.title && isSidebarOpen && (
                  <p className="px-4 text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                    {section.title}
                  </p>
                )}
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onCloseMobile}
                      className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all relative ${
                        active
                          ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon size={20} />
                      {isSidebarOpen && <span className="font-semibold text-sm tracking-wide">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-white/5 shrink-0">
          <button
            onClick={() => window.location.href = '/'}
            className="w-full flex items-center gap-4 px-4 py-4 text-gray-400 hover:text-brand-500 transition-all group"
          >
            <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
            {isSidebarOpen && <span className="font-bold text-sm uppercase tracking-widest">Thoát</span>}
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
