import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic'; // Ép Next.js không cache kết quả này

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // Truy vấn một bảng nhỏ nhất để DB ghi nhận hoạt động
    // Thay 'products' bằng tên bảng bạn có trong Supabase
    const { data, error } = await supabase.from('products').select('id').limit(1);

    if (error) throw error;

    return NextResponse.json({ 
      message: 'Awake', 
      timestamp: new Date().toISOString() 
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}