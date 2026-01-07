'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  ShoppingBag, LogOut, User, Home, Settings, 
  Laptop, Phone, Info, Menu, X 
} from 'lucide-react';

const Header = ({ cartCount = 0 }) => {
  const pathname = usePathname();
  const router = useRouter();
  
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try { setUser(JSON.parse(storedUser)); } catch (e) { console.error(e); }
      }
    };
    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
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
          {/* 1. LOGO - Sử dụng font-size tương đối */}
          <Link href="/" className="logo" onClick={closeAll}>
            LAPTOP<span>CENTER</span>
          </Link>

          {/* 2. MENU CHÍNH - Tự động co giãn */}
          <div className={`nav-links ${isMobileMenuOpen ? 'active' : ''}`}>
            <NavLink href="/" icon={<Home size={20}/>} text="Trang chủ" active={pathname === '/'} onClick={closeAll} />
            <NavLink href="/products" icon={<Laptop size={20}/>} text="Sản phẩm" active={pathname === '/products'} onClick={closeAll} />
            <NavLink href="/about" icon={<Info size={20}/>} text="Giới thiệu" active={pathname === '/about'} onClick={closeAll} />
            <NavLink href="/contact" icon={<Phone size={20}/>} text="Liên hệ" active={pathname === '/contact'} onClick={closeAll} />
          </div>

          {/* 3. HÀNH ĐỘNG */}
          <div className="actions-wrapper">
            <Link href="/cart" className="cart-icon" onClick={closeAll}>
              <ShoppingBag size={24} />
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </Link>

            {user ? (
              <div className="user-section">
                <div onClick={() => setShowDropdown(!showDropdown)} className="user-trigger">
                  <User size={24} />
                  <span className="user-name">{user.name}</span>
                </div>

                {showDropdown && (
                  <div className="dropdown-menu">
                    <div className="dropdown-item" onClick={() => { router.push(Number(user.role) === 2 ? '/admin' : '/profile'); closeAll(); }}>
                      <Settings size={18} /> {Number(user.role) === 2 ? 'Quản trị' : 'Hồ sơ'}
                    </div>
                    <div className="dropdown-item logout" onClick={handleLogout}>
                      <LogOut size={18} /> Thoát
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="login-btn">LOGIN</Link>
            )}

            <button className="hamburger" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle Menu">
              {isMobileMenuOpen ? <X size={30} /> : <Menu size={30} />}
            </button>
          </div>
        </div>
      </nav>

      {/* STYLE JSX - TỐI ƯU GIÃN CÁCH VÀ TRÌNH DUYỆT */}
      <style jsx global>{`
        :root {
          --primary-red: #D32F2F;
          --bg-dark: #000000;
          --text-white: #ffffff;
          --header-height: 75px;
        }

        /* 1. Reset & Container tối ưu zoom */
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

        /* 2. Logo thích ứng */
        .logo {
          text-decoration: none;
          font-weight: 900;
          color: var(--primary-red);
          font-size: clamp(1.2rem, 3vw, 1.6rem); /* Co giãn theo màn hình */
          letter-spacing: 1px;
          flex-shrink: 0;
        }
        .logo span { color: var(--text-white); }

        /* 3. Hệ thống Menu Desktop */
        .nav-links {
          display: flex;
          gap: 1.5rem;
          align-items: center;
        }

        .nav-link-item {
          text-decoration: none;
          color: var(--text-white);
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.95rem;
          font-weight: 500;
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
          font-weight: 700;
        }

        /* 4. Hành động & User */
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
          border-radius: 50%;
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--bg-dark);
        }

        .user-trigger {
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #FFD700;
          padding: 6px 12px;
          border-radius: 20px;
          background: rgba(255,215,0,0.1);
          border: 1px solid rgba(255,215,0,0.2);
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          background: #fff;
          min-width: 200px;
          border-radius: 10px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
          padding: 8px 0;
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
          transition: 0.2s;
        }

        .dropdown-item:hover { background: #f5f5f5; color: var(--primary-red); }
        .dropdown-item.logout { color: var(--primary-red); border-top: 1px solid #eee; margin-top: 5px; }

        .login-btn {
          background: var(--primary-red);
          color: #fff;
          padding: 8px 20px;
          border-radius: 6px;
          text-decoration: none;
          font-weight: 700;
          font-size: 0.85rem;
          box-shadow: 0 4px 10px rgba(211,47,47,0.3);
        }

        .hamburger {
          display: none;
          background: none;
          border: none;
          color: #fff;
          cursor: pointer;
          padding: 5px;
        }

        /* 5. RESPONSIVE - TỐI ƯU TRÊN DI ĐỘNG */
        @media (max-width: 992px) {
          .nav-links {
            position: fixed;
            top: var(--header-height);
            left: -100%;
            flex-direction: column;
            background: #111;
            width: 80%;
            max-width: 300px;
            height: calc(100vh - var(--header-height));
            gap: 0;
            z-index: 1001;
            transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            padding: 1rem 0;
            border-right: 1px solid #222;
          }
          .nav-links.active { left: 0; }
          .nav-link-item { 
            width: 100%; 
            padding: 1.2rem 2rem; 
            border-bottom: 1px solid #222;
            border-radius: 0;
          }
          .user-name { display: none; }
          .hamburger { display: block; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Overlay cho Mobile Menu & Dropdown */}
      {(showDropdown || isMobileMenuOpen) && (
        <div 
          onClick={closeAll} 
          style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', 
            background: 'rgba(0,0,0,0.5)', zIndex: 998, backdropFilter: 'blur(4px)'
          }} 
        />
      )}
    </>
  );
};

// Sub-component cho Link để code sạch hơn
const NavLink = ({ href, icon, text, active, onClick }) => (
  <Link href={href} className={`nav-link-item ${active ? 'active' : ''}`} onClick={onClick}>
    {icon} <span>{text}</span>
  </Link>
);

export default Header;