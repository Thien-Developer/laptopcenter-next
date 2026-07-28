'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChevronRight, Laptop, Smartphone, Headphones,
  Watch, MousePointer2, Zap, ShieldCheck, Truck, RefreshCw,
  Star, ArrowUpRight, Cpu, Activity, HardDrive, Quote, Megaphone
} from 'lucide-react';

const PARTNER_BRANDS = ['Apple', 'Asus', 'Dell', 'HP', 'Lenovo', 'MSI', 'Acer', 'Samsung'];

const TESTIMONIALS = [
  {
    name: 'Minh Tuấn',
    role: 'Sinh viên CNTT',
    quote: 'Tư vấn nhiệt tình, máy giao đúng cấu hình mình đặt. Đóng gói cẩn thận, chạy êm ngay từ lúc mở hộp.',
  },
  {
    name: 'Thu Hà',
    role: 'Nhân viên thiết kế',
    quote: 'Đổi trả nhanh gọn khi mình cần nâng cấp RAM sau khi mua. Dịch vụ hậu mãi là điểm cộng lớn nhất.',
  },
  {
    name: 'Quốc Bảo',
    role: 'Streamer / Content Creator',
    quote: 'Máy gaming chạy mượt, giao hàng đúng hẹn trong 2 tiếng như cam kết. Chắc chắn quay lại lần sau.',
  },
];

export default function HomeClient({ initialProducts }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND' 
    }).format(price || 0);
  };

  return (
    <main className="bg-white min-h-screen font-sans antialiased text-slate-900 selection:bg-red-100 selection:text-red-600">
      
      {/* 1. PREMIUM HERO SECTION */}
      <section className="relative min-h-[600px] lg:h-[90vh] flex items-center overflow-hidden bg-slate-950 py-20 lg:py-0">
        {/* Background Elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.15),transparent_60%)]"></div>
          {/* Animated Glow */}
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-red-600/20 rounded-full blur-[120px] animate-pulse"></div>
        </div>

        <div className="container mx-auto px-[5%] relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="max-w-[900px]">
              <div className="flex items-center gap-3 mb-6 translate-y-4 animate-fade-in-up">
                <span className="h-[1px] w-8 bg-red-500"></span>
                <span className="text-red-500 font-bold tracking-[0.4em] text-[10px] md:text-xs uppercase">
                  The Future of Gaming
                </span>
              </div>

              <h1 className="text-[clamp(2.8rem,8vw,5.5rem)] font-black text-white leading-[1] tracking-tight mb-8 animate-fade-in-up [animation-delay:200ms]">
                VƯỢT MỌI <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-400">
                  GIỚI HẠN
                </span>
              </h1>

              <p className="text-slate-400 text-[clamp(1rem,1.5vw,1.2rem)] mb-12 max-w-xl leading-relaxed font-medium animate-fade-in-up [animation-delay:400ms]">
                Trang bị vi xử lý <span className="text-white">Intel Core Ultra 9</span> và đồ họa <span className="text-white">RTX 5090</span>.
                Định nghĩa lại tốc độ và sự mượt mà trong từng khung hình.
              </p>

              <div className="flex flex-wrap gap-5 animate-fade-in-up [animation-delay:600ms]">
                <Link
                  href="/products"
                  className="group relative overflow-hidden bg-red-600 text-white font-bold py-5 px-10 rounded-2xl transition-all duration-300 shadow-2xl shadow-red-600/30 hover:shadow-red-600/50 active:scale-95"
                >
                  <div className="relative z-10 flex items-center gap-2">
                    Khám phá ngay <ArrowUpRight size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                  <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300 opacity-10"></div>
                </Link>

                <button className="group bg-slate-900/50 backdrop-blur-xl border border-white/10 hover:border-red-500/50 text-white font-bold py-5 px-10 rounded-2xl transition-all active:scale-95">
                  Xem trả góp 0%
                </button>
              </div>

              {/* Specs Bar - nằm cùng cột text trên mobile/tablet */}
              <div className="hidden lg:flex gap-12 border-t border-white/5 pt-10 mt-16 animate-fade-in [animation-delay:800ms]">
                {[
                  { label: 'Processor', val: 'Core Ultra', icon: <Cpu size={16}/> },
                  { label: 'Graphics', val: 'RTX 50-Series', icon: <Activity size={16}/> },
                  { label: 'Display', val: '240Hz OLED', icon: <Laptop size={16}/> }
                ].map((spec, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="text-red-500">{spec.icon}</div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{spec.label}</p>
                      <p className="text-sm text-slate-200 font-bold">{spec.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ảnh minh hoạ bên phải */}
            <div className="relative hidden lg:block animate-fade-in [animation-delay:400ms]">
              <div className="absolute -inset-10 bg-red-600/20 rounded-full blur-[100px]"></div>
              <div className="relative aspect-[4/5] xl:aspect-square rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=1200"
                  alt="Laptop Gaming hiệu năng cao"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROMO BANNER */}
      <section className="bg-red-600">
        <div className="container mx-auto px-[5%] py-4 flex flex-wrap items-center justify-center gap-3 text-center">
          <Megaphone size={18} className="text-white shrink-0" />
          <p className="text-white text-xs md:text-sm font-bold uppercase tracking-widest">
            Ưu đãi tháng này — Giảm đến 3.000.000₫ khi mua kèm phụ kiện, freeship toàn quốc
          </p>
        </div>
      </section>

      {/* 3. TRUST BADGES - Modern Glass Card */}
      <div className="container mx-auto px-[5%] -mt-16 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100">
          {[
            { icon: <Truck />, title: "Giao Siêu Tốc", desc: "Nhận hàng trong 2h", color: "bg-blue-50 text-blue-600" },
            { icon: <ShieldCheck />, title: "Bảo Hành Vàng", desc: "Lỗi 1 đổi 1 tận nhà", color: "bg-emerald-50 text-emerald-600" },
            { icon: <RefreshCw />, title: "Đổi Trả 30 Ngày", desc: "Thủ tục cực đơn giản", color: "bg-orange-50 text-orange-600" },
            { icon: <Zap />, title: "Hỗ Trợ 24/7", desc: "Chuyên gia kỹ thuật", color: "bg-red-50 text-red-600" }
          ].map((item, index) => (
            <div key={index} className="flex items-center gap-5 p-8 border-r border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
              <div className={`p-4 rounded-2xl transition-transform group-hover:scale-110 duration-300 ${item.color}`}>
                {React.cloneElement(item.icon, { size: 24 })}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 leading-tight">{item.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. CATEGORY SELECTOR - Minimalist & Visual */}
      <section className="py-24">
        <div className="container mx-auto px-[5%] text-center">
          <h3 className="text-slate-400 font-bold tracking-[0.2em] text-[10px] uppercase mb-12">Danh mục yêu thích</h3>
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            {[
              { icon: <Laptop />, name: "Văn Phòng" },
              { icon: <Zap />, name: "Gaming" },
              { icon: <Smartphone />, name: "Macbook" },
              { icon: <MousePointer2 />, name: "Linh kiện" },
              { icon: <Headphones />, name: "Phụ kiện" },
              { icon: <Watch />, name: "Đồng hồ" }
            ].map((cat, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-[2rem] flex items-center justify-center group-hover:shadow-2xl group-hover:shadow-red-600/20 group-hover:-translate-y-2 transition-all duration-500 border border-slate-100 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative z-10 text-slate-400 group-hover:text-white transition-colors">
                    {React.cloneElement(cat.icon, { size: 32, strokeWidth: 1.5 })}
                  </div>
                </div>
                <p className="mt-4 text-[11px] font-black text-slate-400 group-hover:text-slate-900 uppercase tracking-tighter transition-colors">
                  {cat.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURED PRODUCTS - E-commerce Standard */}
      <section className="bg-slate-50/50 py-24 border-y border-slate-100">
        <div className="container mx-auto px-[5%]">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 mb-4">
                <Star size={14} className="fill-red-500 text-red-500" />
                <span className="text-red-600 font-black tracking-widest text-[10px] uppercase">Best Sellers</span>
              </div>
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-black text-slate-900 tracking-tighter leading-none mb-4">
                SẢN PHẨM <span className="text-red-600 italic">NỔI BẬT</span>
              </h2>
              <p className="text-slate-500 font-medium">Những siêu phẩm được cộng đồng game thủ săn đón nhất mùa này.</p>
            </div>
            <Link 
              href="/products"
              className="px-8 py-4 bg-white border border-slate-200 rounded-xl font-bold text-sm hover:border-red-500 transition-all flex items-center gap-2"
            >
              Xem tất cả <ChevronRight size={16} />
            </Link>
          </div>
          
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-8">
            {initialProducts.map(prod => (
              <Link 
                key={prod.id} 
                href={`/products/${prod.id}`}
                className="group bg-white rounded-[2.5rem] p-5 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 flex flex-col h-full border border-slate-100 hover:border-red-100"
              >
                <div className="aspect-[4/3] relative mb-6 overflow-hidden rounded-[2rem] bg-slate-50 flex items-center justify-center p-8 group-hover:bg-white transition-colors">
                  <img 
                    src={prod.display_image} 
                    className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110" 
                    alt={prod.name}
                  />
                  {/* Quick Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="bg-slate-900 text-white text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                      New Tech
                    </span>
                  </div>
                </div>
                
                <div className="px-2 flex flex-col flex-grow">
                  <h3 className="font-bold text-lg mb-2 line-clamp-2 min-h-[3.5rem] text-slate-800 leading-snug group-hover:text-red-600 transition-colors">
                    {prod.name}
                  </h3>

                  <div className="flex flex-col gap-1.5 mb-4 bg-slate-50/80 border border-slate-100 rounded-xl px-3 py-2.5">
                    <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
                      <Cpu size={13} className="text-slate-400 shrink-0" />
                      <span className="truncate">{prod.cpu || 'Đang cập nhật'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
                      <HardDrive size={13} className="text-slate-400 shrink-0" />
                      <span className="truncate">{prod.ram || '--'} / {prod.storage || '--'}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-5 border-t border-slate-50 flex items-center justify-between">
                    <div>
                      <p className="text-red-600 font-black text-2xl tracking-tighter">
                        {formatPrice(prod.price)}
                      </p>
                      <span className="text-[10px] text-slate-400 line-through font-bold">
                        {formatPrice(prod.price * 1.15)}
                      </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:translate-x-0 translate-x-4 transition-all duration-300">
                      <ChevronRight size={20} />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BRAND PARTNERS STRIP */}
      <section className="py-16 border-b border-slate-100">
        <div className="container mx-auto px-[5%]">
          <p className="text-center text-slate-400 font-bold tracking-[0.2em] text-[10px] uppercase mb-10">
            Thương hiệu chính hãng phân phối
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-6">
            {PARTNER_BRANDS.map((brand) => (
              <span
                key={brand}
                className="text-slate-300 hover:text-slate-900 transition-colors font-black text-lg md:text-xl tracking-tighter uppercase italic cursor-default"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="py-24 bg-slate-50/50 border-b border-slate-100">
        <div className="container mx-auto px-[5%]">
          <div className="text-center max-w-xl mx-auto mb-16">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Star size={14} className="fill-red-500 text-red-500" />
              <span className="text-red-600 font-black tracking-widest text-[10px] uppercase">Khách hàng nói gì</span>
            </div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-black text-slate-900 tracking-tighter leading-none">
              CẢM NHẬN TỪ <span className="text-red-600 italic">KHÁCH HÀNG</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col h-full">
                <Quote size={28} className="text-red-100 mb-4 shrink-0" fill="currentColor" />
                <p className="text-slate-600 text-sm leading-relaxed mb-6 flex-grow">{t.quote}</p>
                <div className="pt-4 border-t border-slate-50">
                  <p className="font-bold text-slate-900 text-sm">{t.name}</p>
                  <p className="text-slate-400 text-xs font-medium">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CTA CONSULTATION - Cinematic Look */}
      <section className="container mx-auto px-[5%] py-24">
        <div className="relative bg-slate-950 rounded-[4rem] p-[clamp(2.5rem,8vw,5rem)] overflow-hidden shadow-2xl">
          {/* Background visuals */}
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-red-600/20 to-transparent"></div>
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-red-600/20 rounded-full blur-[100px]"></div>
          
          <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
            <div className="text-center lg:text-left">
              <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-black text-white mb-6 leading-[1.1] tracking-tighter">
                BẠN ĐANG TÌM <br/> 
                <span className="text-red-500 italic">CẤU HÌNH TRONG MƠ?</span>
              </h2>
              <p className="text-slate-400 text-lg mb-12 font-medium">
                Để lại số điện thoại, chuyên gia của chúng tôi sẽ gọi lại tư vấn giải pháp tối ưu nhất cho ngân sách của bạn.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto lg:mx-0 p-2 bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10">
                <input 
                  type="tel" 
                  placeholder="Nhập số điện thoại..." 
                  className="bg-transparent text-white px-6 py-4 outline-none flex-grow font-medium placeholder:text-slate-600" 
                />
                <button className="bg-red-600 text-white font-bold px-8 py-4 rounded-[1.5rem] hover:bg-white hover:text-red-600 transition-all shadow-xl active:scale-95 whitespace-nowrap uppercase text-xs tracking-widest">
                  Nhận tư vấn ngay
                </button>
              </div>
            </div>

            <div className="hidden lg:flex justify-around items-center border-l border-white/5 pl-16">
              <div className="text-center">
                <p className="text-5xl font-black text-white mb-2 tracking-tighter">5<span className="text-red-500">m</span></p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phản hồi tối đa</p>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black text-white mb-2 tracking-tighter">12<span className="text-red-500">k</span></p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Khách hàng tin dùng</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER-LIKE INFO */}
      <div className="bg-white py-12 border-t border-slate-100">
         <div className="container mx-auto px-[5%] flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">© 2026 Gaming Store - High Performance Systems</p>
            <div className="flex gap-8">
               {['Facebook', 'Youtube', 'Instagram'].map(social => (
                 <a key={social} href="#" className="text-xs font-black text-slate-900 hover:text-red-600 uppercase tracking-widest transition-colors">{social}</a>
               ))}
            </div>
         </div>
      </div>

      <style jsx global>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slow-zoom {
          from { transform: scale(1); }
          to { transform: scale(1.1); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; }
        .animate-fade-in { animation: fade-in 1.2s ease forwards; opacity: 0; }
        .animate-slow-zoom { animation: slow-zoom 20s linear infinite alternate; }
        
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        
        .container { max-width: 1400px !important; }
      `}</style>
    </main>
  );
}