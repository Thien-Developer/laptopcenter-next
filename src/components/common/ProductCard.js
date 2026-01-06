'use client';

import React from 'react';
import { ShoppingCart, Eye, Cpu, HardDrive } from 'lucide-react';
import { useRouter } from 'next/navigation';

const ProductCard = ({ product, addToCart, formatPrice }) => {
  const router = useRouter();

  // 1. SỬA TẠI ĐÂY: Đổi 'uploads' thành 'products' cho khớp với Database
  const STORAGE_BASE_URL = "https://atwhdsrkopcymxltyqjy.supabase.co/storage/v1/object/public/products/";
  
  // Dùng link online để làm fallback, đảm bảo không bao giờ bị lỗi 404 nữa
  const FALLBACK_IMAGE = "https://placehold.co/600x400?text=No+Image";

  const getImageUrl = () => {
    // Nếu không có dữ liệu ảnh
    if (!product || !product.image_main) return FALLBACK_IMAGE;
    
    // Nếu đã là link đầy đủ (bắt đầu bằng http) - Ưu tiên trường hợp này
    if (String(product.image_main).startsWith('http')) {
      return product.image_main;
    }

    // Nếu chỉ là tên file ngắn (vd: 1.png)
    const fileName = product.image_main.split(/[\\/]/).pop();
    return `${STORAGE_BASE_URL}${fileName}`;
  };

  const handleGoToDetail = (e) => {
    if (e) e.stopPropagation();
    router.push(`/product/${product.id}`);
  };

  return (
    <div 
      className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 group transition-all duration-300 hover:shadow-xl cursor-pointer h-full flex flex-col"
      onClick={handleGoToDetail}
    >
      {/* Khối chứa ảnh */}
      <div className="relative h-48 mb-4 overflow-hidden rounded-xl bg-gray-50 flex items-center justify-center">
        <img 
          src={getImageUrl()} 
          alt={product.name} 
          loading="lazy"
          className="max-h-full object-contain transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            // Nếu link lỗi, đổi sang ảnh placeholder ngay lập tức
            e.target.onerror = null;
            e.target.src = FALLBACK_IMAGE; 
          }}
        />
        {product.old_price > product.price && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded z-10">
            SALE
          </span>
        )}
      </div>

      {/* Thông tin sản phẩm - Giữ nguyên các phần dưới */}
      <div className="space-y-2 flex-grow flex flex-col">
        <span className="text-[10px] text-red-600 font-bold uppercase tracking-wider">
          {product.brand}
        </span>
        <h3 className="font-bold text-gray-800 line-clamp-2 h-10 leading-tight group-hover:text-red-600 transition-colors">
          {product.name}
        </h3>
        
        <div className="flex flex-col gap-1.5 py-2 bg-gray-50/50 rounded-lg px-2 my-2">
          <div className="flex items-center gap-2 text-[11px] text-gray-500">
            <Cpu size={14} className="text-gray-400" /> 
            <span className="truncate">{product.cpu || 'Đang cập nhật'}</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-gray-500">
            <HardDrive size={14} className="text-gray-400" /> 
            <span>{product.ram || '--'} / {product.storage || '--'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
          <div>
            <p className="text-red-600 font-black text-lg">
              {formatPrice 
                ? formatPrice(product.price) 
                : Number(product.price).toLocaleString('vi-VN') + '₫'}
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleGoToDetail}
              className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              title="Xem chi tiết"
            >
              <Eye size={18} />
            </button>
            <button 
              onClick={(e) => { 
                e.stopPropagation(); 
                if (addToCart) addToCart(product); 
              }}
              className="p-2 rounded-lg bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-100 transition-all active:scale-95"
              title="Thêm vào giỏ hàng"
            >
              <ShoppingCart size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;