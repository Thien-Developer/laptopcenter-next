'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Trash2, Plus, Minus, ArrowRight, ShoppingCart, 
  ChevronLeft, ShieldCheck, Truck, RefreshCcw 
} from 'lucide-react';

export default function CartPage() {
  const [cart, setCart] = useState([]);
  const [mounted, setMounted] = useState(false);

  const LOCAL_IMAGE_BASE = "/uploads/";

  useEffect(() => {
    setMounted(true);
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);
    sessionStorage.removeItem('buyNowItem');
  }, []);

  const getImageUrl = (item) => {
    const rawImage = item.image_url || item.image_main || item.image;
    if (!rawImage) return '/no-image.png';
    if (rawImage.startsWith('http')) return rawImage;
    return `${LOCAL_IMAGE_BASE}${rawImage}`;
  };

  const updateQuantity = (id, delta) => {
    const newCart = cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    });
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cartUpdate'));
  };

  const removeItem = (id) => {
    if (confirm('Xác nhận xóa sản phẩm này?')) {
      const newCart = cart.filter(item => item.id !== id);
      setCart(newCart);
      localStorage.setItem('cart', JSON.stringify(newCart));
      window.dispatchEvent(new Event('cartUpdate'));
    }
  };

  const totalPrice = cart.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#fcfcfd] py-10 md:py-16 px-4 sm:px-6 lg:px-8 font-vietnam antialiased">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section - ĐÃ SỬA LỖI FONT */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 border-b border-slate-100 pb-8">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight leading-none">
              GIỎ HÀNG<span className="text-red-600">.</span>
            </h1>
            <p className="mt-2 text-slate-400 font-medium text-sm tracking-normal">
              Kiểm tra lại các sản phẩm trước khi tiến hành thanh toán
            </p>
          </div>
          <div className="bg-slate-900 text-white px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-lg shadow-slate-200">
            <ShoppingCart size={14} /> {cart.length} Sản phẩm
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-12 md:p-24 text-center border border-slate-100 flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-6">
              <ShoppingCart size={40} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase">Giỏ hàng đang trống</h2>
            <Link href="/products" className="group flex items-center gap-2 bg-red-600 text-white px-8 py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-black transition-all">
              <ChevronLeft size={16} /> Quay lại cửa hàng
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Cột Trái: Danh sách sản phẩm */}
            <div className="lg:col-span-7 space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-4 group transition-all hover:shadow-sm">
                  <div className="w-20 h-20 md:w-28 md:h-28 bg-slate-50 rounded-xl p-2 shrink-0 overflow-hidden">
                    <img 
                      src={getImageUrl(item)} 
                      alt={item.name} 
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 text-sm md:text-base mb-1 truncate">
                      {item.name}
                    </h3>
                    <p className="text-red-600 font-bold text-base mb-3">
                      {Number(item.price).toLocaleString()}₫
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center bg-slate-100 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.id, -1)} className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-md transition-all text-slate-500"><Minus size={12} /></button>
                        <span className="w-8 text-center font-bold text-xs">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-md transition-all text-slate-500"><Plus size={12} /></button>
                      </div>
                      
                      <button onClick={() => removeItem(item.id)} className="text-slate-300 hover:text-red-600 transition-colors p-2">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-3 gap-4 pt-4">
                <Badge icon={<Truck size={14} />} label="Miễn phí ship" />
                <Badge icon={<ShieldCheck size={14} />} label="Bảo hành 12T" />
                <Badge icon={<RefreshCcw size={14} />} label="Đổi trả 7 ngày" />
              </div>
            </div>

            {/* Cột Phải: Tổng đơn hàng */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">
                  Chi tiết thanh toán
                </h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between text-sm font-medium text-slate-500">
                    <span>Tạm tính</span>
                    <span className="text-slate-900">{totalPrice.toLocaleString()}₫</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium text-slate-500">
                    <span>Giao hàng</span>
                    <span className="text-emerald-500 font-bold">Miễn phí</span>
                  </div>
                  <div className="h-px bg-slate-100 my-4" />
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-bold uppercase text-slate-400">Tổng tiền</span>
                    <span className="text-3xl font-bold text-slate-900 tracking-tighter">
                      {totalPrice.toLocaleString()}<span className="text-sm ml-1 text-red-600">₫</span>
                    </span>
                  </div>
                </div>
                
                <Link 
                  href="/checkout" 
                  className="group flex items-center justify-center gap-3 bg-red-600 text-white w-full py-5 rounded-2xl font-bold text-sm uppercase tracking-widest mt-8 hover:bg-black transition-all shadow-lg shadow-red-100"
                >
                  Thanh toán ngay <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="mt-8 flex items-center justify-center gap-4 opacity-30 grayscale scale-90">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-3" alt="visa" />
                  <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-5" alt="mastercard" />
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" className="h-4" alt="paypal" />
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
      
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .font-vietnam { 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
        }
        body { background-color: #fcfcfd; }
      `}</style>
    </div>
  );
}

function Badge({ icon, label }) {
  return (
    <div className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border border-slate-100 text-center">
      <div className="text-red-600">{icon}</div>
      <span className="text-[10px] font-bold uppercase text-slate-400">{label}</span>
    </div>
  );
}