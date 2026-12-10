'use client';

import { handleImageError, FALLBACK_IMAGE } from '@/lib/imageFallback';
import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingBag, LogOut, User, Home, Settings,
  Laptop, Phone, Info, Menu, X, Search
} from 'lucide-react';

const STORAGE_BASE_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/products/`;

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
    if (!p.image_main) return FALLBACK_IMAGE;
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
                          <img src={getResultImage(p)} alt={p.name} className="search-result-img" onError={handleImageError} />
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