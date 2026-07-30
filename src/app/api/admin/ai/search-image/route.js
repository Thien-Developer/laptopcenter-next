import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Tìm ảnh sản phẩm trên web bằng SerpApi/Bing/Pexels/Pixabay — CHƯA có
// API key nào được cấu hình (xem .env.local). Trả lỗi rõ ràng thay vì
// lỗi 500 chung chung, để khi có key thật chỉ cần điền .env.local là
// chạy được ngay, không cần sửa code UI.
export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const configuredKey = process.env.SERPAPI_KEY || process.env.BING_SEARCH_KEY || process.env.PEXELS_API_KEY || process.env.PIXABAY_API_KEY;
  if (!configuredKey) {
    return NextResponse.json(
      { message: "Chưa cấu hình API key tìm ảnh (SERPAPI_KEY / BING_SEARCH_KEY / PEXELS_API_KEY / PIXABAY_API_KEY) trong .env.local" },
      { status: 501 }
    );
  }

  // TODO: khi có key thật, gọi API tương ứng ở đây và trả về { images: [url,...] }.
  return NextResponse.json({ message: "Chưa triển khai — cần chọn nhà cung cấp tìm ảnh cụ thể" }, { status: 501 });
}
