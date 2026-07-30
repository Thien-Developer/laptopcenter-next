import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Danh sách danh mục — công khai, dùng cho dropdown chọn category trong
// form sản phẩm (admin) và có thể dùng lọc sản phẩm ở /products sau này.
export async function GET() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name')
    .order('name', { ascending: true });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
