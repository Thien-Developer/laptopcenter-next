// Đặt NEXT_PUBLIC_SITE_URL trong .env.local/Vercel khi có domain production thật.
// Fallback dưới đây chỉ mang tính placeholder cho môi trường dev.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://laptopcenter.vn';
