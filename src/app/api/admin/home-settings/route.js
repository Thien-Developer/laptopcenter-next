import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';

// Nội dung trang chủ (Hero, Trust items, CTA, sản phẩm nổi bật thủ công,
// theme) — bảng singleton chỉ 1 dòng (id=1), quản lý qua /admin/assets.
export async function GET() {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const { data, error } = await supabaseAdmin
    .from('home_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  if (data) {
    return NextResponse.json(data);
  }

  // Chưa có dòng nào — tạo dòng mặc định rỗng để lần sau GET/PUT đều có sẵn.
  const { data: created, error: insertError } = await supabaseAdmin
    .from('home_settings')
    .insert([{ id: 1 }])
    .select()
    .single();

  if (insertError) {
    return NextResponse.json({ message: insertError.message }, { status: 500 });
  }

  return NextResponse.json(created);
}

export async function PUT(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const body = await request.json();
    delete body.id;
    delete body.updated_at;

    const { data, error } = await supabaseAdmin
      .from('home_settings')
      .upsert([{ id: 1, ...body, updated_at: new Date().toISOString() }])
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: user, action: 'home_settings.update', entityType: 'home_settings', entityId: 1 });
    revalidatePath('/');

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi lưu cấu hình trang chủ: " + error.message }, { status: 400 });
  }
}
