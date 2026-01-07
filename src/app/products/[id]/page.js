'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { 
  ShoppingCart, ShieldCheck, Truck, Settings, Cpu, 
  Monitor, HardDrive, Battery, Weight, ArrowLeft, 
  CreditCard, Keyboard, Globe, Info, Box, CheckCircle,
  Zap, Laptop, Layers, ChevronRight, Star, Heart
} from 'lucide-react';

const ProductDetail = ({ addToCart }) => {
  const params = useParams();
  const id = params?.id; 
  const router = useRouter();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState(null);
  const [mounted, setMounted] = useState(false);

  const API_IMAGE_BASE = "/uploads/";

  useEffect(() => {
    setMounted(true);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const fetchProductDetail = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await axios.get(`/api/products/${id}`);
        if (res.data) {
          const data = res.data;
          setProduct({
            ...data,
            image_url: data.image_main?.startsWith('http') 
              ? data.image_main 
              : `${API_IMAGE_BASE}${data.image_main || 'no-image.png'}`
          });
        }
      } catch (error) {
        console.error("Lỗi Fetch API:", error.response?.data || error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetail();
  }, [id]);

  useEffect(() => {
    if (!loading && product) {
      window.scrollTo(0, 0);
    }
  }, [loading, product]);

  const { basePrice, finalPrice } = useMemo(() => {
    const base = Number(product?.price) || 0;
    return {
      basePrice: base,
      finalPrice: Math.max(0, base - discount)
    };
  }, [product?.price, discount]);

  const applyVoucher = (amount, code) => {
    if (appliedCode === code) {
      setDiscount(0);
      setAppliedCode(null);
    } else {
      setDiscount(amount);
      setAppliedCode(code);
      document.getElementById('price-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleBuyNow = () => {
    if (product) {
      const discountedProduct = { 
        ...product, 
        price: finalPrice,
        appliedVoucher: appliedCode 
      };
      if (addToCart) addToCart(discountedProduct);
      router.push('/checkout');
    }
  };

  if (!mounted) return null;

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-500">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="font-semibold tracking-wide uppercase text-xs">Đang tải cấu hình thiết bị...</p>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
        <Box size={40} className="text-slate-300" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800 mb-4">Sản phẩm không khả dụng</h2>
      <button onClick={() => router.push('/products')} className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all">
        <ArrowLeft size={18} /> Quay lại cửa hàng
      </button>
    </div>
  );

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
                  src={product.image_url} 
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

                <div className="flex items-center gap-4">
                   <div className="flex text-amber-400"><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/></div>
                   <span className="text-xs font-bold text-slate-400 border-l pl-4 uppercase tracking-widest leading-none">5.0 (24 Đánh giá)</span>
                </div>

                <div className="p-6 md:p-8 bg-white border border-slate-100 rounded-[2rem] shadow-sm space-y-2">
                  {discount > 0 && (
                    <p className="text-emerald-600 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                      <CheckCircle size={14}/> Tiết kiệm -{discount.toLocaleString()}₫ ({appliedCode})
                    </p>
                  )}
                  <div className="flex items-baseline gap-4 flex-wrap">
                    <span className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">
                      {finalPrice.toLocaleString()}<span className="text-2xl ml-1">₫</span>
                    </span>
                    {(Number(product.old_price) > finalPrice) && (
                      <span className="text-lg md:text-xl text-slate-300 line-through font-medium italic">
                        {Number(product.old_price).toLocaleString()}₫
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 px-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${product.stock_quantity > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                  <span className={`text-sm font-bold uppercase tracking-widest ${product.stock_quantity > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {product.stock_quantity > 0 ? `Trong kho còn ${product.stock_quantity} máy` : "Liên hệ đặt hàng"}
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
                    onClick={() => addToCart && addToCart({...product, price: finalPrice})}
                    className="flex-1 group relative flex items-center justify-center gap-3 bg-slate-900 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-[0.15em] transition-all hover:bg-black active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <ShoppingCart size={20} /> Thêm giỏ hàng
                  </button>
                  <button 
                    disabled={product.stock_quantity <= 0}
                    onClick={handleBuyNow}
                    className="flex-1 bg-red-600 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-[0.15em] transition-all hover:bg-red-700 hover:shadow-xl hover:shadow-red-100 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Mua ngay
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* THÔNG SỐ KỸ THUẬT VÀ MÔ TẢ */}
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

                <SpecGroup title="Hiển thị & Kết nối">
                  <SpecRow label="Màn hình" value={product.screen} detail={product.screen_detail} icon={<Monitor size={18}/>} />
                  <SpecRow label="Cổng giao tiếp" value={product.ports} icon={<Globe size={18}/>} />
                </SpecGroup>

                <SpecGroup title="Thông số khác">
                  <SpecRow label="Bàn phím" value={product.keyboard} icon={<Keyboard size={18}/>} />
                  <SpecRow label="Hệ điều hành" value={product.os} icon={<Laptop size={18}/>} />
                  <SpecRow label="Dung lượng Pin" value={product.battery} icon={<Battery size={18}/>} />
                  <SpecRow label="Trọng lượng" value={product.weight_size} icon={<Weight size={18}/>} />
                </SpecGroup>
              </div>
            </section>

            {product.description && (
              <section className="animate-in fade-in duration-1000">
                <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-4 uppercase tracking-tighter">
                  <Info size={28} className="text-red-600" /> Mô tả sản phẩm
                </h2>
                <div className="bg-white p-8 md:p-12 border border-slate-100 rounded-[2.5rem] shadow-sm">
                   <div className="prose prose-slate prose-lg max-w-none text-slate-600 leading-relaxed whitespace-pre-line font-medium">
                    {product.description}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* SIDEBAR ƯU ĐÃI */}
          <aside className="lg:col-span-4">
            <div className="sticky top-10 space-y-8">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                <CreditCard size={28} className="text-red-600" /> Đặc quyền mua hàng
              </h2>
              
              <div className="flex flex-col gap-4">
                <VoucherCard 
                    code="LAPTOP2026" 
                    title="Summer Sale"
                    desc="Giảm trực tiếp 500.000₫ cho sinh viên ngành công nghệ."
                    applied={appliedCode === 'LAPTOP2026'}
                    onApply={() => applyVoucher(500000, 'LAPTOP2026')}
                />
                <VoucherCard 
                    code="SVDIGITAL" 
                    title="Edu Discount"
                    desc="Ưu đãi thêm 200.000₫ khi thanh toán qua ví điện tử."
                    applied={appliedCode === 'SVDIGITAL'}
                    onApply={() => applyVoucher(200000, 'SVDIGITAL')}
                />
              </div>

              <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="font-black uppercase tracking-widest text-xs text-slate-400 mb-4">Hỗ trợ kỹ thuật</h3>
                  <p className="text-xl font-bold leading-tight mb-6">Bạn cần tư vấn thêm về cấu hình này?</p>
                  <button className="w-full bg-white text-slate-900 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-colors">Chat với chuyên gia</button>
                </div>
                <div className="absolute -right-4 -bottom-4 opacity-10">
                  <Settings size={120} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

// Components bổ trợ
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
      <span className="text-xs font-black text-slate-500 uppercase tracking-widest leading-none">{label}</span>
    </div>
    <div className="md:w-2/3 md:pl-8">
      <div className="text-sm font-bold text-slate-800 leading-tight">{value || 'Theo tiêu chuẩn'}</div>
      {detail && <div className="text-[11px] font-medium text-slate-400 mt-1 italic leading-tight">{detail}</div>}
    </div>
  </div>
);

const VoucherCard = ({ code, title, desc, applied, onApply }) => (
  <div 
    onClick={onApply}
    className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all duration-500 relative overflow-hidden group ${
      applied ? 'border-emerald-500 bg-emerald-50/30 ring-4 ring-emerald-500/5' : 'border-slate-100 bg-white hover:border-slate-300'
    }`}
  >
    <div className="flex justify-between items-start mb-4 relative z-10">
      <span className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${applied ? 'bg-emerald-600 text-white' : 'bg-red-50 text-red-600'}`}>
        {title}
      </span>
      {applied && <CheckCircle size={20} className="text-emerald-600 animate-in zoom-in duration-300" />}
    </div>
    <h4 className="text-2xl font-black text-slate-900 mb-1 tracking-tighter uppercase relative z-10">{code}</h4>
    <p className="text-xs font-medium text-slate-400 leading-relaxed mb-6 relative z-10">{desc}</p>
    <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors ${applied ? 'text-emerald-600' : 'text-blue-600'}`}>
      {applied ? '✓ Đã áp dụng thành công' : 'Áp dụng mã này'} <ChevronRight size={14} className={applied ? 'hidden' : 'block group-hover:translate-x-1 transition-transform'} />
    </div>
    <div className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full transition-colors ${applied ? 'bg-emerald-100/50' : 'bg-slate-50 group-hover:bg-slate-100/80'}`} />
  </div>
);

export default ProductDetail;