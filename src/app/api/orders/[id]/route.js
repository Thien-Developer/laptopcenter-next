import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';

const UPDATABLE_FIELDS = [
  'full_name', 'phone', 'email', 'address',
  'order_status', 'payment_status', 'payment_method',
  'total_amount', 'discount_amount', 'final_amount', 'notetext'
];

const CANCELLED_STATUS = 4;

// Cộng (delta > 0) hoặc trừ (delta < 0) lại stock_quantity cho từng sản phẩm trong đơn
async function adjustStockForOrder(orderId, sign) {
  const { data: items, error } = await supabaseAdmin
    .from('order_items')
    .select('product_id, quantity')
    .eq('order_id', orderId);

  if (error || !items) return;

  for (const item of items) {
    if (!item.product_id) continue;
    const { data: product } = await supabaseAdmin
      .from('products')
      .select('stock_quantity')
      .eq('id', item.product_id)
      .single();
    if (!product) continue;

    const newStock = Math.max(0, (product.stock_quantity || 0) + sign * item.quantity);
    await supabaseAdmin.from('products').update({ stock_quantity: newStock }).eq('id', item.product_id);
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

    const updateData = {};
    for (const key of UPDATABLE_FIELDS) {
      if (key in body) updateData[key] = body[key];
    }

    // Lấy trạng thái hiện tại trước khi update, để biết đơn có VỪA chuyển
    // sang/ra khỏi "Đã hủy" hay không (tránh hoàn kho lặp lại nhiều lần)
    let previousStatus = null;
    if ('order_status' in updateData) {
      const { data: existingOrder } = await supabaseAdmin
        .from('orders')
        .select('order_status')
        .eq('id', id)
        .single();
      previousStatus = existingOrder ? Number(existingOrder.order_status) : null;
    }

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if ('order_status' in updateData && previousStatus !== null) {
      const newStatus = Number(updateData.order_status);
      if (previousStatus !== CANCELLED_STATUS && newStatus === CANCELLED_STATUS) {
        // Đơn vừa bị hủy -> hoàn lại kho
        await adjustStockForOrder(id, 1);
      } else if (previousStatus === CANCELLED_STATUS && newStatus !== CANCELLED_STATUS) {
        // Đơn vừa được mở lại từ trạng thái hủy -> trừ kho lại
        await adjustStockForOrder(id, -1);
      }
    }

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

    // Nếu đơn chưa từng được hủy (chưa được hoàn kho), hoàn lại kho trước khi xoá hẳn
    const { data: existingOrder } = await supabaseAdmin
      .from('orders')
      .select('order_status')
      .eq('id', id)
      .single();
    if (existingOrder && Number(existingOrder.order_status) !== CANCELLED_STATUS) {
      await adjustStockForOrder(id, 1);
    }

    await supabaseAdmin.from('order_items').delete().eq('order_id', id);
    const { error } = await supabaseAdmin.from('orders').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi xoá đơn hàng: " + error.message }, { status: 400 });
  }
}
