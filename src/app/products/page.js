import { supabase } from '@/lib/supabase';
import ProductsClient from '@/components/ProductsClient';

// Tối ưu: Cập nhật dữ liệu mỗi 60 giây (ISR)
export const revalidate = 60; 

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const initialSearchQuery = typeof resolvedSearchParams?.q === 'string' ? resolvedSearchParams.q : '';
  const initialBrand = typeof resolvedSearchParams?.brand === 'string' ? resolvedSearchParams.brand : '';
  const initialCategory = typeof resolvedSearchParams?.category === 'string' ? resolvedSearchParams.category : '';
  const initialMinPrice = typeof resolvedSearchParams?.minPrice === 'string' ? Number(resolvedSearchParams.minPrice) || 0 : 0;
  const initialMaxPrice = typeof resolvedSearchParams?.maxPrice === 'string' ? Number(resolvedSearchParams.maxPrice) || 0 : 0;

  // 1. Fetch dữ liệu từ Supabase tại Server (Tận dụng tốc độ mạng nội bộ)
  const { data: rawProducts, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-brand-500 font-bold">Lỗi kết nối cơ sở dữ liệu. Vui lòng thử lại!</p>
      </div>
    );
  }

  // 2. Xử lý logic ảnh chuẩn hóa ngay tại Server
  const processedProducts = (rawProducts || []).map(p => {
    let finalImageUrl = "https://placehold.co/600x400?text=No+Image";
    if (p.image_main) {
      finalImageUrl = p.image_main.startsWith('http') 
        ? p.image_main 
        : `https://atwhdsrkopcymxltyqjy.supabase.co/storage/v1/object/public/products/${p.image_main}`;
    }
    return { ...p, display_image: finalImageUrl };
  });

  return (
    <ProductsClient
      initialProducts={processedProducts}
      initialSearchQuery={initialSearchQuery}
      initialBrand={initialBrand}
      initialCategory={initialCategory}
      initialMinPrice={initialMinPrice}
      initialMaxPrice={initialMaxPrice}
    />
  );
}