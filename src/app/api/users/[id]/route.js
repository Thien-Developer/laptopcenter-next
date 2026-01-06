import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET(request, { params }) {
  try {
    // 1. Next.js 15+ yêu cầu await params
    const { id } = await params;

    // 2. Truy vấn Supabase
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error("Supabase Error:", error.message);
      return NextResponse.json({ message: "Không tìm thấy người dùng" }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Server Error:", error.message);
    return NextResponse.json({ message: "Lỗi hệ thống nội bộ" }, { status: 500 });
  }
}