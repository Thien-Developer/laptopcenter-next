import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin, hashPassword } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';
import { MAX_LENGTHS } from '@/lib/validate';

// Admin đặt mật khẩu mới trực tiếp cho Manager/Staff — không cần biết
// mật khẩu cũ (khác /api/users/[id]/password vốn dùng để tự đổi mật
// khẩu của chính mình).
export async function PUT(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { newPassword } = await request.json();

    if (!newPassword || newPassword.length < 6 || newPassword.length > MAX_LENGTHS.password) {
      return NextResponse.json({ message: `Mật khẩu mới phải có từ 6 đến ${MAX_LENGTHS.password} ký tự` }, { status: 400 });
    }

    const passwordHash = await hashPassword(newPassword);

    const { data, error } = await supabaseAdmin
      .from('users')
      .update({ password: passwordHash })
      .eq('id', id)
      .in('role', [ROLES.MANAGER, ROLES.STAFF])
      .select('id, name')
      .single();

    if (error) throw error;

    await logAction({ actor: admin, action: 'staff.reset_password', entityType: 'user', entityId: id, detail: { name: data.name } });

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi đặt lại mật khẩu: " + error.message }, { status: 400 });
  }
}
