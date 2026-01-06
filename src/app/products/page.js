import { supabase } from '@/lib/supabase';
import ProductsClient from '@/components/ProductsClient';

// Tối ưu: Cập nhật dữ liệu mới mỗi 60 giây mà không cần build lại trang
export const revalidate = 60; 

export default async function ProductsPage() {
  // Lấy dữ liệu trực tiếp từ Server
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

  // Truyền dữ liệu tĩnh vào Component Client
  return <ProductsClient initialProducts={products || []} />;
}