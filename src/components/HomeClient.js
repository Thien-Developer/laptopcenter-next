'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight, ShieldCheck, Truck, RefreshCw, Headphones, Search,
  Star, Quote, Flame, Clock, PhoneCall,
  Briefcase, Gamepad2, Laptop, Wind, Boxes,
} from 'lucide-react';
import ProductCard from '@/components/common/ProductCard';

const RED = '#E31E24';
const RED_DARK = '#B71518';
const BLACK = '#1A1A1A';
const GRAY_BG = '#F8F9FA';

const TRUST_ITEMS = [
  { icon: <Truck />, title: 'Giao Hàng Nhanh', desc: 'Nhận hàng trong 2 giờ' },
  { icon: <ShieldCheck />, title: 'Bảo Hành Chính Hãng', desc: 'Lỗi 1 đổi 1 tận nhà' },
  { icon: <RefreshCw />, title: 'Đổi Trả 30 Ngày', desc: 'Thủ tục đơn giản' },
  { icon: <Headphones />, title: 'Hỗ Trợ 24/7', desc: 'Chuyên gia kỹ thuật' },
];

const CATEGORIES = [
  { icon: <Briefcase />, name: 'Văn Phòng', category: 'Laptop Văn Phòng' },
  { icon: <Gamepad2 />, name: 'Gaming', category: 'Laptop Gaming' },
  { icon: <Laptop />, name: 'MacBook', category: 'MacBook' },
  { icon: <Wind />, name: 'Ultrabook', category: 'Ultrabook' },
  { icon: <Boxes />, name: 'Workstation', category: 'Workstation' },
];

const BRAND_CHIPS = ['Dell', 'Asus', 'HP', 'Lenovo', 'Acer', 'MSI', 'Apple'];

const NEED_CHIPS = [
  { label: 'Học sinh - Sinh viên', href: { pathname: '/products', query: { maxPrice: '15000000' } } },
  { label: 'Gaming nặng', href: { pathname: '/products', query: { category: 'Laptop Gaming' } } },
  { label: 'Đồ họa - Dựng phim', href: { pathname: '/products', query: { category: 'Workstation' } } },
  { label: 'Từ 10-20 triệu', href: { pathname: '/products', query: { minPrice: '10000000', maxPrice: '20000000' } } },
  { label: 'Trên 20 triệu', href: { pathname: '/products', query: { minPrice: '20000000' } } },
];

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

const STATS = [
  { value: '500+', label: 'Mẫu laptop' },
  { value: '12K+', label: 'Khách hàng' },
  { value: '4.8/5', label: 'Đánh giá' },
];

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

function SectionLabel({ children }) {
  return (
    <p className="text-slate-400 font-bold tracking-[0.2em] text-xs uppercase mb-4 text-center">
      {children}
    </p>
  );
}

const CHIP_CLASS =
  'px-4 py-2 rounded-full border border-slate-300 bg-white text-sm font-bold hover:text-white transition-colors';

export default function HomeClient({
  initialProducts = [],
  flashSaleProducts = [],
  newArrivals = [],
  categoryPreview = {},
}) {
  const countdown = useCountdown(8);
  const router = useRouter();
  const [heroSearch, setHeroSearch] = useState('');

  const submitHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const heroProduct = initialProducts[0] || null;
  const heroPrice = Number(heroProduct?.price) || 0;
  const heroOldPrice = Number(heroProduct?.old_price) || 0;
  const heroHasDiscount = heroOldPrice > heroPrice;
  const heroDiscountPercent = heroHasDiscount ? Math.round((1 - heroPrice / heroOldPrice) * 100) : 0;

  const minPrice = initialProducts.reduce((min, p) => {
    const price = Number(p.price) || 0;
    if (price <= 0) return min;
    return min === 0 ? price : Math.min(min, price);
  }, 0);

  return (
    <main className="bg-white min-h-screen font-sans antialiased" style={{ color: BLACK }}>

      {/* 1. HERO */}
      <section
        className="relative overflow-hidden border-b border-slate-200"
        style={{ background: `linear-gradient(180deg, ${GRAY_BG} 0%, #FFFFFF 100%)` }}
      >
        <div
          className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, ${RED}22 0%, transparent 70%)` }}
        />
        <div className="hc-wrap relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="text-center lg:text-left">
              <h1
                className="hc-h1 font-black leading-[1.1] tracking-tight"
                style={{ color: BLACK, marginBottom: '1.25rem' }}
              >
                LAPTOP CHÍNH HÃNG,<br />
                <span style={{ color: RED }}>GIÁ TỐT NHẤT</span> THỊ TRƯỜNG
              </h1>
              <p className="text-slate-500 text-base sm:text-lg leading-relaxed mb-6 max-w-lg mx-auto lg:mx-0">
                Hàng trăm mẫu laptop Gaming, Văn phòng, MacBook, Ultrabook — bảo hành chính hãng, giao nhanh 2 giờ tại Cần Thơ.
              </p>

              <form
                onSubmit={submitHeroSearch}
                className="flex items-center gap-2 bg-white border border-slate-300 rounded-xl p-1.5 pl-4 mb-6 max-w-md mx-auto lg:mx-0 shadow-sm"
              >
                <Search size={18} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Tìm laptop theo tên, CPU, hãng..."
                  className="flex-1 min-w-0 outline-none text-sm placeholder:text-slate-400"
                  style={{ color: BLACK }}
                />
                <button
                  type="submit"
                  className="shrink-0 text-white text-sm font-bold px-4 py-2.5 rounded-lg transition-colors"
                  style={{ backgroundColor: RED }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = RED_DARK; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = RED; }}
                >
                  Tìm
                </button>
              </form>

              {minPrice > 0 && (
                <p className="font-bold text-base mb-6" style={{ color: BLACK }}>
                  Từ <span className="text-2xl font-black" style={{ color: RED }}>{minPrice.toLocaleString()}đ</span>
                </p>
              )}

              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 text-white font-bold py-4 rounded-xl transition-transform active:scale-95 shadow-lg mb-10"
                style={{ backgroundColor: RED, paddingLeft: '2.25rem', paddingRight: '2.25rem' }}
              >
                Mua ngay <ChevronRight size={20} />
              </Link>

              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 pt-6 border-t border-slate-200">
                {STATS.map((s) => (
                  <div key={s.label} className="text-center lg:text-left">
                    <p className="font-black text-xl sm:text-2xl" style={{ color: BLACK }}>{s.value}</p>
                    <p className="text-slate-500 text-xs font-medium">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-xl">
                {heroProduct ? (
                  <img
                    src={heroProduct.display_image}
                    alt={heroProduct.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <Laptop size={96} strokeWidth={1} />
                  </div>
                )}
                {heroHasDiscount && (
                  <span
                    className="absolute top-4 left-4 text-white text-sm font-black px-3 py-1.5 rounded-lg shadow-lg"
                    style={{ backgroundColor: RED }}
                  >
                    -{heroDiscountPercent}%
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BỘ LỌC NHANH — tìm theo thương hiệu / nhu cầu */}
      <section className="bg-white">
        <div className="hc-wrap space-y-8">
          <div>
            <p className="text-slate-400 font-bold tracking-[0.2em] text-xs uppercase mb-4">Chọn theo thương hiệu</p>
            <div className="flex flex-wrap gap-3">
              {BRAND_CHIPS.map((b) => (
                <Link
                  key={b}
                  href={{ pathname: '/products', query: { brand: b } }}
                  className={CHIP_CLASS}
                  style={{ color: BLACK }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = RED; e.currentTarget.style.borderColor = RED; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.borderColor = '#d4d4d4'; }}
                >
                  {b}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-slate-400 font-bold tracking-[0.2em] text-xs uppercase mb-4">Chọn theo nhu cầu</p>
            <div className="flex flex-wrap gap-3">
              {NEED_CHIPS.map((c) => (
                <Link
                  key={c.label}
                  href={c.href}
                  className={CHIP_CLASS}
                  style={{ color: BLACK }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = RED; e.currentTarget.style.borderColor = RED; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.borderColor = '#d4d4d4'; }}
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. DẢI TIN CẬY */}
      <section style={{ backgroundColor: GRAY_BG }}>
        <div className="hc-wrap">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {TRUST_ITEMS.map((item, index) => (
              <div key={index} className="flex items-center gap-4">
                <div
                  className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: '#FDECEC', color: RED }}
                >
                  {React.cloneElement(item.icon, { size: 24 })}
                </div>
                <div>
                  <h4 className="font-bold leading-tight" style={{ color: BLACK }}>{item.title}</h4>
                  <p className="text-sm text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DANH MỤC SẢN PHẨM — ảnh thật + overlay */}
      <section className="bg-white">
        <div className="hc-wrap">
          <SectionLabel>Danh mục sản phẩm</SectionLabel>
          <div className="category-grid">
            {CATEGORIES.map((cat, i) => {
              const img = categoryPreview[cat.category];
              return (
                <Link
                  key={i}
                  href={{ pathname: '/products', query: { category: cat.category } }}
                  className="group relative aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-sm"
                >
                  {img ? (
                    <img
                      src={img}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-300" style={{ backgroundColor: GRAY_BG }}>
                      {React.cloneElement(cat.icon, { size: 40, strokeWidth: 1.5 })}
                    </div>
                  )}
                  <div
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)' }}
                  />
                  <span className="absolute bottom-3 left-0 right-0 text-center text-white font-black text-xs sm:text-sm uppercase tracking-wide">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. BÁN CHẠY NHẤT */}
      <section style={{ backgroundColor: GRAY_BG }}>
        <div className="hc-wrap">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-1 rounded-full" style={{ backgroundColor: RED }} />
                <span className="font-black tracking-widest text-xs uppercase" style={{ color: RED }}>Best Sellers</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight" style={{ color: BLACK }}>
                Bán chạy nhất
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 rounded-xl font-bold text-sm transition-colors shrink-0"
              style={{ color: BLACK }}
            >
              Xem tất cả <ChevronRight size={16} />
            </Link>
          </div>

          {initialProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {initialProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-center py-12">Chưa có sản phẩm nổi bật.</p>
          )}
        </div>
      </section>

      {/* 6. FLASH SALE */}
      {flashSaleProducts.length > 0 && (
        <section className="bg-white">
          <div className="hc-wrap">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: RED }}>
                  <Flame size={28} className="text-white" />
                </div>
                <div>
                  <h2 className="hc-h2 font-black tracking-tight uppercase" style={{ color: BLACK }}>Flash Sale</h2>
                  <p className="text-slate-500 text-sm font-medium">Giá sốc — số lượng có hạn</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border border-slate-200 rounded-2xl px-5 py-3" style={{ backgroundColor: GRAY_BG }}>
                <Clock size={18} style={{ color: RED }} />
                {[countdown.hours, countdown.minutes, countdown.seconds].map((val, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="text-slate-400 font-black">:</span>}
                    <span
                      className="font-mono font-black text-lg tabular-nums rounded-lg py-1"
                      style={{ color: BLACK, backgroundColor: '#FFFFFF', border: '1px solid #e5e5e5', paddingLeft: '0.625rem', paddingRight: '0.625rem' }}
                    >
                      {val}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {flashSaleProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. HÀNG MỚI VỀ */}
      {newArrivals.length > 0 && (
        <section style={{ backgroundColor: GRAY_BG }}>
          <div className="hc-wrap">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-8 h-1 rounded-full" style={{ backgroundColor: RED }} />
                  <span className="font-black tracking-widest text-xs uppercase" style={{ color: RED }}>New Arrivals</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight" style={{ color: BLACK }}>
                  Hàng mới về
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 rounded-xl font-bold text-sm transition-colors shrink-0"
                style={{ color: BLACK }}
              >
                Xem tất cả <ChevronRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. DẢI THƯƠNG HIỆU */}
      <section className="bg-white">
        <div className="hc-wrap">
          <SectionLabel>Thương hiệu chính hãng phân phối</SectionLabel>
          <div className="brand-grid">
            {PARTNER_BRANDS.map((brand) => (
              <div
                key={brand}
                className="h-20 md:h-24 bg-white border border-slate-200 rounded-2xl flex items-center justify-center shadow-sm hover:shadow-md transition-shadow"
              >
                <span className="font-black text-base md:text-lg tracking-tight uppercase" style={{ color: BLACK }}>
                  {brand}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS */}
      <section style={{ backgroundColor: GRAY_BG }}>
        <div className="hc-wrap">
          <div className="text-center max-w-xl mx-auto" style={{ marginBottom: '3.5rem' }}>
            <div className="flex items-center justify-center gap-2 mb-3">
              <Star size={14} style={{ fill: RED, color: RED }} />
              <span className="font-black tracking-widest text-xs uppercase" style={{ color: RED }}>Khách hàng nói gì</span>
            </div>
            <h2 className="hc-h2 font-black tracking-tight" style={{ color: BLACK }}>
              Cảm nhận từ khách hàng
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={i}
                className="flex flex-col h-full p-8 rounded-2xl border border-slate-200 bg-white"
              >
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} size={14} style={{ fill: RED, color: RED }} />
                  ))}
                </div>
                <Quote size={22} className="mb-3 shrink-0" style={{ color: '#F3B4B6' }} fill="currentColor" />
                <p className="text-slate-600 text-sm leading-relaxed mb-6 flex-grow">{t.quote}</p>
                <div className="pt-4 border-t border-slate-200">
                  <p className="font-bold text-sm" style={{ color: BLACK }}>{t.name}</p>
                  <p className="text-slate-400 text-xs font-medium">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CTA TƯ VẤN */}
      <section className="relative overflow-hidden" style={{ backgroundColor: BLACK }}>
        <div
          className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, ${RED}33 0%, transparent 70%)` }}
        />
        <div className="hc-wrap hc-wrap-sm text-center relative">
          <h2 className="text-2xl md:text-4xl font-black text-white mb-4 tracking-tight">
            BẠN ĐANG TÌM <span style={{ color: RED }}>CẤU HÌNH TRONG MƠ?</span>
          </h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Để lại số điện thoại, chuyên gia của chúng tôi sẽ gọi lại tư vấn giải pháp tối ưu nhất cho ngân sách của bạn.
          </p>
          <a
            href="tel:19008198"
            className="inline-flex items-center justify-center gap-2 text-white font-bold py-4 rounded-xl transition-transform active:scale-95 shadow-lg"
            style={{ backgroundColor: RED, paddingLeft: '2.25rem', paddingRight: '2.25rem' }}
          >
            <PhoneCall size={20} /> Gọi ngay 1900 8198
          </a>
        </div>
      </section>

      <style jsx global>{`
        .category-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }
        @media (min-width: 640px) {
          .category-grid { grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        }
        @media (min-width: 1024px) {
          .category-grid { grid-template-columns: repeat(5, 1fr); gap: 1.5rem; }
        }
        .hc-wrap {
          max-width: 80rem;
          margin-left: auto;
          margin-right: auto;
          padding-left: 1rem;
          padding-right: 1rem;
          padding-top: 4rem;
          padding-bottom: 4rem;
        }
        .hc-wrap-sm { max-width: 56rem; }
        @media (min-width: 640px) {
          .hc-wrap { padding-left: 1.5rem; padding-right: 1.5rem; }
        }
        @media (min-width: 768px) {
          .hc-wrap { padding-top: 5rem; padding-bottom: 5rem; }
        }
        @media (min-width: 1024px) {
          .hc-wrap { padding-left: 2rem; padding-right: 2rem; }
        }
        .hc-h1 { font-size: 2.25rem; }
        @media (min-width: 640px) {
          .hc-h1 { font-size: 3rem; }
        }
        @media (min-width: 1024px) {
          .hc-h1 { font-size: 3.25rem; }
        }
        .hc-h2 { font-size: 1.5rem; }
        @media (min-width: 768px) {
          .hc-h2 { font-size: 1.875rem; }
        }
        .brand-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }
        @media (min-width: 768px) {
          .brand-grid { gap: 2rem; }
        }
        @media (min-width: 1024px) {
          .brand-grid { grid-template-columns: repeat(4, 1fr); }
        }
      `}</style>
    </main>
  );
}
