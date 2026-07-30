import { NextResponse } from 'next/server';
import { buildGoogleAuthUrl } from '@/lib/googleOAuth';

const STATE_COOKIE = 'google_oauth_state';

// Bắt đầu luồng đăng nhập Google — CHỈ dành cho khách hàng (role=1),
// không có lối vào tương đương cho admin/manager/staff.
export async function GET(request) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return NextResponse.redirect(new URL('/login?error=google_not_configured', request.url));
  }

  const state = crypto.randomUUID();
  const origin = new URL(request.url).origin;
  const authUrl = buildGoogleAuthUrl({ origin, state });

  const response = NextResponse.redirect(authUrl);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600, // 10 phút, đủ để hoàn tất OAuth
  });
  return response;
}
