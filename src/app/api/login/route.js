import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { verifyPassword, signSession, setSessionCookie } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    const { allowed, retryAfterSeconds } = rateLimit(request, {
      key: 'login',
      limit: 5,
      windowMs: 5 * 60 * 1000, // 5 lần / 5 phút / IP
    });
    if (!allowed) {
      return NextResponse.json(
        { status: "Error", message: `Bạn thử đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${retryAfterSeconds} giây.` },
        { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
      );
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { status: "Error", message: "Vui lòng nhập email và mật khẩu!" },
        { status: 400 }
      );
    }

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, name, email, phone, address, gender, role, password, is_active')
      .eq('email', email.trim())
      .single();

    if (error || !user) {
      return NextResponse.json(
        { status: "Error", message: "Sai tài khoản hoặc mật khẩu!" },
        { status: 401 }
      );
    }

    if (user.is_active === false) {
      return NextResponse.json(
        { status: "Error", message: "Tài khoản này đã bị khoá. Vui lòng liên hệ quản trị viên." },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password.trim(), user.password);
    if (!isValid) {
      return NextResponse.json(
        { status: "Error", message: "Sai tài khoản hoặc mật khẩu!" },
        { status: 401 }
      );
    }

    const token = await signSession({ id: user.id, role: Number(user.role) });
    await setSessionCookie(token);

    const { password: _omit, ...safeUser } = user;

    return NextResponse.json({
      status: "Success",
      user: { ...safeUser, role: Number(user.role) }
    });

  } catch (error) {
    return NextResponse.json(
      { message: "Lỗi hệ thống: " + error.message },
      { status: 500 }
    );
  }
}
