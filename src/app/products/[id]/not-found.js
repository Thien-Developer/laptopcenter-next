import Link from 'next/link';
import { Box, ArrowLeft } from 'lucide-react';

export default function ProductNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#fcfcfd]">
      <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
        <Box size={40} className="text-slate-300" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800 mb-4">Sản phẩm không khả dụng</h2>
      <Link
        href="/products"
        className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
      >
        <ArrowLeft size={18} /> Quay lại cửa hàng
      </Link>
    </div>
  );
}
