import { supabase } from '@/lib/supabase';
import ProductsClient from '@/components/ProductsClient';

// Tối ưu: Cập nhật dữ liệu mỗi 60 giây, trang sẽ được phục vụ từ Cache cực nhanh
export const revalidate = 60; 

export default async function ProductsPage() {
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500 font-bold">Lỗi kết nối cơ sở dữ liệu. Vui lòng thử lại!</p>
      </div>
    );
  }

  return <ProductsClient initialProducts={products || []} />;
}