import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, role, email')
      .eq('email', email?.trim())
      .eq('password', password?.trim())
      .single();

    if (error || !user) {
      return NextResponse.json(
        { status: "Error", message: "Sai tài khoản hoặc mật khẩu!" }, 
        { status: 401 }
      );
    }

    return NextResponse.json({
      status: "Success",
      user: { ...user, role: Number(user.role) }
    });

  } catch (error) {
    return NextResponse.json(
      { message: "Lỗi hệ thống: " + error.message }, 
      { status: 500 }
    );
  }
}