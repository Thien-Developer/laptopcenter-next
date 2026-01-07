'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShoppingCart, Eye, Cpu, HardDrive, Search, 
  ChevronLeft, ChevronRight 
} from 'lucide-react';
import { useRouter } from 'next/navigation';

// --- COMPONENT CON: PRODUCT CARD ---
const ProductCard = ({ p, onDetail }) => {
  const [hover, setHover] = useState(false);
  const FALLBACK_IMAGE = "https://placehold.co/600x400?text=No+Image";

  return (
    <div 
      className={`bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 transition-all duration-500 cursor-pointer flex flex-col h-full ${hover ? '-translate-y-2 shadow-xl border-red-100' : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onDetail}
    >
      <div className="relative overflow-hidden bg-white p-6 h-56 flex items-center justify-center">
        <img 
          src={p.image_main || FALLBACK_IMAGE} 
          alt={p.name} 
          loading="eager" // Tải ảnh ngay lập tức để không bị nháy trắng
          className={`max-h-full object-contain transition-transform duration-700 ${hover ? 'scale-110' : 'scale-100'}`}
          onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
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
             <button className="p-2 rounded-xl bg-slate-900 text-white hover:bg-red-600 transition-all shadow-md active:scale-90">
                <ShoppingCart size={18}/>
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- COMPONENT CHÍNH ---
export default function ProductsClient({ initialProducts }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // HÀM CHUYỂN TRANG KHÔNG GIẬT
  const handleGoToDetail = (id) => {
    // 1. Cuộn lên đầu trang ngay lập tức
    window.scrollTo({ top: 0, behavior: 'instant' });
    // 2. Chuyển hướng
    router.push(`/products/${id}`);
  };

  const brands = useMemo(() => ['All', ...new Set(initialProducts.map(p => p.brand))], [initialProducts]);

  const filteredData = useMemo(() => {
    let result = initialProducts.filter((p) => {
      const matchSearch = (p.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchBrand = selectedBrand === 'All' || p.brand === selectedBrand;
      return matchSearch && matchBrand;
    });

    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    return result;
  }, [initialProducts, searchTerm, selectedBrand, sortBy]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  useEffect(() => { 
    // Khi đổi trang phân trang, cũng nên cuộn lên đầu danh sách cho mượt
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentPage(1); 
  }, [searchTerm, selectedBrand, sortBy]);

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-12 md:px-10 lg:px-20">
      <div className="max-w-7xl mx-auto">
        
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-2 h-10 bg-red-600 rounded-full"></div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">LAPTOP CHÍNH HÃNG</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 bg-white p-4 rounded-[2rem] shadow-sm border border-slate-100">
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
                <ProductCard 
                  key={p.id} 
                  p={p} 
                  onDetail={() => handleGoToDetail(p.id)} 
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mt-20">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage(p => p - 1);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-200 disabled:opacity-20 hover:bg-red-50 transition-all shadow-sm"
                >
                  <ChevronLeft size={20} />
                </button>

                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => {
                      setCurrentPage(i + 1);
                      window.scrollTo({ top: 0, behavior: 'instant' });
                    }}
                    className={`w-12 h-12 rounded-2xl font-bold transition-all ${
                      currentPage === i + 1 
                      ? 'bg-red-600 text-white shadow-xl shadow-red-200 scale-110' 
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-red-600'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage(p => p + 1);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-200 disabled:opacity-20 hover:bg-red-50 transition-all shadow-sm"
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