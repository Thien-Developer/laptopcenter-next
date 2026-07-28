import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';

const UPDATABLE_FIELDS = [
  'full_name', 'phone', 'email', 'address',
  'order_status', 'payment_status', 'payment_method',
  'total_amount', 'discount_amount', 'final_amount', 'notetext'
];

export async function PUT(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const updateData = {};
    for (const key of UPDATABLE_FIELDS) {
      if (key in body) updateData[key] = body[key];
    }

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ status: "Success", order: data });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi cập nhật: " + error.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    await supabaseAdmin.from('order_items').delete().eq('order_id', id);
    const { error } = await supabaseAdmin.from('orders').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi xoá đơn hàng: " + error.message }, { status: 400 });
  }
}
