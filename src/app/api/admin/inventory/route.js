import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Tồn kho hiện tại của toàn bộ sản phẩm + lịch sử nhập/điều chỉnh gần đây.
export async function GET(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('product_id');

    const { data: products, error: productsError } = await supabaseAdmin
      .from('products')
      .select('id, name, brand, image_main, stock_quantity')
      .order('stock_quantity', { ascending: true });
    if (productsError) throw productsError;

    let txQuery = supabaseAdmin
      .from('inventory_transactions')
      .select('id, product_id, delta, reason, actor_id, created_at')
      .order('created_at', { ascending: false })
      .limit(100);
    if (productId) txQuery = txQuery.eq('product_id', productId);

    const { data: transactions, error: txError } = await txQuery;
    if (txError) throw txError;

    return NextResponse.json({ products, transactions });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi lấy dữ liệu tồn kho: " + error.message }, { status: 500 });
  }
}
