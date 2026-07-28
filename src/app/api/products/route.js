import { supabase } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: false });

    if (error) throw error;

    const updatedRows = data.map(product => ({
      ...product,
      image_main: product.image_main || '/no-image.png'
    }));

    return NextResponse.json(updatedRows);
  } catch (error) {
    console.error("Supabase Error:", error);
    return NextResponse.json({ message: "Lỗi kết nối Supabase" }, { status: 500 });
  }
}

export async function POST(request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const body = await request.json();
    delete body.id;
    delete body.created_at;

    const { data, error } = await supabaseAdmin
      .from('products')
      .insert([body])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi tạo sản phẩm: " + error.message }, { status: 400 });
  }
}
