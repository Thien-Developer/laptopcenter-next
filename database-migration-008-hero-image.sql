-- =====================================================================
-- MIGRATION 008 — hero_image (ảnh khu Hero đầu trang chủ, quản lý qua /admin/assets)
-- =====================================================================
-- Chạy 1 lần trong Supabase Dashboard > SQL Editor. An toàn để chạy
-- nhiều lần nhờ IF NOT EXISTS.
--
-- Trước đây ảnh Hero luôn lấy từ sản phẩm đầu tiên trong danh sách
-- (initialProducts[0].display_image), Admin không có chỗ để chỉnh.
-- Thêm cột này để Admin upload ảnh riêng cho khu Hero; nếu để trống,
-- trang chủ tự fallback về ảnh sản phẩm đầu tiên như cũ.
-- =====================================================================

alter table public.home_settings
  add column if not exists hero_image text;

comment on column public.home_settings.hero_image is 'URL ảnh khu Hero đầu trang chủ. NULL/rỗng = fallback về ảnh sản phẩm đầu tiên (initialProducts[0].display_image) như trước.';

-- =====================================================================
-- XONG.
-- =====================================================================
