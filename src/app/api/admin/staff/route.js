import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin, hashPassword } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';
import { isValidEmail, MAX_LENGTHS } from '@/lib/validate';

const STAFF_ROLES = [ROLES.MANAGER, ROLES.STAFF];

// Danh sách tài khoản Manager/Staff — chỉ Admin xem/tạo được.
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const { data, error } = await supabaseAdmin
    .from('users')
    .select('id, name, email, phone, role, is_active, created_at')
    .in('role', STAFF_ROLES)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { name, email, phone, password, role } = await request.json();
    const roleNum = Number(role);

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json({ message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu" }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ message: "Địa chỉ email không hợp lệ" }, { status: 400 });
    }
    if (password.length < 6 || password.length > MAX_LENGTHS.password) {
      return NextResponse.json({ message: `Mật khẩu phải có từ 6 đến ${MAX_LENGTHS.password} ký tự` }, { status: 400 });
    }
    if (!STAFF_ROLES.includes(roleNum)) {
      return NextResponse.json({ message: "Vai trò không hợp lệ — chỉ được tạo Manager hoặc Staff" }, { status: 400 });
    }

    const { data: existing } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email.trim())
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ message: "Email này đã được đăng ký" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);

    const { data, error } = await supabaseAdmin
      .from('users')
      .insert([{ name: name.trim(), email: email.trim(), phone: phone || null, password: passwordHash, role: roleNum, is_active: true }])
      .select('id, name, email, phone, role, is_active, created_at')
      .single();

    if (error) throw error;

    await logAction({ actor: admin, action: 'staff.create', entityType: 'user', entityId: data.id, detail: { name: data.name, role: roleNum } });

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi tạo tài khoản: " + error.message }, { status: 400 });
  }
}
