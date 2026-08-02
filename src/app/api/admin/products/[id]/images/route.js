import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';

// Thay toàn bộ ảnh phụ của 1 sản phẩm bằng danh sách URL mới (đã upload
// sẵn qua /api/admin/upload). Đơn giản hoá bằng cách xoá hết rồi insert
// lại theo đúng thứ tự trong mảng — đủ dùng cho quy mô admin thao tác tay.
export async function POST(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { images } = await request.json();

    if (!Array.isArray(images)) {
      return NextResponse.json({ message: "Danh sách ảnh không hợp lệ" }, { status: 400 });
    }

    const { error: deleteError } = await supabaseAdmin
      .from('product_images')
      .delete()
      .eq('product_id', id);
    if (deleteError) throw deleteError;

    const validImages = images.filter((url) => typeof url === 'string' && url.trim()).slice(0, 4);

    if (validImages.length > 0) {
      const rows = validImages.map((image_url, index) => ({
        product_id: Number(id),
        image_url,
        sort_order: index,
      }));
      const { error: insertError } = await supabaseAdmin.from('product_images').insert(rows);
      if (insertError) throw insertError;
    }

    revalidatePath(`/products/${id}`);

    return NextResponse.json({ status: "Success", count: validImages.length });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi lưu ảnh phụ: " + error.message }, { status: 400 });
  }
}
