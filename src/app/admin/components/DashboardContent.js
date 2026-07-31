'use client';
import React, { useState, useEffect } from 'react';
import { TrendingUp, ReceiptText, Users, Package, Trophy } from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';

const StatCard = ({ title, value, trend, icon, isDark = false }) => (
  <div className={`p-8 rounded-[32px] border transition-all hover:scale-105 duration-300 ${
    isDark ? 'bg-[#1A1A1A] border-transparent text-white shadow-2xl shadow-gray-400' : 'bg-white border-gray-100 text-[#1A1A1A]'
  }`}>
    <div className="flex justify-between items-start mb-6">
      <div className={`p-3 rounded-2xl ${isDark ? 'bg-white/10 text-brand-500' : 'bg-brand-50 text-brand-600'}`}>
        {icon}
      </div>
      <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-green-500/10 text-green-500">{trend}</span>
    </div>
    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{title}</p>
    <h4 className="text-2xl font-black tracking-tight">{value}</h4>
  </div>
);

const formatShortVND = (value) => {
  if (value >= 1000000000) return `${(value / 1000000000).toFixed(1)}B`;
  if (value >= 1000000) return `${(value / 1000000).toFixed(0)}tr`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
  return String(value);
};

const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs">
      <p className="font-bold text-slate-300 mb-1">{new Date(label).toLocaleDateString('vi-VN')}</p>
      <p className="font-black text-brand-400">{Number(payload[0].value).toLocaleString()}₫</p>
    </div>
  );
};

const DashboardContent = ({ stats, recentOrders }) => {
  const [analytics, setAnalytics] = useState({ revenueByDay: [], topProducts: [] });
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics?days=14&topLimit=5')
      .then((r) => r.json())
      .then((data) => setAnalytics({ revenueByDay: data.revenueByDay || [], topProducts: data.topProducts || [] }))
      .catch(() => {})
      .finally(() => setAnalyticsLoading(false));
  }, []);

  const maxQuantity = Math.max(1, ...analytics.topProducts.map((p) => p.totalQuantity));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Doanh thu" value={`${stats.totalRevenue.toLocaleString()}₫`} trend="+Realtime" icon={<TrendingUp size={20} />} isDark />
        <StatCard title="Đơn hàng" value={stats.totalOrders} trend="Tổng số" icon={<ReceiptText size={20} />} />
        <StatCard title="Người dùng" value={stats.totalUsers} trend="Thành viên" icon={<Users size={20} />} />
        <StatCard title="Sản phẩm" value={stats.totalProducts} trend="Trong kho" icon={<Package size={20} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* BIỂU ĐỒ DOANH THU 14 NGÀY */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-gray-100 shadow-sm p-6">
          <h3 className="text-xs font-black tracking-widest uppercase text-gray-400 mb-6">Doanh thu 14 ngày gần nhất</h3>
          {analyticsLoading ? (
            <div className="h-[260px] flex items-center justify-center text-gray-300 text-xs font-bold uppercase">Đang tải...</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={analytics.revenueByDay} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ca8a04" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#ca8a04" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatShortVND}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip content={<RevenueTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#ca8a04" strokeWidth={2.5} fill="url(#revenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* TOP SẢN PHẨM BÁN CHẠY */}
        <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6">
          <h3 className="text-xs font-black tracking-widest uppercase text-gray-400 mb-6 flex items-center gap-2">
            <Trophy size={14} className="text-amber-500" /> Top 5 bán chạy
          </h3>
          {analyticsLoading ? (
            <div className="h-[220px] flex items-center justify-center text-gray-300 text-xs font-bold uppercase">Đang tải...</div>
          ) : analytics.topProducts.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-gray-300 text-xs font-bold uppercase text-center px-4">Chưa có dữ liệu bán hàng</div>
          ) : (
            <div className="space-y-4">
              {analytics.topProducts.map((p, i) => (
                <div key={p.product_id || i} className="flex items-center gap-3">
                  <span className="w-5 text-center text-xs font-black text-slate-300">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate">{p.product_name}</p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full transition-all"
                        style={{ width: `${(p.totalQuantity / maxQuantity) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-slate-500 shrink-0">{p.totalQuantity} máy</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden p-2">
        <div className="p-6"><h3 className="text-xs font-black tracking-widest uppercase text-gray-400">Giao dịch mới nhất</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-50">
              <tr>
                <th className="px-6 py-4">Mã đơn</th>
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Tổng tiền</th>
                <th className="px-6 py-4 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders && recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-5 font-bold text-sm text-gray-400 uppercase">#{order.id.toString().slice(0, 8)}</td>
                  <td className="px-6 py-5 text-sm font-bold text-gray-800">{order.full_name}</td>
                  <td className="px-6 py-5 font-black text-brand-600 text-sm">{Number(order.final_amount).toLocaleString()}₫</td>
                  <td className="px-6 py-5">
                    <div className="flex justify-center">
                      <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase ${order.order_status === 3 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {order.order_status === 3 ? 'Hoàn thành' : 'Đang xử lý'}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
