'use client';

import Link from 'next/link';
import { Cpu, HardDrive } from 'lucide-react';

// Card sản phẩm dùng chung cho /products, trang chủ (Sản phẩm nổi bật) và
// "Sản phẩm tương tự" ở trang chi tiết — đảm bảo đồng bộ 1 kiểu trên toàn site.
export default function ProductCard({ product }) {
  const price = Number(product.price) || 0;
  const oldPrice = Number(product.old_price) || 0;
  const hasDiscount = oldPrice > price;
  const percentOff = hasDiscount ? Math.round((1 - price / oldPrice) * 100) : 0;

  return (
    <Link
      href={`/products/${product.id}`}
      prefetch={true}
      className="group bg-white rounded-[1.75rem] border border-slate-100 p-4 flex flex-col h-full shadow-sm hover:shadow-xl hover:shadow-slate-200/60 hover:-translate-y-1 transition-all duration-300"
    >
      <div className="relative aspect-square rounded-2xl bg-slate-50 mb-4 overflow-hidden flex items-center justify-center p-5">
        <img
          src={product.display_image}
          alt={product.name}
          loading="lazy"
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
        />
        {hasDiscount && (
          <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded-lg shadow-md shadow-red-600/20">
            -{percentOff}%
          </span>
        )}
      </div>

      <span className="text-[10px] uppercase text-red-600 font-bold tracking-widest">{product.brand}</span>
      <h3 className="text-sm font-bold text-slate-800 mt-1 mb-2 line-clamp-2 min-h-[2.5rem] leading-snug group-hover:text-red-600 transition-colors">
        {product.name}
      </h3>

      {(product.cpu || product.ram) && (
        <div className="flex flex-col gap-1 mb-3 text-[11px] text-slate-500">
          {product.cpu && (
            <div className="flex items-center gap-1.5 truncate">
              <Cpu size={12} className="text-slate-400 shrink-0" /> <span className="truncate">{product.cpu}</span>
            </div>
          )}
          {product.ram && (
            <div className="flex items-center gap-1.5 truncate">
              <HardDrive size={12} className="text-slate-400 shrink-0" />
              <span className="truncate">{product.ram}{product.storage ? ` / ${product.storage}` : ''}</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-auto pt-2">
        <p className="text-red-600 font-black text-lg leading-none">{price.toLocaleString()}₫</p>
        {hasDiscount && (
          <p className="text-slate-300 text-[10px] line-through font-bold mt-1">{oldPrice.toLocaleString()}₫</p>
        )}
      </div>
    </Link>
  );
}
