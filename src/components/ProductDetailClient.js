'use client';

import { handleImageError } from '@/lib/imageFallback';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProductCard from '@/components/common/ProductCard';
import {
  ShoppingCart, ShieldCheck, Truck, Cpu,
  Monitor, HardDrive, Weight, ChevronRight, ChevronLeft,
  CreditCard, Zap, Layers, Heart, X, Star,
  Settings2, BatteryFull, Laptop2, Plug, Award,
} from 'lucide-react';

const HIGHLIGHT_ICONS = {
  'CPU': <Cpu size={20} />,
  'Card đồ họa': <Zap size={20} />,
  'RAM': <Layers size={20} />,
  'Màn hình': <Monitor size={20} />,
};
const DEFAULT_HIGHLIGHT_ICON = <Settings2 size={20} />;

// description được lưu dạng "### Heading\nĐoạn văn...\n\n### Heading2\n..."
function parseDescription(text) {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const match = block.match(/^###\s*(.+?)\n([\s\S]*)$/);
      if (match) return { heading: match[1].trim(), body: match[2].trim() };
      return { heading: null, body: block };
    });
}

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
          <h2 className="text-3xl font-black text-brand-600 tracking-tighter uppercase italic">
            Laptop<span className="text-slate-900">Center</span>
          </h2>
          <div className="mt-4 flex justify-center">
            <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center animate-bounce">
               <Heart size={40} className="text-brand-600" fill="currentColor" />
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
            className="py-4 rounded-2xl border-2 border-brand-600 text-brand-600 font-black text-xs uppercase tracking-widest hover:bg-brand-50 transition-all active:scale-95"
          >
            Đăng ký
          </button>
          <button
            onClick={() => router.push('/login')}
            className="py-4 rounded-2xl bg-brand-600 text-white font-black text-xs uppercase tracking-widest hover:bg-brand-700 shadow-lg shadow-brand-100 transition-all active:scale-95"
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
// MAIN COMPONENT: PRODUCT DETAIL
// ==========================================
const ProductDetailClient = ({ product, relatedProducts = [] }) => {
  const router = useRouter();
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const basePrice = Number(product?.price) || 0;
  const descriptionSections = parseDescription(product.description);
  const highlightSpecs = Array.isArray(product.highlight_specs) ? product.highlight_specs : [];

  // Gallery: ảnh chính + tối đa 4 ảnh phụ (bảng product_images)
  // Ảnh phụ tải lỗi (link ngoài chết/bị chặn) sẽ bị bỏ khỏi gallery thay vì hiện ô trống.
  const [brokenImages, setBrokenImages] = useState([]);
  const allImages = [product.display_image, ...(Array.isArray(product.gallery) ? product.gallery : [])]
    .filter((url, idx, arr) => url && arr.indexOf(url) === idx)
    .filter((url, idx) => idx === 0 || !brokenImages.includes(url));
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const markBroken = (url) => {
    if (url === product.display_image) return; // ảnh chính đã có ảnh dự phòng
    setBrokenImages((prev) => (prev.includes(url) ? prev : [...prev, url]));
    setActiveImageIndex(0);
  };
  const activeImage = allImages[activeImageIndex] || product.display_image;
  const showGalleryNav = allImages.length > 1;
  const goToImage = (idx) => setActiveImageIndex(((idx % allImages.length) + allImages.length) % allImages.length);

  const specRows = [
    { label: 'CPU', value: product.cpu, icon: <Cpu size={16} /> },
    { label: 'RAM', value: product.ram, icon: <Layers size={16} /> },
    { label: 'Ổ cứng', value: product.storage, icon: <HardDrive size={16} /> },
    { label: 'Card đồ họa', value: product.vga, icon: <Zap size={16} /> },
    { label: 'Màn hình', value: product.screen, icon: <Monitor size={16} /> },
    { label: 'Pin', value: product.battery, icon: <BatteryFull size={16} /> },
    { label: 'Hệ điều hành', value: product.os, icon: <Laptop2 size={16} /> },
    { label: 'Trọng lượng', value: product.weight_size, icon: <Weight size={16} /> },
    { label: 'Cổng kết nối', value: product.ports, icon: <Plug size={16} /> },
    { label: 'Bảo hành', value: `${product.warranty_months || 12} tháng`, icon: <Award size={16} /> },
  ];

  // ==========================================
  // HÀM ĐỒNG BỘ GIỎ HÀNG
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
      {/* BREADCRUMB */}
      <nav className="max-w-[1400px] mx-auto px-4 md:px-8 pt-6 flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wide overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-brand-600 transition-colors shrink-0">Trang chủ</Link>
        <ChevronRight size={12} className="shrink-0" />
        <Link href="/products" className="hover:text-brand-600 transition-colors shrink-0">Laptop</Link>
        <ChevronRight size={12} className="shrink-0" />
        <Link href={{ pathname: '/products', query: { brand: product.brand } }} className="hover:text-brand-600 transition-colors shrink-0">
          {product.brand}
        </Link>
        <ChevronRight size={12} className="shrink-0" />
        <span className="text-slate-600 normal-case truncate">{product.name}</span>
      </nav>

      <main className="max-w-[1400px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 mt-6">

          {/* CỘT TRÁI: HÌNH ẢNH */}
          <div className="lg:col-span-7 xl:col-span-7">
            <div className="sticky top-10 space-y-4">
              <div className="relative aspect-square md:aspect-[4/3] bg-white border border-slate-100 rounded-[2.5rem] p-8 md:p-12 flex items-center justify-center overflow-hidden shadow-sm">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-700 ease-out"
                  onError={(e) => { if (activeImage === product.display_image) handleImageError(e); else markBroken(activeImage); }}
                />
                {product.is_featured === 1 && (
                  <span className="absolute top-6 left-6 bg-brand-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-200">
                    Hot Pick
                  </span>
                )}

                {/* Mũi tên chuyển ảnh - chủ yếu dùng trên mobile khi không có chỗ cho thumbnail */}
                {showGalleryNav && (
                  <>
                    <button
                      type="button"
                      onClick={() => goToImage(activeImageIndex - 1)}
                      aria-label="Ảnh trước"
                      className="md:hidden absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center text-slate-700 active:scale-90 transition-transform"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => goToImage(activeImageIndex + 1)}
                      aria-label="Ảnh tiếp theo"
                      className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center text-slate-700 active:scale-90 transition-transform"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>

              {/* Dải thumbnail - ẩn trên mobile (đã có mũi tên), hiện từ sm trở lên */}
              {showGalleryNav && (
                <div className="hidden sm:flex gap-3 overflow-x-auto pb-1">
                  {allImages.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => goToImage(idx)}
                      className={`shrink-0 w-20 h-20 rounded-2xl border-2 bg-white p-2 flex items-center justify-center transition-all ${
                        idx === activeImageIndex ? 'border-brand-600 shadow-md' : 'border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <img src={img} alt={`${product.name} - ảnh ${idx + 1}`} className="max-w-full max-h-full object-contain" onError={(e) => { if (img === product.display_image) handleImageError(e); else markBroken(img); }} />
                    </button>
                  ))}
                </div>
              )}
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

                {/* Trạng thái đánh giá - trung thực, chưa có bảng reviews thật */}
                <div className="flex items-center gap-2 text-slate-300">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} />)}
                  </div>
                  <span className="text-xs font-bold text-slate-400">Chưa có đánh giá</span>
                </div>

                {/* BADGE THÔNG SỐ NỔI BẬT */}
                {highlightSpecs.length > 0 && (
                  <div className="grid grid-cols-2 gap-3">
                    {highlightSpecs.map((spec, i) => (
                      <div key={i} className="flex items-center gap-3 p-3.5 bg-white border border-slate-100 rounded-2xl shadow-sm">
                        <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                          {HIGHLIGHT_ICONS[spec.label] || DEFAULT_HIGHLIGHT_ICON}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{spec.label}</p>
                          <p className="text-xs font-bold text-slate-800 truncate">{spec.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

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
                  <div className={`w-2.5 h-2.5 rounded-full ${product.stock_quantity > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-brand-500'}`}></div>
                  <span className={`text-sm font-bold uppercase tracking-widest ${product.stock_quantity > 0 ? 'text-emerald-600' : 'text-brand-600'}`}>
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
                    <span className="text-[10px] font-bold text-slate-500 uppercase leading-tight">Bảo hành<br/>{product.warranty_months || 12} tháng</span>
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
                    className="flex-1 bg-brand-600 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-[0.15em] transition-all hover:bg-brand-700 hover:shadow-xl hover:shadow-brand-100 active:scale-[0.98] disabled:opacity-40"
                  >
                    Mua ngay
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* THÔNG SỐ KỸ THUẬT + MÔ TẢ */}
        <div className="mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 border-t border-slate-100 pt-20">
          <div className="lg:col-span-8 space-y-20">
            {/* BẢNG THÔNG SỐ KỸ THUẬT */}
            <section>
              <h2 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-4 uppercase tracking-tighter">
                <Settings2 size={28} className="text-brand-600" /> Thông số kỹ thuật
              </h2>

              <div className="bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <tbody>
                    {specRows.map((row, i) => (
                      <tr key={row.label} className={i % 2 === 1 ? 'bg-slate-50/60' : ''}>
                        <th scope="row" className="w-2/5 md:w-1/3 px-6 md:px-8 py-4 align-top">
                          <div className="flex items-center gap-3 text-slate-500">
                            <span className="text-slate-400 shrink-0">{row.icon}</span>
                            <span className="text-xs font-black uppercase tracking-widest">{row.label}</span>
                          </div>
                        </th>
                        <td className="px-6 md:px-8 py-4 text-sm font-bold text-slate-800">
                          {row.value || 'Theo tiêu chuẩn'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* MÔ TẢ SẢN PHẨM */}
            {descriptionSections.length > 0 && (
              <section>
                <h2 className="text-2xl font-black text-slate-900 mb-10 uppercase tracking-tighter">
                  Mô tả sản phẩm
                </h2>
                <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-sm p-8 md:p-10 space-y-8">
                  {descriptionSections.map((section, i) => (
                    <div key={i}>
                      {section.heading && (
                        <h3 className="text-sm font-black text-brand-600 uppercase tracking-widest mb-3">{section.heading}</h3>
                      )}
                      <p className="text-sm text-slate-600 leading-relaxed">{section.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* SIDEBAR VOUCHER */}
          <aside className="lg:col-span-4">
            <div className="sticky top-10 space-y-8">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                <CreditCard size={28} className="text-brand-600" /> Đặc quyền mua hàng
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

        {/* SẢN PHẨM TƯƠNG TỰ */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 pt-20 border-t border-slate-100">
            <h2 className="text-2xl font-black text-slate-900 mb-10 uppercase tracking-tighter">
              Sản phẩm tương tự
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </section>
        )}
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

const VoucherCard = ({ code, title, desc }) => (
  <div className="p-6 rounded-[2rem] border-2 border-slate-100 bg-white relative overflow-hidden">
    <div className="flex justify-between items-start mb-4 relative z-10">
      <span className="px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest bg-brand-50 text-brand-600">
        {title}
      </span>
    </div>
    <h4 className="text-2xl font-black text-slate-900 mb-1 tracking-tighter uppercase relative z-10">{code}</h4>
    <p className="text-xs font-medium text-slate-400 leading-relaxed relative z-10">{desc}</p>
  </div>
);

export default ProductDetailClient;
