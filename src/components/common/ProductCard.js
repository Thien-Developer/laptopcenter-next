'use client';

import { handleImageError } from '@/lib/imageFallback';
import Link from 'next/link';
import { useRef } from 'react';
import useAutoTrimmedImage from '@/hooks/useAutoTrimmedImage';

// Component DUY NHẤT render card sản phẩm cho toàn site — trang chủ
// (Sản phẩm nổi bật, Flash Sale), /products, và "Sản phẩm tương tự" ở
// trang chi tiết. Không được tự viết card riêng ở nơi khác.
export default function ProductCard({ product }) {
  const price = Number(product.price) || 0;
  const oldPrice = Number(product.old_price) || 0;
  const hasDiscount = oldPrice > price;
  const percentOff = hasDiscount ? Math.round((1 - price / oldPrice) * 100) : 0;
  const specLine = [product.cpu, product.ram, product.storage].filter(Boolean).join(' · ');

  const imgBoxRef = useRef(null);
  const imgSrc = useAutoTrimmedImage(product.display_image, imgBoxRef);

  return (
    <Link
      href={`/products/${product.id}`}
      prefetch={true}
      className="group flex flex-col h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* Ảnh: tỷ lệ 4:3 cố định, contain để hiển thị trọn vẹn, không crop/méo.
          useAutoTrimmedImage tự cắt viền trắng/nền thừa quanh sản phẩm để
          các ảnh có tỷ lệ khung gốc khác nhau vẫn hiển thị đồng đều. */}
      <div ref={imgBoxRef} className="relative w-full aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          onError={handleImageError}
          className="w-full h-full object-contain p-2"
        />
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-brand-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            -{percentOff}%
          </span>
        )}
      </div>

      {/* Thông tin: padding đều 4 phía */}
      <div className="flex flex-col flex-1 p-4">
        <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wide">{product.brand}</span>
        <h3 className="text-sm font-semibold text-slate-900 mt-1 line-clamp-2 min-h-[2.6rem] leading-snug group-hover:text-brand-600 transition-colors">
          {product.name}
        </h3>
        {specLine && (
          <p className="text-xs text-slate-500 mt-1 line-clamp-1">{specLine}</p>
        )}

        <div className="mt-auto pt-3 flex items-baseline gap-2">
          <span className="text-brand-600 font-bold text-lg leading-none">{price.toLocaleString()}₫</span>
          {hasDiscount && (
            <span className="text-slate-400 text-xs line-through">{oldPrice.toLocaleString()}₫</span>
          )}
        </div>
      </div>
    </Link>
  );
}
