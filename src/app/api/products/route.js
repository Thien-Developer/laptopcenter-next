import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: false });

    if (error) throw error;

    // CHỈNH SỬA TẠI ĐÂY: 
    // Vì DB đã lưu Full URL vào cột image_main, ta không cần nối chuỗi nữa.
    // Ta chỉ cần đảm bảo nếu không có ảnh thì trả về ảnh dự phòng (fallback).
    const updatedRows = data.map(product => ({
      ...product,
      // Ưu tiên dùng link từ DB, nếu null/rỗng thì dùng ảnh mặc định
      image_main: product.image_main || '/no-image.png'
    }));

    return NextResponse.json(updatedRows);
  } catch (error) {
    console.error("Supabase Error:", error);
    return NextResponse.json({ message: "Lỗi kết nối Supabase" }, { status: 500 });
  }
}