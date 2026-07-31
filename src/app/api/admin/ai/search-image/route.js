import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Tìm ảnh sản phẩm trên web — ưu tiên Google Custom Search (đúng yêu cầu
// "tìm ảnh Google"), rồi tới Pexels, cuối cùng Pixabay. Nếu chưa cấu hình
// key nào, trả lỗi rõ ràng thay vì lỗi 500 chung chung — chỉ cần điền
// .env.local là chạy được ngay, không cần sửa code UI.
export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const query = (body?.query || '').trim();
  if (!query) {
    return NextResponse.json({ message: "Thiếu từ khoá tìm kiếm (query)" }, { status: 400 });
  }

  const googleKey = process.env.GOOGLE_SEARCH_KEY;
  const googleCx = process.env.GOOGLE_SEARCH_CX;
  const pexelsKey = process.env.PEXELS_API_KEY;
  const pixabayKey = process.env.PIXABAY_API_KEY;

  if (!googleKey && !pexelsKey && !pixabayKey) {
    return NextResponse.json(
      { message: "Chưa cấu hình API key tìm ảnh (GOOGLE_SEARCH_KEY + GOOGLE_SEARCH_CX, hoặc PEXELS_API_KEY, hoặc PIXABAY_API_KEY) trong .env.local" },
      { status: 501 }
    );
  }

  try {
    if (googleKey && googleCx) {
      const res = await fetch(
        `https://www.googleapis.com/customsearch/v1?key=${googleKey}&cx=${googleCx}&q=${encodeURIComponent(query)}&searchType=image&num=8&safe=active`
      );
      if (!res.ok) throw new Error(`Google Custom Search API lỗi (${res.status})`);
      const data = await res.json();
      const images = (data.items || []).map((item) => item.link).filter(Boolean);
      return NextResponse.json({ images });
    }

    if (pexelsKey) {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8`,
        { headers: { Authorization: pexelsKey } }
      );
      if (!res.ok) throw new Error(`Pexels API lỗi (${res.status})`);
      const data = await res.json();
      const images = (data.photos || []).map((p) => p.src?.large || p.src?.medium).filter(Boolean);
      return NextResponse.json({ images });
    }

    const res = await fetch(
      `https://pixabay.com/api/?key=${pixabayKey}&q=${encodeURIComponent(query)}&image_type=photo&per_page=8`
    );
    if (!res.ok) throw new Error(`Pixabay API lỗi (${res.status})`);
    const data = await res.json();
    const images = (data.hits || []).map((h) => h.largeImageURL).filter(Boolean);
    return NextResponse.json({ images });
  } catch (err) {
    return NextResponse.json({ message: `Lỗi khi tìm ảnh: ${err.message}` }, { status: 502 });
  }
}
