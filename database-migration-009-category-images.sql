-- =====================================================================
-- MIGRATION 009 — category_images (ảnh khu Danh mục sản phẩm trang chủ, quản lý qua /admin/assets)
-- =====================================================================
-- Chạy 1 lần trong Supabase Dashboard > SQL Editor. An toàn để chạy
-- nhiều lần nhờ IF NOT EXISTS.
--
-- Trước đây ảnh khu "Danh mục sản phẩm" luôn tự lấy ảnh sản phẩm đầu
-- tiên khớp category (page.js), Admin không có chỗ để chỉnh. Thêm cột
-- này để Admin upload ảnh riêng cho từng danh mục; danh mục nào không
-- set thì tự fallback về ảnh sản phẩm đầu tiên như cũ.
-- =====================================================================

alter table public.home_settings
  add column if not exists category_images jsonb;

comment on column public.home_settings.category_images is '{"Laptop Văn Phòng": url, "Laptop Gaming": url, ...} — key là đúng tên category (products.category_name). Danh mục thiếu key/rỗng = fallback về ảnh sản phẩm đầu tiên khớp category như trước.';

-- =====================================================================
-- XONG.
-- =====================================================================
