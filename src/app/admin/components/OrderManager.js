'use client';
import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingBag, Search, Clock, Plus, X,
  Edit3, Trash2, ChevronRight, Save,
  DollarSign, TrendingUp, Package, Loader2, AlertCircle
} from 'lucide-react';

const OrderAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailModal, setIsDetailModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    address: '',
    order_status: 0,
    payment_status: 0,
    payment_method: 'COD',
    total_amount: 0,
    discount_amount: 0,
    final_amount: 0,
    notetext: '' 
  });

  const statusConfig = {
    0: { label: 'Chờ xác nhận', color: '#F59E0B', bg: '#FFFBEB', dot: 'bg-amber-500' },
    1: { label: 'Đang xử lý', color: '#3B82F6', bg: '#EFF6FF', dot: 'bg-blue-500' },
    2: { label: 'Đang giao', color: '#8B5CF6', bg: '#F5F3FF', dot: 'bg-purple-500' },
    3: { label: 'Hoàn thành', color: '#10B981', bg: '#ECFDF5', dot: 'bg-emerald-500' },
    4: { label: 'Đã hủy', color: '#EF4444', bg: '#FEF2F2', dot: 'bg-red-500' }
  };

  // --- LOGIC FETCH DỮ LIỆU TỪ API ---
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/orders');
      if (!res.ok) throw new Error('Không thể tải danh sách đơn hàng');
      const data = await res.json();
      setOrders(data || []);
    } catch (err) {
      console.error("Lỗi fetch đơn hàng:", err.message);
      alert("Không thể tải dữ liệu từ Cloud!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  // --- CẬP NHẬT TRẠNG THÁI NHANH ---
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const statusInt = parseInt(newStatus);
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_status: statusInt }),
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Lỗi cập nhật');

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, order_status: statusInt } : o));
      
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => ({ ...prev, order_status: statusInt }));
      }
    } catch (err) {
      alert("Lỗi cập nhật trạng thái: " + err.message);
    }
  };

  // --- MỞ FORM CHỈNH SỬA ---
  const handleOpenEdit = (order) => {
    setSelectedOrder(order);
    setFormData({
      full_name: order.full_name || '',
      phone: order.phone || '',
      email: order.email || '',
      address: order.address || '',
      order_status: order.order_status ?? 0,
      payment_status: order.payment_status || 0,
      payment_method: order.payment_method || 'COD',
      total_amount: order.total_amount || 0,
      discount_amount: order.discount_amount || 0,
      final_amount: order.final_amount || 0,
      notetext: order.notetext || ''
    });
    setIsEditMode(true);
    setIsAddingNew(false);
    setIsDetailModal(true);
  };

  // --- LƯU ĐƠN HÀNG (THÊM MỚI HOẶC SỬA) ---
  const handleSaveOrder = async () => {
    try {
      const submissionData = {
        full_name: formData.full_name,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        order_status: parseInt(formData.order_status),
        payment_status: parseInt(formData.payment_status),
        payment_method: formData.payment_method,
        total_amount: Number(formData.total_amount),
        discount_amount: Number(formData.discount_amount),
        final_amount: Number(formData.final_amount),
        notetext: formData.notetext
      };

      if (isAddingNew) {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submissionData),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || result.message || 'Lỗi tạo đơn');
        setOrders([{ ...result.order, order_items: [] }, ...orders]);
      } else {
        const res = await fetch(`/api/orders/${selectedOrder.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submissionData),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Lỗi cập nhật');
        setOrders(orders.map(o => o.id === selectedOrder.id ? { ...o, ...submissionData } : o));
      }

      setIsDetailModal(false);
      setIsEditMode(false);
      setIsAddingNew(false);
      alert("Đã đồng bộ thành công với Supabase!");
    } catch (err) {
      alert("Lỗi lưu dữ liệu: " + err.message);
    }
  };

  // --- XÓA ĐƠN HÀNG ---
  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Xác nhận xóa đơn hàng vĩnh viễn?")) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).message || 'Lỗi xoá đơn hàng');
      setOrders(orders.filter(o => o.id !== orderId));
      setIsDetailModal(false);
    } catch (err) {
      alert("Lỗi khi xóa đơn hàng!");
    }
  };

  // --- XỬ LÝ SEARCH & FILTER ---
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const searchStr = `${o.full_name} ${o.phone} ${o.id}`.toLowerCase();
      const matchSearch = searchStr.includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'all' || o.order_status?.toString() === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const total = orders.reduce((acc, curr) => acc + (Number(curr.final_amount) || 0), 0);
    const pending = orders.filter(o => o.order_status === 0).length;
    return { total, pending, count: orders.length };
  }, [orders]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      <p className="mt-4 font-black text-slate-400 text-[10px] tracking-[4px] uppercase italic">Connecting Supabase...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 font-sans text-slate-900">
      {/* HEADER */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <ShoppingBag size={20} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Cloud Order</h3>
          </div>
          <button 
            onClick={() => {
              setIsAddingNew(true);
              setIsEditMode(true);
              setFormData({ 
                full_name: '', phone: '', email: '', address: '', 
                order_status: 0, payment_status: 0, payment_method: 'COD', 
                total_amount: 0, discount_amount: 0, final_amount: 0, notetext: '' 
              });
              setIsDetailModal(true);
            }}
            className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-wider hover:bg-blue-700 transition-all shadow-lg"
          >
            <Plus size={18} /> Tạo đơn mới
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 mt-8 space-y-8">
        {/* STATS TIỂU CHUẨN */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Doanh thu Cloud', value: `${stats.total.toLocaleString()}₫`, icon: <DollarSign />, bg: 'bg-emerald-50', color: 'text-emerald-600' },
            { label: 'Đang chờ', value: stats.pending, icon: <Clock />, bg: 'bg-amber-50', color: 'text-amber-600' },
            { label: 'Tổng số đơn', value: stats.count, icon: <TrendingUp />, bg: 'bg-blue-50', color: 'text-blue-600' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-7 rounded-[30px] border border-slate-100 shadow-sm flex items-center gap-6">
              <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>{stat.icon}</div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <p className="text-2xl font-black text-slate-800 tracking-tighter">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* SEARCH & FILTER */}
        <div className="bg-white p-4 rounded-[30px] border border-slate-100 shadow-sm flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" placeholder="Tìm tên khách, số điện thoại hoặc mã đơn..." 
              className="w-full pl-12 pr-6 py-3.5 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-blue-100"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {['all', '0', '1', '2', '3', '4'].map(s => (
              <button
                key={s} onClick={() => setStatusFilter(s)}
                className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${
                  statusFilter === s ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                {s === 'all' ? 'Tất cả đơn' : statusConfig[s].label}
              </button>
            ))}
          </div>
        </div>

        {/* BẢNG DỮ LIỆU CHÍNH */}
        <div className="bg-white rounded-[35px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50/50">
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">ID</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Khách hàng</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Trạng thái xử lý</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Thành tiền</th>
                  <th className="px-8 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredOrders.length > 0 ? filteredOrders.map((order) => {
                  const status = statusConfig[order.order_status] || statusConfig[0];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-8 py-5 font-black text-[11px] text-slate-400">
                        {order.id.toString().length > 8 ? `...${order.id.toString().slice(-6)}` : order.id}
                      </td>
                      <td className="px-8 py-5">
                        <p className="font-black text-slate-800 text-sm uppercase">{order.full_name}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{order.phone}</p>
                      </td>
                      <td className="px-8 py-5">
                        <select 
                          value={order.order_status} 
                          onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                          className="px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider outline-none border-none cursor-pointer shadow-sm transition-transform active:scale-95"
                          style={{ backgroundColor: status.bg, color: status.color }}
                        >
                          {Object.entries(statusConfig).map(([val, cfg]) => (
                            <option key={val} value={val} style={{color: '#000', backgroundColor: '#fff'}}>{cfg.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-8 py-5 text-right font-black text-slate-900 italic">
                        {Number(order.final_amount).toLocaleString()}₫
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenEdit(order)} className="p-2 text-slate-400 hover:text-blue-600 bg-slate-100 rounded-lg"><Edit3 size={16}/></button>
                          <button onClick={() => { setSelectedOrder(order); setIsDetailModal(true); setIsEditMode(false); }} className="p-2 text-slate-400 hover:text-slate-900 bg-slate-100 rounded-lg"><ChevronRight size={16}/></button>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan="5" className="py-20 text-center text-slate-300 font-bold text-sm uppercase tracking-widest italic">
                      Không tìm thấy đơn hàng nào trên Supabase
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL CHI TIẾT & CHỈNH SỬA */}
      {isDetailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-white sticky top-0">
              <h2 className="font-black text-xl uppercase tracking-tighter text-slate-800">
                {isAddingNew ? 'Tạo đơn Cloud' : isEditMode ? 'Cập nhật Cloud' : 'Chi tiết đơn'}
              </h2>
              <button onClick={() => {setIsDetailModal(false); setIsAddingNew(false);}} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"><X size={20}/></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {isEditMode ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Tên khách hàng</label>
                    <input className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:bg-white focus:ring-2 ring-blue-50" 
                           value={formData.full_name} onChange={(e)=>setFormData({...formData, full_name: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Điện thoại</label>
                    <input className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:bg-white focus:ring-2 ring-blue-50" 
                           value={formData.phone} onChange={(e)=>setFormData({...formData, phone: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Trạng thái đơn</label>
                    <select className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none"
                            value={formData.order_status} onChange={(e)=>setFormData({...formData, order_status: parseInt(e.target.value)})}>
                      {Object.entries(statusConfig).map(([val, cfg]) => (
                        <option key={val} value={val}>{cfg.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Thành tiền (₫)</label>
                    <input type="number" className="w-full p-4 bg-slate-50 border-none rounded-2xl font-black text-sm outline-none" 
                           value={formData.final_amount} onChange={(e)=>setFormData({...formData, final_amount: e.target.value})} />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Địa chỉ giao hàng</label>
                    <textarea className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none h-24 resize-none" 
                           value={formData.address} onChange={(e)=>setFormData({...formData, address: e.target.value})} />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Ghi chú quản trị</label>
                    <input className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none" 
                           value={formData.notetext} onChange={(e)=>setFormData({...formData, notetext: e.target.value})} />
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="bg-slate-900 p-8 rounded-[30px] text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                    <div className="flex justify-between items-start relative z-10">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-4 italic tracking-widest">Customer Profile</p>
                        <h4 className="text-3xl font-black uppercase italic tracking-tighter">{selectedOrder.full_name}</h4>
                        <p className="text-blue-400 font-bold mt-1 text-lg">{selectedOrder.phone}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-2 italic tracking-widest">Status</p>
                        <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 text-[11px] font-black uppercase tracking-widest">
                          {statusConfig[selectedOrder.order_status]?.label}
                        </div>
                      </div>
                    </div>
                    <p className="mt-8 text-sm text-slate-300 bg-white/5 p-5 rounded-2xl border border-white/10 italic leading-relaxed">
                      <span className="text-white font-bold block mb-1 uppercase text-[10px] not-italic">Shipping Address:</span>
                      {selectedOrder.address}
                    </p>
                    {selectedOrder.notetext && (
                      <div className="mt-4 flex items-center gap-2 text-amber-400 text-[10px] font-black uppercase bg-amber-400/10 p-3 rounded-xl border border-amber-400/20">
                         <AlertCircle size={14}/> Note: {selectedOrder.notetext}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2 ml-2 tracking-widest"><Package size={14}/> Line Items ({selectedOrder.order_items?.length || 0})</p>
                    <div className="space-y-3">
                      {selectedOrder.order_items?.map((item, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-[24px] border border-slate-100 hover:bg-white hover:shadow-sm transition-all">
                          <div className="w-14 h-14 bg-white rounded-xl flex-shrink-0 border border-slate-100 p-2">
                            <img src={item.image_main} className="w-full h-full object-contain" alt="prod" />
                          </div>
                          <div className="flex-1">
                            <p className="font-black text-slate-800 text-xs uppercase tracking-tight">{item.product_name}</p>
                            <p className="text-[10px] text-slate-400 font-bold mt-0.5">Qty: {item.quantity} × {Number(item.price).toLocaleString()}₫</p>
                          </div>
                          <p className="font-black italic text-sm text-slate-900">{(item.quantity * item.price).toLocaleString()}₫</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-8 bg-slate-50 flex justify-between items-center border-t border-slate-100">
              {isEditMode ? (
                <>
                  <button onClick={() => {setIsEditMode(false); setIsAddingNew(false);}} className="text-slate-400 hover:text-slate-900 transition-colors font-black text-[10px] uppercase tracking-widest">Discard</button>
                  <button onClick={handleSaveOrder} className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase shadow-lg flex items-center gap-2 transition-transform active:scale-95">
                    <Save size={16}/> Sync to Supabase
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => handleDeleteOrder(selectedOrder.id)} className="text-red-400 hover:text-red-600 transition-colors font-black text-[10px] uppercase flex items-center gap-2 tracking-widest">
                    <Trash2 size={16}/> Delete Order
                  </button>
                  <button onClick={() => handleOpenEdit(selectedOrder)} className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase shadow-md transition-transform active:scale-95">
                    Edit Details
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #F8FAFC; }
      `}</style>
    </div>
  );
};
  
export default OrderAdmin;