'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Search, RefreshCcw, Loader2, X } from 'lucide-react';
import DashboardContent from './components/DashboardContent';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [data, setData] = useState({
    stats: { totalRevenue: 0, totalOrders: 0, totalUsers: 0, totalProducts: 0 },
    recentOrders: [],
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
          totalProducts: products.length,
        },
        recentOrders: orders,
      });
    } catch (error) {
      console.error("Lỗi đồng bộ:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredDashboardOrders = useMemo(() => {
    const s = searchTerm.toLowerCase().trim();
    if (!s) return data.recentOrders.slice(0, 10);

    return data.recentOrders.filter(o =>
      o.id.toString().includes(s) ||
      o.customer_name?.toLowerCase().includes(s)
    ).slice(0, 10);
  }, [searchTerm, data.recentOrders]);

  return (
    <div>
      <header className="flex justify-between items-center mb-6 md:mb-10 gap-3">
        <div className="relative w-full max-w-96 group">
          <Search className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${searchTerm ? 'text-brand-600' : 'text-gray-400'}`} size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm nhanh đơn hàng gần đây..."
            className="w-full bg-white border border-gray-200 py-3 pl-12 pr-10 rounded-2xl outline-none focus:border-brand-600 shadow-sm transition-all"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-600">
              <X size={16} />
            </button>
          )}
        </div>

        <button onClick={fetchData} className="p-3 bg-white border border-gray-100 rounded-xl hover:shadow-md transition-all active:scale-95 group shrink-0">
          <RefreshCcw size={20} className={`${loading ? "animate-spin text-brand-600" : "text-gray-600 group-hover:text-brand-600"}`} />
        </button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
          <p className="text-gray-400 font-medium">Đang tải dữ liệu...</p>
        </div>
      ) : (
        <DashboardContent
          stats={data.stats}
          recentOrders={filteredDashboardOrders}
        />
      )}
    </div>
  );
}
