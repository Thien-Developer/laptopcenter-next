-- =====================================================================
-- MIGRATION 002 — Thêm cột hỗ trợ trang chi tiết sản phẩm kiểu FPT Shop
-- =====================================================================
-- Chạy 1 lần trong Supabase Dashboard > SQL Editor (giống cách chạy
-- database-setup.sql ban đầu). An toàn để chạy nhiều lần nhờ IF NOT EXISTS.
--
-- Sau khi chạy xong, báo lại để tiếp tục chạy script backfill dữ liệu
-- cho 100 sản phẩm hiện có (script Node.js riêng, dùng service_role key,
-- không chạy qua UI).
-- =====================================================================

alter table public.products
  add column if not exists short_description text,
  add column if not exists highlight_specs jsonb,
  add column if not exists warranty_months int not null default 12;

comment on column public.products.short_description is 'Mô tả ngắn 1-2 câu dùng cho card/preview sản phẩm.';
comment on column public.products.highlight_specs is 'Mảng JSON các thông số nổi bật dạng [{"label": "CPU", "value": "Ryzen 5 7535HS"}, ...], hiển thị dạng badge ở trang chi tiết.';
comment on column public.products.warranty_months is 'Số tháng bảo hành, mặc định 12.';
