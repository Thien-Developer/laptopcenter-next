import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Thống kê tổng hợp cho dashboard/trang /admin/stats: doanh thu theo
// ngày/tháng/năm + top sản phẩm bán chạy theo số lượng trong order_items.
export async function GET(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const granularity = ['day', 'month', 'year'].includes(searchParams.get('granularity'))
      ? searchParams.get('granularity')
      : 'day';
    const topLimit = Math.min(20, Math.max(1, Number(searchParams.get('topLimit')) || 5));

    let since;
    let bucketCount;
    if (granularity === 'day') {
      bucketCount = Math.min(365, Math.max(7, Number(searchParams.get('days')) || 14));
      since = new Date();
      since.setDate(since.getDate() - (bucketCount - 1));
      since.setHours(0, 0, 0, 0);
    } else if (granularity === 'month') {
      bucketCount = Math.min(36, Math.max(3, Number(searchParams.get('months')) || 12));
      since = new Date();
      since.setMonth(since.getMonth() - (bucketCount - 1), 1);
      since.setHours(0, 0, 0, 0);
    } else {
      bucketCount = Math.min(10, Math.max(2, Number(searchParams.get('years')) || 5));
      since = new Date();
      since.setFullYear(since.getFullYear() - (bucketCount - 1), 0, 1);
      since.setHours(0, 0, 0, 0);
    }

    const { data: orders, error: ordersError } = await supabaseAdmin
      .from('orders')
      .select('id, final_amount, created_at, order_status')
      .gte('created_at', since.toISOString());
    if (ordersError) throw ordersError;

    // Khởi tạo đủ bucket theo granularity (kể cả bucket không có đơn nào).
    const bucketKey = (date) => {
      if (granularity === 'day') return date.toISOString().slice(0, 10);
      if (granularity === 'month') return date.toISOString().slice(0, 7);
      return String(date.getFullYear());
    };

    const revenueMap = new Map();
    const cursor = new Date(since);
    for (let i = 0; i < bucketCount; i++) {
      revenueMap.set(bucketKey(cursor), 0);
      if (granularity === 'day') cursor.setDate(cursor.getDate() + 1);
      else if (granularity === 'month') cursor.setMonth(cursor.getMonth() + 1);
      else cursor.setFullYear(cursor.getFullYear() + 1);
    }

    for (const order of orders) {
      if (Number(order.order_status) === 4) continue; // bỏ đơn đã huỷ
      const key = bucketKey(new Date(order.created_at));
      if (revenueMap.has(key)) {
        revenueMap.set(key, revenueMap.get(key) + (Number(order.final_amount) || 0));
      }
    }
    const revenueByDay = Array.from(revenueMap.entries()).map(([date, revenue]) => ({ date, revenue }));

    // Top sản phẩm bán chạy: tính trong toàn bộ đơn (không giới hạn theo
    // khoảng thời gian trên) để phản ánh đúng bán chạy nhất từ trước tới nay.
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

    return NextResponse.json({ granularity, revenueByDay, topProducts });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi thống kê: " + error.message }, { status: 500 });
  }
}
