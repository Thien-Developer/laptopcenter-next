import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';

// Ghi 1 lần nhập hàng/điều chỉnh tồn kho: delta dương = nhập thêm,
// delta âm = điều chỉnh giảm (hư hỏng, kiểm kê thiếu...). Luôn ghi vào
// inventory_transactions để có lịch sử, đồng thời cập nhật
// products.stock_quantity ngay lập tức.
export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { product_id, delta, reason } = await request.json();
    const deltaNum = parseInt(delta);

    if (!product_id || !Number.isFinite(deltaNum) || deltaNum === 0) {
      return NextResponse.json({ message: "Thiếu sản phẩm hoặc số lượng điều chỉnh không hợp lệ" }, { status: 400 });
    }

    const { data: product, error: fetchError } = await supabaseAdmin
      .from('products')
      .select('id, name, stock_quantity')
      .eq('id', product_id)
      .single();
    if (fetchError || !product) {
      return NextResponse.json({ message: "Sản phẩm không tồn tại" }, { status: 404 });
    }

    const newStock = Math.max(0, (product.stock_quantity || 0) + deltaNum);

    const { error: updateError } = await supabaseAdmin
      .from('products')
      .update({ stock_quantity: newStock })
      .eq('id', product_id);
    if (updateError) throw updateError;

    const { data: tx, error: txError } = await supabaseAdmin
      .from('inventory_transactions')
      .insert([{ product_id, delta: deltaNum, reason: reason || null, actor_id: user.id }])
      .select()
      .single();
    if (txError) throw txError;

    await logAction({
      actor: user,
      action: deltaNum > 0 ? 'inventory.stock_in' : 'inventory.adjust',
      entityType: 'product',
      entityId: product_id,
      detail: { delta: deltaNum, reason, newStock, productName: product.name },
    });

    return NextResponse.json({ status: "Success", transaction: tx, newStock });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi điều chỉnh tồn kho: " + error.message }, { status: 400 });
  }
}
