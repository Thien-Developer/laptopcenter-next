'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ChevronRight, Laptop, Smartphone, Headphones, 
  Watch, MousePointer2, Zap, ShieldCheck, Truck, RefreshCw 
} from 'lucide-react';

export default function HomeClient({ initialProducts }) {
  const router = useRouter();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND' 
    }).format(price);
  };

  // HÀM ĐIỀU HƯỚNG QUAN TRỌNG: Giải quyết lỗi giật trang
  const handleProductClick = (id) => {
    // 1. Ép trình duyệt về đầu trang ngay lập tức (không dùng hiệu ứng mượt để tránh lag)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    
    // 2. Sau đó mới thực hiện chuyển trang
    router.push(`/products/${id}`);
  };

  return (
    <main className="bg-white min-h-screen font-sans antialiased text-slate-900">
      
      {/* 1. HERO SECTION */}
      <section className="relative h-[500px] md:h-[650px] flex items-center group overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-105">
          <img 
            src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=1600" 
            alt="Hero" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/60 to-transparent"></div>
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <span className="bg-red-600 text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-[0.2em] uppercase mb-6 inline-block shadow-lg">
              New Arrival 2026
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
              LAPTOP <span className="text-red-500">GAMING</span> <br/> 
              THẾ HỆ MỚI
            </h1>
            <p className="text-slate-300 text-lg md:text-xl mb-10 max-w-lg leading-relaxed font-light">
              Trải nghiệm hiệu năng đỉnh cao với chip Intel Core Ultra và RTX 50-Series. Sức mạnh dẫn đầu mọi cuộc chơi.
            </p>
            <div className="flex flex-wrap gap-5">
              <Link 
                href="/products" 
                className="bg-red-600 hover:bg-white hover:text-red-600 text-white font-bold py-4 px-10 rounded-xl transition-all duration-300 shadow-xl shadow-red-600/20 active:scale-95 text-center"
              >
                Mua ngay
              </Link>
              <button className="bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white hover:text-slate-900 text-white font-bold py-4 px-10 rounded-xl transition-all active:scale-95">
                Xem trả góp
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BADGES */}
      <div className="container mx-auto px-6 -mt-12 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-white p-8 rounded-3xl shadow-2xl border border-slate-100">
          {[
            { icon: <Truck />, title: "Giao hàng nhanh", desc: "Miễn phí từ 10tr" },
            { icon: <ShieldCheck />, title: "Bảo hành dài", desc: "Lên đến 24 tháng" },
            { icon: <RefreshCw />, title: "Đổi trả dễ dàng", desc: "Trong vòng 30 ngày" },
            { icon: <Zap />, title: "Hỗ trợ 24/7", desc: "Kỹ thuật chuyên sâu" }
          ].map((item, index) => (
            <div key={index} className="flex items-center gap-4 md:justify-start px-2">
              <div className="p-3 bg-red-50 rounded-2xl text-red-600">{item.icon}</div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 leading-tight">{item.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. CATEGORY ICONS */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            {[
              { icon: <Laptop />, name: "Văn Phòng" },
              { icon: <Zap />, name: "Gaming" },
              { icon: <Smartphone />, name: "Macbook" },
              { icon: <MousePointer2 />, name: "Linh kiện" },
              { icon: <Headphones />, name: "Phụ kiện" },
              { icon: <Watch />, name: "Đồng hồ" }
            ].map((cat, i) => (
              <div key={i} className="flex flex-col items-center group cursor-pointer">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center group-hover:bg-red-600 group-hover:text-white group-hover:rotate-6 transition-all duration-500 shadow-sm">
                  {cat.icon}
                </div>
                <span className="mt-4 text-xs font-bold text-slate-600 group-hover:text-red-600 uppercase tracking-widest">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS SECTION */}
      <section className="bg-slate-50 py-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-[2px] w-12 bg-red-600"></div>
                <span className="text-red-600 font-bold tracking-[0.3em] text-xs uppercase">Exclusive deals</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">SẢN PHẨM <span className="text-red-600">HOT NHẤT</span></h2>
            </div>
            <Link 
              href="/products"
              className="group flex items-center gap-2 font-bold text-slate-900 hover:text-red-600 transition-colors uppercase text-sm tracking-widest"
            >
              Xem tất cả <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {initialProducts.map(prod => (
              <div 
                key={prod.id} 
                onClick={() => handleProductClick(prod.id)} // Sử dụng hàm điều hướng đã tối ưu
                className="hover:-translate-y-3 transition-all duration-500 cursor-pointer bg-white p-4 rounded-3xl shadow-lg flex flex-col h-full border border-transparent hover:border-red-100"
              >
                <div className="w-full h-48 relative mb-4 overflow-hidden rounded-2xl bg-slate-50 flex items-center justify-center">
                  <img 
                    src={prod.display_image} 
                    className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 hover:scale-110" 
                    alt={prod.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://placehold.co/600x400?text=No+Image";
                    }}
                  />
                </div>
                <h3 className="font-bold text-lg mb-2 line-clamp-2 h-14 text-slate-800 leading-tight">{prod.name}</h3>
                <div className="mt-auto">
                  <p className="text-red-600 font-black text-xl">{formatPrice(prod.price)}</p>
                  <div className="flex items-center gap-2 mt-2">
                     <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold uppercase tracking-tighter">Trả góp 0%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROMOTION BANNER */}
      <section className="container mx-auto px-6 py-24">
        <div className="bg-slate-950 rounded-[3rem] p-12 md:p-24 relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
          <div className="absolute top-0 right-0 w-full h-full bg-red-600/5 blur-[120px]"></div>
          <div className="relative z-10 text-center md:text-left max-w-xl">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight tracking-tight">Cần tư vấn cấu hình <br/> chuyên sâu?</h2>
            <p className="text-slate-400 text-lg mb-10 font-light">Chúng tôi sẽ liên hệ tư vấn trong vòng 5 phút để giúp bạn chọn được chiếc Laptop ưng ý nhất.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <input type="text" placeholder="Số điện thoại của bạn..." className="bg-white/5 border border-white/10 text-white px-6 py-5 rounded-2xl outline-none focus:border-red-600 focus:bg-white/10 transition-all w-full sm:w-80 font-medium" />
              <button className="bg-white text-slate-950 font-bold px-10 py-5 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-95">Gửi yêu cầu</button>
            </div>
          </div>
          <div className="mt-16 md:mt-0 relative z-10 border-l border-white/10 pl-16 hidden lg:block">
            <div className="text-white">
              <div className="text-7xl font-black text-red-600 mb-2 tracking-tighter">24/7</div>
              <p className="font-bold uppercase tracking-[0.2em] text-slate-400 text-sm">Hỗ trợ kỹ thuật</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}