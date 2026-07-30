import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Admin/Manager xem được danh sách toàn bộ tài khoản (dùng cho
// /admin/customers và /admin/users). Dashboard cũng gọi route này để
// đếm tổng người dùng, nên vẫn chấp nhận mọi admin-tier ở mức đọc.
export async function GET() {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const { data, error } = await supabaseAdmin
    .from('users')
    .select('id, name, email, phone, address, gender, role, is_active, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
