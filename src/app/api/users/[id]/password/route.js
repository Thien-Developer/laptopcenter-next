import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getSessionUser, verifyPassword, hashPassword } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';
import { MAX_LENGTHS } from '@/lib/validate';

// Chỉ cho phép tự đổi mật khẩu của chính mình (kể cả admin không được đổi
// mật khẩu người khác qua endpoint này — cần biết đúng mật khẩu hiện tại).
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();

    if (!sessionUser || String(sessionUser.id) !== String(id)) {
      return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
    }

    const { allowed, retryAfterSeconds } = rateLimit(request, {
      key: 'change-password',
      limit: 5,
      windowMs: 15 * 60 * 1000, // 5 lần / 15 phút / IP
    });
    if (!allowed) {
      return NextResponse.json(
        { message: `Bạn thử đổi mật khẩu quá nhiều lần. Vui lòng thử lại sau ${retryAfterSeconds} giây.` },
        { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
      );
    }

    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ message: "Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới" }, { status: 400 });
    }

    if (newPassword.length < 6 || newPassword.length > MAX_LENGTHS.password) {
      return NextResponse.json({ message: `Mật khẩu mới phải có từ 6 đến ${MAX_LENGTHS.password} ký tự` }, { status: 400 });
    }

    const { data: user, error: fetchError } = await supabaseAdmin
      .from('users')
      .select('id, password')
      .eq('id', id)
      .single();

    if (fetchError || !user) {
      return NextResponse.json({ message: "Không tìm thấy người dùng" }, { status: 404 });
    }

    const isValid = await verifyPassword(currentPassword, user.password);
    if (!isValid) {
      return NextResponse.json({ message: "Mật khẩu hiện tại không đúng" }, { status: 401 });
    }

    const newPasswordHash = await hashPassword(newPassword);
    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({ password: newPasswordHash })
      .eq('id', id);

    if (updateError) throw updateError;

    return NextResponse.json({ status: "Success", message: "Đổi mật khẩu thành công" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi hệ thống: " + error.message }, { status: 500 });
  }
}
