'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { 
  ShoppingCart, ShieldCheck, Truck, Settings, Cpu, 
  Monitor, HardDrive, Battery, Weight, ArrowLeft, 
  CreditCard, Keyboard, Globe, Info, Box, CheckCircle,
  Zap, Laptop, Layers, ChevronRight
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

  // 1. Khởi tạo & Cuộn trang
  useEffect(() => {
    setMounted(true);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  // 2. Fetch dữ liệu sản phẩm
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

  // 3. Đảm bảo cuộn lên đầu sau khi nạp dữ liệu xong
  useEffect(() => {
    if (!loading && product) {
      window.scrollTo(0, 0);
    }
  }, [loading, product]);

  // Tính toán giá bằng useMemo để tối ưu hiệu suất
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
    <div style={loadingCenter}>
      <div style={spinnerStyle}></div>
      <p style={{ marginTop: '15px', fontWeight: '500' }}>Đang nạp thông số kỹ thuật...</p>
    </div>
  );

  if (!product) return (
    <div style={loadingCenter}>
      <div style={{ fontSize: '48px', marginBottom: '20px' }}>📦</div>
      <h2 style={{ color: '#1e293b' }}>Sản phẩm không tồn tại</h2>
      <button onClick={() => router.push('/products')} style={backBtn}>Quay lại cửa hàng</button>
    </div>
  );

  return (
    <div style={containerStyle}>
      <button onClick={() => router.back()} style={backBtn}>
        <ArrowLeft size={16} /> Quay lại danh sách
      </button>

      <div style={mainGrid}>
        {/* KHỐI ẢNH SẢN PHẨM */}
        <div style={imageWrapper}>
          <img 
            src={product.image_url} 
            alt={product.name} 
            style={mainImage}
            onError={(e) => { e.target.src = '/no-image.png'; }} 
          />
          {product.is_featured === 1 && <div style={featuredBadge}>SẢN PHẨM HOT</div>}
        </div>

        {/* KHỐI THÔNG TIN THANH TOÁN */}
        <div style={infoWrapper} id="price-section">
          <div style={badgeRow}>
            <span style={brandTag}>{product.brand || 'CHÍNH HÃNG'}</span>
            <span style={categoryTag}>{product.category_name || 'LAPTOP'}</span>
          </div>
          
          <h1 style={productName}>{product.name}</h1>
          
          <div style={priceRow}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {discount > 0 && (
                <span style={appliedText}>
                   Tiết kiệm: -{discount.toLocaleString()}₫ ({appliedCode})
                </span>
              )}
              <span style={currentPrice}>{finalPrice.toLocaleString()}₫</span>
            </div>
            {(Number(product.old_price) > finalPrice) && (
              <span style={oldPrice}>{Number(product.old_price).toLocaleString()}₫</span>
            )}
          </div>

          <div style={stockInfo}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Box size={18} color={product.stock_quantity > 0 ? "#27ae60" : "#ef4444"} />
              <span style={{ color: product.stock_quantity > 0 ? "#27ae60" : "#ef4444", fontWeight: '700' }}>
                {product.stock_quantity > 0 ? `Sẵn hàng: ${product.stock_quantity}` : "Tạm hết hàng"}
              </span>
            </div>
          </div>

          <div style={policyBox}>
            <div style={policyItem}><Truck size={18} /> Giao hàng nhanh miễn phí toàn quốc</div>
            <div style={policyItem}><ShieldCheck size={18} /> Bảo hành chính hãng 24 tháng</div>
          </div>

          <div style={actionRow}>
            <button 
                style={{...buyBtn, opacity: product.stock_quantity <= 0 ? 0.5 : 1}} 
                onClick={() => addToCart && addToCart({...product, price: finalPrice})}
                disabled={product.stock_quantity <= 0}
            >
              <ShoppingCart size={20} /> THÊM GIỎ HÀNG
            </button>
            <button 
                style={{...buyNowBtn, opacity: product.stock_quantity <= 0 ? 0.5 : 1}} 
                onClick={handleBuyNow}
                disabled={product.stock_quantity <= 0}
            >
                MUA NGAY
            </button>
          </div>
        </div>
      </div>

      <div style={detailsGrid}>
        <div style={specsColumn}>
          <h2 style={sectionTitle}><Settings size={22} color="#d32f2f" /> Thông số kỹ thuật chi tiết</h2>
          
          <div style={specsListContainer}>
            <div style={specGroupTitle}>Vi xử lý & Đồ họa</div>
            <SpecRow label="CPU" value={product.cpu} detail={product.cpu_detail} icon={<Cpu size={16}/>} />
            <SpecRow label="Card đồ họa" value={product.vga} detail={product.vga_detail} icon={<Zap size={16}/>} />
            
            <div style={specGroupTitle}>Bộ nhớ & Lưu trữ</div>
            <SpecRow label="RAM" value={product.ram} detail={product.ram_detail} icon={<Layers size={16}/>} />
            <SpecRow label="Ổ cứng" value={product.storage} detail={product.storage_detail} icon={<HardDrive size={16}/>} />
            
            <div style={specGroupTitle}>Màn hình & Kết nối</div>
            <SpecRow label="Màn hình" value={product.screen} detail={product.screen_detail} icon={<Monitor size={16}/>} />
            <SpecRow label="Cổng kết nối" value={product.ports} icon={<Globe size={16}/>} />
            
            <div style={specGroupTitle}>Thông tin chung</div>
            <SpecRow label="Bàn phím" value={product.keyboard} icon={<Keyboard size={16}/>} />
            <SpecRow label="Hệ điều hành" value={product.os} icon={<Laptop size={16}/>} />
            <SpecRow label="Pin" value={product.battery} icon={<Battery size={16}/>} />
            <SpecRow label="Trọng lượng" value={product.weight_size} icon={<Weight size={16}/>} />
          </div>

          {product.description && (
            <div style={descriptionBox}>
              <h2 style={sectionTitle}><Info size={22} color="#d32f2f" /> Đặc điểm nổi bật</h2>
              <div style={descContent}>{product.description}</div>
            </div>
          )}
        </div>

        <div style={descColumn}>
          <h2 style={sectionTitle}><CreditCard size={22} color="#d32f2f" /> Ưu đãi độc quyền</h2>
          <div style={voucherContainer}>
            <VoucherItem 
                code="LAPTOP2026" 
                amount={500000} 
                title="MÃ GIẢM GIÁ HÈ"
                desc="Giảm trực tiếp 500.000₫ cho dòng Laptop Gaming."
                applied={appliedCode === 'LAPTOP2026'}
                onApply={() => applyVoucher(500000, 'LAPTOP2026')}
            />
            <VoucherItem 
                code="SVDIGITAL" 
                amount={200000} 
                title="ƯU ĐÃI SINH VIÊN"
                desc="Giảm thêm 200.000₫ dành cho học sinh, sinh viên."
                applied={appliedCode === 'SVDIGITAL'}
                onApply={() => applyVoucher(200000, 'SVDIGITAL')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Các Component phụ ---
const SpecRow = ({ label, value, detail, icon }) => (
  <div style={specRowItem}>
    <div style={specLabelCol}>
      <span style={specIconStyle}>{icon}</span>
      <span style={specLabelText}>{label}</span>
    </div>
    <div style={specValueCol}>
      <div style={specValueMain}>{value || 'Đang cập nhật'}</div>
      {detail && <div style={specValueDetail}>{detail}</div>}
    </div>
  </div>
);

const VoucherItem = ({ code, amount, title, desc, applied, onApply }) => (
  <div 
    style={{
      ...voucherItemStyle, 
      borderColor: applied ? '#27ae60' : '#e2e8f0', 
      backgroundColor: applied ? '#f0fff4' : '#fff',
      transform: applied ? 'scale(1.02)' : 'scale(1)'
    }} 
    onClick={onApply}
  >
    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: '10px'}}>
      <span style={{...voucherBadge, background: applied ? '#27ae60' : '#d32f2f'}}>{title}</span>
      {applied && <CheckCircle size={18} color="#27ae60" />}
    </div>
    <div style={voucherCodeText}>{code}</div>
    <div style={voucherDescText}>{desc}</div>
    <div style={{...applyBtn, color: applied ? '#27ae60' : '#3182ce'}}>
      {applied ? 'Đã áp dụng' : 'Áp dụng ngay'} <ChevronRight size={14} />
    </div>
  </div>
);

// --- HỆ THỐNG STYLES ---
const SYSTEM_FONTS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const containerStyle = { maxWidth: '1240px', margin: '0 auto', padding: '40px 20px', fontFamily: SYSTEM_FONTS, color: '#1e293b' };
const loadingCenter = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', color: '#64748b' };
const spinnerStyle = { width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid #d32f2f', borderRadius: '50%', animation: 'spin 1s linear infinite' };
const backBtn = { border: 'none', background: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '25px', fontWeight: '600', fontSize: '14px', transition: '0.2s' };
const mainGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '50px', marginBottom: '60px' };
const imageWrapper = { border: '1px solid #f1f5f9', borderRadius: '24px', padding: '40px', backgroundColor: '#fff', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' };
const mainImage = { width: '100%', height: 'auto', maxHeight: '420px', objectFit: 'contain' };
const featuredBadge = { position: 'absolute', top: '20px', left: '20px', background: '#d32f2f', color: '#fff', padding: '6px 16px', borderRadius: '30px', fontSize: '11px', fontWeight: '800', letterSpacing: '1px' };
const infoWrapper = { display: 'flex', flexDirection: 'column', justifyContent: 'center' };
const badgeRow = { display: 'flex', gap: '10px', marginBottom: '15px' };
const brandTag = { background: '#1e293b', color: '#fff', padding: '6px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' };
const categoryTag = { background: '#f1f5f9', color: '#475569', padding: '6px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' };
const productName = { fontSize: '36px', fontWeight: '800', margin: '0 0 20px 0', lineHeight: '1.2', color: '#0f172a', letterSpacing: '-0.5px' };
const priceRow = { display: 'flex', alignItems: 'flex-end', gap: '20px', margin: '20px 0' };
const currentPrice = { fontSize: '42px', fontWeight: '900', color: '#d32f2f', letterSpacing: '-1.5px' };
const oldPrice = { fontSize: '22px', color: '#94a3b8', textDecoration: 'line-through', marginBottom: '8px' };
const appliedText = { fontSize: '14px', color: '#10b981', fontWeight: '700', marginBottom: '4px' };
const stockInfo = { margin: '20px 0', paddingBottom: '20px', borderBottom: '1px solid #f1f5f9' };
const policyBox = { marginBottom: '30px' };
const policyItem = { display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px', marginBottom: '15px', color: '#475569', fontWeight: '500' };
const actionRow = { display: 'flex', gap: '15px' };
const buyBtn = { flex: '1.2', padding: '18px', background: '#1e293b', color: '#fff', border: 'none', borderRadius: '14px', fontWeight: '700', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '10px', transition: '0.2s' };
const buyNowBtn = { flex: '1', padding: '18px', background: '#d32f2f', color: '#fff', border: 'none', borderRadius: '14px', fontWeight: '700', cursor: 'pointer', transition: '0.2s' };
const detailsGrid = { display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '50px', borderTop: '1px solid #f1f5f9', paddingTop: '50px' };
const sectionTitle = { fontSize: '24px', fontWeight: '800', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '12px', color: '#0f172a' };
const specsListContainer = { background: '#fff', border: '1px solid #edf2f7', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' };
const specGroupTitle = { padding: '14px 24px', background: '#f8fafc', color: '#64748b', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', borderBottom: '1px solid #edf2f7' };
const specRowItem = { display: 'flex', alignItems: 'flex-start', padding: '20px 24px', borderBottom: '1px solid #f1f5f9' };
const specLabelCol = { flex: '0 0 35%', display: 'flex', alignItems: 'center', gap: '15px' };
const specIconStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '10px', background: '#fff1f1', color: '#d32f2f' };
const specLabelText = { fontSize: '14px', fontWeight: '700', color: '#475569' };
const specValueCol = { flex: '1', paddingLeft: '10px' };
const specValueMain = { fontSize: '15px', fontWeight: '600', color: '#1e293b', lineHeight: '1.4' };
const specValueDetail = { fontSize: '13px', color: '#94a3b8', marginTop: '4px', fontWeight: '400' };
const descriptionBox = { marginTop: '50px' };
const descContent = { fontSize: '16px', lineHeight: '1.8', color: '#475569', whiteSpace: 'pre-line' };
const voucherContainer = { display: 'flex', flexDirection: 'column', gap: '20px' };
const voucherItemStyle = { padding: '25px', borderRadius: '20px', border: '1px solid', cursor: 'pointer', transition: 'all 0.3s ease', position: 'relative' };
const voucherBadge = { color: '#fff', padding: '4px 12px', borderRadius: '6px', fontSize: '10px', fontWeight: '800' };
const voucherCodeText = { fontSize: '24px', fontWeight: '900', color: '#0f172a', marginBottom: '8px', letterSpacing: '1px' };
const voucherDescText = { fontSize: '14px', color: '#64748b', lineHeight: '1.5', marginBottom: '15px' };
const applyBtn = { fontSize: '14px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' };
const specsColumn = { minWidth: '320px' };
const descColumn = { minWidth: '280px' };

export default ProductDetail;