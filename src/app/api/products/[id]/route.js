import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin, requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const STAFF_EDIT_WINDOW_MS = 15 * 60 * 1000; // 15 phút

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ message: "ID không hợp lệ" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ message: "Sản phẩm không tồn tại" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error("SERVER_ERROR:", error.message);
    return NextResponse.json({ error: "Lỗi kết nối cơ sở dữ liệu" }, { status: 500 });
  }
}

// Admin/Manager sửa được mọi sản phẩm. Staff chỉ sửa được sản phẩm do
// chính mình tạo (created_by), và chỉ trong 15 phút kể từ created_at.
export async function PUT(request, { params }) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;

    if (Number(user.role) === ROLES.STAFF) {
      const { data: existing, error: fetchError } = await supabaseAdmin
        .from('products')
        .select('created_by, created_at')
        .eq('id', id)
        .single();

      if (fetchError || !existing) {
        return NextResponse.json({ message: "Sản phẩm không tồn tại" }, { status: 404 });
      }
      if (String(existing.created_by) !== String(user.id)) {
        return NextResponse.json({ message: "Bạn chỉ được sửa sản phẩm do chính mình tạo" }, { status: 403 });
      }
      const ageMs = Date.now() - new Date(existing.created_at).getTime();
      if (ageMs > STAFF_EDIT_WINDOW_MS) {
        return NextResponse.json({ message: "Đã quá 15 phút kể từ khi tạo — không thể sửa sản phẩm này nữa" }, { status: 403 });
      }
    }

    const body = await request.json();
    delete body.id;
    delete body.created_at;
    delete body.created_by;

    const { data, error } = await supabaseAdmin
      .from('products')
      .update(body)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: user, action: 'product.update', entityType: 'product', entityId: id, detail: { name: data.name } });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath(`/products/${id}`);

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi cập nhật sản phẩm: " + error.message }, { status: 400 });
  }
}

// Chỉ Admin được xoá sản phẩm. Đây là xoá MỀM (chuyển vào thùng rác,
// deleted_at = now()) — sản phẩm ẩn khỏi cửa hàng/danh sách admin mặc
// định nhưng khôi phục được ở /admin/products?trash=1.
export async function DELETE(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { error } = await supabaseAdmin
      .from('products')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;

    await logAction({ actor: admin, action: 'product.trash', entityType: 'product', entityId: id });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath(`/products/${id}`);

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi xoá sản phẩm: " + error.message }, { status: 400 });
  }
}
