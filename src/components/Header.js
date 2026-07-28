'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingBag, LogOut, User, Home, Settings,
  Laptop, Phone, Info, Menu, X, Search
} from 'lucide-react';

const STORAGE_BASE_URL = "https://atwhdsrkopcymxltyqjy.supabase.co/storage/v1/object/public/products/";

const Header = () => {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);

  // 1. XỬ LÝ AUTHENTICATION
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
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  // 2. XỬ LÝ ĐỒNG BỘ GIỎ HÀNG
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const total = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
        setCartCount(total);
      } catch (e) {
        console.error("Lỗi tính toán giỏ hàng:", e);
        setCartCount(0);
      }
    };

    updateCartCount();
    window.addEventListener('cartUpdate', updateCartCount);
    window.addEventListener('storage', updateCartCount);

    return () => {
      window.removeEventListener('cartUpdate', updateCartCount);
      window.removeEventListener('storage', updateCartCount);
    };
  }, []);

  const handleLogout = async () => {
    try { await fetch('/api/logout', { method: 'POST' }); } catch (e) { /* ignore */ }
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
    setSearchOpen(false);
  };

  const toggleSearch = () => {
    if (searchOpen) {
      setSearchOpen(false);
      setSearchQuery('');
      return;
    }
    setShowDropdown(false);
    setIsMobileMenuOpen(false);
    setSearchOpen(true);
    if (allProducts === null) {
      setSearchLoading(true);
      fetch('/api/products')
        .then((r) => r.json())
        .then((data) => setAllProducts(Array.isArray(data) ? data : []))
        .catch(() => setAllProducts([]))
        .finally(() => setSearchLoading(false));
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !allProducts) return [];
    return allProducts
      .filter((p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.cpu || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, allProducts]);

  const goToSearchResults = () => {
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/products?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const getResultImage = (p) => {
    if (!p.image_main) return '/no-image.png';
    return p.image_main.startsWith('http') ? p.image_main : `${STORAGE_BASE_URL}${p.image_main}`;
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

          {/* HÀNH ĐỘNG */}
          <div className="actions-wrapper">
            <button
              className="search-trigger"
              onClick={toggleSearch}
              aria-label="Tìm kiếm sản phẩm"
              type="button"
            >
              {searchOpen ? <X size={22} /> : <Search size={22} />}
            </button>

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

        {searchOpen && (
          <div className="search-panel" onClick={(e) => e.stopPropagation()}>
            <div className="search-panel-inner">
              <form
                className="search-form"
                onSubmit={(e) => { e.preventDefault(); goToSearchResults(); }}
              >
                <Search size={18} className="search-form-icon" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); } }}
                  placeholder="Tìm theo tên, CPU, thương hiệu..."
                  className="search-input"
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} className="search-clear" aria-label="Xoá tìm kiếm">
                    <X size={16} />
                  </button>
                )}
              </form>

              {searchQuery.trim() && (
                <div className="search-results">
                  {searchLoading ? (
                    <div className="search-state">Đang tải sản phẩm...</div>
                  ) : searchResults.length > 0 ? (
                    <>
                      {searchResults.map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.id}`}
                          className="search-result-item"
                          onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                        >
                          <img src={getResultImage(p)} alt={p.name} className="search-result-img" />
                          <div className="search-result-info">
                            <p className="search-result-name">{p.name}</p>
                            <p className="search-result-meta">{p.brand} · {p.cpu || 'Đang cập nhật'}</p>
                          </div>
                          <span className="search-result-price">{Number(p.price || 0).toLocaleString()}₫</span>
                        </Link>
                      ))}
                      <button type="button" onClick={goToSearchResults} className="search-view-all">
                        Xem tất cả kết quả cho &ldquo;{searchQuery.trim()}&rdquo;
                      </button>
                    </>
                  ) : (
                    <div className="search-state">Không tìm thấy sản phẩm phù hợp.</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* STYLE JSX */}
      <style jsx global>{`
        :root {
          --primary-red: #D32F2F;
          --bg-dark: #1A1A1A; /* ĐÃ ĐỔI THÀNH MÀU ĐEN CỦA SIDEBAR */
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
          border-bottom: 1px solid rgba(255,255,255,0.05);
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

        .search-trigger {
          background: none;
          border: none;
          color: var(--text-white);
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 4px;
          transition: color 0.2s, transform 0.2s;
        }

        .search-trigger:hover {
          color: var(--primary-red);
          transform: scale(1.1);
        }

        .cart-icon {
          color: var(--text-white);
          position: relative;
          display: flex;
          transition: transform 0.2s;
        }

        .cart-icon:hover { transform: scale(1.1); }

        .search-panel {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #fff;
          box-shadow: 0 20px 40px rgba(0,0,0,0.25);
          border-top: 1px solid rgba(0,0,0,0.06);
          animation: slideUp 0.25s ease forwards;
          z-index: 1002;
        }

        .search-panel-inner {
          width: 95%;
          max-width: 720px;
          margin: 0 auto;
          padding: 1rem 0 1.5rem;
        }

        .search-form {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #f1f5f9;
          border-radius: 14px;
          padding: 0.85rem 1.1rem;
        }

        .search-form-icon { color: #94a3b8; flex-shrink: 0; }

        .search-input {
          flex: 1;
          border: none;
          background: transparent;
          outline: none;
          font-size: 0.95rem;
          font-weight: 600;
          color: #1e293b;
          min-width: 0;
        }

        .search-clear {
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          display: flex;
          padding: 4px;
        }
        .search-clear:hover { color: #d32f2f; }

        .search-results {
          margin-top: 0.75rem;
          max-height: 60vh;
          overflow-y: auto;
        }

        .search-state {
          padding: 1.5rem 0.5rem;
          text-align: center;
          color: #94a3b8;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .search-result-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0.65rem 0.5rem;
          border-radius: 12px;
          text-decoration: none;
          transition: background 0.15s;
        }
        .search-result-item:hover { background: #f8fafc; }

        .search-result-img {
          width: 44px;
          height: 44px;
          object-fit: contain;
          border-radius: 8px;
          background: #f1f5f9;
          flex-shrink: 0;
          padding: 4px;
        }

        .search-result-info { flex: 1; min-width: 0; }

        .search-result-name {
          font-size: 0.82rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .search-result-meta {
          font-size: 0.72rem;
          color: #94a3b8;
          font-weight: 600;
          margin: 2px 0 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .search-result-price {
          font-size: 0.82rem;
          font-weight: 800;
          color: #d32f2f;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .search-view-all {
          width: 100%;
          margin-top: 0.5rem;
          padding: 0.75rem;
          border: none;
          background: #fef2f2;
          color: #d32f2f;
          border-radius: 10px;
          font-size: 0.78rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          cursor: pointer;
        }
        .search-view-all:hover { background: #fee2e2; }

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
            background: var(--bg-dark); /* ĐỔI MÀU MENU MOBILE */
            width: 85%;
            max-width: 320px;
            height: calc(100vh - var(--header-height));
            gap: 0;
            z-index: 1001;
            transition: 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            padding: 1.5rem 0;
            border-right: 1px solid rgba(255,255,255,0.05);
          }
          .nav-links.active { left: 0; }
          .nav-link-item { 
            width: 100%; 
            padding: 1.5rem 2.5rem; 
            border-bottom: 1px solid rgba(255,255,255,0.05);
            border-radius: 0;
            font-size: 1.1rem;
          }
          .user-name { display: none; }
          .hamburger { display: block; }

          .inner-nav { width: 100%; padding: 0 4vw; }
          .actions-wrapper { gap: 0.6rem; }
          .logo { font-size: 1.05rem; }
          .login-btn { padding: 8px 12px; font-size: 0.7rem; }
          .user-trigger { padding: 6px 10px; }
          .search-panel-inner { width: 92%; padding: 0.85rem 0 1.25rem; }
        }

        @media (max-width: 380px) {
          .actions-wrapper { gap: 0.4rem; }
          .login-btn { padding: 7px 10px; font-size: 0.65rem; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Overlay */}
      {(showDropdown || isMobileMenuOpen || searchOpen) && (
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