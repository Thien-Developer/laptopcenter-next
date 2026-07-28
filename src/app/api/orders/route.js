import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getSessionUser } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';
import { calculateVoucherDiscount } from '@/lib/vouchers';
import { validateContactFields } from '@/lib/validate';

// GET: admin thấy tất cả đơn hàng, khách hàng đã đăng nhập chỉ thấy đơn của mình
export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ message: "Chưa đăng nhập" }, { status: 401 });
    }

    let query = supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (Number(sessionUser.role) !== 2) {
      query = query.eq('user_id', sessionUser.id);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi lấy danh sách đơn hàng: " + error.message }, { status: 500 });
  }
}

// POST: đặt hàng (checkout, có thể là khách vãng lai) HOẶC admin tạo đơn thủ công
export async function POST(request) {
  try {
    const { allowed, retryAfterSeconds } = rateLimit(request, {
      key: 'orders-create',
      limit: 10,
      windowMs: 10 * 60 * 1000, // 10 đơn / 10 phút / IP
    });
    if (!allowed) {
      return NextResponse.json(
        { error: `Bạn đặt hàng quá nhiều lần trong thời gian ngắn. Vui lòng thử lại sau ${retryAfterSeconds} giây.` },
        { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const { full_name, phone, email, address, notetext, payment_method, items, voucher_code } = body;

    const validationError = validateContactFields({ full_name, phone, email, address, notetext });
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const sessionUser = await getSessionUser();
    const isAdmin = sessionUser && Number(sessionUser.role) === 2;

    // --- Trường hợp 1: có danh sách sản phẩm (luồng checkout bình thường) ---
    if (Array.isArray(items) && items.length > 0) {
      const productIds = [...new Set(items.map(i => Number(i.product_id)).filter(Boolean))];

      const { data: products, error: productsError } = await supabaseAdmin
        .from('products')
        .select('id, name, price, image_main, stock_quantity')
        .in('id', productIds);

      if (productsError) throw productsError;

      const productMap = new Map(products.map(p => [p.id, p]));
      let total_amount = 0;
      const orderItemsData = [];

      for (const item of items) {
        const product = productMap.get(Number(item.product_id));
        if (!product) {
          return NextResponse.json({ error: `Sản phẩm #${item.product_id} không tồn tại` }, { status: 400 });
        }
        const quantity = Math.max(1, parseInt(item.quantity) || 1);
        // Chặn đặt hàng vượt tồn kho thực tế
        if (quantity > (product.stock_quantity || 0)) {
          return NextResponse.json({
            error: `Sản phẩm "${product.name}" chỉ còn ${product.stock_quantity || 0} máy trong kho, không đủ số lượng ${quantity} bạn yêu cầu.`
          }, { status: 400 });
        }
        // Giá LUÔN lấy từ DB, không tin giá client gửi lên
        total_amount += Number(product.price) * quantity;
        orderItemsData.push({
          product_id: product.id,
          product_name: product.name,
          image_main: product.image_main,
          quantity,
          price: product.price,
        });
      }

      // Voucher (nếu có) LUÔN được tính lại ở server, không tin discount client gửi lên
      let discount_amount = 0;
      let applied_voucher = null;
      if (voucher_code) {
        const voucherResult = calculateVoucherDiscount(voucher_code, total_amount);
        if (!voucherResult.valid) {
          return NextResponse.json({ error: voucherResult.message }, { status: 400 });
        }
        discount_amount = voucherResult.discountAmount;
        applied_voucher = voucherResult.code;
      }
      const final_amount = total_amount - discount_amount;

      const { data: order, error: orderError } = await supabaseAdmin
        .from('orders')
        .insert([{
          user_id: sessionUser?.id ?? null,
          full_name, phone, email, address,
          notetext: notetext || null,
          total_amount,
          discount_amount,
          final_amount,
          applied_voucher,
          payment_method: payment_method || 'COD',
          payment_status: 0,
          order_status: 0,
        }])
        .select('id')
        .single();

      if (orderError) throw orderError;

      const itemsToInsert = orderItemsData.map(i => ({ ...i, order_id: order.id }));
      const { error: itemsError } = await supabaseAdmin.from('order_items').insert(itemsToInsert);
      if (itemsError) throw itemsError;

      for (const item of orderItemsData) {
        const product = productMap.get(item.product_id);
        const newStock = Math.max(0, (product.stock_quantity || 0) - item.quantity);
        await supabaseAdmin.from('products').update({ stock_quantity: newStock }).eq('id', item.product_id);
      }

      return NextResponse.json({ message: "Đặt hàng thành công!", orderId: order.id }, { status: 201 });
    }

    // --- Trường hợp 2: admin tạo đơn thủ công (không gắn sản phẩm cụ thể) ---
    if (isAdmin) {
      const { data: order, error } = await supabaseAdmin
        .from('orders')
        .insert([{
          user_id: null,
          full_name, phone, email, address,
          notetext: notetext || null,
          total_amount: Number(body.total_amount) || 0,
          discount_amount: Number(body.discount_amount) || 0,
          final_amount: Number(body.final_amount) || 0,
          payment_method: payment_method || 'COD',
          payment_status: Number(body.payment_status) || 0,
          order_status: Number(body.order_status) || 0,
        }])
        .select()
        .single();

      if (error) throw error;
      return NextResponse.json({ status: "Success", order }, { status: 201 });
    }

    return NextResponse.json({ error: "Giỏ hàng trống" }, { status: 400 });

  } catch (error) {
    return NextResponse.json({ error: "Lỗi hệ thống: " + error.message }, { status: 500 });
  }
}
