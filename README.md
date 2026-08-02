# 💻 LaptopCenter

**LaptopCenter** là website thương mại điện tử chuyên bán lẻ **laptop Gaming, Văn phòng, MacBook, Ultrabook và Workstation** chính hãng, xây dựng trên Next.js App Router. Hệ thống có đầy đủ luồng mua hàng cho khách (tìm kiếm, giỏ hàng, thanh toán, voucher, đăng nhập Google), và một trang quản trị đa vai trò (`/admin`, 4 cấp quyền Admin/Manager/Staff) với bộ công cụ AI (Groq) hỗ trợ viết mô tả, đọc thông tin từ ảnh, chatbot nghiệp vụ và báo cáo phân tích bán hàng.

<p align="left">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.1.1-black?logo=next.js" />
  <img alt="React" src="https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react&logoColor=black" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white" />
  <img alt="License" src="https://img.shields.io/badge/License-Private-lightgrey" />
</p>

---

## ✨ Tính năng nổi bật

| | Tính năng | Mô tả |
|---|---|---|
| 🏠 | Trang chủ động | Hero có ô tìm kiếm + bộ lọc nhanh theo thương hiệu/nhu cầu, banner trượt, danh mục sản phẩm (ảnh riêng theo danh mục), dải "Bán chạy nhất", **Flash Sale** đếm ngược thời gian thực, dải "Hàng mới về", Giới thiệu/Dịch vụ/Liên hệ; toàn bộ nội dung (tiêu đề Hero, banner, sản phẩm nổi bật thủ công, ảnh Hero/danh mục) chỉnh được qua `/admin/assets`, không cần sửa code |
| 🔍 | Tìm kiếm & lọc sản phẩm | Lọc theo từ khoá, thương hiệu, danh mục, khoảng giá ngay trên trang `/products`, đồng bộ qua query string (chia sẻ link lọc được) |
| 🖼️ | Chi tiết sản phẩm | Gallery ảnh phụ (tối đa 4 ảnh), thông số nổi bật, sản phẩm liên quan cùng danh mục/thương hiệu, SEO metadata + OpenGraph tự động theo từng sản phẩm |
| 🖼️ | Ảnh sản phẩm đồng đều tự động | Card sản phẩm (trang chủ/`/products`) tự động phát hiện và cắt bỏ viền trắng/nền thừa quanh từng ảnh (phân tích pixel qua canvas, proxy same-origin để không bị chặn CORS từ CDN ảnh ngoài) — ảnh hiển thị đầy đủ, đúng tỉ lệ, cỡ đồng đều dù ảnh gốc kích thước/tỉ lệ khác nhau |
| 🛒 | Giỏ hàng & thanh toán | Giỏ hàng lưu `localStorage`, checkout hỗ trợ khách vãng lai lẫn thành viên, chọn COD hoặc chuyển khoản ngân hàng, áp mã giảm giá, kiểm tra tồn kho trước khi đặt |
| 🎟️ | Mã giảm giá (voucher) | Xác thực và tính lại mức giảm **luôn ở phía server**, không tin số tiền client gửi lên |
| 👤 | Tài khoản người dùng | Đăng ký/đăng nhập email+mật khẩu **hoặc Google**, xem hồ sơ, cập nhật thông tin, đổi mật khẩu, xem lịch sử đơn hàng của chính mình — bấm "Xem hoá đơn" mở chi tiết đầy đủ (mã đơn, sản phẩm kèm ảnh/số lượng/đơn giá, địa chỉ giao, phương thức thanh toán, tạm tính/giảm giá/thành tiền) |
| 📊 | Dashboard & Thống kê (admin) | Doanh thu theo ngày/tháng/năm (biểu đồ area chart), top sản phẩm bán chạy, tổng đơn/người dùng/sản phẩm |
| 📦 | Quản lý sản phẩm (admin) | Thêm/sửa/xoá sản phẩm, upload ảnh lên Supabase Storage, gallery ảnh phụ, in danh sách, **Thùng rác** (xoá mềm + khôi phục, chỉ Admin); **Staff chỉ sửa được sản phẩm do chính mình tạo, trong 15 phút**. Mọi thay đổi tự đồng bộ ra trang khách hàng ngay (`revalidatePath`), không cần đợi cache hết hạn hay F5 cứng |
| 🏷️ | Quản lý danh mục (admin) | CRUD danh mục sản phẩm, đồng bộ trực tiếp vào dropdown chọn danh mục ở form sản phẩm |
| 📥 | Quản lý tồn kho (admin) | Nhập hàng / điều chỉnh số lượng có lý do, lưu lịch sử giao dịch riêng, tự cập nhật tồn kho sản phẩm |
| 🧾 | Quản lý đơn hàng (admin) | Danh sách, chi tiết từng đơn (`/admin/orders/view/[id]`), sửa trạng thái, **in hoá đơn PDF**, tạo đơn thủ công, **tự động hoàn/trừ kho** khi huỷ hoặc mở lại đơn |
| 🧑‍🤝‍🧑 | Quản lý khách hàng (admin) | Thống kê tổng đơn/tổng chi tiêu từng khách, tìm kiếm, sắp xếp, **khoá/mở khoá tài khoản** (chặn đăng nhập ngay khi khoá) |
| 🧑‍💼 | Quản lý nhân sự (admin, chỉ Admin) | Tạo/khoá/mở khoá tài khoản Manager & Staff, đặt lại mật khẩu trực tiếp không cần mật khẩu cũ |
| 📜 | Audit Logs (admin, chỉ Admin) | Ghi lại toàn bộ thao tác tạo/sửa/xoá quan trọng trong hệ thống admin (ai, làm gì, khi nào), xem có phân trang |
| 🤖 | AI Generator (admin) | Groq gợi ý tên + viết mô tả sản phẩm từ thông số kỹ thuật, đọc tên/thương hiệu/CPU/RAM từ ảnh chụp máy; khung tìm ảnh web & xoá nền sẵn sàng dùng khi có API key |
| 💬 | AI Assistant (admin) | Chatbot Groq trả lời câu hỏi nghiệp vụ, tự kèm ngữ cảnh số liệu thật (doanh thu 7 ngày, đơn chờ xử lý, sản phẩm sắp hết hàng) |
| 📈 | AI Report (admin) | Phân tích sản phẩm bán chậm/tồn kho cao/bán chạy từ dữ liệu đơn hàng thật, Groq viết báo cáo + gợi ý điều chỉnh giá |
| 🖼️ | Banner & Ảnh (admin) | CRUD banner + tuỳ biến nội dung trang chủ (`home_settings`): tiêu đề Hero, ảnh Hero, ảnh từng danh mục, chọn sản phẩm nổi bật thủ công — hiển thị trực tiếp lên trang chủ ngay sau khi lưu |
| 💬 | Chat hỗ trợ nổi | Nút liên hệ nổi góc màn hình (gọi hotline / Zalo) trên mọi trang khách hàng |
| 🗺️ | SEO | `sitemap.xml` và `robots.txt` tự sinh, metadata động cho từng trang sản phẩm |

---

## 🛠️ Công nghệ sử dụng

**Frontend**
| Công nghệ | Vai trò |
|---|---|
| [Next.js 16](https://nextjs.org) (App Router) | Framework chính — Server/Client Components, Route Handlers, ISR |
| [React 19](https://react.dev) | UI library |
| [Tailwind CSS v4](https://tailwindcss.com) | Styling utility-first |
| [Framer Motion](https://www.framer.com/motion/) | Animation (sidebar admin responsive, hiệu ứng chuyển trang, ...) |
| [Recharts](https://recharts.org) | Biểu đồ doanh thu trong `/admin` và `/admin/stats` |
| [jsPDF](https://github.com/parallax/jsPDF) + `jspdf-autotable` | Xuất hoá đơn PDF ở `/admin/orders/view/[id]` |
| [Lucide React](https://lucide.dev) | Bộ icon |
| React state (`useState`/`useEffect`/`useMemo`) + `localStorage` | Quản lý state cục bộ, giỏ hàng, phiên khách chưa đăng nhập |

**Backend / API**
| Công nghệ | Vai trò |
|---|---|
| Next.js Route Handlers (`src/app/api/**/route.js`) | Toàn bộ API nội bộ |
| [Supabase](https://supabase.com) (PostgreSQL) | Cơ sở dữ liệu chính, không dùng ORM riêng — gọi trực tiếp qua `@supabase/supabase-js` |
| Supabase Storage | Lưu trữ ảnh sản phẩm/banner |
| Row Level Security (RLS) của Supabase | Lớp phòng thủ mặc định ở tầng database |
| [jose](https://github.com/panva/jose) | Ký & xác thực JWT phiên đăng nhập |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Băm mật khẩu |
| Rate limiter tự viết (in-memory, `src/lib/rateLimit.js`) | Chặn brute-force theo IP cho các endpoint nhạy cảm |
| `src/lib/auditLog.js` | Ghi lịch sử thao tác admin vào bảng `audit_logs` |

**Tích hợp**
| Dịch vụ | Dùng để |
|---|---|
| [Groq API](https://console.groq.com) (`groq-sdk`) — model `llama-3.1-8b-instant` | AI Generator (tên/mô tả sản phẩm), AI Assistant (chatbot), AI Report (phân tích bán hàng) |
| [Groq API](https://console.groq.com) — model vision `qwen/qwen3.6-27b` | Đọc thông tin (tên, thương hiệu, CPU, RAM) từ ảnh sản phẩm |
| [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2) | Đăng nhập Google cho khách hàng — gọi thẳng REST endpoint của Google (`src/lib/googleOAuth.js`), không dùng thư viện OAuth ngoài |
| Axios | Gọi API từ phía client |

> Ghi chú: `package.json` có cài thêm `mysql2` nhưng **hiện chưa được import/sử dụng ở bất kỳ đâu trong `src/`**. Các tính năng tìm ảnh web (SerpApi/Bing/Pexels/Pixabay) và xoá nền (remove.bg) trong AI Generator đã có sẵn code gọi API, nhưng **chưa có API key nào được cấu hình** — hai nút này sẽ báo "Chưa cấu hình" cho tới khi thêm key vào `.env.local`.

**DevOps**
| | |
|---|---|
| Hosting | Vercel (project đã deploy: `laptopcenter`) — tương thích mọi Node.js host hỗ trợ `next start` |
| Cron | `GET /api/cron/keep-alive` — endpoint để dịch vụ cron ngoài (vd. cron-job.org, Vercel Cron) gọi định kỳ, giữ project Supabase free-tier không bị ngủ |
| CI/CD | Chưa cấu hình pipeline trong repo (không có thư mục `.github/workflows`) — deploy qua Vercel Git integration hoặc `vercel --prod` |

---

## 🚀 Cài đặt local

### Yêu cầu hệ thống
- **Node.js >= 20.9.0** (theo `engines` của Next.js 16)
- npm (đi kèm Node.js)
- 1 project [Supabase](https://supabase.com) (free tier là đủ)
- 1 API key [Groq](https://console.groq.com) (miễn phí) nếu muốn dùng các tính năng AI trong admin
- 1 OAuth Client ID trên [Google Cloud Console](https://console.cloud.google.com) nếu muốn dùng đăng nhập Google

### Các bước

```bash
# 1. Clone dự án
git clone <repository-url>
cd laptopcenter-next

# 2. Cài đặt dependency
npm install

# 3. Khai báo biến môi trường
cp .env.example .env.local   # nếu chưa có .env.example, tạo mới .env.local theo bảng bên dưới

# 4. Chạy dev server
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem kết quả.

### Khởi tạo cơ sở dữ liệu (Supabase)

Trên **project Supabase mới, trống hoàn toàn**, vào **SQL Editor** và chạy lần lượt theo đúng thứ tự các file ở thư mục gốc repo:

1. `database-setup.sql` — tạo bảng `users`, `categories`, `products`, `orders`, `order_items` + bật RLS
2. `database-migration-002-product-detail-fields.sql` — thêm `short_description`, `highlight_specs`, `warranty_months` cho `products`
3. `database-migration-003-product-images.sql` — tạo bảng `product_images` (gallery ảnh phụ)
4. `database-migration-004-staff-and-banners.sql` — thêm cột `is_active` cho `users` + tạo bảng `banners`
5. `database-migration-005-rbac-oauth-audit.sql` — thêm `users.google_id`, `products.created_by`, tạo bảng `audit_logs` + `inventory_transactions`
6. `database-migration-006-products-trash.sql` — thêm `products.deleted_at` (xoá mềm/thùng rác)
7. `database-migration-007-home-settings.sql` — tạo bảng `home_settings` (nội dung trang chủ tuỳ biến qua `/admin/assets`)
8. `database-migration-008-hero-image.sql` — thêm `home_settings.hero_image`
9. `database-migration-009-category-images.sql` — thêm `home_settings.category_images`

Sau đó:
- Tạo **Storage bucket** tên `products`, để chế độ **Public** (dùng để lưu ảnh upload từ trang sản phẩm/banner).
- Tạo tài khoản Admin đầu tiên: gọi `POST /api/register` (hoặc đăng ký qua trang `/register`), rồi vào **Table Editor > users** sửa cột `role` của tài khoản đó thành `2`. Các tài khoản Manager/Staff sau đó tạo được ngay trong `/admin/staff` bởi Admin, không cần thao tác tay trên Supabase nữa.

Dự án không dùng ORM/migration tool riêng (Prisma, Drizzle...) — các file `.sql` ở trên chạy tay trực tiếp trong Supabase SQL Editor.

### Các lệnh có sẵn

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy dev server (Turbopack) |
| `npm run build` | Build production |
| `npm run start` | Chạy server đã build |
| `npm run lint` | Kiểm tra lỗi ESLint |

---

## 🔑 Biến môi trường

Tạo file `.env.local` ở thư mục gốc với các biến sau (giá trị dưới đây chỉ là placeholder minh hoạ định dạng — **không phải giá trị thật**):

| Biến | Bắt buộc? | Mô tả |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL project Supabase, dạng `https://xxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Anon (public) key của Supabase — dùng ở client và các truy vấn đọc công khai |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service role key của Supabase (**bí mật**) — chỉ dùng phía server (`src/lib/supabaseAdmin.js`), bypass RLS |
| `JWT_SECRET` | ✅ | Chuỗi bí mật dùng để ký/xác thực JWT phiên đăng nhập (`your_random_long_secret_here`) |
| `GROQ_API_KEY` | ✅ nếu dùng AI | API key Groq (`gsk_...`) — cần cho AI Generator, AI Assistant, AI Report |
| `GOOGLE_CLIENT_ID` | Tuỳ chọn | OAuth Client ID từ Google Cloud Console — cần để bật đăng nhập Google |
| `GOOGLE_CLIENT_SECRET` | Tuỳ chọn | OAuth Client Secret tương ứng (**bí mật**) |
| `SERPAPI_KEY` | Tuỳ chọn | API key [serpapi.com](https://serpapi.com) — ưu tiên cao nhất cho "Tìm ảnh Google" (trả kết quả Google Images thật, chính xác nhất) |
| `GOOGLE_SEARCH_KEY` + `GOOGLE_SEARCH_CX` | Tuỳ chọn | Google Custom Search JSON API — dự phòng nếu chưa có `SERPAPI_KEY` |
| `PEXELS_API_KEY` | Tuỳ chọn | Dự phòng cuối (ảnh stock) nếu 2 nguồn trên đều lỗi/chưa cấu hình |
| `REMOVEBG_API_KEY` | Tuỳ chọn | API key [remove.bg](https://www.remove.bg) — cần để bật "xoá nền ảnh" trong AI Generator (hiện chưa cấu hình) |
| `NEXT_PUBLIC_SITE_URL` | Tuỳ chọn | URL công khai của site, dùng cho `sitemap.xml`/metadata (mặc định `https://laptopcenter.vn` nếu bỏ trống) |

Khi cấu hình Google OAuth, cần thêm **Authorized redirect URI** trong Google Cloud Console khớp domain đang chạy, dạng `<origin>/api/auth/google/callback` (vd. `http://localhost:3000/api/auth/google/callback` cho dev).

> ⚠️ File `.env*` đã được khai báo trong `.gitignore` — không bao giờ commit file chứa giá trị thật lên Git.

---

## 📁 Cấu trúc dự án

```
laptopcenter-next/
├── database-setup.sql                     # Schema gốc (users, products, orders, order_items...) + RLS
├── database-migration-002-...sql          # Thêm trường mô tả/bảo hành cho products
├── database-migration-003-...sql          # Bảng product_images (gallery)
├── database-migration-004-...sql          # Cột is_active + bảng banners
├── database-migration-005-...sql          # google_id, created_by, audit_logs, inventory_transactions
├── database-migration-006-...sql          # products.deleted_at (thùng rác sản phẩm)
├── database-migration-007-...sql          # Bảng home_settings (nội dung trang chủ tuỳ biến)
├── database-migration-008-...sql          # home_settings.hero_image
├── database-migration-009-...sql          # home_settings.category_images
│
└── src/
    ├── proxy.js                           # Middleware: chặn /admin/* nếu không phải role admin-tier (2/3/4)
    │
    ├── lib/
    │   ├── auth.js                        # Hash mật khẩu, ký/xác thực JWT, session cookie, requireAdmin()/requireRole()
    │   ├── roles.js                       # Hằng số ROLES (Customer/Admin/Manager/Staff) + helper kiểm tra quyền
    │   ├── auditLog.js                    # Ghi thao tác admin vào bảng audit_logs
    │   ├── googleOAuth.js                 # Gọi REST API OAuth 2.0 của Google (build URL, đổi code, lấy userinfo)
    │   ├── supabase.js                    # Supabase client (anon key) — dùng cho đọc dữ liệu công khai
    │   ├── supabaseAdmin.js               # Supabase client (service_role key) — CHỈ dùng server-side
    │   ├── rateLimit.js                   # Rate limiter theo IP (in-memory)
    │   ├── validate.js                    # Validate email, số điện thoại, độ dài trường
    │   ├── vouchers.js                    # Danh sách mã giảm giá + logic tính discount (server-side)
    │   ├── groq.js                        # Khởi tạo Groq client cho các tính năng AI
    │   └── siteConfig.js                  # Hằng số cấu hình site (SITE_URL)
    │
    ├── hooks/
    │   └── useAutoTrimmedImage.js         # Tự phát hiện + cắt viền trắng/nền thừa quanh ảnh sản phẩm (canvas,
    │                                       # qua /api/img-proxy để tránh CORS), cache theo URL, fallback về ảnh
    │                                       # gốc nếu phân tích thất bại — dùng trong common/ProductCard.js
    │
    ├── components/
    │   ├── Header.js / Footer.js          # Header/Footer dùng chung cho trang khách hàng
    │   ├── LayoutWrapper.js               # Ẩn Header/Footer/chat bubble khi ở trang /admin
    │   ├── HomeClient.js                  # Toàn bộ nội dung trang chủ
    │   ├── ProductsClient.js              # Danh sách sản phẩm + bộ lọc (trang /products)
    │   ├── ProductDetailClient.js         # Trang chi tiết sản phẩm
    │   ├── SupportChatBubble.js           # Nút chat hỗ trợ nổi
    │   └── common/ProductCard.js          # Card sản phẩm — component DUY NHẤT dùng lại toàn site
    │
    └── app/
        ├── layout.js                      # Root layout, metadata mặc định
        ├── page.js                        # Route "/" — fetch dữ liệu, render <HomeClient>
        ├── products/                      # /products, /products/[id]
        ├── cart/, checkout/                # Giỏ hàng, thanh toán
        ├── login/, register/, profile/     # Tài khoản người dùng (kèm nút đăng nhập Google)
        ├── auth/callback/                  # Trang trung gian đồng bộ localStorage sau OAuth Google
        ├── about/, contact/                # Trang tĩnh giới thiệu/liên hệ
        ├── sitemap.js, robots.js           # SEO
        │
        ├── admin/
        │   ├── layout.js                  # Layout dùng chung cho mọi route /admin/* — bọc Sidebar + lấy role hiện tại
        │   ├── page.js                    # Route "/admin" — Dashboard
        │   ├── products/, orders/, customers/, categories/, inventory/,
        │   │   staff/, stats/, logs/, assets/, ai/                     # Mỗi route riêng biệt, xem bảng Routing bên dưới
        │   └── components/                # Sidebar, DashboardContent, ProductManager, ProductForm, OrderManager,
        │                                   # OrderDetail, UserManager, CustomerManager
        │
        └── api/
            ├── login/, register/, logout/  # Xác thực email + mật khẩu
            ├── auth/google/, auth/google/callback/  # OAuth Google (chỉ dành cho khách hàng)
            ├── users/[id]/, users/me/      # Hồ sơ cá nhân, đổi mật khẩu, hồ sơ đang đăng nhập
            ├── products/, categories/      # Đọc công khai; ghi yêu cầu role admin-tier
            ├── orders/                     # Đặt hàng, xem đơn, admin sửa/xoá đơn
            ├── vouchers/validate/          # Kiểm tra mã giảm giá
            ├── cron/keep-alive/            # Endpoint giữ Supabase free-tier hoạt động
            ├── img-proxy/                  # Proxy ảnh same-origin cho useAutoTrimmedImage (né CORS của CDN ngoài)
            └── admin/
                ├── users/, staff/          # Quản lý tài khoản khách hàng / Manager & Staff
                ├── categories/, inventory/, banners/, home-settings/    # CRUD từng module + nội dung trang chủ
                ├── upload/, products/[id]/images/, products/[id]/restore/  # Upload, gallery ảnh, khôi phục thùng rác
                ├── analytics/, logs/                                    # Thống kê, audit log
                └── ai/                     # generate-description, extract-from-image, extract-specs,
                                             # search-image, remove-bg, assistant, report (Groq)
```

---

## 🧭 Routing

**Trang công khai / khách hàng**

| Route | Mô tả |
|---|---|
| `/` | Trang chủ |
| `/products` | Danh sách sản phẩm, hỗ trợ query `?q=&brand=&category=&minPrice=&maxPrice=` |
| `/products/[id]` | Chi tiết sản phẩm |
| `/cart` | Giỏ hàng (lưu `localStorage`) |
| `/checkout` | Thanh toán / đặt hàng |
| `/login`, `/register` | Đăng nhập, đăng ký — có nút "Đăng nhập/Đăng ký với Google" |
| `/auth/callback` | Trang trung gian sau khi đăng nhập Google, tự đồng bộ `localStorage` rồi chuyển về `/` |
| `/profile` | Hồ sơ cá nhân + lịch sử đơn hàng (yêu cầu đã đăng nhập ở phía client; không bị `proxy.js` chặn ở tầng server) |
| `/about`, `/contact` | Giới thiệu, liên hệ |
| `/sitemap.xml`, `/robots.txt` | SEO, sinh tự động |

**Trang quản trị** *(mọi route dưới đây bị `proxy.js` chặn ở tầng middleware — chỉ vào được nếu `role` thuộc {2 Admin, 3 Manager, 4 Staff}; giới hạn chi tiết theo từng route xem bảng Phân quyền)*

| Route | Mô tả |
|---|---|
| `/admin` | Dashboard — doanh thu, đơn hàng gần đây, thống kê tổng quan |
| `/admin/products` | Danh sách sản phẩm — tìm kiếm, lọc theo thương hiệu, sửa/xoá |
| `/admin/products/create` | Thêm sản phẩm mới (form đầy đủ + AI hỗ trợ) |
| `/admin/categories` | Quản lý danh mục sản phẩm |
| `/admin/orders` | Danh sách đơn hàng, lọc theo trạng thái |
| `/admin/orders/view/[id]` | Chi tiết đơn hàng, cập nhật trạng thái, in PDF |
| `/admin/customers` | Danh sách khách hàng, thống kê chi tiêu, lọc theo trạng thái khoá |
| `/admin/inventory` | Quản lý tồn kho — nhập hàng, điều chỉnh số lượng |
| `/admin/staff` | Quản lý nhân sự — chỉ Admin |
| `/admin/stats` | Thống kê doanh thu theo ngày/tháng/năm, top sản phẩm |
| `/admin/logs` | Audit log — chỉ Admin |
| `/admin/users` | Danh sách toàn bộ tài khoản (mọi role) — chỉ Admin |
| `/admin/ai/generator` | AI Generator — tên/mô tả sản phẩm, đọc ảnh, tìm ảnh, xoá nền |
| `/admin/ai/assistant` | AI Assistant — chatbot hỗ trợ nghiệp vụ |
| `/admin/ai/report` | Báo cáo AI — phân tích sản phẩm, đề xuất giá |
| `/admin/assets` | Quản lý banner |

---

## 🔌 API nội bộ

Tất cả API nằm dưới `src/app/api/`, trả về JSON. Đa số theo dạng `{ status: "Success" | "Error", ... }` hoặc trả thẳng dữ liệu (mảng/object) cho các endpoint `GET` công khai; lỗi trả kèm mã HTTP tương ứng (`400/401/403/404/429/500/501`) và trường `message`.

| Nhóm | Endpoint | Mô tả |
|---|---|---|
| Xác thực | `POST /api/login` | Đăng nhập, set cookie session (giới hạn 5 lần/5 phút/IP); từ chối nếu `is_active=false` |
| | `POST /api/register` | Đăng ký tài khoản mới (giới hạn 5 lần/15 phút/IP) |
| | `POST /api/logout` | Xoá cookie session |
| | `GET /api/auth/google` | Redirect sang Google OAuth (chỉ khách hàng) |
| | `GET /api/auth/google/callback` | Nhận callback Google, tạo/liên kết tài khoản, ký session; từ chối nếu email trùng tài khoản admin-tier |
| Người dùng | `GET/PUT /api/users/[id]` | Xem/cập nhật hồ sơ (chính chủ hoặc admin) |
| | `PUT /api/users/[id]/password` | Đổi mật khẩu (yêu cầu đúng mật khẩu hiện tại) |
| | `GET /api/users/me` | Hồ sơ của phiên đang đăng nhập |
| Sản phẩm | `GET /api/products` | Danh sách sản phẩm — công khai (`?trash=1` xem thùng rác, chỉ Admin) |
| | `GET /api/products/[id]` | Chi tiết 1 sản phẩm — công khai |
| | `POST /api/products` | Tạo sản phẩm — Admin/Manager/Staff |
| | `PUT /api/products/[id]` | Sửa sản phẩm — Admin/Manager mọi lúc; Staff chỉ sản phẩm mình tạo trong 15 phút |
| | `DELETE /api/products/[id]` | Xoá mềm sản phẩm (vào thùng rác) — chỉ Admin |
| | `POST /api/admin/products/[id]/restore` | Khôi phục sản phẩm từ thùng rác — chỉ Admin |
| | Tạo/sửa/xoá/khôi phục sản phẩm và ảnh phụ đều gọi `revalidatePath('/')`, `/products`, `/products/[id]` | Trang khách hàng thấy thay đổi ngay lần load kế tiếp, không phụ thuộc chu kỳ ISR 60s |
| Danh mục | `GET /api/categories` | Danh sách danh mục — công khai |
| | `GET/POST /api/admin/categories`, `PUT/DELETE /api/admin/categories/[id]` | CRUD danh mục — Admin/Manager |
| Đơn hàng | `GET/POST /api/orders` | Xem đơn (của mình, hoặc tất cả nếu admin-tier) / đặt hàng mới |
| | `GET /api/orders/[id]` | Chi tiết 1 đơn — chính chủ hoặc Admin/Manager |
| | `PUT/DELETE /api/orders/[id]` | Sửa trạng thái / xoá đơn — Admin/Manager, tự hoàn/trừ kho tương ứng |
| Voucher | `POST /api/vouchers/validate` | Xem trước mức giảm giá (server luôn tính lại khi đặt hàng thật) |
| Admin — Khách hàng | `GET /api/admin/users` | Danh sách tài khoản — Admin/Manager/Staff |
| | `PUT /api/admin/users/[id]` | Khoá/mở khoá tài khoản (`is_active`) — Admin/Manager |
| | `DELETE /api/admin/users/[id]` | Xoá tài khoản — chỉ Admin, chặn tự xoá chính mình |
| Admin — Nhân sự | `GET/POST /api/admin/staff` | Danh sách / tạo Manager & Staff — chỉ Admin |
| | `PUT /api/admin/staff/[id]` | Sửa role/khoá Manager & Staff — chỉ Admin, chặn tự sửa chính mình |
| | `PUT /api/admin/staff/[id]/reset-password` | Đặt lại mật khẩu trực tiếp — chỉ Admin |
| Admin — Tồn kho | `GET /api/admin/inventory` | Tồn kho hiện tại + lịch sử — Admin/Manager |
| | `POST /api/admin/inventory/adjust` | Nhập hàng/điều chỉnh số lượng — Admin/Manager |
| Admin — Ảnh | `POST /api/admin/upload` | Upload ảnh lên Supabase Storage |
| | `POST /api/admin/products/[id]/images` | Lưu danh sách ảnh phụ (gallery, tối đa 4 ảnh) |
| | `GET/POST /api/admin/banners`, `PUT/DELETE /api/admin/banners/[id]` | CRUD banner — Admin/Manager |
| | `GET/PUT /api/admin/home-settings` | Đọc/sửa nội dung trang chủ (Hero, ảnh danh mục, sản phẩm nổi bật...) — Admin/Manager |
| Admin — Thống kê | `GET /api/admin/analytics` | Doanh thu theo `granularity=day\|month\|year` + top sản phẩm — Admin/Manager |
| | `GET /api/admin/logs` | Audit log, phân trang — chỉ Admin |
| Admin — AI | `POST /api/admin/ai/generate-description` | Sinh tên gợi ý (nếu thiếu) + mô tả sản phẩm bằng Groq |
| | `POST /api/admin/ai/extract-from-image` | Đọc tên/thương hiệu/CPU/RAM từ ảnh bằng Groq Vision |
| | `POST /api/admin/ai/extract-specs` | Quét thông số (thương hiệu, RAM, ổ cứng, CPU, VGA, màn hình) từ tên Model máy đã nhập, chỉ điền vào trường đang trống |
| | `POST /api/admin/ai/search-image` | Tìm ảnh web — trả lỗi 501 nếu chưa cấu hình key |
| | `POST /api/admin/ai/remove-bg` | Xoá nền ảnh qua remove.bg — trả lỗi 501 nếu chưa cấu hình key |
| | `POST /api/admin/ai/assistant` | Chatbot Groq kèm ngữ cảnh số liệu thật |
| | `POST /api/admin/ai/report` | Phân tích bán hàng thật + Groq viết báo cáo/đề xuất giá |
| Hệ thống | `GET /api/cron/keep-alive` | Ping Supabase, chống ngủ ở gói free |
| | `GET /api/img-proxy?url=` | Proxy ảnh same-origin (chỉ http/https, chặn host nội bộ, giới hạn 8MB/8s) — phục vụ `useAutoTrimmedImage` đọc pixel qua canvas không bị chặn CORS |

---

## 🔐 Phân quyền

Hệ thống dùng cột `users.role` (kiểu `smallint`, hằng số tại `src/lib/roles.js`), gồm **4 vai trò**:

| Role | Giá trị | Quyền hạn |
|---|---|---|
| **Customer** | `1` | Xem sản phẩm, đặt hàng, xem/sửa hồ sơ và đổi mật khẩu của chính mình, xem lịch sử đơn hàng của chính mình. Có thể đăng nhập bằng email/mật khẩu hoặc Google |
| **Admin** | `2` | Toàn quyền — bao gồm xoá sản phẩm/tài khoản, quản lý nhân sự (`/admin/staff`), xem audit logs |
| **Manager** | `3` | Tạo + sửa hầu hết mọi thứ (sản phẩm, đơn hàng, danh mục, tồn kho, khách hàng, banner); **không xoá được sản phẩm/tài khoản**, không vào được `/admin/staff` và `/admin/logs` |
| **Staff** | `4` | Chỉ tạo sản phẩm và AI Generator/Assistant; **chỉ sửa được sản phẩm do chính mình tạo, trong 15 phút** kể từ lúc tạo; không truy cập đơn hàng/khách hàng/danh mục/tồn kho/thống kê |

Bảng so sánh chi tiết (dựa theo các route/API thực tế):

| Chức năng | Admin | Manager | Staff |
|---|:---:|:---:|:---:|
| Xem dashboard | ✓ | ✓ | ✓ |
| Thêm sản phẩm | ✓ | ✓ | ✓ |
| Sửa sản phẩm | ✓ | ✓ | ✓ (chỉ sản phẩm mình tạo, trong 15 phút) |
| Xoá sản phẩm | ✓ | — | — |
| Quản lý đơn hàng | ✓ | ✓ | — |
| Quản lý khách hàng (xem) | ✓ | ✓ | ✓ (qua API, không có link trong menu) |
| Khoá/mở khoá khách hàng | ✓ | ✓ | — |
| Xoá tài khoản khách hàng | ✓ | — | — |
| Quản lý danh mục | ✓ | ✓ | — |
| Quản lý tồn kho | ✓ | ✓ | — |
| Quản lý banner | ✓ | ✓ | — |
| Xem thống kê (`/admin/stats`) | ✓ | ✓ | — |
| Xem audit logs | ✓ | — | — |
| Quản lý nhân sự (Manager/Staff) | ✓ | — | — |
| AI Generator / AI Assistant | ✓ | ✓ | ✓ |
| AI Report | ✓ | ✓ | — |

Cơ chế kiểm tra quyền — **2 lớp**:
1. **`src/proxy.js`** (middleware, matcher `/admin/:path*`): giải mã cookie JWT, chặn nếu `role` không thuộc {2, 3, 4} → redirect `/login`. Đây chỉ là lớp lọc "có phải nhân sự admin-tier không", không phân biệt Admin/Manager/Staff.
2. **`requireAdmin()` / `requireRole([...])`** (`src/lib/auth.js`): mỗi API route tự kiểm tra lại đúng role cho phép, cộng thêm logic riêng (vd. Staff + 15 phút + `created_by` ở `PUT /api/products/[id]`) — không phụ thuộc hoàn toàn vào middleware hay giao diện Sidebar.

### Tạo tài khoản Manager / Staff

Chỉ Admin mới thực hiện được:
1. Vào `/admin/staff`
2. Nhấn **Thêm nhân sự**
3. Điền họ tên, email, số điện thoại (tuỳ chọn), mật khẩu (tối thiểu 6 ký tự)
4. Chọn vai trò: **Manager** hoặc **Staff**
5. Nhấn **Lưu**

Để khoá/mở khoá tài khoản: nhấn nút trạng thái trên danh sách nhân sự (`PUT /api/admin/staff/[id]`, cập nhật `is_active`). Để đặt lại mật khẩu: nhấn **Reset mật khẩu** (`PUT /api/admin/staff/[id]/reset-password`), Admin nhập thẳng mật khẩu mới, không cần biết mật khẩu cũ.

Không thể tự đổi role hoặc tự khoá tài khoản đang đăng nhập (chặn ở cả `/api/admin/staff/[id]` lẫn `/api/admin/users/[id]`).

---

## 🛡️ Bảo mật

Các biện pháp đang thực sự áp dụng trong code:

- **Băm mật khẩu**: `bcryptjs` (10 rounds), cột `users.password` không bao giờ lưu plaintext — kể cả tài khoản đăng nhập Google (được gán 1 hash ngẫu nhiên không dùng để login thường).
- **Phiên đăng nhập bằng JWT**: ký bằng `jose` (HS256) với `JWT_SECRET`, lưu trong cookie **httpOnly**, `secure` khi ở production, `sameSite=lax` — JS phía client không đọc được token.
- **Kiểm tra quyền 2 lớp**: middleware (`proxy.js`) + `requireAdmin()`/`requireRole()` ở từng API route, không tin tưởng một lớp duy nhất.
- **RBAC chi tiết theo route**, không chỉ "admin hay không": mỗi API tự giới hạn đúng tập role được phép, cộng thêm luật nghiệp vụ riêng (Staff giới hạn 15 phút + đúng sản phẩm mình tạo; không tự khoá/tự đổi role chính mình).
- **Đăng nhập Google tách biệt hoàn toàn khỏi tài khoản quản trị**: callback OAuth **từ chối thẳng** nếu email trùng tài khoản có `role != 1` — admin/manager/staff không thể (và không được phép) đăng nhập qua Google.
- **Row Level Security (Supabase)**: bật RLS cho toàn bộ bảng, kể cả các bảng mới (`audit_logs`, `inventory_transactions`, `banners`). Bảng nhạy cảm **không cấp bất kỳ quyền nào** cho `anon`/`authenticated` — chỉ `service_role` (dùng trong API route, sau khi đã tự xác thực) mới đọc/ghi được trực tiếp.
- **Tách biệt Supabase client**: `supabase.js` (anon key, đọc công khai) và `supabaseAdmin.js` (service_role key) tách riêng; `supabaseAdmin` chỉ được import ở các file server-side.
- **Không tin dữ liệu từ client**: giá sản phẩm và mức giảm giá voucher luôn được **tính lại ở server** khi tạo đơn hàng thật (`/api/orders`), bất kể client gửi lên giá trị gì.
- **Kiểm tra tồn kho ở server** trước khi cho đặt hàng, tự động hoàn/trừ kho khi đơn bị huỷ/mở lại hoặc khi admin nhập hàng/điều chỉnh thủ công (đều ghi vào `inventory_transactions`).
- **Tài khoản bị khoá (`is_active=false`) không đăng nhập được** — kiểm tra ngay tại `/api/login`, không chỉ ẩn giao diện.
- **Audit log**: mọi thao tác tạo/sửa/xoá quan trọng trong admin đều ghi lại actor, hành động, đối tượng — chỉ Admin xem được (`/admin/logs`).
- **Rate limiting theo IP** cho các endpoint dễ bị brute-force: đăng nhập (5 lần/5 phút), đăng ký (5 lần/15 phút), đổi mật khẩu (5 lần/15 phút), đặt hàng (10 lần/10 phút).
- **Validate input phía server** cho mọi form (email, số điện thoại theo định dạng VN, độ dài tối đa từng trường) — không chỉ validate ở client.
- **Đổi mật khẩu yêu cầu xác thực lại** mật khẩu hiện tại (tự đổi); Admin reset mật khẩu người khác thì không cần, nhưng chỉ áp dụng được cho Manager/Staff, không áp dụng được cho chính mình hay cho Customer qua endpoint này.
- **Giới hạn upload ảnh**: chỉ nhận JPEG/PNG/WEBP(/GIF với upload thường), tối đa 5MB mỗi ảnh.
- **`/api/img-proxy` chống SSRF cơ bản**: chỉ cho `http`/`https`, chặn hostname nội bộ/private (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*`, IPv6 loopback/link-local), bắt buộc response phải là `Content-Type: image/*`, giới hạn 8MB và timeout 8s.
- **Secret AI ảnh không lưu qua DB**: khai báo tay trong `.env.local`/biến môi trường deploy, tránh lộ khi truy vấn DB.
- **`.gitignore`** chặn toàn bộ file `.env*`, không để lọt secret vào Git.

---

## 👤 Tác giả

**Thiên** — [github.com/Thien-Developer](https://github.com/Thien-Developer)
