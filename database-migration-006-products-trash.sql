-- =====================================================================
-- MIGRATION 006 — Thùng rác sản phẩm (soft-delete + khôi phục)
-- =====================================================================
-- Chạy 1 lần trong Supabase Dashboard > SQL Editor. An toàn để chạy
-- nhiều lần nhờ IF NOT EXISTS.
--
-- Trước migration này, xoá sản phẩm ở /admin/products là XOÁ VĨNH VIỄN
-- (DELETE FROM products). Sau migration này, "Xoá" chỉ đánh dấu
-- deleted_at = now(), sản phẩm ẩn khỏi cửa hàng và danh sách admin
-- mặc định, nhưng vẫn khôi phục được ở tab Thùng rác (chỉ Admin).
-- =====================================================================

alter table public.products
  add column if not exists deleted_at timestamptz;

comment on column public.products.deleted_at is 'NULL = đang hoạt động. Có giá trị = đã chuyển vào thùng rác (ẩn khỏi cửa hàng), Admin có thể khôi phục ở /admin/products?trash=1.';

create index if not exists idx_products_deleted_at on public.products (deleted_at);

-- =====================================================================
-- XONG. Không cần đổi policy RLS — "Public can read products" hiện có
-- vẫn áp dụng, tầng API (GET /api/products) tự lọc deleted_at is null.
-- =====================================================================
