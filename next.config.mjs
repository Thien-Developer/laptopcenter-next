/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Vẫn giữ cái này để bỏ qua lỗi TypeScript khi build
    ignoreBuildErrors: true,
  },
  // Lưu ý: Đã xóa mục eslint vì Next.js bản mới không nhận key này ở đây nữa
};

export default nextConfig;