import { supabase } from '@/lib/supabase';
import HomeClient from '@/components/HomeClient';

// TỐI ƯU: Biến trang chủ thành trang tĩnh được cập nhật mỗi 60 giây (ISR)
// Giúp tốc độ phản hồi trang cực nhanh, giảm độ trễ khi chuyển trang
export const revalidate = 60; 

export default async function Home() {
  // 1. Fetch dữ liệu trực tiếp từ Supabase tại Server
  const { data: rawProducts } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  // 2. Xử lý logic ảnh ngay tại Server để Client chỉ việc hiển thị
  const processedData = (rawProducts || []).map(p => {
    let finalImageUrl = "https://placehold.co/600x400?text=No+Image";

    if (p.image_main) {
      if (p.image_main.startsWith('http')) {
        finalImageUrl = p.image_main;
      } else {
        // Đường dẫn storage của Supabase
        finalImageUrl = `https://atwhdsrkopcymxltyqjy.supabase.co/storage/v1/object/public/products/${p.image_main}`;
      }
    }

    return { ...p, display_image: finalImageUrl };
  });

  // 3. Lọc sản phẩm hot (is_featured === 1) hoặc lấy 4 sản phẩm mới nhất
  const featured = processedData.filter(p => p.is_featured === 1);
  const finalProducts = featured.length > 0 ? featured.slice(0, 4) : processedData.slice(0, 4);

  // Truyền dữ liệu sạch xuống Client Component
  return <HomeClient initialProducts={finalProducts} />;
}