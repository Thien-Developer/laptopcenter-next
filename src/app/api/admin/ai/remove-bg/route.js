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
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ message: "Thiếu file ảnh" }, { status: 400 });
    }

    const upstreamForm = new FormData();
    upstreamForm.append('image_file', file);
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
