import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';

const STAFF_ROLES = [ROLES.MANAGER, ROLES.STAFF];

// Sửa role/is_active của 1 tài khoản Manager/Staff. Không cho tự sửa
// chính mình (tự khoá hoặc tự đổi role) — chặn admin tự khoá tay mình.
export async function PUT(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const { id } = await params;

  if (String(admin.id) === String(id)) {
    return NextResponse.json({ message: "Không thể tự sửa tài khoản đang đăng nhập" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const updateData = {};

    if ('role' in body) {
      const roleNum = Number(body.role);
      if (!STAFF_ROLES.includes(roleNum)) {
        return NextResponse.json({ message: "Vai trò không hợp lệ" }, { status: 400 });
      }
      updateData.role = roleNum;
    }
    if ('is_active' in body) {
      updateData.is_active = !!body.is_active;
    }
    if ('name' in body) updateData.name = body.name;
    if ('phone' in body) updateData.phone = body.phone;

    const { data, error } = await supabaseAdmin
      .from('users')
      .update(updateData)
      .eq('id', id)
      .in('role', STAFF_ROLES)
      .select('id, name, email, phone, role, is_active')
      .single();

    if (error) throw error;

    await logAction({ actor: admin, action: 'staff.update', entityType: 'user', entityId: id, detail: updateData });

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi cập nhật: " + error.message }, { status: 400 });
  }
}
