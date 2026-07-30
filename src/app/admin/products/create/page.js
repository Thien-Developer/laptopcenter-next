'use client';
import { useRouter } from 'next/navigation';
import { PackagePlus } from 'lucide-react';
import ProductForm from '../../components/ProductForm';

export default function AdminProductCreatePage() {
  const router = useRouter();

  const handleSuccess = () => {
    router.push('/admin/products');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center gap-4">
        <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
          <PackagePlus size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Thêm sản phẩm mới</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Nhập máy vào kho</p>
        </div>
      </header>

      <div className="bg-white rounded-[48px] p-10 shadow-sm border border-slate-100">
        <ProductForm onSuccess={handleSuccess} submitLabel="Nhập kho ngay" />
      </div>
    </div>
  );
}
