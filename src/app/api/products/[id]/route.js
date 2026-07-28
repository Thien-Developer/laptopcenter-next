import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ message: "ID không hợp lệ" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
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

export async function PUT(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    delete body.id;
    delete body.created_at;

    const { data, error } = await supabaseAdmin
      .from('products')
      .update(body)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi cập nhật sản phẩm: " + error.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { error } = await supabaseAdmin.from('products').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi xoá sản phẩm: " + error.message }, { status: 400 });
  }
}
