// Ảnh dự phòng khi ảnh sản phẩm bị lỗi (link ngoài chết 404/403, chặn hotlink...).
export const FALLBACK_IMAGE = '/no-image.svg';

// Dùng cho onError của <img>: thay bằng ảnh dự phòng, chỉ một lần để tránh lặp vô hạn.
export function handleImageError(e) {
  const img = e.currentTarget;
  if (img.dataset.fallback) return;
  img.dataset.fallback = '1';
  img.src = FALLBACK_IMAGE;
}
