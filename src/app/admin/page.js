'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Search, RefreshCcw, Loader2, X, LayoutDashboard, Menu } from 'lucide-react';

import Sidebar from './components/Sidebar';
import DashboardContent from './components/DashboardContent';
import ProductManager from './components/ProductManager';
import UserManager from './components/UserManager';
import OrderManager from './components/OrderManager';
import CustomerManager from './components/CustomerManager';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDesktop, setIsDesktop] = useState(false);

  // Theo dõi breakpoint bằng matchMedia thật (JS) thay vì class Tailwind
  // md:/lg: — vì môi trường dev đôi khi không compile kịp các class
  // responsive, khiến sidebar admin đè lên nội dung. matchMedia luôn đúng
  // bất kể CSS có compile hay không.
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);
  
  const [data, setData] = useState({
    stats: { totalRevenue: 0, totalOrders: 0, totalUsers: 0, totalProducts: 0 },
    recentOrders: [],
    products: [],
    users: []
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, productsRes, usersRes] = await Promise.all([
        axios.get('/api/orders'),
        axios.get('/api/products'),
        axios.get('/api/admin/users'),
      ]);

      const orders = ordersRes.data || [];
      const products = productsRes.data || [];
      const users = usersRes.data || [];

      const rev = orders.reduce((acc, curr) => acc + (Number(curr.final_amount) || 0), 0);

      setData({
        stats: {
          totalRevenue: rev,
          totalOrders: orders.length,
          totalUsers: users.length,
          totalProducts: products.length
        },
        recentOrders: orders,
        products,
        users
      });
    } catch (error) {
      console.error("Lỗi đồng bộ:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Lọc dữ liệu CHỈ dành cho DashboardContent
  const filteredDashboardOrders = useMemo(() => {
    const s = searchTerm.toLowerCase().trim();
    if (!s || activeTab !== 'dashboard') return data.recentOrders.slice(0, 10);

    return data.recentOrders.filter(o => 
      o.id.toString().includes(s) || 
      o.customer_name?.toLowerCase().includes(s)
    ).slice(0, 10);
  }, [searchTerm, data.recentOrders, activeTab]);

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        isDesktop={isDesktop}
      />

      <main
        className="flex-1 transition-all duration-300 p-4 md:p-8"
        style={{ marginLeft: isDesktop ? (isSidebarOpen ? 280 : 80) : 0 }}
      >

        {/* Header Section */}
        <header className="flex justify-between items-center mb-6 md:mb-10 gap-3">
          <div className="flex items-center gap-3 md:gap-8 min-w-0">
            {!isDesktop && (
              <button
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Mở menu"
                className="shrink-0 p-2.5 bg-white border border-gray-100 rounded-xl shadow-sm text-gray-600 hover:text-red-600 transition-colors"
              >
                <Menu size={20} />
              </button>
            )}
            {/* Ô tìm kiếm chỉ hiển thị khi ở tab Dashboard */}
            {activeTab === 'dashboard' ? (
              <div className="relative w-full max-w-96 group">
                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${searchTerm ? 'text-red-600' : 'text-gray-400'}`} size={18} />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm nhanh đơn hàng gần đây..." 
                  className="w-full bg-white border border-gray-200 py-3 pl-12 pr-10 rounded-2xl outline-none focus:border-red-600 shadow-sm transition-all" 
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600">
                    <X size={16} />
                  </button>
                )}
              </div>
            ) : (
              // Hiển thị tên trang khi không ở Dashboard
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl shadow-sm border border-gray-100">
                  <LayoutDashboard size={20} className="text-red-600" />
                </div>
                <h2 className="text-xl font-bold capitalize">{activeTab}</h2>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={fetchData} className="p-3 bg-white border border-gray-100 rounded-xl hover:shadow-md transition-all active:scale-95 group">
              <RefreshCcw size={20} className={`${loading ? "animate-spin text-red-600" : "text-gray-600 group-hover:text-red-600"}`} />
            </button>
            <div className="flex items-center gap-3 bg-white p-1.5 pr-4 rounded-2xl border border-gray-100 shadow-sm">
              <div className="w-8 h-8 bg-red-600 text-white rounded-xl flex items-center justify-center font-bold text-xs">AD</div>
              <span className="text-sm font-bold text-gray-700">Admin</span>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <Loader2 size={40} className="animate-spin text-red-600 mb-4" />
            <p className="text-gray-400 font-medium">Đang tải dữ liệu...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardContent 
                  stats={data.stats} 
                  recentOrders={filteredDashboardOrders} 
                />
              )}
              
              {/* Các trang quản lý sử dụng dữ liệu gốc, tự xử lý search bên trong */}
              {activeTab === 'products' && <ProductManager products={data.products} />}
              {activeTab === 'users' && <UserManager users={data.users} />}
              {activeTab === 'orders' && <OrderManager orders={data.recentOrders} />}
              {activeTab === 'customers' && <CustomerManager />}
            </motion.div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;