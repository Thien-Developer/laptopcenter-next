import { supabase } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole, requireAdmin } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

// Mặc định chỉ trả sản phẩm chưa bị chuyển vào thùng rác (deleted_at is
// null) — dùng cho cả cửa hàng công khai lẫn danh sách admin. Truyền
// ?trash=1 để xem thùng rác (chỉ Admin, đọc qua supabaseAdmin vì RLS
// không cấp quyền anon/authenticated).
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const trash = searchParams.get('trash') === '1';

    if (trash) {
      const admin = await requireAdmin();
      if (!admin) {
        return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
      }

      const { data, error } = await supabaseAdmin
        .from('products')
        .select('*')
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false });

      if (error) throw error;

      return NextResponse.json(data.map(product => ({
        ...product,
        image_main: product.image_main || '/no-image.svg'
      })));
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .is('deleted_at', null)
      .order('id', { ascending: false });

    if (error) throw error;

    const updatedRows = data.map(product => ({
      ...product,
      image_main: product.image_main || '/no-image.svg'
    }));

    return NextResponse.json(updatedRows);
  } catch (error) {
    console.error("Supabase Error:", error);
    return NextResponse.json({ message: "Lỗi kết nối Supabase" }, { status: 500 });
  }
}

// Admin/Manager/Staff đều được tạo sản phẩm mới.
export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const body = await request.json();
    delete body.id;
    delete body.created_at;
    delete body.created_by;

    const { data, error } = await supabaseAdmin
      .from('products')
      .insert([{ ...body, created_by: user.id }])
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: user, action: 'product.create', entityType: 'product', entityId: data.id, detail: { name: data.name } });

    revalidatePath('/');
    revalidatePath('/products');

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi tạo sản phẩm: " + error.message }, { status: 400 });
  }
}
