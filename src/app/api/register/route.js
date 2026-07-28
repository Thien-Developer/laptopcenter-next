import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { hashPassword, signSession, setSessionCookie } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';
import { isValidEmail, MAX_LENGTHS } from '@/lib/validate';

export async function POST(request) {
  try {
    const { allowed, retryAfterSeconds } = rateLimit(request, {
      key: 'register',
      limit: 5,
      windowMs: 15 * 60 * 1000, // 5 lần / 15 phút / IP
    });
    if (!allowed) {
      return NextResponse.json(
        { status: "Error", message: `Bạn đăng ký quá nhiều lần. Vui lòng thử lại sau ${retryAfterSeconds} giây.` },
        { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
      );
    }

    const { name, email, password } = await request.json();

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { status: "Error", message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu!" },
        { status: 400 }
      );
    }

    if (name.trim().length > MAX_LENGTHS.name) {
      return NextResponse.json(
        { status: "Error", message: `Họ tên không được vượt quá ${MAX_LENGTHS.name} ký tự!` },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { status: "Error", message: "Địa chỉ email không hợp lệ!" },
        { status: 400 }
      );
    }

    if (password.length < 6 || password.length > MAX_LENGTHS.password) {
      return NextResponse.json(
        { status: "Error", message: `Mật khẩu phải có từ 6 đến ${MAX_LENGTHS.password} ký tự!` },
        { status: 400 }
      );
    }

    const { data: existing } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email.trim())
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { status: "Error", message: "Email này đã được đăng ký!" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .insert([{ name: name.trim(), email: email.trim(), password: passwordHash, role: 1 }])
      .select('id, name, email, role')
      .single();

    if (error) throw error;

    const token = await signSession({ id: user.id, role: Number(user.role) });
    await setSessionCookie(token);

    return NextResponse.json({ status: "Success", user }, { status: 201 });

  } catch (error) {
    // TODO(tạm thời - debug): log chi tiết lỗi Supabase, xoá sau khi tìm ra nguyên nhân 500
    console.error('[api/register] lỗi:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });

    return NextResponse.json(
      { status: "Error", message: "Lỗi hệ thống: " + error.message },
      { status: 500 }
    );
  }
}
