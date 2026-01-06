import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET(request, { params }) {
  try {
    // 1. Giải nén params (Next.js 15 yêu cầu await params)
    const { id } = await params;

    // 2. Kiểm tra nếu id không tồn tại hoặc không phải số (nếu ID của bạn là số)
    if (!id) {
      return NextResponse.json({ message: "ID không hợp lệ" }, { status: 400 });
    }

    // 3. Truy vấn dữ liệu
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    // 4. Xử lý lỗi cụ thể từ Supabase
    if (error) {
      // PGRST116 là mã lỗi khi .single() không tìm thấy hàng nào
      if (error.code === 'PGRST116') {
        return NextResponse.json({ message: "Sản phẩm không tồn tại" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error("SERVER_ERROR:", error.message);
    return NextResponse.json({ error: "Lỗi kết nối cơ sở dữ liệu" }, { status: 500 });
  }
}