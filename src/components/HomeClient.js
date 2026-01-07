'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ChevronRight, Laptop, Smartphone, Headphones, 
  Watch, MousePointer2, Zap, ShieldCheck, Truck, RefreshCw 
} from 'lucide-react';

export default function HomeClient({ initialProducts }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND' 
    }).format(price || 0);
  };

  return (
    <main className="home-wrapper">
      
      {/* 1. HERO SECTION - Sử dụng Viewport Units để luôn vừa màn hình */}
      <section className="hero-section">
        <div className="hero-bg-wrapper">
          <img 
            src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=1600" 
            alt="Hero" 
            className="hero-image" 
          />
          <div className="hero-overlay"></div>
        </div>
        
        <div className="container-custom relative z-10">
          <div className="hero-content">
            <span className="badge-new">
              New Arrival 2026
            </span>
            <h1 className="hero-title">
              LAPTOP <span className="text-red-500">GAMING</span> <br/> 
              THẾ HỆ MỚI
            </h1>
            <p className="hero-description">
              Trải nghiệm hiệu năng đỉnh cao với chip Intel Core Ultra và RTX 50-Series. Sức mạnh dẫn đầu mọi cuộc chơi.
            </p>
            <div className="hero-actions">
              <Link href="/products" prefetch={true} className="btn-primary">
                Mua ngay
              </Link>
              <button className="btn-secondary">
                Xem trả góp
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BADGES - Sử dụng Grid linh hoạt */}
      <div className="container-custom -mt-10 md:-mt-16 relative z-20">
        <div className="trust-badges-grid">
          {[
            { icon: <Truck />, title: "Giao hàng nhanh", desc: "Miễn phí từ 10tr" },
            { icon: <ShieldCheck />, title: "Bảo hành dài", desc: "Lên đến 24 tháng" },
            { icon: <RefreshCw />, title: "Đổi trả dễ dàng", desc: "Trong vòng 30 ngày" },
            { icon: <Zap />, title: "Hỗ trợ 24/7", desc: "Kỹ thuật chuyên sâu" }
          ].map((item, index) => (
            <div key={index} className="badge-item">
              <div className="badge-icon-box">{item.icon}</div>
              <div>
                <h4 className="badge-title">{item.title}</h4>
                <p className="badge-desc">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. CATEGORY ICONS - Scrolling linh hoạt trên Mobile */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          <div className="category-scroll">
            {[
              { icon: <Laptop />, name: "Văn Phòng" },
              { icon: <Zap />, name: "Gaming" },
              { icon: <Smartphone />, name: "Macbook" },
              { icon: <MousePointer2 />, name: "Linh kiện" },
              { icon: <Headphones />, name: "Phụ kiện" },
              { icon: <Watch />, name: "Đồng hồ" }
            ].map((cat, i) => (
              <div key={i} className="cat-item-wrapper group">
                <div className="cat-icon-circle">
                  {cat.icon}
                </div>
                <span className="cat-name">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS - Tối ưu tỷ lệ ảnh */}
      <section className="bg-slate-50 py-16 md:py-24">
        <div className="container-custom">
          <div className="section-header">
            <div>
              <div className="exclusive-label">
                <div className="h-[2px] w-8 md:w-12 bg-red-600"></div>
                <span>Exclusive deals</span>
              </div>
              <h2 className="section-title">SẢN PHẨM <span className="text-red-600">HOT NHẤT</span></h2>
            </div>
            <Link href="/products" prefetch={true} className="view-all-link">
              Xem tất cả <ChevronRight size={20} className="arrow-icon" />
            </Link>
          </div>
          
          <div className="product-grid">
            {initialProducts.map(prod => (
              <Link key={prod.id} href={`/products/${prod.id}`} prefetch={true} className="product-card">
                <div className="product-image-container">
                  <img src={prod.display_image} className="product-img" alt={prod.name} loading="lazy" />
                </div>
                <div className="product-info">
                    <h3 className="product-name">{prod.name}</h3>
                    <p className="product-price">{formatPrice(prod.price)}</p>
                    <div className="product-tag">Trả góp 0%</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROMOTION BANNER - Co giãn nội dung */}
      <section className="container-custom py-20">
        <div className="promo-banner">
          <div className="promo-content">
            <h2 className="promo-title">Cần tư vấn cấu hình <br className="hidden md:block"/> chuyên sâu?</h2>
            <p className="promo-desc">Chúng tôi sẽ liên hệ tư vấn trong vòng 5 phút để giúp bạn chọn được chiếc Laptop ưng ý nhất.</p>
            <div className="promo-form">
              <input type="text" placeholder="Số điện thoại của bạn..." className="promo-input" />
              <button className="promo-btn">Gửi yêu cầu</button>
            </div>
          </div>
          <div className="promo-stats">
            <div className="text-6xl md:text-8xl font-black text-red-600 tracking-tighter">24/7</div>
            <p className="stats-label">Hỗ trợ kỹ thuật</p>
          </div>
        </div>
      </section>

      <style jsx global>{`
        /* BIẾN GLOBAL ĐỂ DỄ DÀNG CẤU TRÚC */
        :root {
          --container-width: 1400px;
          --red-primary: #D32F2F;
        }

        .home-wrapper { background: #fff; min-height: 100vh; overflow-x: hidden; }
        
        .container-custom {
          width: 92%;
          max-width: var(--container-width);
          margin: 0 auto;
        }

        /* HERO SECTION OPTIMIZATION */
        .hero-section {
          position: relative;
          height: clamp(500px, 80vh, 750px); /* Co giãn chiều cao thông minh */
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .hero-bg-wrapper { position: absolute; inset: 0; z-index: 0; }
        .hero-image { width: 100%; height: 100%; object-fit: cover; }
        .hero-overlay { 
          position: absolute; inset: 0; 
          background: linear-gradient(90deg, rgba(2,6,23,1) 0%, rgba(2,6,23,0.7) 40%, transparent 100%); 
        }

        .hero-content { max-width: 800px; position: relative; }
        .badge-new { 
          background: var(--red-primary); color: #fff; padding: 6px 16px; 
          border-radius: 99px; font-weight: 800; text-transform: uppercase;
          font-size: clamp(10px, 2vw, 12px); margin-bottom: 2rem; display: inline-block;
        }
        .hero-title {
          font-size: clamp(2.5rem, 8vw, 4.5rem); /* Zoom cực mượt */
          font-weight: 900; line-height: 1.1; color: #fff; margin-bottom: 1.5rem;
        }
        .hero-description {
          font-size: clamp(1rem, 2vw, 1.25rem); color: #cbd5e1; margin-bottom: 2.5rem; max-width: 550px;
        }
        .hero-actions { display: flex; flex-wrap: wrap; gap: 1rem; }

        /* BUTTONS */
        .btn-primary { 
          background: var(--red-primary); color: #fff; font-weight: 800;
          padding: 1rem 2.5rem; border-radius: 12px; transition: 0.3s;
          text-align: center; font-size: 1.1rem;
        }
        .btn-primary:hover { background: #fff; color: var(--red-primary); transform: translateY(-3px); }
        .btn-secondary {
          background: rgba(255,255,255,0.1); backdrop-filter: blur(10px);
          color: #fff; font-weight: 800; padding: 1rem 2.5rem; border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.2); transition: 0.3s;
        }

        /* TRUST BADGES GRID */
        .trust-badges-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); /* Tự động xuống dòng khi thiếu chỗ */
          gap: 1.5rem; background: #fff; padding: 2rem; border-radius: 24px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.1); border: 1px solid #f1f5f9;
        }
        .badge-item { display: flex; align-items: center; gap: 1rem; }
        .badge-icon-box { 
          padding: 0.8rem; background: #fef2f2; border-radius: 16px; color: var(--red-primary); 
          flex-shrink: 0;
        }
        .badge-title { font-weight: 800; font-size: 0.95rem; color: #0f172a; }
        .badge-desc { font-size: 0.8rem; color: #64748b; }

        /* CATEGORY SCROLL */
        .category-scroll {
          display: flex; gap: 3rem; justify-content: space-between;
          overflow-x: auto; padding-bottom: 1rem;
          scrollbar-width: none; /* Ẩn scrollbar Firefox */
        }
        .category-scroll::-webkit-scrollbar { display: none; } /* Ẩn scrollbar Chrome */
        
        .cat-item-wrapper { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; cursor: pointer; }
        .cat-icon-circle {
          width: 75px; height: 75px; background: #f8fafc; border-radius: 24px;
          display: flex; align-items: center; justify-content: center; transition: 0.5s;
        }
        .cat-item-wrapper:hover .cat-icon-circle { 
          background: var(--red-primary); color: #fff; transform: rotate(8deg) scale(1.1); 
        }
        .cat-name { margin-top: 1rem; font-size: 0.75rem; font-weight: 800; color: #475569; text-transform: uppercase; }

        /* PRODUCT GRID */
        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 2rem;
        }
        .product-card {
          background: #fff; padding: 1.2rem; border-radius: 24px; transition: 0.4s;
          display: flex; flex-direction: column; height: 100%; border: 1px solid transparent;
        }
        .product-card:hover { transform: translateY(-10px); border-color: #fee2e2; box-shadow: 0 20px 40px rgba(0,0,0,0.05); }
        
        .product-image-container {
          aspect-ratio: 4/3; background: #f8fafc; border-radius: 16px;
          display: flex; align-items: center; justify-content: center; overflow: hidden; margin-bottom: 1rem;
        }
        .product-img { max-width: 85%; height: auto; transition: 0.5s; }
        .product-card:hover .product-img { transform: scale(1.1); }

        .product-name { font-weight: 700; font-size: 1.1rem; line-height: 1.3; margin-bottom: 0.5rem; height: 2.8rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .product-price { color: var(--red-primary); font-weight: 900; font-size: 1.3rem; }

        /* PROMO BANNER */
        .promo-banner {
          background: #020617; border-radius: 40px; padding: clamp(2rem, 8vw, 5rem);
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 3rem;
          position: relative; overflow: hidden;
        }
        .promo-content { flex: 1; min-width: 300px; position: relative; z-index: 2; }
        .promo-title { font-size: clamp(2rem, 5vw, 3.5rem); color: #fff; font-weight: 900; line-height: 1.1; margin-bottom: 1.5rem; }
        .promo-form { display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 2rem; }
        .promo-input { 
          flex: 1; min-width: 250px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          padding: 1.2rem; border-radius: 16px; color: #fff; outline: none;
        }
        .promo-btn { background: #fff; color: #000; font-weight: 800; padding: 1.2rem 2.5rem; border-radius: 16px; transition: 0.3s; }
        .promo-btn:hover { background: var(--red-primary); color: #fff; }

        /* RESPONSIVE ADJUSTMENTS */
        @media (max-width: 640px) {
          .hero-actions .btn-primary, .hero-actions .btn-secondary { width: 100%; }
          .trust-badges-grid { grid-template-columns: 1fr; }
          .category-scroll { gap: 1.5rem; }
        }
      `}</style>
    </main>
  );
}