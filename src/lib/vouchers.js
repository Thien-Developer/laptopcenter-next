// Danh sách voucher hợp lệ — CHỈ tồn tại ở server, client không thể tự chế mã
// hay tự quyết định mức giảm. Mọi tính toán giảm giá cuối cùng phải đi qua
// calculateVoucherDiscount() ở đây, không bao giờ tin số discount client gửi lên.
export const VOUCHERS = {
  LAPTOP2026: {
    code: 'LAPTOP2026',
    discountAmount: 500000,
    description: 'Giảm trực tiếp 500.000₫ cho đơn hàng',
    minOrderAmount: 0,
  },
};

export function calculateVoucherDiscount(rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, message: 'Vui lòng nhập mã giảm giá' };
  }

  const voucher = VOUCHERS[code];
  if (!voucher) {
    return { valid: false, message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' };
  }

  if (subtotal < voucher.minOrderAmount) {
    return {
      valid: false,
      message: `Đơn hàng cần tối thiểu ${voucher.minOrderAmount.toLocaleString('vi-VN')}₫ để áp dụng mã này`,
    };
  }

  const discountAmount = Math.min(voucher.discountAmount, subtotal);

  return {
    valid: true,
    code: voucher.code,
    description: voucher.description,
    discountAmount,
    finalAmount: subtotal - discountAmount,
  };
}
