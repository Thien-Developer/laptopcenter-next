'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShoppingCart, Eye, Cpu, HardDrive, Search, 
  ChevronLeft, ChevronRight 
} from 'lucide-react';
import Link from 'next/link';

// --- COMPONENT CON: PRODUCT CARD ---
// Đã chuyển sang sử dụng Link để hỗ trợ Prefetching
const ProductCard = ({ p }) => {
  const [hover, setHover] = useState(false);

  return (
    <Link 
      href={`/products/${p.id}`}
      prefetch={true} // Kỹ thuật cốt lõi để xóa bỏ độ trễ khi click
      className={`bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 transition-all duration-500 cursor-pointer flex flex-col h-full ${hover ? '-translate-y-2 shadow-xl border-red-100' : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative overflow-hidden bg-white p-6 h-56 flex items-center justify-center">
        <img 
          src={p.display_image} 
          alt={p.name} 
          loading="lazy"
          className={`max-h-full object-contain transition-transform duration-700 ${hover ? 'scale-110' : 'scale-100'}`}
        />
        {p.old_price > p.price && (
          <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-lg text-[10px] font-black z-10 shadow-lg">
            GIẢM GIÁ
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <span className="text-[10px] uppercase text-red-600 font-bold tracking-[0.2em]">{p.brand}</span>
        <h3 className="text-sm font-bold text-gray-800 mt-2 mb-3 line-clamp-2 h-10 leading-snug">
          {p.name}
        </h3>
        
        <div className="bg-slate-50 p-3 rounded-xl mb-4 space-y-2 border border-slate-100">
          <div className="text-[11px] text-slate-600 flex items-center gap-2">
            <Cpu size={14} className="text-slate-400"/> {p.cpu || 'Đang cập nhật'}
          </div>
          <div className="text-[11px] text-slate-600 flex items-center gap-2">
            <HardDrive size={14} className="text-slate-400"/> {p.ram} / {p.storage}
          </div>
        </div>

        <div className="mt-auto flex justify-between items-center">
          <div className="text-red-600 text-lg font-black leading-none">
            {Number(p.price).toLocaleString()}₫
          </div>
          <div className="flex gap-2">
             <div className="p-2 rounded-xl bg-slate-900 text-white hover:bg-red-600 transition-all shadow-md active:scale-90">
                <ShoppingCart size={18}/>
             </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

// Rút gọn danh sách số trang kiểu "1 ... 4 5 6 ... 13" để không tràn ngang khi có nhiều trang
const getPaginationItems = (current, total) => {
  const delta = 1;
  const range = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      range.push(i);
    }
  }
  const withDots = [];
  let last = null;
  range.forEach((i) => {
    if (last !== null) {
      if (i - last === 2) withDots.push(last + 1);
      else if (i - last > 2) withDots.push('...');
    }
    withDots.push(i);
    last = i;
  });
  return withDots;
};

// --- COMPONENT CHÍNH ---
export default function ProductsClient({
  initialProducts,
  initialSearchQuery = '',
  initialBrand = '',
  initialCategory = '',
  initialMinPrice = 0,
  initialMaxPrice = 0,
}) {
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand || 'All');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');
  const [sortBy, setSortBy] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Khoảng giá đến từ chip trang chủ (?minPrice=&maxPrice=), không có UI chỉnh sửa riêng,
  // chỉ áp dụng khi vào trang từ link chip.
  const priceRange = { min: initialMinPrice || 0, max: initialMaxPrice || Infinity };

  const brands = useMemo(() => ['All', ...new Set(initialProducts.map(p => p.brand))], [initialProducts]);
  const categories = useMemo(() => ['All', ...new Set(initialProducts.map(p => p.category_name).filter(Boolean))], [initialProducts]);

  const filteredData = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    let result = initialProducts.filter((p) => {
      const matchSearch = !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.cpu || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q);
      const matchBrand = selectedBrand === 'All' || p.brand === selectedBrand;
      const matchCategory = selectedCategory === 'All' || p.category_name === selectedCategory;
      const price = Number(p.price) || 0;
      const matchPrice = price >= priceRange.min && price <= priceRange.max;
      return matchSearch && matchBrand && matchCategory && matchPrice;
    });

    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    return result;
  }, [initialProducts, searchTerm, selectedBrand, selectedCategory, sortBy, priceRange.min, priceRange.max]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedBrand, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-12 md:px-10 lg:px-20">
      <div className="max-w-7xl mx-auto">
        
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-2 h-10 bg-red-600 rounded-full"></div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">LAPTOP CHÍNH HÃNG</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 bg-white p-4 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Tìm sản phẩm..."
                className="w-full pl-12 pr-10 py-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-red-500/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="px-6 py-4 rounded-2xl bg-slate-50 border-none outline-none font-medium text-slate-700"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'Tất cả danh mục' : c}</option>)}
            </select>

            <select
              className="px-6 py-4 rounded-2xl bg-slate-50 border-none outline-none font-medium text-slate-700"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
            >
              {brands.map(b => <option key={b} value={b}>{b === 'All' ? 'Tất cả hãng' : b}</option>)}
            </select>

            <select
              className="px-6 py-4 rounded-2xl bg-slate-50 border-none outline-none font-medium text-slate-700"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Sắp xếp</option>
              <option value="price-asc">Giá thấp - cao</option>
              <option value="price-desc">Giá cao - thấp</option>
            </select>
          </div>
        </div>

        {currentItems.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {currentItems.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mt-20">
                <button
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage(p => p - 1);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-200 disabled:opacity-20 hover:bg-red-50 transition-all shadow-sm shrink-0"
                >
                  <ChevronLeft size={20} />
                </button>

                {getPaginationItems(currentPage, totalPages).map((item, idx) =>
                  item === '...' ? (
                    <span key={`dots-${idx}`} className="w-6 text-center text-slate-300 font-bold shrink-0">···</span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => {
                        setCurrentPage(item);
                        window.scrollTo({ top: 0, behavior: 'instant' });
                      }}
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl font-bold transition-all shrink-0 ${
                        currentPage === item
                        ? 'bg-red-600 text-white shadow-xl shadow-red-200 scale-110'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-red-600'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage(p => p + 1);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-200 disabled:opacity-20 hover:bg-red-50 transition-all shadow-sm shrink-0"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-40 bg-white rounded-[3rem] border border-dashed border-slate-200">
            <p className="text-slate-400 font-medium italic">Không tìm thấy sản phẩm nào...</p>
          </div>
        )}  
      </div>
    </div>
  );
}