'use client';
import React, { useState, useMemo, useEffect } from 'react';
import { Users, Search, Mail, Phone, ShoppingBag, TrendingUp, Loader2, Lock, Unlock } from 'lucide-react';

const CustomerManager = () => {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('spent-desc');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | locked
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [usersRes, ordersRes] = await Promise.all([
          fetch('/api/admin/users').then((r) => r.json()),
          fetch('/api/orders').then((r) => r.json()),
        ]);
        setUsers(Array.isArray(usersRes) ? usersRes : []);
        setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      } catch (err) {
        console.error('Lỗi tải dữ liệu khách hàng:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const customers = useMemo(() => {
    const stats = new Map();
    for (const order of orders) {
      if (!order.user_id) continue;
      if (Number(order.order_status) === 4) continue; // bỏ đơn đã huỷ
      const entry = stats.get(order.user_id) || { orderCount: 0, totalSpent: 0 };
      entry.orderCount += 1;
      entry.totalSpent += Number(order.final_amount) || 0;
      stats.set(order.user_id, entry);
    }

    return users
      .filter((u) => Number(u.role) === 1) // chỉ khách hàng, không tính admin
      .map((u) => ({
        ...u,
        orderCount: stats.get(u.id)?.orderCount || 0,
        totalSpent: stats.get(u.id)?.totalSpent || 0,
      }));
  }, [users, orders]);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    let result = customers.filter((c) => {
      const matchSearch = !q || c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.phone?.includes(q);
      const isActive = c.is_active !== false;
      const matchStatus = statusFilter === 'all' || (statusFilter === 'active' ? isActive : !isActive);
      return matchSearch && matchStatus;
    });
    if (sortBy === 'spent-desc') result = [...result].sort((a, b) => b.totalSpent - a.totalSpent);
    if (sortBy === 'orders-desc') result = [...result].sort((a, b) => b.orderCount - a.orderCount);
    if (sortBy === 'newest') result = [...result].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return result;
  }, [customers, searchTerm, sortBy, statusFilter]);

  const handleToggleActive = async (customer) => {
    const nextActive = !(customer.is_active !== false);
    setTogglingId(customer.id);
    try {
      const res = await fetch(`/api/admin/users/${customer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: nextActive }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi cập nhật trạng thái');
      setUsers((prev) => prev.map((u) => (u.id === customer.id ? { ...u, is_active: nextActive } : u)));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const activeCustomers = customers.filter((c) => c.orderCount > 0).length;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        <p className="text-gray-400 font-medium">Đang tải dữ liệu khách hàng...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center gap-4">
        <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
          <Users size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Khách hàng</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Customer Insights</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-7 rounded-[30px] border border-slate-100 shadow-sm flex items-center gap-6">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center"><Users size={22} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng khách hàng</p>
            <p className="text-2xl font-black text-slate-800">{totalCustomers}</p>
          </div>
        </div>
        <div className="bg-white p-7 rounded-[30px] border border-slate-100 shadow-sm flex items-center gap-6">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><ShoppingBag size={22} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đã từng mua hàng</p>
            <p className="text-2xl font-black text-slate-800">{activeCustomers}</p>
          </div>
        </div>
        <div className="bg-white p-7 rounded-[30px] border border-slate-100 shadow-sm flex items-center gap-6">
          <div className="w-14 h-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center"><TrendingUp size={22} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng chi tiêu</p>
            <p className="text-2xl font-black text-slate-800">{totalRevenue.toLocaleString()}₫</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-[30px] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Tìm tên, email, số điện thoại..."
            className="w-full pl-12 pr-6 py-3.5 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-brand-100"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-6 py-3.5 bg-slate-50 rounded-2xl font-bold text-sm text-slate-600 outline-none"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="locked">Đã khoá</option>
        </select>
        <select
          className="px-6 py-3.5 bg-slate-50 rounded-2xl font-bold text-sm text-slate-600 outline-none"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="spent-desc">Chi tiêu nhiều nhất</option>
          <option value="orders-desc">Nhiều đơn nhất</option>
          <option value="newest">Mới đăng ký</option>
        </select>
      </div>

      <div className="bg-white rounded-[35px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-50 bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Khách hàng</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Liên hệ</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-center">Số đơn</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Tổng chi tiêu</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length > 0 ? filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-all">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-500 text-sm shrink-0">
                        {c.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-black text-slate-800 text-sm truncate">{c.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold">ID #{c.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-bold mb-1">
                      <Mail size={12} className="text-slate-400" /> {c.email}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-bold">
                      <Phone size={12} className="text-slate-400" /> {c.phone || 'Chưa cập nhật'}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black ${c.orderCount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                      {c.orderCount} đơn
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right font-black text-slate-900">
                    {c.totalSpent.toLocaleString()}₫
                  </td>
                  <td className="px-8 py-5 text-center">
                    <button
                      onClick={() => handleToggleActive(c)}
                      disabled={togglingId === c.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all disabled:opacity-50 ${
                        c.is_active !== false ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
                      }`}
                    >
                      {c.is_active !== false ? <Unlock size={12} /> : <Lock size={12} />}
                      {c.is_active !== false ? 'Hoạt động' : 'Đã khoá'}
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="py-20 text-center text-slate-300 font-bold text-sm uppercase tracking-widest italic">
                    Không tìm thấy khách hàng nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomerManager;
