import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

// Admin/Manager/Staff đều được tạo sản phẩm (xem POST /api/products) nên
// đều cần tải ảnh lên được — không giới hạn riêng Admin.
export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ message: "Thiếu file ảnh" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ message: "Chỉ chấp nhận ảnh JPEG, PNG, WEBP hoặc GIF" }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ message: "Ảnh vượt quá dung lượng cho phép (5MB)" }, { status: 400 });
    }

    const ext = file.name.split('.').pop();
    const fileName = `laptop-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from('products')
      .upload(fileName, file, { contentType: file.type });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabaseAdmin.storage.from('products').getPublicUrl(fileName);

    return NextResponse.json({ publicUrl }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi tải ảnh: " + error.message }, { status: 500 });
  }
}
