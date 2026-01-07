import { supabase } from '@/lib/supabase';
import HomeClient from '@/components/HomeClient';

// Tối ưu ISR: Tự động cập nhật dữ liệu mới mỗi 60 giây
export const revalidate = 60; 

export default async function Home() {
  // 1. Fetch dữ liệu trực tiếp từ Supabase tại Server
  // Việc fetch tại đây giúp tránh lộ API Key và tận dụng tốc độ kết nối Server-to-Server
  const { data: rawProducts, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Lỗi lấy dữ liệu:", error);
  }

  // 2. Xử lý logic ảnh và định dạng dữ liệu sạch
  const processedData = (rawProducts || []).map(p => {
    let finalImageUrl = "https://placehold.co/600x400?text=No+Image";

    if (p.image_main) {
      if (p.image_main.startsWith('http')) {
        finalImageUrl = p.image_main;
      } else {
        // Đường dẫn storage chuẩn của Supabase
        finalImageUrl = `https://atwhdsrkopcymxltyqjy.supabase.co/storage/v1/object/public/products/${p.image_main}`;
      }
    }

    return { 
      ...p, 
      display_image: finalImageUrl 
    };
  });

  // 3. Phân loại sản phẩm (Lấy 4 sản phẩm tiêu biểu)
  const featured = processedData.filter(p => p.is_featured === 1);
  const finalProducts = featured.length > 0 ? featured.slice(0, 4) : processedData.slice(0, 4);

  // Truyền dữ liệu đã xử lý xuống Client Component
  return <HomeClient initialProducts={finalProducts} />;
}