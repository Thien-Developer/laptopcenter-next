'use client';

import { handleImageError } from '@/lib/imageFallback';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight, ShieldCheck, Truck, RefreshCw, Headphones, Search,
  Star, Flame, Clock, PhoneCall, MapPin, Mail,
  Briefcase, Gamepad2, Laptop, Wind, Boxes,
} from 'lucide-react';
import ProductCard from '@/components/common/ProductCard';

const BRAND = '#A16207';
const BRAND_DARK = '#854D0E';
const GRAY_DARK = '#141414';
const GRAY_BG = '#F8F9FA';

const ABOUT_TEXT = 'Hệ thống bán lẻ laptop Gaming, Văn phòng và Macbook uy tín hàng đầu Việt Nam. Cam kết chất lượng chính hãng và dịch vụ hậu mãi tốt nhất.';

const CONTACT_INFO = [
  { icon: <MapPin />, title: 'Địa chỉ', desc: '230 Lê Hồng Phong, Cần Thơ' },
  { icon: <PhoneCall />, title: 'Hotline', desc: '1900 8198' },
  { icon: <Mail />, title: 'Email', desc: 'support@laptopcenter.vn' },
  { icon: <Clock />, title: 'Giờ làm việc', desc: '8:00 - 21:00, tất cả các ngày trong tuần' },
];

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

// Icon cho trust_items cấu hình qua /admin/assets — chỉ nhận key cố định,
// không cho nhập icon tự do.
const TRUST_ICON_MAP = { truck: Truck, shield: ShieldCheck, refresh: RefreshCw, headphones: Headphones, clock: Clock, star: Star, phone: PhoneCall };

function BannerCarousel({ banners }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(id);
  }, [banners.length]);

  if (banners.length === 0) return null;
  const current = banners[index];
  const content = (
    <img src={current.image_url} alt={current.title || ''} className="w-full h-full object-cover" />
  );

  return (
    <section className="bg-white">
      <div className="hc-wrap">
        <div className="relative aspect-[21/9] sm:aspect-[3/1] rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
          {current.link_url ? (
            <Link href={current.link_url} className="block w-full h-full">{content}</Link>
          ) : content}
          {banners.length > 1 && (
            <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-2">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  aria-label={`Banner ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className="w-2.5 h-2.5 rounded-full transition-all"
                  style={{ backgroundColor: i === index ? '#A16207' : 'rgba(255,255,255,0.7)' }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function HomeClient({
  initialProducts = [],
  flashSaleProducts = [],
  newArrivals = [],
  categoryPreview = {},
  banners = [],
  settings = {},
}) {
  const countdown = useCountdown(8);
  const router = useRouter();
  const [heroSearch, setHeroSearch] = useState('');

  const heroTitleLine1 = settings?.hero_title_line1 || 'LAPTOP CHÍNH HÃNG,';
  const heroTitleHighlight = settings?.hero_title_highlight || 'GIÁ TỐT NHẤT';
  const heroTitleLine2 = settings?.hero_title_line2 || 'THỊ TRƯỜNG';
  const heroSubtitle = settings?.hero_subtitle || 'Hàng trăm mẫu laptop Gaming, Văn phòng, MacBook, Ultrabook — bảo hành chính hãng, giao nhanh 2 giờ tại Cần Thơ.';
  const ctaTitle = settings?.cta_title || '';
  const ctaSubtitle = settings?.cta_subtitle || 'Để lại số điện thoại, chuyên gia của chúng tôi sẽ gọi lại tư vấn giải pháp tối ưu nhất cho ngân sách của bạn.';

  const trustItems = Array.isArray(settings?.trust_items) && settings.trust_items.length > 0
    ? settings.trust_items.map((item) => ({
        icon: React.createElement(TRUST_ICON_MAP[item.icon] || Truck),
        title: item.title,
        desc: item.desc,
      }))
    : TRUST_ITEMS;

  const theme = settings?.theme || {};
  const heroLayout = theme.heroLayout || 'image-right';
  const showTrustBar = theme.showTrustBar !== false;
  const showTestimonials = theme.showTestimonials !== false;
  const showNewArrivals = theme.showNewArrivals !== false;

  const submitHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const heroProduct = initialProducts[0] || null;
  const heroImage = settings?.hero_image || heroProduct?.display_image || null;
  const heroPrice = Number(heroProduct?.price) || 0;
  const heroOldPrice = Number(heroProduct?.old_price) || 0;
  // Badge giảm giá chỉ có ý nghĩa khi ảnh Hero là ảnh sản phẩm thật (không phải ảnh Hero tuỳ chỉnh)
  const heroHasDiscount = !settings?.hero_image && heroOldPrice > heroPrice;
  const heroDiscountPercent = heroHasDiscount ? Math.round((1 - heroPrice / heroOldPrice) * 100) : 0;

  const minPrice = initialProducts.reduce((min, p) => {
    const price = Number(p.price) || 0;
    if (price <= 0) return min;
    return min === 0 ? price : Math.min(min, price);
  }, 0);

  return (
    <main className="bg-white min-h-screen font-sans antialiased" style={{ color: GRAY_DARK }}>

      {/* 1. HERO */}
      <section
        className="relative overflow-hidden border-b border-slate-200"
        style={{ background: `linear-gradient(180deg, ${GRAY_BG} 0%, #FFFFFF 100%)` }}
      >
        <div
          className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, ${BRAND}22 0%, transparent 70%)` }}
        />
        <div className="hc-wrap relative">
          <div className={`grid grid-cols-1 ${heroLayout === 'centered' ? '' : 'lg:grid-cols-2'} gap-10 lg:gap-16 items-center ${heroLayout === 'centered' ? '' : 'lg:items-stretch'}`}>
            <div className={`text-center ${heroLayout === 'centered' ? 'max-w-2xl mx-auto' : 'lg:text-left'} ${heroLayout === 'image-left' ? 'lg:order-2' : ''}`}>
              <h1
                className="hc-h1 font-black leading-[1.1] tracking-tight"
                style={{ color: GRAY_DARK, marginBottom: '1.25rem' }}
              >
                {heroTitleLine1}<br />
                <span style={{ color: BRAND }}>{heroTitleHighlight}</span> {heroTitleLine2}
              </h1>
              <p className="text-slate-500 text-base sm:text-lg leading-relaxed mb-6 max-w-lg mx-auto lg:mx-0">
                {heroSubtitle}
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
                  style={{ color: GRAY_DARK }}
                />
                <button
                  type="submit"
                  className="shrink-0 text-white text-sm font-bold px-4 py-2.5 rounded-lg transition-colors"
                  style={{ backgroundColor: BRAND }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BRAND_DARK; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = BRAND; }}
                >
                  Tìm
                </button>
              </form>

              {minPrice > 0 && (
                <p className="font-bold text-base mb-6" style={{ color: GRAY_DARK }}>
                  Từ <span className="text-2xl font-black" style={{ color: BRAND }}>{minPrice.toLocaleString()}đ</span>
                </p>
              )}

              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 text-white font-bold py-4 rounded-xl transition-transform active:scale-95 shadow-lg mb-10"
                style={{ backgroundColor: BRAND, paddingLeft: '2.25rem', paddingRight: '2.25rem' }}
              >
                Mua ngay <ChevronRight size={20} />
              </Link>

              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 pt-6 border-t border-slate-200">
                {STATS.map((s) => (
                  <div key={s.label} className="text-center lg:text-left">
                    <p className="font-black text-xl sm:text-2xl" style={{ color: GRAY_DARK }}>{s.value}</p>
                    <p className="text-slate-500 text-xs font-medium">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {heroLayout !== 'centered' && (
            <div className={`h-full ${heroLayout === 'image-left' ? 'lg:order-1' : ''}`}>
              <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full min-h-[280px]">
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt={heroProduct?.name || 'Banner'}
                    className="w-full h-full object-contain"
                    onError={handleImageError}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <Laptop size={96} strokeWidth={1} />
                  </div>
                )}
                {heroHasDiscount && (
                  <span
                    className="absolute top-4 left-4 text-white text-sm font-black px-3 py-1.5 rounded-lg shadow-lg"
                    style={{ backgroundColor: BRAND }}
                  >
                    -{heroDiscountPercent}%
                  </span>
                )}
              </div>
            </div>
            )}
          </div>
        </div>
      </section>

      {/* BANNER — quản lý qua /admin/assets, ẩn hoàn toàn nếu chưa có banner nào */}
      <BannerCarousel banners={banners} />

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
                  style={{ color: GRAY_DARK }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BRAND; e.currentTarget.style.borderColor = BRAND; }}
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
                  style={{ color: GRAY_DARK }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BRAND; e.currentTarget.style.borderColor = BRAND; }}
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
      {showTrustBar && (
        <section style={{ backgroundColor: GRAY_BG }}>
          <div className="hc-wrap">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {trustItems.map((item, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div
                    className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: '#FEFCE8', color: BRAND }}
                  >
                    {React.cloneElement(item.icon, { size: 24 })}
                  </div>
                  <div>
                    <h4 className="font-bold leading-tight" style={{ color: GRAY_DARK }}>{item.title}</h4>
                    <p className="text-sm text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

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
                      onError={handleImageError}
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
                <span className="w-8 h-1 rounded-full" style={{ backgroundColor: BRAND }} />
                <span className="font-black tracking-widest text-xs uppercase" style={{ color: BRAND }}>Best Sellers</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight" style={{ color: GRAY_DARK }}>
                Bán chạy nhất
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 rounded-xl font-bold text-sm transition-colors shrink-0"
              style={{ color: GRAY_DARK }}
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
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: BRAND }}>
                  <Flame size={28} className="text-white" />
                </div>
                <div>
                  <h2 className="hc-h2 font-black tracking-tight uppercase" style={{ color: GRAY_DARK }}>Flash Sale</h2>
                  <p className="text-slate-500 text-sm font-medium">Giá sốc — số lượng có hạn</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border border-slate-200 rounded-2xl px-5 py-3" style={{ backgroundColor: GRAY_BG }}>
                <Clock size={18} style={{ color: BRAND }} />
                {[countdown.hours, countdown.minutes, countdown.seconds].map((val, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="text-slate-400 font-black">:</span>}
                    <span
                      className="font-mono font-black text-lg tabular-nums rounded-lg py-1"
                      style={{ color: GRAY_DARK, backgroundColor: '#FFFFFF', border: '1px solid #e5e5e5', paddingLeft: '0.625rem', paddingRight: '0.625rem' }}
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
      {showNewArrivals && newArrivals.length > 0 && (
        <section style={{ backgroundColor: GRAY_BG }}>
          <div className="hc-wrap">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-8 h-1 rounded-full" style={{ backgroundColor: BRAND }} />
                  <span className="font-black tracking-widest text-xs uppercase" style={{ color: BRAND }}>New Arrivals</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight" style={{ color: GRAY_DARK }}>
                  Hàng mới về
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-300 rounded-xl font-bold text-sm transition-colors shrink-0"
                style={{ color: GRAY_DARK }}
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
                <span className="font-black text-base md:text-lg tracking-tight uppercase" style={{ color: GRAY_DARK }}>
                  {brand}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. GIỚI THIỆU · DỊCH VỤ · LIÊN HỆ */}
      {showTestimonials && (
        <section style={{ backgroundColor: GRAY_BG }}>
          <div className="hc-wrap">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Giới thiệu */}
              <div>
                <p className="font-black tracking-widest text-xs uppercase mb-3" style={{ color: BRAND }}>Giới thiệu</p>
                <h3 className="text-xl font-black tracking-tight mb-3" style={{ color: GRAY_DARK }}>LaptopCenter</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">{ABOUT_TEXT}</p>
                <Link href="/about" className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: BRAND }}>
                  Tìm hiểu thêm <ChevronRight size={16} />
                </Link>
              </div>

              {/* Dịch vụ */}
              <div>
                <p className="font-black tracking-widest text-xs uppercase mb-3" style={{ color: BRAND }}>Dịch vụ</p>
                <h3 className="text-xl font-black tracking-tight mb-4" style={{ color: GRAY_DARK }}>Cam kết với khách hàng</h3>
                <ul className="space-y-3">
                  {TRUST_ITEMS.map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <span className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FEFCE8', color: BRAND }}>
                        {React.cloneElement(item.icon, { size: 16 })}
                      </span>
                      <span className="text-sm font-bold" style={{ color: GRAY_DARK }}>{item.title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Liên hệ */}
              <div>
                <p className="font-black tracking-widest text-xs uppercase mb-3" style={{ color: BRAND }}>Liên hệ</p>
                <h3 className="text-xl font-black tracking-tight mb-4" style={{ color: GRAY_DARK }}>Cần tư vấn thêm?</h3>
                <ul className="space-y-3 mb-4">
                  {CONTACT_INFO.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FEFCE8', color: BRAND }}>
                        {React.cloneElement(item.icon, { size: 16 })}
                      </span>
                      <span className="text-sm text-slate-500"><span className="font-bold block" style={{ color: GRAY_DARK }}>{item.title}</span>{item.desc}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/contact" className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: BRAND }}>
                  Gửi yêu cầu tư vấn <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 10. CTA TƯ VẤN */}
      <section className="relative overflow-hidden" style={{ backgroundColor: GRAY_DARK }}>
        <div
          className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: `radial-gradient(circle, ${BRAND}33 0%, transparent 70%)` }}
        />
        <div className="hc-wrap hc-wrap-sm text-center relative">
          <h2 className="text-2xl md:text-4xl font-black text-white mb-4 tracking-tight">
            {ctaTitle ? ctaTitle : (<>BẠN ĐANG TÌM <span style={{ color: BRAND }}>CẤU HÌNH TRONG MƠ?</span></>)}
          </h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            {ctaSubtitle}
          </p>
          <a
            href="tel:19008198"
            className="inline-flex items-center justify-center gap-2 text-white font-bold py-4 rounded-xl transition-transform active:scale-95 shadow-lg"
            style={{ backgroundColor: BRAND, paddingLeft: '2.25rem', paddingRight: '2.25rem' }}
          >
            <PhoneCall size={20} /> Gọi ngay 1900 8198
          </a>
        </div>
      </section>

    </main>
  );
}
