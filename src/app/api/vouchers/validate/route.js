import { NextResponse } from 'next/server';
import { calculateVoucherDiscount } from '@/lib/vouchers';

// Endpoint xem trước mức giảm giá tại trang checkout, trước khi đặt hàng thật.
// POST /api/orders vẫn tự tính lại discount này một lần nữa, không tin kết quả
// của endpoint này khi tạo đơn thật.
export async function POST(request) {
  try {
    const { code, subtotal } = await request.json();
    const result = calculateVoucherDiscount(code, Number(subtotal) || 0);

    if (!result.valid) {
      return NextResponse.json({ valid: false, message: result.message }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ valid: false, message: 'Lỗi hệ thống: ' + error.message }, { status: 500 });
  }
}
