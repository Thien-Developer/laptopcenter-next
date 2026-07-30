# 💻 LaptopCenter

**LaptopCenter** là website thương mại điện tử chuyên bán lẻ **laptop Gaming, Văn phòng, MacBook, Ultrabook và Workstation** chính hãng, xây dựng trên Next.js App Router. Hệ thống bao gồm đầy đủ luồng mua hàng cho khách (tìm kiếm, giỏ hàng, thanh toán, voucher) và một trang quản trị (`/admin`) cho phép chủ shop quản lý sản phẩm, đơn hàng, khách hàng — có tích hợp AI (Groq) để tự động viết mô tả sản phẩm và nhận diện thông tin từ ảnh.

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
| 🏠 | Trang chủ động | Hero có ô tìm kiếm + bộ lọc nhanh theo thương hiệu/nhu cầu, danh mục sản phẩm, dải "Bán chạy nhất", **Flash Sale** đếm ngược thời gian thực, dải "Hàng mới về", thương hiệu phân phối, đánh giá khách hàng |
| 🔍 | Tìm kiếm & lọc sản phẩm | Lọc theo từ khoá, thương hiệu, danh mục, khoảng giá ngay trên trang `/products`, đồng bộ qua query string (chia sẻ link lọc được) |
| 🖼️ | Chi tiết sản phẩm | Gallery ảnh phụ (tối đa 4 ảnh), thông số nổi bật, sản phẩm liên quan cùng danh mục/thương hiệu, SEO metadata + OpenGraph tự động theo từng sản phẩm |
| 🛒 | Giỏ hàng & thanh toán | Giỏ hàng lưu `localStorage`, checkout hỗ trợ khách vãng lai lẫn thành viên, chọn COD hoặc chuyển khoản ngân hàng, áp mã giảm giá, kiểm tra tồn kho trước khi đặt |
| 🎟️ | Mã giảm giá (voucher) | Xác thực và tính lại mức giảm **luôn ở phía server**, không tin số tiền client gửi lên |
| 👤 | Tài khoản người dùng | Đăng ký/đăng nhập/đăng xuất, xem hồ sơ, cập nhật thông tin, đổi mật khẩu, xem lịch sử đơn hàng của chính mình |
| 📊 | Dashboard quản trị | Thống kê doanh thu theo ngày (biểu đồ area chart), top sản phẩm bán chạy, tổng đơn/người dùng/sản phẩm |
| 📦 | Quản lý sản phẩm (admin) | Thêm/sửa/xoá sản phẩm, upload ảnh lên Supabase Storage, quản lý gallery ảnh phụ, in danh sách |
| 🤖 | AI hỗ trợ nhập liệu | Tự viết mô tả sản phẩm bằng AI (Groq) từ thông số kỹ thuật; nhận diện tên/thương hiệu/CPU/RAM từ ảnh chụp máy |
| 🧾 | Quản lý đơn hàng (admin) | Lọc/tìm/sửa trạng thái đơn & thanh toán, tạo đơn thủ công, **tự động hoàn/trừ kho** khi huỷ hoặc mở lại đơn |
| 🧑‍🤝‍🧑 | Quản lý khách hàng (admin) | Thống kê tổng số đơn và tổng chi tiêu của từng khách hàng, tìm kiếm, sắp xếp |
| 🛡️ | Quản lý người dùng (admin) | Xem danh sách tài khoản, phân biệt Admin/Customer, xoá tài khoản (chặn tự xoá chính mình) |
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
| [Framer Motion](https://www.framer.com/motion/) | Animation (sidebar admin, hiệu ứng chuyển tab, ...) |
| [Recharts](https://recharts.org) | Biểu đồ doanh thu trong dashboard admin |
| [Lucide React](https://lucide.dev) | Bộ icon |
| React state (`useState`/`useEffect`/`useMemo`) + `localStorage` | Quản lý state cục bộ, giỏ hàng, phiên khách chưa đăng nhập |

**Backend / API**
| Công nghệ | Vai trò |
|---|---|
| Next.js Route Handlers (`src/app/api/**/route.js`) | Toàn bộ API nội bộ |
| [Supabase](https://supabase.com) (PostgreSQL) | Cơ sở dữ liệu chính, không dùng ORM riêng — gọi trực tiếp qua `@supabase/supabase-js` |
| Supabase Storage | Lưu trữ ảnh sản phẩm |
| Row Level Security (RLS) của Supabase | Lớp phòng thủ mặc định ở tầng database |
| [jose](https://github.com/panva/jose) | Ký & xác thực JWT phiên đăng nhập |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Băm mật khẩu |
| Rate limiter tự viết (in-memory, `src/lib/rateLimit.js`) | Chặn brute-force theo IP cho các endpoint nhạy cảm |

**Tích hợp**
| Dịch vụ | Dùng để |
|---|---|
| [Groq API](https://console.groq.com) (`groq-sdk`) — model `llama-3.1-8b-instant` | Tự động viết mô tả sản phẩm từ thông số kỹ thuật |
| [Groq API](https://console.groq.com) — model vision `qwen/qwen3.6-27b` | Đọc thông tin (tên, thương hiệu, CPU, RAM) từ ảnh sản phẩm |
| Axios | Gọi API từ phía client |

> Ghi chú: `package.json` có cài thêm `jspdf`/`jspdf-autotable` và `mysql2` nhưng **hiện chưa được import/sử dụng ở bất kỳ đâu trong `src/`** — không liệt kê là tính năng đang hoạt động.

**DevOps**
| | |
|---|---|
| Hosting | Tương thích Vercel (Next.js App Router chuẩn) hoặc bất kỳ Node.js host nào hỗ trợ `next start` |
| Cron | `GET /api/cron/keep-alive` — endpoint để dịch vụ cron ngoài (vd. cron-job.org, Vercel Cron) gọi định kỳ, giữ project Supabase free-tier không bị ngủ |
| CI/CD | Chưa cấu hình pipeline trong repo (không có thư mục `.github/workflows`) |

---

## 🚀 Cài đặt local

### Yêu cầu hệ thống
- **Node.js >= 20.9.0** (theo `engines` của Next.js 16)
- npm (đi kèm Node.js)
- 1 project [Supabase](https://supabase.com) (free tier là đủ)
- 1 API key [Groq](https://console.groq.com) (miễn phí) nếu muốn dùng tính năng AI trong admin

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

Sau đó:
- Tạo **Storage bucket** tên `products`, để chế độ **Public** (dùng để lưu ảnh upload từ trang quản lý sản phẩm).
- Tạo tài khoản admin đầu tiên: gọi `POST /api/register` (hoặc đăng ký qua trang `/register`), rồi vào **Table Editor > users** sửa cột `role` của tài khoản đó thành `2`.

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

| Biến | Mô tả |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase, dạng `https://xxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon (public) key của Supabase — dùng ở client và các truy vấn đọc công khai |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key của Supabase (**bí mật**) — chỉ dùng phía server (`src/lib/supabaseAdmin.js`), bypass RLS |
| `JWT_SECRET` | Chuỗi bí mật dùng để ký/xác thực JWT phiên đăng nhập (`your_random_long_secret_here`) |
| `GROQ_API_KEY` | API key Groq (`gsk_...`) — bắt buộc nếu muốn dùng tính năng AI viết mô tả / đọc ảnh trong admin |
| `NEXT_PUBLIC_SITE_URL` | URL công khai của site, dùng cho `sitemap.xml`/metadata (tuỳ chọn — mặc định `https://laptopcenter.vn` nếu bỏ trống) |

> ⚠️ File `.env*` đã được khai báo trong `.gitignore` — không bao giờ commit file chứa giá trị thật lên Git.

---

## 📁 Cấu trúc dự án

```
laptopcenter-next/
├── database-setup.sql                     # Schema gốc (users, products, orders, order_items...) + RLS
├── database-migration-002-...sql          # Thêm trường mô tả/bảo hành cho products
├── database-migration-003-...sql          # Bảng product_images (gallery)
├── database-migration-004-...sql          # Cột is_active + bảng banners
│
└── src/
    ├── proxy.js                           # Middleware: chặn /admin/* nếu chưa đăng nhập/không phải role=2
    │
    ├── lib/
    │   ├── auth.js                        # Hash mật khẩu, ký/xác thực JWT, session cookie, requireAdmin()
    │   ├── supabase.js                    # Supabase client (anon key) — dùng cho đọc dữ liệu công khai
    │   ├── supabaseAdmin.js               # Supabase client (service_role key) — CHỈ dùng server-side
    │   ├── rateLimit.js                   # Rate limiter theo IP (in-memory)
    │   ├── validate.js                    # Validate email, số điện thoại, độ dài trường
    │   ├── vouchers.js                    # Danh sách mã giảm giá + logic tính discount (server-side)
    │   ├── groq.js                        # Khởi tạo Groq client cho các tính năng AI
    │   └── siteConfig.js                  # Hằng số cấu hình site (SITE_URL)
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
        ├── login/, register/, profile/     # Tài khoản người dùng
        ├── about/, contact/                # Trang tĩnh giới thiệu/liên hệ
        ├── sitemap.js, robots.js           # SEO
        │
        ├── admin/
        │   ├── page.js                    # Route "/admin" duy nhất — điều hướng nội bộ bằng state (tab)
        │   └── components/                # Sidebar, DashboardContent, ProductManager, OrderManager,
        │                                   # UserManager, CustomerManager
        │
        └── api/
            ├── login/, register/, logout/  # Xác thực
            ├── users/[id]/                 # Hồ sơ cá nhân, đổi mật khẩu
            ├── products/                   # CRUD sản phẩm (đọc công khai, ghi yêu cầu admin)
            ├── orders/                     # Đặt hàng, xem đơn, admin sửa/xoá đơn
            ├── vouchers/validate/          # Kiểm tra mã giảm giá
            ├── cron/keep-alive/            # Endpoint giữ Supabase free-tier hoạt động
            └── admin/
                ├── users/                  # Quản lý người dùng (admin)
                ├── upload/                 # Upload ảnh lên Supabase Storage
                ├── products/[id]/images/   # Lưu gallery ảnh phụ
                ├── analytics/              # Số liệu dashboard
                └── ai/                     # generate-description, extract-from-image (Groq)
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
| `/login`, `/register` | Đăng nhập, đăng ký |
| `/profile` | Hồ sơ cá nhân + lịch sử đơn hàng (yêu cầu đã đăng nhập ở phía client; không bị `proxy.js` chặn ở tầng server) |
| `/about`, `/contact` | Giới thiệu, liên hệ |
| `/sitemap.xml`, `/robots.txt` | SEO, sinh tự động |

**Trang quản trị** *(yêu cầu đăng nhập với `role = 2`, bị `proxy.js` chặn và redirect về `/login` nếu không hợp lệ)*

| Route | Mô tả |
|---|---|
| `/admin` | Trang quản trị duy nhất — Bảng điều khiển, Sản phẩm, Khách hàng, Người dùng, Đơn hàng đều là **tab nội bộ** (state React), không phải các route Next.js riêng biệt |

---

## 🔌 API nội bộ

Tất cả API nằm dưới `src/app/api/`, trả về JSON. Đa số theo dạng `{ status: "Success" | "Error", ... }` hoặc trả thẳng dữ liệu (mảng/object) cho các endpoint `GET` công khai; lỗi trả kèm mã HTTP tương ứng (`400/401/403/404/429/500`) và trường `message`.

| Nhóm | Endpoint | Mô tả |
|---|---|---|
| Xác thực | `POST /api/login` | Đăng nhập, set cookie session (giới hạn 5 lần/5 phút/IP) |
| | `POST /api/register` | Đăng ký tài khoản mới (giới hạn 5 lần/15 phút/IP) |
| | `POST /api/logout` | Xoá cookie session |
| Người dùng | `GET/PUT /api/users/[id]` | Xem/cập nhật hồ sơ (chính chủ hoặc admin) |
| | `PUT /api/users/[id]/password` | Đổi mật khẩu (yêu cầu đúng mật khẩu hiện tại) |
| Sản phẩm | `GET /api/products` | Danh sách sản phẩm — công khai |
| | `GET /api/products/[id]` | Chi tiết 1 sản phẩm — công khai |
| | `POST /api/products` | Tạo sản phẩm — chỉ admin |
| | `PUT/DELETE /api/products/[id]` | Sửa/xoá sản phẩm — chỉ admin |
| Đơn hàng | `GET/POST /api/orders` | Xem đơn (của mình, hoặc tất cả nếu admin) / đặt hàng mới |
| | `PUT/DELETE /api/orders/[id]` | Sửa trạng thái / xoá đơn — chỉ admin, tự hoàn/trừ kho tương ứng |
| Voucher | `POST /api/vouchers/validate` | Xem trước mức giảm giá (server luôn tính lại khi đặt hàng thật) |
| Admin — Người dùng | `GET /api/admin/users` | Danh sách toàn bộ tài khoản |
| | `DELETE /api/admin/users/[id]` | Xoá tài khoản (chặn tự xoá chính mình) |
| Admin — Ảnh | `POST /api/admin/upload` | Upload ảnh lên Supabase Storage |
| | `POST /api/admin/products/[id]/images` | Lưu danh sách ảnh phụ (gallery, tối đa 4 ảnh) |
| Admin — Thống kê | `GET /api/admin/analytics` | Doanh thu theo ngày + top sản phẩm bán chạy |
| Admin — AI | `POST /api/admin/ai/generate-description` | Sinh mô tả sản phẩm bằng Groq |
| | `POST /api/admin/ai/extract-from-image` | Đọc tên/thương hiệu/CPU/RAM từ ảnh bằng Groq Vision |
| Hệ thống | `GET /api/cron/keep-alive` | Ping Supabase, chống ngủ ở gói free |

---

## 🔐 Phân quyền

Hệ thống dùng cột `users.role` (kiểu `smallint`), gồm 2 vai trò đang được **thực thi thật trong code**:

| Role | Giá trị | Quyền hạn |
|---|---|---|
| **Customer** | `1` | Xem sản phẩm, đặt hàng, xem/sửa hồ sơ và đổi mật khẩu của chính mình, xem lịch sử đơn hàng của chính mình |
| **Admin** | `2` | Toàn quyền: CRUD sản phẩm, quản lý đơn hàng (mọi tài khoản), quản lý người dùng, xem thống kê, dùng tính năng AI, truy cập `/admin` |

Cơ chế kiểm tra quyền — **2 lớp**:
1. **`src/proxy.js`** (middleware, matcher `/admin/:path*`): giải mã cookie JWT, nếu không hợp lệ hoặc `role !== 2` → redirect `/login`.
2. **`requireAdmin()` / `getSessionUser()`** (`src/lib/auth.js`): mỗi API route nhạy cảm tự kiểm tra lại quyền từ cookie JWT trước khi đụng tới `supabaseAdmin` — không phụ thuộc hoàn toàn vào middleware.

> Ghi chú: migration `004` đã thêm sẵn cột `users.is_active` (khoá/mở khoá tài khoản) và để ngỏ khả năng `role = 3` (staff/manager) cho mở rộng sau này, nhưng **cả hai đều chưa được áp dụng ở bất kỳ logic nào trong `src/`** tại thời điểm viết tài liệu này — chỉ tồn tại ở schema.

---

## 🛡️ Bảo mật

Các biện pháp đang thực sự áp dụng trong code:

- **Băm mật khẩu**: `bcryptjs` (10 rounds), cột `users.password` không bao giờ lưu plaintext.
- **Phiên đăng nhập bằng JWT**: ký bằng `jose` (HS256) với `JWT_SECRET`, lưu trong cookie **httpOnly**, `secure` khi ở production, `sameSite=lax` — JS phía client không đọc được token.
- **Kiểm tra quyền 2 lớp**: middleware (`proxy.js`) + `requireAdmin()` ở từng API route admin, không tin tưởng một lớp duy nhất.
- **Row Level Security (Supabase)**: bật RLS cho toàn bộ bảng. Bảng `users`, `orders`, `order_items` **không cấp bất kỳ quyền nào** cho `anon`/`authenticated` — chỉ `service_role` (dùng trong API route, sau khi đã tự xác thực) mới đọc/ghi được trực tiếp.
- **Tách biệt Supabase client**: `supabase.js` (anon key, đọc công khai) và `supabaseAdmin.js` (service_role key) tách riêng; `supabaseAdmin` chỉ được import ở các file server-side.
- **Không tin dữ liệu từ client**: giá sản phẩm và mức giảm giá voucher luôn được **tính lại ở server** khi tạo đơn hàng thật (`/api/orders`), bất kể client gửi lên giá trị gì.
- **Kiểm tra tồn kho ở server** trước khi cho đặt hàng, tự động hoàn/trừ kho khi đơn bị huỷ hoặc mở lại.
- **Rate limiting theo IP** cho các endpoint dễ bị brute-force: đăng nhập (5 lần/5 phút), đăng ký (5 lần/15 phút), đổi mật khẩu (5 lần/15 phút), đặt hàng (10 lần/10 phút).
- **Validate input phía server** cho mọi form (email, số điện thoại theo định dạng VN, độ dài tối đa từng trường) — không chỉ validate ở client.
- **Đổi mật khẩu yêu cầu xác thực lại** mật khẩu hiện tại, chỉ tự đổi được mật khẩu của chính mình.
- **Giới hạn upload ảnh**: chỉ nhận JPEG/PNG/WEBP(/GIF với upload thường), tối đa 5MB mỗi ảnh.
- **`.gitignore`** chặn toàn bộ file `.env*`, không để lọt secret vào Git.

---

## 👤 Tác giả

**Thiên** — [github.com/Thien-Developer](https://github.com/Thien-Developer)
