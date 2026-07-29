import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';

// Thống kê tổng hợp cho dashboard admin: doanh thu theo ngày trong N ngày
// gần nhất + top sản phẩm bán chạy theo số lượng trong order_items.
export async function GET(request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const days = Math.min(365, Math.max(7, Number(searchParams.get('days')) || 14));
    const topLimit = Math.min(20, Math.max(1, Number(searchParams.get('topLimit')) || 5));

    const since = new Date();
    since.setDate(since.getDate() - (days - 1));
    since.setHours(0, 0, 0, 0);

    const { data: orders, error: ordersError } = await supabaseAdmin
      .from('orders')
      .select('id, final_amount, created_at, order_status')
      .gte('created_at', since.toISOString());
    if (ordersError) throw ordersError;

    // Doanh thu theo ngày (bỏ qua đơn đã huỷ - order_status = 4)
    const revenueMap = new Map();
    for (let i = 0; i < days; i++) {
      const d = new Date(since);
      d.setDate(d.getDate() + i);
      revenueMap.set(d.toISOString().slice(0, 10), 0);
    }
    for (const order of orders) {
      if (Number(order.order_status) === 4) continue;
      const key = order.created_at?.slice(0, 10);
      if (revenueMap.has(key)) {
        revenueMap.set(key, revenueMap.get(key) + (Number(order.final_amount) || 0));
      }
    }
    const revenueByDay = Array.from(revenueMap.entries()).map(([date, revenue]) => ({ date, revenue }));

    // Top sản phẩm bán chạy: gom order_items theo product_id, tính trong
    // toàn bộ đơn (không giới hạn theo "days") để phản ánh đúng bán chạy
    // nhất từ trước tới nay; loại đơn đã huỷ.
    const { data: allOrders, error: allOrdersError } = await supabaseAdmin
      .from('orders')
      .select('id, order_status');
    if (allOrdersError) throw allOrdersError;

    const validOrderIds = new Set(
      allOrders.filter((o) => Number(o.order_status) !== 4).map((o) => o.id)
    );

    const { data: items, error: itemsError } = await supabaseAdmin
      .from('order_items')
      .select('order_id, product_id, product_name, image_main, quantity, price');
    if (itemsError) throw itemsError;

    const productMap = new Map();
    for (const item of items) {
      if (!validOrderIds.has(item.order_id)) continue;
      const key = item.product_id || item.product_name;
      const existing = productMap.get(key) || {
        product_id: item.product_id,
        product_name: item.product_name,
        image_main: item.image_main,
        totalQuantity: 0,
        totalRevenue: 0,
      };
      existing.totalQuantity += Number(item.quantity) || 0;
      existing.totalRevenue += (Number(item.quantity) || 0) * (Number(item.price) || 0);
      productMap.set(key, existing);
    }

    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.totalQuantity - a.totalQuantity)
      .slice(0, topLimit);

    return NextResponse.json({ revenueByDay, topProducts });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi thống kê: " + error.message }, { status: 500 });
  }
}
