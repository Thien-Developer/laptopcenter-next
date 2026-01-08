import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();
    
    // 1. Kiểm tra định dạng UUID cho user_id
    // Nếu không phải UUID hợp lệ, ta gán là null thay vì chuỗi rỗng
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const finalUserId = (typeof body.user_id === 'string' && uuidRegex.test(body.user_id)) 
      ? body.user_id 
      : null;

    // 2. Lấy dữ liệu cần thiết
    const {
      full_name, phone, address, total_amount, 
      discount_amount, final_amount, payment_method, 
      applied_voucher, note, product_id, product_name, price
    } = body;

    // 3. Chèn vào bảng 'orders'
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        { 
          user_id: finalUserId, // Giá trị đã được lọc ở bước 1
          full_name,
          phone,
          address,
          total_amount,
          discount_amount,
          final_amount,
          payment_method,
          applied_voucher,
          note,
          payment_status: 0,
          order_status: 0
        }
      ])
      .select()
      .single();

    if (orderError) {
      console.error("❌ Lỗi bảng orders:", orderError.message);
      return NextResponse.json({ error: `Lỗi lưu đơn hàng: ${orderError.message}` }, { status: 400 });
    }

    // 4. Chèn vào bảng 'order_items'
    const { error: itemError } = await supabase
      .from('order_items')
      .insert([
        { 
          order_id: order.id, 
          product_id, 
          product_name, 
          quantity: 1, 
          price 
        }
      ]);

    if (itemError) {
      console.error("❌ Lỗi bảng order_items:", itemError.message);
      // Bạn có thể cân nhắc xóa order vừa tạo nếu item lỗi (optional)
      return NextResponse.json({ error: `Lỗi lưu chi tiết: ${itemError.message}` }, { status: 400 });
    }

    // 5. Cập nhật giảm tồn kho
    const { data: productData } = await supabase
      .from('products')
      .select('stock_quantity')
      .eq('id', product_id)
      .single();

    if (productData && productData.stock_quantity > 0) {
      await supabase
        .from('products')
        .update({ stock_quantity: productData.stock_quantity - 1 })
        .eq('id', product_id);
    }

    return NextResponse.json({ 
      message: "Đặt hàng thành công!", 
      orderId: order.id 
    }, { status: 201 });

  } catch (error) {
    console.error("💥 Lỗi hệ thống:", error.message);
    return NextResponse.json({ error: "Lỗi kết nối server" }, { status: 500 });
  }
}