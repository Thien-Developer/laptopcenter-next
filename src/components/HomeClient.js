'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronRight, ChevronLeft, Laptop, ShieldCheck, Truck, RefreshCw,
  Star, Cpu, HardDrive, Quote, Flame, Clock,
  Briefcase, Gamepad2, Wind, Boxes,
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

// --- BANNER CAROUSEL ---
const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=2000',
    eyebrow: 'The Future of Gaming',
    title: <>VƯỢT MỌI <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-400">GIỚI HẠN</span></>,
    desc: 'Laptop Gaming trang bị RTX Series mới nhất — chiến mọi tựa game AAA không giật lag.',
    ctaHref: { pathname: '/products', query: { category: 'Laptop Gaming' } },
    ctaLabel: 'Khám phá Gaming',
  },
  {
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&q=80&w=2000',
    eyebrow: 'Sáng tạo không giới hạn',
    title: <>MACBOOK <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-400">CHÍNH HÃNG</span></>,
    desc: 'Hiệu năng chip Apple Silicon, thiết kế bền bỉ — lựa chọn hàng đầu cho dân sáng tạo nội dung.',
    ctaHref: { pathname: '/products', query: { category: 'MacBook' } },
    ctaLabel: 'Khám phá MacBook',
  },
  {
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&q=80&w=2000',
    eyebrow: 'Mỏng nhẹ — Bền bỉ cả ngày',
    title: <>LÀM VIỆC <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-400">MỌI LÚC MỌI NƠI</span></>,
    desc: 'Ultrabook siêu mỏng nhẹ, pin trâu cả ngày — người bạn đồng hành lý tưởng khi di chuyển.',
    ctaHref: { pathname: '/products', query: { category: 'Ultrabook' } },
    ctaLabel: 'Khám phá Ultrabook',
  },
];

function BannerCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5500);
    return () => clearInterval(id);
  }, []);

  const slide = SLIDES[index];

  return (
    <section className="relative h-[560px] md:h-[620px] flex items-center overflow-hidden bg-slate-950">
      {SLIDES.map((s, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <img src={s.image} alt="" className="w-full h-full object-cover opacity-40 scale-105" />
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/80 to-transparent"></div>
        </div>
      ))}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-red-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="container mx-auto px-[5%] relative z-10">
        <div className="max-w-[900px]">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-[1px] w-8 bg-red-500"></span>
            <span className="text-red-500 font-bold tracking-[0.4em] text-[10px] md:text-xs uppercase">{slide.eyebrow}</span>
          </div>
          <h1 className="text-[clamp(2.2rem,6vw,4.5rem)] font-black text-white leading-[1.05] tracking-tight mb-6">
            {slide.title}
          </h1>
          <p className="text-slate-400 text-[clamp(1rem,1.5vw,1.2rem)] mb-10 max-w-xl leading-relaxed font-medium">
            {slide.desc}
          </p>
          <Link
            href={slide.ctaHref}
            className="inline-flex items-center gap-2 bg-red-600 text-white font-bold py-4 px-8 md:py-5 md:px-10 rounded-2xl transition-all duration-300 shadow-2xl shadow-red-600/30 hover:shadow-red-600/50 active:scale-95"
          >
            {slide.ctaLabel} <ChevronRight size={20} />
          </Link>
        </div>
      </div>

      {/* Dấu chấm điều hướng */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-3 z-10">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-red-500' : 'w-2 bg-white/30 hover:bg-white/50'}`}
          />
        ))}
      </div>
    </section>
  );
}

// --- FLASH SALE COUNTDOWN ---
function useCountdown(hoursFromNow) {
  const [target] = useState(() => Date.now() + hoursFromNow * 60 * 60 * 1000);
  const [remainingMs, setRemainingMs] = useState(() => Math.max(0, target - Date.now()));

  useEffect(() => {
    const id = setInterval(() => setRemainingMs(Math.max(0, target - Date.now())), 1000);
    return () => clearInterval(id);
  }, [target]);

  const totalSeconds = Math.floor(remainingMs / 1000);
  return {
    hours: String(Math.floor(totalSeconds / 3600)).padStart(2, '0'),
    minutes: String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0'),
    seconds: String(totalSeconds % 60).padStart(2, '0'),
  };
}

const BRAND_CHIPS = ['Dell', 'Asus', 'HP', 'Lenovo', 'Acer', 'MSI', 'Gigabyte', 'Apple'];

const NEED_CHIPS = [
  { label: 'Học sinh - Sinh viên', href: { pathname: '/products', query: { maxPrice: '15000000' } } },
  { label: 'Gaming', href: { pathname: '/products', query: { category: 'Laptop Gaming' } } },
  { label: 'Văn phòng', href: { pathname: '/products', query: { category: 'Laptop Văn Phòng' } } },
  { label: 'Đồ họa', href: { pathname: '/products', query: { category: 'Workstation' } } },
  { label: 'Từ 10-20 triệu', href: { pathname: '/products', query: { minPrice: '10000000', maxPrice: '20000000' } } },
  { label: 'Trên 20 triệu', href: { pathname: '/products', query: { minPrice: '20000000' } } },
];

const CATEGORIES = [
  { icon: <Briefcase />, name: 'Văn Phòng', category: 'Laptop Văn Phòng' },
  { icon: <Gamepad2 />, name: 'Gaming', category: 'Laptop Gaming' },
  { icon: <Laptop />, name: 'MacBook', category: 'MacBook' },
  { icon: <Wind />, name: 'Ultrabook', category: 'Ultrabook' },
  { icon: <Boxes />, name: 'Workstation', category: 'Workstation' },
];

export default function HomeClient({ initialProducts, flashSaleProducts = [] }) {
  const countdown = useCountdown(8);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price || 0);
  };

  return (
    <main className="bg-white min-h-screen font-sans antialiased text-slate-900 selection:bg-red-100 selection:text-red-600">

      {/* 1. BANNER CAROUSEL */}
      <BannerCarousel />

      {/* 2. TRUST BADGES */}
      <div className="container mx-auto px-[5%] -mt-10 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100">
          {[
            { icon: <Truck />, title: "Giao Siêu Tốc", desc: "Nhận hàng trong 2h", color: "bg-blue-50 text-blue-600" },
            { icon: <ShieldCheck />, title: "Bảo Hành Vàng", desc: "Lỗi 1 đổi 1 tận nhà", color: "bg-emerald-50 text-emerald-600" },
            { icon: <RefreshCw />, title: "Đổi Trả 30 Ngày", desc: "Thủ tục cực đơn giản", color: "bg-orange-50 text-orange-600" },
            { icon: <Flame />, title: "Hỗ Trợ 24/7", desc: "Chuyên gia kỹ thuật", color: "bg-red-50 text-red-600" }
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

      {/* 3. CHIP LỌC NHANH */}
      <section className="py-16">
        <div className="container mx-auto px-[5%] space-y-6">
          <div>
            <p className="text-slate-400 font-bold tracking-[0.2em] text-[10px] uppercase mb-4">Chọn theo thương hiệu</p>
            <div className="flex flex-wrap gap-3">
              {BRAND_CHIPS.map((b) => (
                <Link
                  key={b}
                  href={{ pathname: '/products', query: { brand: b } }}
                  className="px-5 py-2.5 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-bold hover:border-red-500 hover:text-red-600 hover:bg-red-50/50 transition-all"
                >
                  {b}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-slate-400 font-bold tracking-[0.2em] text-[10px] uppercase mb-4">Chọn theo nhu cầu</p>
            <div className="flex flex-wrap gap-3">
              {NEED_CHIPS.map((c) => (
                <Link
                  key={c.label}
                  href={c.href}
                  className="px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-red-600 transition-all"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. FLASH SALE */}
      {flashSaleProducts.length > 0 && (
        <section className="bg-slate-950 py-20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-red-600/10 to-transparent pointer-events-none"></div>
          <div className="container mx-auto px-[5%] relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-red-600 flex items-center justify-center shrink-0">
                  <Flame size={28} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight uppercase">Flash Sale</h2>
                  <p className="text-slate-400 text-sm font-medium">Giá sốc — số lượng có hạn</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-3">
                <Clock size={18} className="text-red-500" />
                {[countdown.hours, countdown.minutes, countdown.seconds].map((val, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="text-slate-500 font-black">:</span>}
                    <span className="font-mono font-black text-white text-lg tabular-nums bg-white/10 rounded-lg px-2.5 py-1">{val}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {flashSaleProducts.map((prod) => {
                const percentOff = Math.round((1 - Number(prod.price) / Number(prod.old_price)) * 100);
                return (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.id}`}
                    className="group bg-white rounded-[1.75rem] p-4 flex flex-col hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="relative aspect-square mb-4 rounded-2xl bg-slate-50 flex items-center justify-center p-4 overflow-hidden">
                      <img src={prod.display_image} alt={prod.name} className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500" />
                      <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-lg">-{percentOff}%</span>
                    </div>
                    <h3 className="text-xs font-bold text-slate-800 line-clamp-2 min-h-[2.2rem] leading-snug mb-2">{prod.name}</h3>
                    <div className="mt-auto">
                      <p className="text-red-600 font-black text-sm leading-none">{formatPrice(prod.price)}</p>
                      <p className="text-slate-300 text-[10px] line-through font-bold mt-1">{formatPrice(prod.old_price)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. FEATURED PRODUCTS */}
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
                      {Number(prod.old_price) > Number(prod.price) && (
                        <span className="text-[10px] text-slate-400 line-through font-bold">
                          {formatPrice(prod.old_price)}
                        </span>
                      )}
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

      {/* 6. DANH MỤC */}
      <section className="py-24">
        <div className="container mx-auto px-[5%] text-center">
          <h3 className="text-slate-400 font-bold tracking-[0.2em] text-[10px] uppercase mb-12">Danh mục sản phẩm</h3>
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            {CATEGORIES.map((cat, i) => (
              <Link key={i} href={{ pathname: '/products', query: { category: cat.category } }} className="group cursor-pointer">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-[2rem] flex items-center justify-center group-hover:shadow-2xl group-hover:shadow-red-600/20 group-hover:-translate-y-2 transition-all duration-500 border border-slate-100 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative z-10 text-slate-400 group-hover:text-white transition-colors">
                    {React.cloneElement(cat.icon, { size: 32, strokeWidth: 1.5 })}
                  </div>
                </div>
                <p className="mt-4 text-[11px] font-black text-slate-400 group-hover:text-slate-900 uppercase tracking-tighter transition-colors">
                  {cat.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. BRAND PARTNERS STRIP */}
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

      {/* 8. TESTIMONIALS */}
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

      {/* 9. CTA CONSULTATION */}
      <section className="container mx-auto px-[5%] py-24">
        <div className="relative bg-slate-950 rounded-[4rem] p-[clamp(2.5rem,8vw,5rem)] overflow-hidden shadow-2xl">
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
            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">© 2026 LaptopCenter - 230 Lê Hồng Phong, Cần Thơ</p>
            <div className="flex gap-8">
               {['Facebook', 'Youtube', 'Instagram'].map(social => (
                 <a key={social} href="#" className="text-xs font-black text-slate-900 hover:text-red-600 uppercase tracking-widest transition-colors">{social}</a>
               ))}
            </div>
         </div>
      </div>

      <style jsx global>{`
        .container { max-width: 1400px !important; }
      `}</style>
    </main>
  );
}
