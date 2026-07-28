import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getSessionUser } from '@/lib/auth';
import { validateContactFields } from '@/lib/validate';

function canAccess(sessionUser, targetId) {
  if (!sessionUser) return false;
  if (Number(sessionUser.role) === 2) return true;
  return String(sessionUser.id) === String(targetId);
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();

    if (!canAccess(sessionUser, id)) {
      return NextResponse.json({ message: "Không có quyền truy cập" }, { status: 403 });
    }

    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, name, email, phone, address, gender, role, created_at')
      .eq('id', id)
      .single();

    if (error) {
      return NextResponse.json({ message: "Không tìm thấy người dùng" }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi hệ thống nội bộ" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();

    if (!canAccess(sessionUser, id)) {
      return NextResponse.json({ message: "Không có quyền truy cập" }, { status: 403 });
    }

    const body = await request.json();
    // Chỉ cho phép cập nhật các trường hồ sơ, không cho sửa email/role/password qua endpoint này
    const { name, phone, address, gender } = body;

    const validationError = validateContactFields(
      { full_name: name, phone, address },
      { requirePhoneAddress: false }
    );
    if (validationError) {
      return NextResponse.json({ message: validationError }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('users')
      .update({ name, phone, address, gender })
      .eq('id', id)
      .select('id, name, email, phone, address, gender, role')
      .single();

    if (error) throw error;

    return NextResponse.json({ status: "Success", user: data });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi hệ thống: " + error.message }, { status: 500 });
  }
}
