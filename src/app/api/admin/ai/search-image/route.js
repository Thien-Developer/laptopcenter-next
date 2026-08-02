import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Tìm ảnh sản phẩm trên web — thử lần lượt SerpApi (Google Images thật,
// ưu tiên cao nhất vì chính xác nhất) → Google Custom Search → Pexels.
// Nếu 1 provider lỗi HOẶC trả về rỗng (vd Google Custom Search bị tổ chức
// Cloud chặn quyền truy cập API, hoặc CSE không tìm thấy gì), TỰ ĐỘNG rơi
// xuống provider kế tiếp thay vì báo lỗi/rỗng ngay — chỉ báo lỗi khi TẤT
// CẢ provider đã cấu hình đều thất bại. Nếu chưa cấu hình key nào, trả
// lỗi rõ ràng thay vì lỗi 500 chung chung — chỉ cần điền .env.local là
// chạy được ngay. KHÔNG dùng Pixabay (ảnh không đúng sản phẩm thật).
async function searchSerpApi(query, key) {
  const res = await fetch(
    `https://serpapi.com/search.json?engine=google_images&q=${encodeURIComponent(query)}&api_key=${key}`
  );
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(`SerpApi lỗi (${res.status}): ${errBody?.error || res.statusText}`);
  }
  const data = await res.json();
  return (data.images_results || []).map((item) => item.original).filter(Boolean).slice(0, 12);
}

async function searchGoogle(query, key, cx) {
  const res = await fetch(
    `https://www.googleapis.com/customsearch/v1?key=${key}&cx=${cx}&q=${encodeURIComponent(query)}&searchType=image&num=8&safe=active`
  );
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(`Google Custom Search lỗi (${res.status}): ${errBody?.error?.message || res.statusText}`);
  }
  const data = await res.json();
  return (data.items || []).map((item) => item.link).filter(Boolean);
}

async function searchPexels(query, key) {
  const res = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8`,
    { headers: { Authorization: key } }
  );
  if (!res.ok) throw new Error(`Pexels API lỗi (${res.status})`);
  const data = await res.json();
  return (data.photos || []).map((p) => p.src?.large || p.src?.medium).filter(Boolean);
}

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

  const serpApiKey = process.env.SERPAPI_KEY;
  const googleKey = process.env.GOOGLE_SEARCH_KEY;
  const googleCx = process.env.GOOGLE_SEARCH_CX;
  const pexelsKey = process.env.PEXELS_API_KEY;

  if (!serpApiKey && !googleKey && !pexelsKey) {
    return NextResponse.json(
      { message: "Chưa cấu hình API key tìm ảnh (SERPAPI_KEY, hoặc GOOGLE_SEARCH_KEY + GOOGLE_SEARCH_CX, hoặc PEXELS_API_KEY) trong .env.local" },
      { status: 501 }
    );
  }

  const attempts = [];
  const errors = [];

  if (serpApiKey) attempts.push(() => searchSerpApi(query, serpApiKey));
  if (googleKey && googleCx) attempts.push(() => searchGoogle(query, googleKey, googleCx));
  if (pexelsKey) attempts.push(() => searchPexels(query, pexelsKey));

  for (const attempt of attempts) {
    try {
      const images = await attempt();
      if (images.length > 0) return NextResponse.json({ images });
      errors.push('trả về 0 kết quả');
    } catch (err) {
      errors.push(err.message);
    }
  }

  return NextResponse.json(
    { message: `Lỗi khi tìm ảnh (đã thử ${errors.length} nguồn): ${errors.join(' | ')}` },
    { status: 502 }
  );
}
