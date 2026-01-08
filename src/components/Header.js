'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  ShoppingBag, LogOut, User, Home, Settings, 
  Laptop, Phone, Info, Menu, X 
} from 'lucide-react';

const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // 1. XỬ LÝ AUTHENTICATION (Đăng nhập/Đăng xuất)
  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try { 
          setUser(JSON.parse(storedUser)); 
        } catch (e) { 
          console.error("Lỗi parse user:", e); 
        }
      } else {
        setUser(null);
      }
    };
    
    checkAuth();
    // Lắng nghe thay đổi từ các tab khác hoặc sự kiện logout
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  // 2. XỬ LÝ ĐỒNG BỘ GIỎ HÀNG THỜI GIAN THỰC
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        // Tính tổng số lượng (quantity) của tất cả mặt hàng trong giỏ
        const total = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
        setCartCount(total);
      } catch (e) {
        console.error("Lỗi tính toán giỏ hàng:", e);
        setCartCount(0);
      }
    };

    // Chạy ngay khi component mount
    updateCartCount();

    // Lắng nghe sự kiện 'cartUpdate' từ file ProductDetail gửi sang
    window.addEventListener('cartUpdate', updateCartCount);
    // Lắng nghe cả sự kiện storage (khi thay đổi ở tab khác)
    window.addEventListener('storage', updateCartCount);

    return () => {
      window.removeEventListener('cartUpdate', updateCartCount);
      window.removeEventListener('storage', updateCartCount);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    // Lưu ý: Có thể giữ hoặc xóa giỏ hàng tùy chính sách (ở đây giữ lại giỏ hàng)
    setUser(null);
    setShowDropdown(false);
    setIsMobileMenuOpen(false);
    router.push('/login');
    router.refresh();
  };

  const closeAll = () => {
    setIsMobileMenuOpen(false);
    setShowDropdown(false);
  };

  return (
    <>
      <nav className="nav-container">
        <div className="inner-nav">
          {/* LOGO */}
          <Link href="/" className="logo" onClick={closeAll}>
            LAPTOP<span>CENTER</span>
          </Link>

          {/* MENU CHÍNH (DESKTOP) */}
          <div className={`nav-links ${isMobileMenuOpen ? 'active' : ''}`}>
            <NavLink href="/" icon={<Home size={20}/>} text="Trang chủ" active={pathname === '/'} onClick={closeAll} />
            <NavLink href="/products" icon={<Laptop size={20}/>} text="Sản phẩm" active={pathname === '/products' || pathname.startsWith('/products/')} onClick={closeAll} />
            <NavLink href="/about" icon={<Info size={20}/>} text="Giới thiệu" active={pathname === '/about'} onClick={closeAll} />
            <NavLink href="/contact" icon={<Phone size={20}/>} text="Liên hệ" active={pathname === '/contact'} onClick={closeAll} />
          </div>

          {/* HÀNH ĐỘNG (GIỎ HÀNG, USER) */}
          <div className="actions-wrapper">
            <Link href="/cart" className="cart-icon" onClick={closeAll}>
              <ShoppingBag size={24} />
              {cartCount > 0 && (
                <span className="badge animate-pop">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="user-section" style={{ position: 'relative' }}>
                <div onClick={() => setShowDropdown(!showDropdown)} className="user-trigger">
                  <User size={24} />
                  <span className="user-name">{user.name}</span>
                </div>

                {showDropdown && (
                  <div className="dropdown-menu">
                    <div className="dropdown-item" onClick={() => { router.push(Number(user.role) === 2 ? '/admin' : '/profile'); closeAll(); }}>
                      <Settings size={18} /> {Number(user.role) === 2 ? 'Quản trị' : 'Hồ sơ cá nhân'}
                    </div>
                    <div className="dropdown-item logout" onClick={handleLogout}>
                      <LogOut size={18} /> Đăng xuất
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="login-btn">ĐĂNG NHẬP</Link>
            )}

            <button className="hamburger" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle Menu">
              {isMobileMenuOpen ? <X size={30} /> : <Menu size={30} />}
            </button>
          </div>
        </div>
      </nav>

      {/* STYLE JSX */}
      <style jsx global>{`
        :root {
          --primary-red: #D32F2F;
          --bg-dark: #000000;
          --text-white: #ffffff;
          --header-height: 75px;
        }

        .nav-container {
          background: var(--bg-dark);
          height: var(--header-height);
          position: sticky;
          top: 0;
          z-index: 1000;
          width: 100%;
          display: flex;
          align-items: center;
          box-shadow: 0 2px 15px rgba(0,0,0,0.3);
        }

        .inner-nav {
          width: 95%;
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo {
          text-decoration: none;
          font-weight: 900;
          color: var(--primary-red);
          font-size: clamp(1.2rem, 3vw, 1.6rem);
          letter-spacing: 1px;
          flex-shrink: 0;
          font-style: italic;
        }
        .logo span { color: var(--text-white); }

        .nav-links {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .nav-link-item {
          text-decoration: none;
          color: var(--text-white);
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.9rem;
          font-weight: 500;
          text-transform: uppercase;
          transition: all 0.3s ease;
          padding: 8px 12px;
          border-radius: 6px;
        }

        .nav-link-item:hover {
          color: var(--primary-red);
          background: rgba(255,255,255,0.05);
        }

        .nav-link-item.active {
          color: var(--primary-red);
          font-weight: 800;
        }

        .actions-wrapper {
          display: flex;
          align-items: center;
          gap: 1.2rem;
          flex-shrink: 0;
        }

        .cart-icon {
          color: var(--text-white);
          position: relative;
          display: flex;
          transition: transform 0.2s;
        }

        .cart-icon:hover { transform: scale(1.1); }

        .badge {
          position: absolute;
          top: -8px;
          right: -10px;
          background: var(--primary-red);
          color: white;
          font-size: 10px;
          font-weight: bold;
          border-radius: 50%;
          min-width: 20px;
          height: 20px;
          padding: 0 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--bg-dark);
        }

        /* Hiệu ứng nảy khi có sản phẩm mới */
        .animate-pop {
          animation: pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes pop {
          0% { transform: scale(0.5); }
          100% { transform: scale(1); }
        }

        .user-trigger {
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #FFD700;
          padding: 6px 15px;
          border-radius: 20px;
          background: rgba(255,215,0,0.1);
          border: 1px solid rgba(255,215,0,0.3);
          transition: 0.3s;
        }

        .user-trigger:hover {
          background: rgba(255,215,0,0.2);
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 15px);
          right: 0;
          background: #fff;
          min-width: 220px;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.4);
          padding: 10px 0;
          animation: slideUp 0.3s ease forwards;
        }

        .dropdown-item {
          padding: 12px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          font-size: 14px;
          color: #333;
          font-weight: 600;
          transition: 0.2s;
        }

        .dropdown-item:hover { background: #f8f9fa; color: var(--primary-red); }
        .dropdown-item.logout { color: #d32f2f; border-top: 1px solid #eee; margin-top: 5px; }

        .login-btn {
          background: var(--primary-red);
          color: #fff;
          padding: 8px 18px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 800;
          font-size: 0.8rem;
          transition: 0.3s;
        }

        .login-btn:hover {
          background: #b71c1c;
          box-shadow: 0 4px 15px rgba(211,47,47,0.4);
        }

        .hamburger {
          display: none;
          background: none;
          border: none;
          color: #fff;
          cursor: pointer;
        }

        @media (max-width: 992px) {
          .nav-links {
            position: fixed;
            top: var(--header-height);
            left: -100%;
            flex-direction: column;
            background: #0a0a0a;
            width: 85%;
            max-width: 320px;
            height: calc(100vh - var(--header-height));
            gap: 0;
            z-index: 1001;
            transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            padding: 1.5rem 0;
            border-right: 1px solid #222;
          }
          .nav-links.active { left: 0; }
          .nav-link-item { 
            width: 100%; 
            padding: 1.5rem 2.5rem; 
            border-bottom: 1px solid #1a1a1a;
            border-radius: 0;
            font-size: 1.1rem;
          }
          .user-name { display: none; }
          .hamburger { display: block; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Overlay */}
      {(showDropdown || isMobileMenuOpen) && (
        <div 
          onClick={closeAll} 
          style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', 
            background: 'rgba(0,0,0,0.6)', zIndex: 998, backdropFilter: 'blur(5px)'
          }} 
        />
      )}
    </>
  );
};

const NavLink = ({ href, icon, text, active, onClick }) => (
  <Link href={href} className={`nav-link-item ${active ? 'active' : ''}`} onClick={onClick}>
    {icon} <span>{text}</span>
  </Link>
);

export default Header;