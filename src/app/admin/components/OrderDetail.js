'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Package, AlertCircle, Trash2, Printer, Loader2,
} from 'lucide-react';

const STATUS_CONFIG = {
  0: { label: 'Chờ xác nhận', color: '#F59E0B', bg: '#FFFBEB' },
  1: { label: 'Đang xử lý', color: '#3B82F6', bg: '#EFF6FF' },
  2: { label: 'Đang giao', color: '#8B5CF6', bg: '#F5F3FF' },
  3: { label: 'Hoàn thành', color: '#10B981', bg: '#ECFDF5' },
  4: { label: 'Đã hủy', color: '#DC2626', bg: '#FEF2F2' },
};

// Chi tiết 1 đơn hàng (trang /admin/orders/view/[id]) — xem thông tin,
// đổi trạng thái, in PDF, xoá đơn. Component DUY NHẤT hiển thị chi tiết
// đơn hàng ở admin.
export default function OrderDetail({ order: initialOrder }) {
  const router = useRouter();
  const [order, setOrder] = useState(initialOrder);
  const [savingStatus, setSavingStatus] = useState(false);
  const [printing, setPrinting] = useState(false);

  const handleUpdateStatus = async (newStatus) => {
    setSavingStatus(true);
    try {
      const statusInt = parseInt(newStatus);
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_status: statusInt }),
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Lỗi cập nhật');
      setOrder((prev) => ({ ...prev, order_status: statusInt }));
    } catch (err) {
      alert('Lỗi cập nhật trạng thái: ' + err.message);
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Xác nhận xoá đơn hàng vĩnh viễn?')) return;
    try {
      const res = await fetch(`/api/orders/${order.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).message || 'Lỗi xoá đơn hàng');
      router.push('/admin/orders');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const handlePrintPdf = async () => {
    setPrinting(true);
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);

      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text('HOÁ ĐƠN BÁN HÀNG - LAPTOPCENTER', 14, 18);
      doc.setFontSize(10);
      doc.text(`Mã đơn: #${order.id}`, 14, 26);
      doc.text(`Ngày tạo: ${new Date(order.created_at).toLocaleString('vi-VN')}`, 14, 32);
      doc.text(`Khách hàng: ${order.full_name}`, 14, 40);
      doc.text(`Điện thoại: ${order.phone}`, 14, 46);
      doc.text(`Địa chỉ: ${order.address}`, 14, 52);
      doc.text(`Trạng thái: ${STATUS_CONFIG[order.order_status]?.label || ''}`, 14, 58);

      autoTable(doc, {
        startY: 66,
        head: [['Sản phẩm', 'SL', 'Đơn giá', 'Thành tiền']],
        body: (order.order_items || []).map((item) => [
          item.product_name,
          String(item.quantity),
          `${Number(item.price).toLocaleString('vi-VN')}đ`,
          `${(item.quantity * item.price).toLocaleString('vi-VN')}đ`,
        ]),
      });

      const finalY = doc.lastAutoTable?.finalY || 66;
      doc.setFontSize(11);
      doc.text(`Tạm tính: ${Number(order.total_amount).toLocaleString('vi-VN')}đ`, 140, finalY + 10);
      doc.text(`Giảm giá: ${Number(order.discount_amount || 0).toLocaleString('vi-VN')}đ`, 140, finalY + 16);
      doc.setFontSize(13);
      doc.text(`Thành tiền: ${Number(order.final_amount).toLocaleString('vi-VN')}đ`, 140, finalY + 24);

      doc.save(`hoa-don-${order.id}.pdf`);
    } catch (err) {
      alert('Lỗi tạo PDF: ' + err.message);
    } finally {
      setPrinting(false);
    }
  };

  const status = STATUS_CONFIG[order.order_status] || STATUS_CONFIG[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-700 max-w-4xl">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/admin/orders')} className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-black text-xs uppercase tracking-widest transition-colors">
            <ArrowLeft size={18} /> Danh sách đơn hàng
          </button>
          <span className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-black text-sm tracking-wide">
            Mã đơn: #{order.id}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrintPdf}
            disabled={printing}
            className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all shadow-sm font-black text-xs uppercase tracking-wider disabled:opacity-50"
          >
            {printing ? <Loader2 size={16} className="animate-spin" /> : <Printer size={16} />}
            In PDF
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-5 py-3 bg-red-50 text-red-600 rounded-2xl hover:bg-red-100 transition-all font-black text-xs uppercase tracking-wider"
          >
            <Trash2 size={16} /> Xoá đơn
          </button>
        </div>
      </header>

      <div className="bg-slate-900 p-8 rounded-[30px] text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-600/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        <div className="flex justify-between items-start relative z-10 flex-wrap gap-6">
          <div>
            <p className="inline-block px-3 py-1 mb-4 rounded-lg bg-white/10 text-white font-black text-sm tracking-wide">Mã đơn hàng #{order.id}</p>
            <h4 className="text-3xl font-black uppercase italic tracking-tighter">{order.full_name}</h4>
            <p className="text-brand-400 font-bold mt-1 text-lg">{order.phone}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-2 italic tracking-widest">Trạng thái</p>
            <select
              value={order.order_status}
              onChange={(e) => handleUpdateStatus(e.target.value)}
              disabled={savingStatus}
              className="px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest outline-none border-none cursor-pointer shadow-sm"
              style={{ backgroundColor: status.bg, color: status.color }}
            >
              {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                <option key={val} value={val} style={{ color: '#000', backgroundColor: '#fff' }}>{cfg.label}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-8 text-sm text-slate-300 bg-white/5 p-5 rounded-2xl border border-white/10 italic leading-relaxed">
          <span className="text-white font-bold block mb-1 uppercase text-[10px] not-italic">Địa chỉ giao hàng:</span>
          {order.address}
        </p>
        {order.notetext && (
          <div className="mt-4 flex items-center gap-2 text-amber-400 text-[10px] font-black uppercase bg-amber-400/10 p-3 rounded-xl border border-amber-400/20">
            <AlertCircle size={14} /> Ghi chú: {order.notetext}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <p className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2 ml-2 tracking-widest">
          <Package size={14} /> Sản phẩm ({order.order_items?.length || 0})
        </p>
        <div className="space-y-3">
          {order.order_items?.map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-[24px] border border-slate-100 shadow-sm">
              <div className="w-14 h-14 bg-slate-50 rounded-xl flex-shrink-0 border border-slate-100 p-2">
                <img src={item.image_main} className="w-full h-full object-contain" alt="" />
              </div>
              <div className="flex-1">
                <p className="font-black text-slate-800 text-xs uppercase tracking-tight">{item.product_name}</p>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">SL: {item.quantity} × {Number(item.price).toLocaleString()}₫</p>
              </div>
              <p className="font-black italic text-sm text-slate-900">{(item.quantity * item.price).toLocaleString()}₫</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-6 space-y-2">
        <div className="flex justify-between text-sm font-bold text-slate-500">
          <span>Tạm tính</span><span>{Number(order.total_amount).toLocaleString()}₫</span>
        </div>
        <div className="flex justify-between text-sm font-bold text-slate-500">
          <span>Giảm giá {order.applied_voucher ? `(${order.applied_voucher})` : ''}</span>
          <span>-{Number(order.discount_amount || 0).toLocaleString()}₫</span>
        </div>
        <div className="flex justify-between text-lg font-black text-slate-900 pt-2 border-t border-slate-100">
          <span>Thành tiền</span><span>{Number(order.final_amount).toLocaleString()}₫</span>
        </div>
      </div>
    </div>
  );
}
