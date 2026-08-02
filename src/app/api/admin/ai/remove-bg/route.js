import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

const REMOVEBG_ENDPOINT = 'https://api.remove.bg/v1.0/removebg';

// Xoá nền ảnh sản phẩm bằng remove.bg. Nếu chưa có REMOVEBG_API_KEY,
// báo rõ ràng thay vì lỗi 500 chung chung.
export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const apiKey = process.env.REMOVEBG_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { message: "Chưa cấu hình REMOVEBG_API_KEY trong .env.local" },
      { status: 501 }
    );
  }

  try {
    const contentType = request.headers.get('content-type') || '';
    const upstreamForm = new FormData();

    if (contentType.includes('application/json')) {
      // Ảnh là 1 URL có sẵn (vd tìm từ Google, ảnh Hero/danh mục) — gửi
      // thẳng image_url để SERVER của remove.bg tự tải ảnh, né hoàn toàn
      // lỗi CORS/hotlink-block khi trình duyệt cố tự fetch ảnh ngoài.
      const { image_url } = await request.json();
      if (!image_url?.trim()) {
        return NextResponse.json({ message: "Thiếu image_url" }, { status: 400 });
      }
      upstreamForm.append('image_url', image_url.trim());
    } else {
      const formData = await request.formData();
      const file = formData.get('file');
      if (!file || typeof file === 'string') {
        return NextResponse.json({ message: "Thiếu file ảnh" }, { status: 400 });
      }
      upstreamForm.append('image_file', file);
    }
    upstreamForm.append('size', 'auto');

    const res = await fetch(REMOVEBG_ENDPOINT, {
      method: 'POST',
      headers: { 'X-Api-Key': apiKey },
      body: upstreamForm,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`remove.bg trả lỗi: ${errText}`);
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const dataUrl = `data:image/png;base64,${buffer.toString('base64')}`;

    return NextResponse.json({ imageDataUrl: dataUrl });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi xoá nền: " + error.message }, { status: 500 });
  }
}
