'use client';
import { Eye, Clock, CheckCircle2, XCircle } from 'lucide-react';

const OrderManager = ({ orders }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-slate-800 tracking-tight uppercase antialiased">CẬP NHẬT HÓA ĐƠN</h3>
        <div className="flex gap-2">
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase bg-white px-3 py-1 rounded-full border border-gray-100">
            Tổng: {orders.length} đơn
          </span>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden p-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-50">
              <th className="px-6 py-4">Mã đơn</th>
              <th className="px-6 py-4">Khách hàng</th>
              <th className="px-6 py-4">Tổng tiền</th>
              <th className="px-6 py-4">PT Thanh toán</th>
              <th className="px-6 py-4">Trạng thái</th>
              <th className="px-6 py-4 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors group">
                <td className="px-6 py-5">
                  <span className="font-bold text-sm text-gray-400">#</span>
                  <span className="font-bold text-sm text-[#1A1A1A]">
                    {order.id.toString().slice(0, 8).toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-col">
                    <span className="font-bold text-sm text-gray-800">{order.full_name}</span>
                    <span className="text-[10px] text-gray-500">{order.phone}</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="font-black text-red-600 text-sm">
                    {Number(order.final_amount).toLocaleString()}₫
                  </span>
                </td>
                <td className="px-6 py-5">
                  <span className="text-[10px] font-black text-gray-400 uppercase">
                    {order.payment_method || 'Tiền mặt'}
                  </span>
                </td>
                <td className="px-6 py-5">
                  {order.order_status === 3 ? (
                    <div className="flex items-center gap-1 text-green-600 bg-green-50 w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase">
                      <CheckCircle2 size={12} /> Hoàn thành
                    </div>
                  ) : order.order_status === 0 ? (
                    <div className="flex items-center gap-1 text-orange-600 bg-orange-50 w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase">
                      <Clock size={12} /> Chờ xử lý
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-red-600 bg-red-50 w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase">
                      <XCircle size={12} /> Đã hủy
                    </div>
                  )}
                </td>
                <td className="px-6 py-5 text-center">
                  <button className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-xl transition-all">
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <div className="p-20 text-center text-gray-400 font-medium italic">Chưa có dữ liệu hóa đơn nào.</div>
        )}
      </div>
    </div>
  );
};

export default OrderManager;