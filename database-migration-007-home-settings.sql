-- =====================================================================
-- MIGRATION 007 — home_settings (nội dung trang chủ quản lý qua /admin/assets)
-- =====================================================================
-- Chạy 1 lần trong Supabase Dashboard > SQL Editor. An toàn để chạy
-- nhiều lần nhờ IF NOT EXISTS.
--
-- Bảng singleton (chỉ 1 dòng, id=1) lưu nội dung trang chủ có thể sửa
-- qua admin: tiêu đề Hero, dải tin cậy, CTA, danh sách sản phẩm nổi bật
-- thủ công, và tuỳ chỉnh layout/hiển thị section. Nếu bảng rỗng hoặc
-- chưa chạy migration này, trang chủ vẫn hiển thị y hệt bản hiện tại
-- (code có fallback mặc định), nên migration này AN TOÀN chạy bất cứ
-- lúc nào, không làm vỡ trang đang chạy.
-- =====================================================================

create table if not exists public.home_settings (
  id                    smallint primary key default 1 check (id = 1),
  hero_title_line1      text,
  hero_title_highlight  text,
  hero_title_line2      text,
  hero_subtitle         text,
  trust_items           jsonb,
  cta_title             text,
  cta_subtitle          text,
  featured_product_ids  jsonb,
  theme                 jsonb,
  updated_at            timestamptz not null default now()
);

comment on table public.home_settings is 'Nội dung trang chủ có thể sửa qua /admin/assets. Chỉ 1 dòng (id=1). Cột NULL = dùng giá trị mặc định hard-code trong HomeClient.js.';
comment on column public.home_settings.trust_items is '[{icon:"truck", title, desc}, ...] — icon là key cố định (xem lookup trong HomeClient.js), không phải icon tự do.';
comment on column public.home_settings.featured_product_ids is 'Mảng id sản phẩm theo đúng thứ tự hiển thị ở khu "Bán chạy nhất". NULL/[] = dùng logic tự động (products.is_featured) như hiện tại.';
comment on column public.home_settings.theme is '{ heroLayout: "image-right"|"image-left"|"centered", showTrustBar, showTestimonials, showNewArrivals }';

alter table public.home_settings enable row level security;

create policy "Public can read home settings"
  on public.home_settings for select
  to anon, authenticated
  using (true);

-- Không tạo policy INSERT/UPDATE/DELETE cho anon/authenticated => chỉ
-- service_role (dùng trong /api/admin/home-settings sau khi tự kiểm
-- tra requireRole) mới ghi được — giống hệt pattern bảng banners.

-- =====================================================================
-- XONG. Chưa cần insert dòng mặc định — API GET /api/admin/home-settings
-- sẽ tự tạo dòng id=1 rỗng nếu chưa có khi Admin/Manager vào
-- /admin/assets lần đầu.
-- =====================================================================
