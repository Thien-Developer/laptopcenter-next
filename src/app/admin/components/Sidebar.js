'use client';
import { motion } from 'framer-motion';
import { LayoutDashboard, Package, Users, ReceiptText, LogOut, Laptop, X, UserCircle } from 'lucide-react';

const Sidebar = ({ isSidebarOpen, activeTab, setActiveTab, isMobileOpen, onCloseMobile, isDesktop }) => {
  const menuItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Bảng điều khiển' },
    { id: 'products', icon: <Package size={20} />, label: 'Cập nhật sản phẩm' },
    { id: 'customers', icon: <UserCircle size={20} />, label: 'Khách hàng' },
    { id: 'users', icon: <Users size={20} />, label: 'Cập nhật người dùng' },
    { id: 'orders', icon: <ReceiptText size={20} />, label: 'Cập nhật hóa đơn' },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    onCloseMobile?.();
  };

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
        className="fixed left-0 top-0 h-full bg-[#1A1A1A] text-white z-50 shadow-2xl flex flex-col"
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
        <div className="p-6 flex items-center gap-4 mb-8">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-red-900/20">
            <Laptop size={22} strokeWidth={2.5} className="text-white" />
          </div>
          {isSidebarOpen && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-black text-xl tracking-tighter uppercase"
            >
              Laptop<span className="text-red-500">Center</span>
            </motion.span>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all relative ${
                activeTab === item.id
                  ? 'bg-red-600 text-white shadow-lg shadow-red-900/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.icon}
              {isSidebarOpen && <span className="font-semibold text-sm tracking-wide">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-white/5">
          <button
            onClick={() => window.location.href = '/'}
            className="w-full flex items-center gap-4 px-4 py-4 text-gray-400 hover:text-red-500 transition-all group"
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
