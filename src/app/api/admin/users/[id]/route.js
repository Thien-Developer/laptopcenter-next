import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin, requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';

// Khoá/mở khoá tài khoản khách hàng (is_active). Admin/Manager đều làm được.
export async function PUT(request, { params }) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const { id } = await params;

  if (String(user.id) === String(id)) {
    return NextResponse.json({ message: "Không thể tự khoá tài khoản đang đăng nhập" }, { status: 400 });
  }

  const { is_active } = await request.json();

  const { data, error } = await supabaseAdmin
    .from('users')
    .update({ is_active: !!is_active })
    .eq('id', id)
    .select('id, name, email, is_active')
    .single();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }

  await logAction({
    actor: user,
    action: is_active ? 'user.unlock' : 'user.lock',
    entityType: 'user',
    entityId: id,
    detail: { name: data.name },
  });

  return NextResponse.json({ status: "Success", user: data });
}

export async function DELETE(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const { id } = await params;

  if (String(admin.id) === String(id)) {
    return NextResponse.json({ message: "Không thể tự xoá tài khoản đang đăng nhập" }, { status: 400 });
  }

  const { error } = await supabaseAdmin.from('users').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }

  await logAction({ actor: admin, action: 'user.delete', entityType: 'user', entityId: id });

  return NextResponse.json({ status: "Success" });
}
