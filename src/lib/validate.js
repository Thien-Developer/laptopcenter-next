// Helper validate input dùng chung cho các API route.
// Regex số điện thoại VN: cho phép 0 hoặc +84 ở đầu, theo sau 9-10 chữ số.
const PHONE_REGEX = /^(\+84|0)[0-9]{9,10}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MAX_LENGTHS = {
  name: 100,
  email: 254,
  phone: 20,
  address: 255,
  notetext: 500,
  password: 72, // bcrypt tự cắt ở 72 byte, chặn sớm cho rõ ràng
};

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= MAX_LENGTHS.email && EMAIL_REGEX.test(email.trim());
}

export function isValidPhone(phone) {
  return typeof phone === 'string' && PHONE_REGEX.test(phone.trim());
}

// Trả về null nếu hợp lệ, ngược lại trả về message lỗi đầu tiên gặp phải.
// requirePhoneAddress=true (mặc định, dùng cho checkout): phone/address bắt buộc.
// requirePhoneAddress=false (dùng cho cập nhật hồ sơ): cho phép để trống,
// nhưng nếu có nhập thì vẫn phải đúng định dạng/độ dài.
export function validateContactFields({ full_name, phone, email, address, notetext } = {}, { requirePhoneAddress = true } = {}) {
  if (full_name !== undefined) {
    if (!full_name?.trim()) return 'Vui lòng nhập họ tên';
    if (full_name.trim().length > MAX_LENGTHS.name) return `Họ tên không được vượt quá ${MAX_LENGTHS.name} ký tự`;
  }

  if (phone !== undefined) {
    const trimmed = phone?.trim() || '';
    if (!trimmed) {
      if (requirePhoneAddress) return 'Vui lòng nhập số điện thoại';
    } else if (!isValidPhone(trimmed)) {
      return 'Số điện thoại không hợp lệ (định dạng: 0xxxxxxxxx hoặc +84xxxxxxxxx)';
    }
  }

  if (email) {
    if (!isValidEmail(email)) return 'Địa chỉ email không hợp lệ';
  }

  if (address !== undefined) {
    const trimmed = address?.trim() || '';
    if (!trimmed) {
      if (requirePhoneAddress) return 'Vui lòng nhập địa chỉ';
    } else if (trimmed.length > MAX_LENGTHS.address) {
      return `Địa chỉ không được vượt quá ${MAX_LENGTHS.address} ký tự`;
    }
  }

  if (notetext && notetext.length > MAX_LENGTHS.notetext) {
    return `Ghi chú không được vượt quá ${MAX_LENGTHS.notetext} ký tự`;
  }

  return null;
}
