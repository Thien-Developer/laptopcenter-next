'use client';

import { handleImageError, FALLBACK_IMAGE } from '@/lib/imageFallback';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import {
  MapPin, ShoppingBag, CheckCircle, ArrowLeft,
  User, Phone, Mail, Loader2, ShieldCheck,
  CreditCard, Tag, X, AlertCircle
} from 'lucide-react';

// URL gốc của Supabase Storage
const STORAGE_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/products/`;

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);
  
  const [cartItems, setCartItems] = useState([]);
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null); // { code, discountAmount, finalAmount, description }
  const [voucherError, setVoucherError] = useState('');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [formData, setFormData] = useState({
    user_id: null, 
    full_name: '', 
    phone: '', 
    email: '', 
    address: '', 
    note: '', 
    payment_method: 'COD'
  });

  // Hàm bổ trợ hiển thị ảnh trên giao diện hiện tại
  const getDisplayImageUrl = (item) => {
    const path = item.display_image || item.image_main || item.image_url || item.image;
    if (!path) return FALLBACK_IMAGE;
    if (path.startsWith('http')) return path;
    return `${STORAGE_URL}${path.replace(/^\/+/, '')}`;
  };

  useEffect(() => {
    setMounted(true);
    const initData = async () => {
      const buyNowItem = JSON.parse(sessionStorage.getItem('buyNowItem') || 'null');
      const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
      const items = buyNowItem ? (Array.isArray(buyNowItem) ? buyNowItem : [buyNowItem]) : savedCart;
      
      setCartItems(items);
      const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
      if (storedUser?.id) {
        try {
          const { data: userData } = await axios.get(`/api/users/${storedUser.id}`);
          if (userData) {
            setFormData(prev => ({
              ...prev,
              user_id: storedUser.id,
              full_name: userData.name || '',
              phone: userData.phone || '',
              email: userData.email || '',
              address: userData.address || '',
            }));
          }
        } catch (err) { console.error("Lấy thông tin User thất bại:", err); }
      }
      setFetchingUser(false);
    };
    initData();
  }, []);

  const subtotal = cartItems.reduce((sum, i) => sum + (Number(i.price) * (i.quantity || 1)), 0);
  const discountAmount = appliedVoucher ? Math.min(appliedVoucher.discountAmount, subtotal) : 0;
  const total = Math.max(0, subtotal - discountAmount);

  const handleApplyVoucher = async () => {
    if (!voucherInput.trim()) return;
    setVoucherLoading(true);
    setVoucherError('');
    try {
      const { data } = await axios.post('/api/vouchers/validate', {
        code: voucherInput.trim(),
        subtotal,
      });
      setAppliedVoucher(data);
    } catch (err) {
      setAppliedVoucher(null);
      setVoucherError(err.response?.data?.message || 'Không thể áp dụng mã giảm giá.');
    } finally {
      setVoucherLoading(false);
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherInput('');
    setVoucherError('');
  };

  const handleCheckout = async () => {
    if (!formData.full_name || !formData.phone || !formData.address) {
      alert("Vui lòng điền đầy đủ thông tin giao hàng!");
      return;
    }

    setLoading(true);
    try {
      const items = cartItems.map((item) => ({
        product_id: parseInt(item.id),
        quantity: parseInt(item.quantity || 1),
      }));

      await axios.post('/api/orders', {
        full_name: formData.full_name,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
        notetext: formData.note,
        payment_method: formData.payment_method,
        voucher_code: appliedVoucher?.code || undefined,
        items,
      });

      // Xóa dữ liệu tạm và chuyển trang thành công
      localStorage.removeItem('cart');
      sessionStorage.removeItem('buyNowItem');
      window.dispatchEvent(new Event('cartUpdate'));
      setIsSuccess(true);

    } catch (err) {
      console.error("🚨 Lỗi đặt hàng:", err);
      const message = err.response?.data?.error || err.response?.data?.message || err.message;
      alert("Đặt hàng thất bại: " + message);
    } finally {
      setLoading(false);
    }
  };

  // Các điều kiện render (Loading, Empty, Success)
  if (!mounted || fetchingUser) return <div className="min-h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-brand-600" size={32} /></div>;
  if (cartItems.length === 0 && !isSuccess) return <EmptyUI router={router} />;
  if (isSuccess) return <SuccessUI router={router} />;

  return (
    <div className="bg-[#fcfcfc] min-h-screen text-slate-900 font-sans antialiased">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex justify-between items-center">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-400 hover:text-black transition-colors">
            <ArrowLeft size={16} /> Quay lại
          </button>
          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span className="text-[10px] font-bold uppercase text-emerald-600">Thanh toán bảo mật</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* CỘT TRÁI: THÔNG TIN KHÁCH HÀNG */}
          <div className="lg:col-span-7 space-y-10">
            <section>
              <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase italic mb-8">Thanh toán<span className="text-brand-600">.</span></h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputBox label="Họ và tên" icon={<User size={14}/>} value={formData.full_name} onChange={v => setFormData({...formData, full_name: v})} placeholder="Nguyễn Văn A" />
                <InputBox label="Số điện thoại" icon={<Phone size={14}/>} value={formData.phone} onChange={v => setFormData({...formData, phone: v})} placeholder="09xxxxxxx" />
                <div className="md:col-span-2">
                  <InputBox label="Địa chỉ Email" icon={<Mail size={14}/>} value={formData.email} onChange={v => setFormData({...formData, email: v})} placeholder="email@example.com" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 ml-1">
                    <MapPin size={14} className="text-brand-500"/> Địa chỉ nhận hàng
                  </label>
                  <textarea 
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="Số nhà, tên đường, phường/xã..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-600 focus:bg-white transition-all text-sm font-bold min-h-[100px] resize-none"
                  />
                </div>
              </div>
            </section>
            
            <section className="pt-8 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                  <CreditCard size={16} className="text-brand-600" /> Phương thức thanh toán
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <PaymentOption active={formData.payment_method === 'COD'} title="Thanh toán khi nhận hàng" desc="COD" onClick={() => setFormData({...formData, payment_method: 'COD'})} />
                  <PaymentOption active={formData.payment_method === 'BANK'} title="Chuyển khoản ngân hàng" desc="BANK TRANSFER" onClick={() => setFormData({...formData, payment_method: 'BANK'})} />
                </div>
            </section>
          </div>

          {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl">
              <h2 className="text-lg font-bold mb-8 flex justify-between items-center border-b border-white/10 pb-4">
                <span>Giỏ hàng</span>
                <span className="text-sm bg-white/10 px-3 py-1 rounded-full">{cartItems.length} SP</span>
              </h2>
              <div className="space-y-4 mb-8 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {cartItems.map((item, index) => (
                  <div key={index} className="flex gap-4 items-center bg-white/5 p-3 rounded-2xl">
                    <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center p-1 shrink-0 overflow-hidden">
                      <img 
                        src={getDisplayImageUrl(item)} 
                        alt={item.name} 
                        className="w-full h-full object-contain" 
                        onError={handleImageError}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate text-slate-200 uppercase">{item.name}</p>
                      <p className="text-[11px] text-brand-500 font-black mt-1">
                        {Number(item.price).toLocaleString()}₫ <span className="text-slate-500">x{item.quantity || 1}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* MÃ GIẢM GIÁ */}
              <div className="mb-6">
                {appliedVoucher ? (
                  <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Tag size={16} className="text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-black text-emerald-400 uppercase truncate">{appliedVoucher.code}</p>
                        <p className="text-[10px] text-slate-400 truncate">{appliedVoucher.description}</p>
                      </div>
                    </div>
                    <button onClick={handleRemoveVoucher} className="p-1.5 text-slate-400 hover:text-white transition-colors shrink-0" aria-label="Bỏ mã">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleApplyVoucher(); }}
                      placeholder="Nhập mã giảm giá..."
                      className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white placeholder:text-slate-500 outline-none focus:border-brand-500 transition-all uppercase"
                    />
                    <button
                      onClick={handleApplyVoucher}
                      disabled={voucherLoading || !voucherInput.trim()}
                      className="bg-white/10 hover:bg-white/20 text-white px-5 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-40 shrink-0"
                    >
                      {voucherLoading ? <Loader2 size={16} className="animate-spin" /> : 'Áp dụng'}
                    </button>
                  </div>
                )}
                {voucherError && (
                  <p className="text-brand-400 text-[11px] font-bold mt-2 flex items-center gap-1.5">
                    <AlertCircle size={12} /> {voucherError}
                  </p>
                )}
              </div>

              <div className="pt-6 border-t border-white/10 space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400 font-medium">Tạm tính</span>
                  <span className="text-slate-200 font-bold">{subtotal.toLocaleString()}₫</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-emerald-400 font-medium">Giảm giá</span>
                    <span className="text-emerald-400 font-bold">-{discountAmount.toLocaleString()}₫</span>
                  </div>
                )}
                <div className="flex justify-between items-end pt-2">
                  <span className="text-xs font-bold uppercase text-slate-500">Tổng cộng</span>
                  <span className="text-3xl font-black text-brand-500 tracking-tighter italic">
                    {total.toLocaleString()}₫
                  </span>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all mt-8 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : "XÁC NHẬN ĐẶT HÀNG"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// --- Components bổ trợ ---
function InputBox({ label, icon, value, onChange, placeholder }) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 ml-1">
        {icon} {label}
      </label>
      <input 
        type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-600 focus:bg-white transition-all text-sm font-bold"
      />
    </div>
  );
}

function PaymentOption({ active, onClick, title, desc }) {
  return (
    <div onClick={onClick} className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${active ? 'border-brand-600 bg-brand-50/30' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
      <div>
        <h4 className={`text-xs font-black uppercase ${active ? 'text-brand-600' : 'text-slate-600'}`}>{title}</h4>
        <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-tight">{desc}</p>
      </div>
      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${active ? 'border-brand-600' : 'border-slate-200'}`}>
        {active && <div className="w-3 h-3 bg-brand-600 rounded-full" />}
      </div>
    </div>
  );
}

function EmptyUI({ router }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
      <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
        <ShoppingBag size={40} className="text-slate-200" />
      </div>
      <h2 className="text-xl font-black uppercase text-slate-800 tracking-tighter">Giỏ hàng đang trống</h2>
      <button onClick={() => router.push('/')} className="mt-8 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-[10px] tracking-widest">QUAY LẠI CỬA HÀNG</button>
    </div>
  );
}

function SuccessUI({ router }) {
  useEffect(() => {
    const timer = setTimeout(() => router.push('/'), 3000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-center p-6">
      <div className="relative mb-12">
        <div className="absolute inset-0 bg-brand-500/20 rounded-full scale-[2] animate-ping"></div>
        <div className="relative w-32 h-32 bg-brand-600 rounded-[3rem] flex items-center justify-center shadow-2xl shadow-brand-500/40">
          <CheckCircle size={60} className="text-white" />
        </div>
      </div>
      <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-4 uppercase italic">Đặt hàng thành công!</h1>
      <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">Đang đưa bạn quay lại trang chủ...</p>
    </div>
  );
}