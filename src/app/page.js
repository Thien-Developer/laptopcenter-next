import { supabase } from '@/lib/supabase';
import HomeClient from '@/components/HomeClient';

// Tối ưu ISR: Tự động cập nhật dữ liệu mới mỗi 60 giây
export const revalidate = 60;

export default async function Home() {
  // 1. Fetch dữ liệu trực tiếp từ Supabase tại Server
  // Việc fetch tại đây giúp tránh lộ API Key và tận dụng tốc độ kết nối Server-to-Server
  const [{ data: rawProducts, error }, { data: banners }, { data: settings }] = await Promise.all([
    supabase
      .from('products')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false }),
    supabase
      .from('banners')
      .select('*')
      .eq('active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('home_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle(),
  ]);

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

  // 3. Phân loại sản phẩm (Lấy 8 sản phẩm tiêu biểu để trang chủ đủ nội dung)
  // Nếu Admin đã chọn thủ công ở /admin/assets (settings.featured_product_ids
  // có giá trị), dùng đúng danh sách + thứ tự đó. Ngược lại giữ nguyên logic
  // tự động cũ (is_featured) — không đổi hành vi mặc định.
  const featuredIds = Array.isArray(settings?.featured_product_ids) ? settings.featured_product_ids : [];
  let finalProducts;
  if (featuredIds.length > 0) {
    const byId = new Map(processedData.map(p => [p.id, p]));
    finalProducts = featuredIds.map(id => byId.get(id)).filter(Boolean).slice(0, 8);
  } else {
    const featured = processedData.filter(p => p.is_featured === 1);
    finalProducts = featured.length > 0 ? featured.slice(0, 8) : processedData.slice(0, 8);
  }

  // 4. Flash Sale: 8 sản phẩm giảm giá nhiều nhất (đồng bộ số lượng với
  // "Bán chạy nhất"/"Hàng mới về" cho đều hàng ở trang chủ), tối đa 2 sản
  // phẩm/category để tránh hiển thị nhiều ảnh giống nhau cạnh nhau (mỗi
  // category chỉ xoay vòng vài ảnh) đồng thời khiến Flash Sale đa dạng hơn.
  const discountedSorted = processedData
    .filter(p => Number(p.old_price) > Number(p.price))
    .sort((a, b) => (Number(b.old_price) - Number(b.price)) - (Number(a.old_price) - Number(a.price)));

  const flashSaleProducts = [];
  const countByCategory = {};
  for (const p of discountedSorted) {
    if (flashSaleProducts.length >= 8) break;
    const count = countByCategory[p.category_name] || 0;
    if (count >= 2) continue;
    flashSaleProducts.push(p);
    countByCategory[p.category_name] = count + 1;
  }

  // 5. Hàng mới về: các sản phẩm mới nhất (theo created_at) chưa xuất hiện
  // ở 2 dải trên, để trang chủ có thêm 1 dải sản phẩm riêng, đa dạng hơn.
  const usedIds = new Set([...finalProducts, ...flashSaleProducts].map(p => p.id));
  const newArrivals = processedData.filter(p => !usedIds.has(p.id)).slice(0, 8);

  // 6. Ảnh đại diện cho từng danh mục (lấy sản phẩm đầu tiên khớp category)
  // để ô danh mục ở trang chủ có ảnh thật thay vì chỉ icon trơn.
  const CATEGORY_NAMES = ['Laptop Văn Phòng', 'Laptop Gaming', 'MacBook', 'Ultrabook', 'Workstation'];
  const categoryImageOverrides = settings?.category_images || {};
  const categoryPreview = {};
  for (const name of CATEGORY_NAMES) {
    const match = processedData.find(p => p.category_name === name);
    if (match) categoryPreview[name] = match.display_image;
    if (categoryImageOverrides[name]) categoryPreview[name] = categoryImageOverrides[name];
  }

  // Truyền dữ liệu đã xử lý xuống Client Component
  return (
    <HomeClient
      initialProducts={finalProducts}
      flashSaleProducts={flashSaleProducts}
      newArrivals={newArrivals}
      categoryPreview={categoryPreview}
      banners={banners || []}
      settings={settings || {}}
    />
  );
}
