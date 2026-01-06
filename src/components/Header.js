'use client'; // Bắt buộc vì có sử dụng state, effect và tương tác người dùng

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

  // Kiểm tra trạng thái đăng nhập từ localStorage (Chỉ chạy ở Client)
  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error("Lỗi parse user:", e);
        }
      }
    };

    checkAuth();
    // Lắng nghe sự kiện thay đổi storage để cập nhật UI ngay lập tức khi login/logout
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
    router.refresh(); // Làm mới các server components nếu cần
  };

  const closeAll = () => {
    setIsMobileMenuOpen(false);
    setShowDropdown(false);
  };

  // Hàm hỗ trợ kiểm tra Link có đang Active hay không
  const getLinkStyle = (path) => {
    const isActive = pathname === path;
    return {
      color: isActive ? '#D32F2F' : '#fff',
      textDecoration: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontSize: '15px',
      transition: '0.3s',
      fontWeight: isActive ? '700' : '500'
    };
  };

  return (
    <>
      <nav style={navContainerStyle}>
        <div style={innerNavStyle}>
          {/* 1. LOGO */}
          <Link href="/" style={logoStyle} onClick={closeAll}>
            LAPTOP<span style={{ color: '#fff' }}>CENTER</span>
          </Link>

          {/* 2. MENU CHÍNH */}
          <div className={`nav-links ${isMobileMenuOpen ? 'active' : ''}`} style={navLinksWrapper}>
            <Link href="/" style={getLinkStyle('/')} onClick={closeAll}>
              <Home size={18} /> <span>Trang chủ</span>
            </Link>
            <Link href="/products" style={getLinkStyle('/products')} onClick={closeAll}>
              <Laptop size={18} /> <span>Sản phẩm</span>
            </Link>
            <Link href="/about" style={getLinkStyle('/about')} onClick={closeAll}>
              <Info size={18} /> <span>Giới thiệu</span>
            </Link>
            <Link href="/contact" style={getLinkStyle('/contact')} onClick={closeAll}>
              <Phone size={18} /> <span>Liên hệ</span>
            </Link>
          </div>

          {/* 3. HÀNH ĐỘNG */}
          <div style={actionsWrapper}>
            <Link href="/cart" style={cartIconStyle} onClick={closeAll}>
              <ShoppingBag size={22} />
              {cartCount > 0 && <span style={badgeStyle}>{cartCount}</span>}
            </Link>

            {user ? (
              <div style={{ position: 'relative' }}>
                <div onClick={() => setShowDropdown(!showDropdown)} style={userTriggerStyle}>
                  <User size={22} color="#FFD700" />
                  <span className="user-name">{user.name}</span>
                </div>

                {showDropdown && (
                  <div style={dropdownStyle}>
                    <div 
                      onClick={() => { 
                        router.push(Number(user.role) === 2 ? '/admin' : '/profile'); 
                        closeAll(); 
                      }} 
                      style={dropdownItemStyle}
                    >
                      <Settings size={16} /> {Number(user.role) === 2 ? 'Quản trị' : 'Hồ sơ'}
                    </div>
                    <div 
                      onClick={handleLogout} 
                      style={{ ...dropdownItemStyle, color: '#D32F2F', borderTop: '1px solid #eee' }}
                    >
                      <LogOut size={16} /> Thoát
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" style={loginBtnStyle}>LOGIN</Link>
            )}

            <div className="hamburger" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </div>
          </div>
        </div>
      </nav>

      <style jsx global>{`
        .nav-links { display: flex; gap: 25px; transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); }
        .user-name { font-weight: 600; font-size: 14px; }
        .hamburger { display: none; cursor: pointer; color: #fff; margin-left: 10px; transition: 0.3s; }

        @media (max-width: 992px) {
          .nav-links {
            position: fixed; top: 70px; left: -100%; flex-direction: column;
            background: #1a1a1a; width: 280px; height: calc(100vh - 70px);
            gap: 0; box-shadow: 10px 0 20px rgba(0,0,0,0.4); z-index: 1001; padding-top: 20px;
          }
          .nav-links.active { left: 0; }
          .nav-links a { padding: 18px 25px !important; border-bottom: 1px solid #2a2a2a; width: 100%; }
          .user-name { display: none; }
          .hamburger { display: flex; }
        }

        @media (min-width: 993px) {
          .nav-links a:hover { opacity: 0.8; transform: translateY(-2px); }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {(showDropdown || isMobileMenuOpen) && (
        <div onClick={closeAll} style={overlayStyle} />
      )}
    </>
  );
};

// --- STYLES (Giữ nguyên các biến style cũ của bạn) ---
const navContainerStyle = { background: '#000', height: '70px', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', justifyContent: 'center' };
const innerNavStyle = { width: '100%', maxWidth: '1400px', padding: '0 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const logoStyle = { textDecoration: 'none', fontWeight: '900', color: '#D32F2F', fontSize: '24px', letterSpacing: '1px' };
const navLinksWrapper = {};
const actionsWrapper = { display: 'flex', alignItems: 'center', gap: '20px' };
const cartIconStyle = { color: '#fff', position: 'relative', display: 'flex', alignItems: 'center', transition: '0.3s' };
const badgeStyle = { position: 'absolute', top: '-10px', right: '-12px', background: '#D32F2F', color: 'white', fontSize: '11px', borderRadius: '50%', minWidth: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', border: '2px solid #1a1a1a' };
const userTriggerStyle = { cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', color: '#FFD700', padding: '5px 10px', borderRadius: '20px', background: 'rgba(255,215,0,0.1)' };
const dropdownStyle = { position: 'absolute', top: 'calc(100% + 15px)', right: 0, background: '#fff', minWidth: '180px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', overflow: 'hidden', animation: 'fadeIn 0.2s ease' };
const dropdownItemStyle = { padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '14px', color: '#333', transition: '0.2s' };
const loginBtnStyle = { background: '#D32F2F', color: '#fff', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: '700', fontSize: '13px', transition: '0.3s', boxShadow: '0 4px 10px rgba(211,47,47,0.3)' };
const overlayStyle = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', background: 'rgba(0,0,0,0.6)', zIndex: 998, backdropFilter: 'blur(3px)' };

export default Header;