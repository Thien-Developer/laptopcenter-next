'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion'; // Thêm thư viện hiệu ứng
import { 
  ChevronRight, Laptop, Smartphone, Headphones, 
  Watch, MousePointer2, Zap, ShieldCheck, Truck, RefreshCw, Play
} from 'lucide-react';

export default function HomeClient({ initialProducts }) {
  const router = useRouter();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND' 
    }).format(price);
  };

  // Cấu hình hiệu ứng trôi lên
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  return (
    <main className="bg-white min-h-screen font-sans antialiased text-slate-900 overflow-x-hidden">
      
      {/* 1. HERO SECTION VỚI VIDEO TRÌNH CHIẾU */}
      <section className="relative h-[600px] md:h-[850px] flex items-center overflow-hidden bg-black">
        {/* Video Background */}
        <div className="absolute inset-0 z-0">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            className="w-full h-full object-cover opacity-60 scale-105"
          >
            <source src="https://assets.mixkit.co/videos/preview/mixkit-gaming-pc-with-blue-and-pink-lights-32130-large.mp4" type="video/mp4" />
          </video>
          {/* Lớp phủ Gradient mạnh mẽ hơn */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-transparent to-transparent"></div>
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div 
            initial="initial"
            animate="animate"
            variants={fadeInUp}
            className="max-w-4xl"
          >
            <motion.span 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-5 py-2 rounded-full text-xs font-bold tracking-[0.2em] uppercase mb-8 inline-flex items-center gap-2 shadow-2xl"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              Next-Gen Technology 2026
            </motion.span>
            
            <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.9] tracking-tighter mb-8">
              CHIẾN GAME <br/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">KHÔNG GIỚI HẠN</span>
            </h1>
            
            <p className="text-slate-300 text-lg md:text-2xl mb-12 max-w-xl leading-relaxed font-light italic">
              "Đánh thức bản năng game thủ với sức mạnh từ tương lai."
            </p>
            
            <div className="flex flex-wrap gap-6">
              <Link 
                href="/products" 
                className="group bg-red-600 hover:bg-white text-white hover:text-red-600 font-black py-5 px-12 rounded-2xl transition-all duration-500 shadow-[0_20px_50px_rgba(220,38,38,0.3)] active:scale-95 flex items-center gap-3 text-lg"
              >
                KHÁM PHÁ NGAY <ChevronRight className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <button className="group flex items-center gap-4 text-white font-bold py-5 px-8 rounded-2xl border border-white/30 hover:bg-white/10 transition-all backdrop-blur-md">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-red-600 transition-colors">
                  <Play size={20} fill="currentColor" />
                </div>
                XEM TRAILER
              </button>
            </div>
          </motion.div>
        </div>

        {/* Decor: Ánh sáng mờ ở góc */}
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-red-600/20 blur-[150px] -z-1"></div>
      </section>

      {/* 2. TRUST BADGES - THIẾT KẾ NỔI (GLASSMORPHISM) */}
      <div className="container mx-auto px-6 -mt-20 relative z-20">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-8 bg-white/80 backdrop-blur-2xl p-10 rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.1)] border border-white"
        >
          {[
            { icon: <Truck />, title: "Giao hỏa tốc", desc: "Nhận hàng sau 2h" },
            { icon: <ShieldCheck />, title: "Bảo hành VIP", desc: "Lỗi 1 đổi 1 tận nhà" },
            { icon: <RefreshCw />, title: "30 Ngày dùng thử", desc: "Không ưng hoàn tiền" },
            { icon: <Zap />, title: "Build PC Online", desc: "Tư vấn cấu hình chuẩn" }
          ].map((item, index) => (
            <div key={index} className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-700 rounded-2xl text-white flex items-center justify-center shadow-lg shadow-red-200 shrink-0">
                {item.icon}
              </div>
              <div>
                <h4 className="font-black text-base text-slate-900 leading-tight uppercase tracking-tight">{item.title}</h4>
                <p className="text-sm text-slate-500 mt-1 font-medium">{item.desc}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* 3. DANH MỤC - HIỆU ỨNG HOVER PHÓNG ĐẠI */}
      <section className="py-32">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-sm font-black text-red-600 tracking-[0.4em] uppercase mb-4">Categories</h2>
            <p className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">DANH MỤC MUA SẮM</p>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-6 md:gap-10">
            {[
              { icon: <Laptop />, name: "Laptop" },
              { icon: <Zap />, name: "Gaming" },
              { icon: <Smartphone />, name: "Macbook" },
              { icon: <MousePointer2 />, name: "Linh kiện" },
              { icon: <Headphones />, name: "Phụ kiện" },
              { icon: <Watch />, name: "Smartwatch" }
            ].map((cat, i) => (
              <motion.div 
                whileHover={{ y: -10 }}
                key={i} 
                className="flex flex-col items-center group cursor-pointer"
              >
                <div className="w-20 h-20 md:w-28 md:h-28 bg-slate-50 rounded-[2.5rem] flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all duration-500 shadow-xl border border-slate-100 group-hover:border-slate-900 relative overflow-hidden">
                  <div className="absolute inset-0 bg-red-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500 -z-10"></div>
                  <div className="scale-125 transition-transform duration-500 group-hover:scale-150 group-hover:rotate-12">
                    {cat.icon}
                  </div>
                </div>
                <span className="mt-6 text-[10px] md:text-xs font-black text-slate-500 group-hover:text-red-600 uppercase tracking-[0.2em] transition-colors">{cat.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SẢN PHẨM - CARD THIẾT KẾ HIỆN ĐẠI (BENTO STYLE) */}
      <section className="bg-slate-50 py-32 rounded-[4rem]">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-20">
            <div className="space-y-4">
              <span className="text-red-600 font-black tracking-widest text-xs uppercase">Trending Now</span>
              <h2 className="text-5xl md:text-7xl font-black text-slate-950 tracking-tighter italic">HOT DEALS</h2>
            </div>
            <Link href="/products" className="hidden md:flex items-center gap-2 font-black text-slate-900 hover:text-red-600 transition-all text-sm tracking-widest border-b-2 border-slate-900 hover:border-red-600 pb-2">
              XEM TẤT CẢ <ChevronRight size={18} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {initialProducts.map((prod, index) => (
              <motion.div 
                key={prod.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                onClick={() => router.push(`/products/${prod.id}`)}
                className="group relative bg-white rounded-[2.5rem] p-6 shadow-xl hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)] transition-all duration-700 cursor-pointer overflow-hidden border border-transparent hover:border-slate-100"
              >
                {/* Badge giảm giá */}
                <div className="absolute top-6 left-6 z-10 bg-black text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                  -15% OFF
                </div>

                <div className="aspect-square relative mb-8 flex items-center justify-center p-4">
                  <div className="absolute inset-0 bg-slate-50 rounded-3xl scale-90 group-hover:scale-100 transition-transform duration-700"></div>
                  <img 
                    src={prod.display_image} 
                    className="relative z-10 max-h-full object-contain transition-all duration-700 group-hover:scale-110 group-hover:-rotate-3" 
                    alt={prod.name}
                  />
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-black text-xl text-slate-900 leading-none h-12 line-clamp-2 uppercase tracking-tight">{prod.name}</h3>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div>
                      <p className="text-slate-400 text-xs line-through font-bold">{formatPrice(prod.price * 1.15)}</p>
                      <p className="text-red-600 font-black text-2xl tracking-tighter">{formatPrice(prod.price)}</p>
                    </div>
                    <div className="w-12 h-12 bg-slate-950 text-white rounded-2xl flex items-center justify-center group-hover:bg-red-600 transition-all group-hover:rotate-12">
                      <Zap size={20} fill="currentColor" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. NEWSLETTER - BANNER TƯƠNG LAI */}
      <section className="py-32 overflow-hidden">
        <div className="container mx-auto px-6">
          <motion.div 
            whileInView={{ scale: [0.95, 1], opacity: [0, 1] }}
            className="bg-gradient-to-br from-slate-950 to-slate-800 rounded-[4rem] p-12 md:p-24 relative overflow-hidden"
          >
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-1/2 h-full bg-red-600/10 skew-x-12 translate-x-20"></div>
            
            <div className="relative z-10 grid lg:grid-cols-2 items-center gap-16">
              <div>
                <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tighter">
                  BẠN CẦN <span className="text-red-600 underline">QUÁI VẬT</span> <br/> ĐỂ CHIẾN GAME?
                </h2>
                <p className="text-slate-400 text-xl font-light mb-12">Đăng ký nhận thông báo sớm nhất các dòng Laptop Core Ultra 2026 và RTX 50-Series.</p>
                <div className="flex flex-col sm:flex-row gap-4 p-2 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10">
                  <input type="email" placeholder="Email của bạn..." className="bg-transparent text-white px-6 py-4 outline-none w-full font-bold" />
                  <button className="bg-red-600 text-white font-black px-10 py-4 rounded-2xl hover:bg-white hover:text-black transition-all shadow-2xl uppercase tracking-widest text-sm">Đăng ký</button>
                </div>
              </div>
              <div className="hidden lg:flex justify-center relative">
                <div className="w-72 h-72 bg-red-600 rounded-full blur-[120px] absolute opacity-30"></div>
                <img 
                  src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600" 
                  alt="Gaming" 
                  className="rounded-[3rem] shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-700 w-full max-w-sm border-4 border-white/10"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}