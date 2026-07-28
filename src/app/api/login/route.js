import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { verifyPassword, signSession, setSessionCookie } from '@/lib/auth';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { status: "Error", message: "Vui lòng nhập email và mật khẩu!" },
        { status: 400 }
      );
    }

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, name, email, phone, address, gender, role, password')
      .eq('email', email.trim())
      .single();

    if (error || !user) {
      return NextResponse.json(
        { status: "Error", message: "Sai tài khoản hoặc mật khẩu!" },
        { status: 401 }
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
