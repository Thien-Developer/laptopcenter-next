'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
  MapPin, ShoppingBag, CheckCircle, ArrowLeft, 
  User, Phone, Mail, Loader2, ShieldCheck, 
  CreditCard, FileText
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);
  
  const [cartItems, setCartItems] = useState([]);
  const [formData, setFormData] = useState({
    user_id: null, 
    full_name: '', 
    phone: '', 
    email: '', 
    address: '', 
    note: '', 
    payment_method: 'COD'
  });

  useEffect(() => {
    setMounted(true);
    const initData = async () => {
      // 1. Lấy dữ liệu giỏ hàng hoặc mua ngay
      const buyNowItem = JSON.parse(sessionStorage.getItem('buyNowItem') || 'null');
      const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartItems(buyNowItem ? (Array.isArray(buyNowItem) ? buyNowItem : [buyNowItem]) : savedCart);

      // 2. Lấy thông tin user từ localStorage và Supabase
      const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
      if (storedUser?.id) {
        try {
          const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', storedUser.id)
            .single();
          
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
        } catch (err) {
          console.error("Lấy thông tin User thất bại:", err);
        }
      }
      setFetchingUser(false);
    };
    initData();
  }, []);

  const subtotal = cartItems.reduce((sum, i) => sum + (Number(i.price) * (i.quantity || 1)), 0);

  // HÀM XỬ LÝ ĐẶT HÀNG CHÍNH
  const handleCheckout = async () => {
    if (!formData.full_name || !formData.phone || !formData.address) {
      alert("Vui lòng điền đầy đủ thông tin giao hàng!");
      return;
    }

    setLoading(true);
    try {
      const now = new Date().toISOString(); 

      // BƯỚC 1: Lưu đơn hàng vào bảng 'orders'
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          user_id: formData.user_id,
          full_name: formData.full_name,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          note: formData.note,
          total_amount: subtotal,
          discount_amount: 0,
          final_amount: subtotal,
          payment_method: formData.payment_method,
          payment_status: 0, 
          order_status: 0,   
          created_at: now,
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // BƯỚC 2: Lưu danh sách sản phẩm vào bảng 'order_items'
      const orderItemsData = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity || 1,
        price: Number(item.price),
        image_url: item.image_url || item.image
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsData);

      if (itemsError) throw itemsError;

      // BƯỚC 3: Xóa giỏ hàng và chuyển trạng thái thành công
      localStorage.removeItem('cart');
      sessionStorage.removeItem('buyNowItem');
      window.dispatchEvent(new Event('cartUpdate'));
      setIsSuccess(true);
      
    } catch (err) {
      console.error("Lỗi đặt hàng:", err.message);
      alert("Không thể lưu đơn hàng. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || fetchingUser) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-red-600" size={32} />
    </div>
  );

  if (cartItems.length === 0 && !isSuccess) return <EmptyUI router={router} />;
  if (isSuccess) return <SuccessUI router={router} />;

  return (
    <div className="bg-[#fcfcfc] min-h-screen text-slate-900 font-vietnam antialiased">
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
          <div className="lg:col-span-7 space-y-10">
            <section>
              <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 uppercase">Thanh toán<span className="text-red-600">.</span></h1>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputBox label="Họ và tên" icon={<User size={14}/>} value={formData.full_name} onChange={v => setFormData({...formData, full_name: v})} placeholder="Ví dụ: Nguyễn Văn A" />
                <InputBox label="Số điện thoại" icon={<Phone size={14}/>} value={formData.phone} onChange={v => setFormData({...formData, phone: v})} placeholder="09xxxxxxx" />
                <div className="md:col-span-2">
                  <InputBox label="Địa chỉ Email" icon={<Mail size={14}/>} value={formData.email} onChange={v => setFormData({...formData, email: v})} placeholder="email@example.com" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <MapPin size={14} className="text-red-500"/> Địa chỉ nhận hàng
                  </label>
                  <textarea 
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="Số nhà, tên đường, phường/xã..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-red-600 focus:bg-white transition-all text-sm font-medium min-h-[100px] resize-none"
                  />
                </div>
              </div>
            </section>

            <section className="pt-8 border-t border-slate-100">
               <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                  <CreditCard size={16} className="text-red-600" /> Phương thức thanh toán
               </h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <PaymentOption active={formData.payment_method === 'COD'} title="Thanh toán khi nhận hàng" desc="COD" onClick={() => setFormData({...formData, payment_method: 'COD'})} />
                  <PaymentOption active={formData.payment_method === 'BANK'} title="Chuyển khoản ngân hàng" desc="BANK TRANSFER" onClick={() => setFormData({...formData, payment_method: 'BANK'})} />
               </div>
            </section>
          </div>

          <div className="lg:col-span-5 sticky top-24">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl">
              <h2 className="text-lg font-bold mb-8 flex justify-between items-center border-b border-white/10 pb-4">
                <span>Giỏ hàng</span>
                <span className="text-sm bg-white/10 px-3 py-1 rounded-full">{cartItems.length} SP</span>
              </h2>

              <div className="space-y-4 mb-8 max-h-[280px] overflow-y-auto custom-scrollbar">
                {cartItems.map((item, index) => (
                  <div key={index} className="flex gap-4 items-center">
                    <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center p-1 shrink-0">
                      <img src={item.image_url || item.image} alt="" className="max-w-full max-h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate text-slate-200">{item.name}</p>
                      <p className="text-[11px] text-red-500 font-bold mt-1">
                        {Number(item.price).toLocaleString()}₫ x{item.quantity || 1}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                <span className="text-xs font-bold uppercase text-slate-500">Tổng cộng</span>
                <span className="text-3xl font-bold text-red-500 tracking-tighter italic">
                  {subtotal.toLocaleString()}₫
                </span>
              </div>

              <button 
                onClick={handleCheckout}
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-5 rounded-2xl font-bold uppercase text-xs tracking-[0.2em] transition-all mt-8 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : "XÁC NHẬN ĐẶT HÀNG"}
              </button>
            </div>
          </div>
        </div>
      </main>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .font-vietnam { font-family: 'Inter', sans-serif; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
}

// Sub-components
function InputBox({ label, icon, value, onChange, placeholder }) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 ml-1">
        {icon} {label}
      </label>
      <input 
        type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-red-600 focus:bg-white transition-all text-sm"
      />
    </div>
  );
}

function PaymentOption({ active, onClick, title, desc }) {
  return (
    <div 
      onClick={onClick}
      className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${active ? 'border-red-600 bg-red-50/30' : 'border-slate-100 bg-white'}`}
    >
      <div>
        <h4 className={`text-xs font-bold ${active ? 'text-red-600' : 'text-slate-600'}`}>{title}</h4>
        <p className="text-[10px] text-slate-400 uppercase mt-1">{desc}</p>
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${active ? 'border-red-600' : 'border-slate-200'}`}>
        {active && <div className="w-2.5 h-2.5 bg-red-600 rounded-full" />}
      </div>
    </div>
  );
}

function EmptyUI({ router }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
      <ShoppingBag size={64} className="text-slate-100 mb-6" />
      <h2 className="text-xl font-bold uppercase text-slate-800">Giỏ hàng trống</h2>
      <button onClick={() => router.push('/')} className="mt-8 bg-slate-900 text-white px-10 py-4 rounded-xl font-bold text-xs">TRỞ VỀ CỬA HÀNG</button>
    </div>
  );
}

function SuccessUI({ router }) {
  useEffect(() => {
    const timer = setTimeout(() => router.push('/'), 2500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-center p-6 font-vietnam">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-red-500/10 rounded-full scale-150 animate-pulse"></div>
        <div className="relative w-24 h-24 bg-red-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl animate-bounce">
          <CheckCircle size={48} className="text-white" />
        </div>
      </div>
      <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-3 uppercase italic">Đặt hàng thành công!</h1>
      <p className="text-slate-400 max-w-md mx-auto font-medium">Đang đưa bạn quay lại trang chủ...</p>
    </div>
  );
}