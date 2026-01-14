'use client';
import React from 'react';
import { TrendingUp, ReceiptText, Users, Package } from 'lucide-react';

const StatCard = ({ title, value, trend, icon, isDark = false }) => (
  <div className={`p-8 rounded-[32px] border transition-all hover:scale-105 duration-300 ${
    isDark ? 'bg-[#1A1A1A] border-transparent text-white shadow-2xl shadow-gray-400' : 'bg-white border-gray-100 text-[#1A1A1A]'
  }`}>
    <div className="flex justify-between items-start mb-6">
      <div className={`p-3 rounded-2xl ${isDark ? 'bg-white/10 text-red-500' : 'bg-red-50 text-red-600'}`}>
        {icon}
      </div>
      <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-green-500/10 text-green-500">{trend}</span>
    </div>
    <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{title}</p>
    <h4 className="text-2xl font-black tracking-tight">{value}</h4>
  </div>
);

const DashboardContent = ({ stats, recentOrders }) => {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Doanh thu" value={`${stats.totalRevenue.toLocaleString()}₫`} trend="+Realtime" icon={<TrendingUp size={20} />} isDark />
        <StatCard title="Đơn hàng" value={stats.totalOrders} trend="Tổng số" icon={<ReceiptText size={20} />} />
        <StatCard title="Người dùng" value={stats.totalUsers} trend="Thành viên" icon={<Users size={20} />} />
        <StatCard title="Sản phẩm" value={stats.totalProducts} trend="Trong kho" icon={<Package size={20} />} />
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden p-2">
        <div className="p-6"><h3 className="text-xs font-black tracking-widest uppercase text-gray-400">Giao dịch mới nhất</h3></div>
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
                <td className="px-6 py-5 font-black text-red-600 text-sm">{Number(order.final_amount).toLocaleString()}₫</td>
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
  );
};

export default DashboardContent; 