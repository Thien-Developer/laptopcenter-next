'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart, ShieldCheck, Truck, Settings, Cpu,
  Monitor, HardDrive, Weight, ArrowLeft,
  CreditCard, Zap, Layers, Heart, X
} from 'lucide-react';

// ==========================================
// COMPONENT: LOGIN MODAL (LAPTOPCENTER STYLE)
// ==========================================
const LoginModal = ({ isOpen, onClose, router }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      <div className="relative bg-white w-full max-w-md rounded-[2.5rem] p-8 md:p-10 shadow-2xl animate-in zoom-in-95 duration-300 text-center">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="mb-6">
          <h2 className="text-3xl font-black text-red-600 tracking-tighter uppercase italic">
            Laptop<span className="text-slate-900">Center</span>
          </h2>
          <div className="mt-4 flex justify-center">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center animate-bounce">
               <Heart size={40} className="text-red-600" fill="currentColor" />
            </div>
          </div>
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-3 uppercase tracking-tight">Thành viên LaptopCenter</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-8 font-medium px-4">
          Vui lòng đăng nhập tài khoản LaptopCenter để xem ưu đãi độc quyền và thanh toán nhanh chóng hơn.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => router.push('/register')}
            className="py-4 rounded-2xl border-2 border-red-600 text-red-600 font-black text-xs uppercase tracking-widest hover:bg-red-50 transition-all active:scale-95"
          >
            Đăng ký
          </button>
          <button
            onClick={() => router.push('/login')}
            className="py-4 rounded-2xl bg-red-600 text-white font-black text-xs uppercase tracking-widest hover:bg-red-700 shadow-lg shadow-red-100 transition-all active:scale-95"
          >
            Đăng nhập
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] hover:text-slate-600 transition-colors"
        >
          Tiếp tục xem với tư cách khách
        </button>
      </div>
    </div>
  );
};

// ==========================================
// MAIN COMPONENT: PRODUCT DETAIL (client, nhận product đã fetch sẵn từ Server Component)
// ==========================================
const ProductDetailClient = ({ product }) => {
  const router = useRouter();
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const basePrice = Number(product?.price) || 0;

  // ==========================================
  // HÀM ĐỒNG BỘ GIỎ HÀNG (QUAN TRỌNG)
  // ==========================================
  const syncCartToHeader = (item) => {
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');

    const itemToSave = {
      ...item,
      image_main: item.image_main || "",
      display_image: item.display_image || item.image_url,
      price: item.price
    };

    const itemIndex = existingCart.findIndex(cartItem => cartItem.id === item.id);

    if (itemIndex > -1) {
      existingCart[itemIndex].quantity = (existingCart[itemIndex].quantity || 1) + 1;
      existingCart[itemIndex].image_main = itemToSave.image_main;
      existingCart[itemIndex].display_image = itemToSave.display_image;
    } else {
      existingCart.push({ ...itemToSave, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(existingCart));
    window.dispatchEvent(new Event('cartUpdate'));
  };

  const handleBuyNow = () => {
    const user = typeof window !== 'undefined' ? localStorage.getItem('user') : null;

    if (!user) {
      setShowLoginModal(true);
      return;
    }

    const buyNowData = {
      ...product,
      price: basePrice,
      image_main: product.image_main,
      display_image: product.display_image,
      quantity: 1
    };

    syncCartToHeader(buyNowData);
    sessionStorage.setItem('buyNowItem', JSON.stringify(buyNowData));
    router.push('/checkout');
  };

  return (
    <div className="bg-[#fcfcfd] min-h-screen pb-20 font-sans text-slate-900 antialiased">
      {/* Breadcrumb & Navigation */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-6">
        <button onClick={() => router.back()} className="group flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors font-bold text-xs uppercase tracking-widest">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Quay lại
        </button>
      </div>

      <main className="max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">

          {/* CỘT TRÁI: HÌNH ẢNH */}
          <div className="lg:col-span-7 xl:col-span-7">
            <div className="sticky top-10 space-y-4">
              <div className="relative aspect-square md:aspect-[4/3] bg-white border border-slate-100 rounded-[2.5rem] p-8 md:p-12 flex items-center justify-center overflow-hidden shadow-sm">
                <img
                  src={product.display_image}
                  alt={product.name}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-700 ease-out"
                  onError={(e) => { e.target.src = '/no-image.png'; }}
                />
                {product.is_featured === 1 && (
                  <span className="absolute top-6 left-6 bg-red-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-200">
                    Hot Pick
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: THÔNG TIN VÀ GIÁ */}
          <div className="lg:col-span-5 xl:col-span-5" id="price-section">
            <div className="flex flex-col h-full">
              <div className="space-y-6">
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider">{product.brand || 'Premium'}</span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-md text-[10px] font-bold uppercase tracking-wider">{product.category_name}</span>
                </div>

                <h1 className="text-3xl md:text-4xl xl:text-5xl font-black text-slate-900 leading-tight tracking-tight uppercase">
                  {product.name}
                </h1>

                <div className="p-6 md:p-8 bg-white border border-slate-100 rounded-[2rem] shadow-sm space-y-2">
                  <div className="flex items-baseline gap-4 flex-wrap">
                    <span className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">
                      {basePrice.toLocaleString()}<span className="text-2xl ml-1">₫</span>
                    </span>
                    {(Number(product.old_price) > basePrice) && (
                      <span className="text-lg md:text-xl text-slate-300 line-through font-medium italic">
                        {Number(product.old_price).toLocaleString()}₫
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 px-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${product.stock_quantity > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                  <span className={`text-sm font-bold uppercase tracking-widest ${product.stock_quantity > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {product.stock_quantity > 0 ? `Trong kho còn ${product.stock_quantity} máy` : "Hết hàng"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <Truck size={20} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase leading-tight">Miễn phí<br/>Vận chuyển</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <ShieldCheck size={20} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase leading-tight">Bảo hành<br/>24 tháng</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button
                    disabled={product.stock_quantity <= 0}
                    onClick={() => {
                        const user = localStorage.getItem('user');
                        if(!user) {
                          setShowLoginModal(true);
                        } else {
                          const itemToAdd = {
                            ...product,
                            price: basePrice,
                            image_main: product.image_main,
                            display_image: product.display_image
                          };
                          syncCartToHeader(itemToAdd);
                          alert("Đã thêm vào giỏ hàng thành công!");
                        }
                    }}
                    className="flex-1 group relative flex items-center justify-center gap-3 bg-slate-900 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-[0.15em] transition-all hover:bg-black active:scale-[0.98] disabled:opacity-40"
                  >
                    <ShoppingCart size={20} /> Thêm giỏ hàng
                  </button>
                  <button
                    disabled={product.stock_quantity <= 0}
                    onClick={handleBuyNow}
                    className="flex-1 bg-red-600 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-[0.15em] transition-all hover:bg-red-700 hover:shadow-xl hover:shadow-red-100 active:scale-[0.98] disabled:opacity-40"
                  >
                    Mua ngay
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* THÔNG SỐ KỸ THUẬT */}
        <div className="mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 border-t border-slate-100 pt-20">
          <div className="lg:col-span-8 space-y-16">
            <section>
              <h2 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-4 uppercase tracking-tighter">
                <Settings size={28} className="text-red-600" /> Cấu hình chi tiết
              </h2>

              <div className="bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-sm divide-y divide-slate-50">
                <SpecGroup title="Vi xử lý & Hiệu năng">
                  <SpecRow label="CPU" value={product.cpu} detail={product.cpu_detail} icon={<Cpu size={18}/>} />
                  <SpecRow label="Đồ họa (GPU)" value={product.vga} detail={product.vga_detail} icon={<Zap size={18}/>} />
                </SpecGroup>

                <SpecGroup title="Lưu trữ & Đa nhiệm">
                  <SpecRow label="Bộ nhớ RAM" value={product.ram} detail={product.ram_detail} icon={<Layers size={18}/>} />
                  <SpecRow label="Ổ cứng (SSD/HDD)" value={product.storage} detail={product.storage_detail} icon={<HardDrive size={18}/>} />
                </SpecGroup>

                <SpecGroup title="Thông số khác">
                  <SpecRow label="Màn hình" value={product.screen} detail={product.screen_detail} icon={<Monitor size={18}/>} />
                  <SpecRow label="Trọng lượng" value={product.weight_size} icon={<Weight size={18}/>} />
                </SpecGroup>
              </div>
            </section>
          </div>

          {/* SIDEBAR VOUCHER */}
          <aside className="lg:col-span-4">
            <div className="sticky top-10 space-y-8">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                <CreditCard size={28} className="text-red-600" /> Đặc quyền mua hàng
              </h2>

              <div className="flex flex-col gap-4">
                <VoucherCard
                    code="LAPTOP2026"
                    title="Summer Sale"
                    desc="Giảm trực tiếp 500.000₫ — nhập mã này ở bước thanh toán."
                />
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* LOGIN POPUP */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        router={router}
      />
    </div>
  );
};

// ==========================================
// SUB-COMPONENTS
// ==========================================
const SpecGroup = ({ title, children }) => (
  <div className="flex flex-col">
    <div className="bg-slate-50/50 px-8 py-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
      {title}
    </div>
    {children}
  </div>
);

const SpecRow = ({ label, value, detail, icon }) => (
  <div className="group flex flex-col md:flex-row md:items-center py-6 px-8 hover:bg-slate-50/80 transition-colors">
    <div className="md:w-1/3 flex items-center gap-4 mb-2 md:mb-0">
      <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center text-slate-400 group-hover:text-red-600 group-hover:border-red-100 transition-all">
        {icon}
      </div>
      <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{label}</span>
    </div>
    <div className="md:w-2/3 md:pl-8">
      <div className="text-sm font-bold text-slate-800 leading-tight">{value || 'Theo tiêu chuẩn'}</div>
      {detail && <div className="text-[11px] font-medium text-slate-400 mt-1 italic">{detail}</div>}
    </div>
  </div>
);

const VoucherCard = ({ code, title, desc }) => (
  <div className="p-6 rounded-[2rem] border-2 border-slate-100 bg-white relative overflow-hidden">
    <div className="flex justify-between items-start mb-4 relative z-10">
      <span className="px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest bg-red-50 text-red-600">
        {title}
      </span>
    </div>
    <h4 className="text-2xl font-black text-slate-900 mb-1 tracking-tighter uppercase relative z-10">{code}</h4>
    <p className="text-xs font-medium text-slate-400 leading-relaxed relative z-10">{desc}</p>
  </div>
);

export default ProductDetailClient;
