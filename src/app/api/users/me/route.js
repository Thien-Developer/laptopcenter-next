import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getSessionUser } from '@/lib/auth';

// Trả về hồ sơ đầy đủ của user đang đăng nhập (dựa vào cookie session).
// Dùng để client đồng bộ localStorage sau khi đăng nhập bằng cách redirect
// full-page (Google OAuth), và để Sidebar admin biết role để ẩn/hiện menu.
export async function GET() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ message: "Chưa đăng nhập" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from('users')
    .select('id, name, email, phone, address, gender, role, created_at')
    .eq('id', sessionUser.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Không tìm thấy người dùng" }, { status: 404 });
  }

  return NextResponse.json({ ...data, role: Number(data.role) });
}
