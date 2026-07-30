import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { signSession, setSessionCookie } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { exchangeCodeForToken, fetchGoogleUserInfo } from '@/lib/googleOAuth';

const STATE_COOKIE = 'google_oauth_state';

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = request.cookies.get(STATE_COOKIE)?.value;

  const fail = (reason) => NextResponse.redirect(new URL(`/login?error=${reason}`, request.url));

  if (!code || !state || !cookieState || state !== cookieState) {
    return fail('google_invalid_state');
  }

  try {
    const tokenData = await exchangeCodeForToken({ code, origin: url.origin });
    const profile = await fetchGoogleUserInfo(tokenData.access_token);

    if (!profile.email) {
      return fail('google_no_email');
    }

    // Ưu tiên tìm theo google_id, sau đó theo email (để liên kết tài
    // khoản email/password cũ nếu trùng email).
    let { data: user } = await supabaseAdmin
      .from('users')
      .select('id, role, google_id')
      .eq('google_id', profile.sub)
      .maybeSingle();

    if (!user) {
      const { data: byEmail } = await supabaseAdmin
        .from('users')
        .select('id, role, google_id')
        .eq('email', profile.email)
        .maybeSingle();
      user = byEmail;
    }

    if (user) {
      // Đăng nhập Google CHỈ áp dụng cho khách hàng — admin/manager/staff
      // phải luôn dùng email + mật khẩu, kể cả khi trùng email Google.
      if (Number(user.role) !== ROLES.CUSTOMER) {
        return fail('google_not_allowed');
      }
      if (!user.google_id) {
        await supabaseAdmin.from('users').update({ google_id: profile.sub }).eq('id', user.id);
      }
    } else {
      // Tài khoản Google-only vẫn cần 1 giá trị cho cột password NOT NULL —
      // dùng hash ngẫu nhiên không ai biết, không bao giờ dùng để login thường.
      const unusablePassword = crypto.randomBytes(32).toString('hex');
      const bcrypt = (await import('bcryptjs')).default;
      const passwordHash = await bcrypt.hash(unusablePassword, 10);

      const { data: created, error: createError } = await supabaseAdmin
        .from('users')
        .insert([{
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          password: passwordHash,
          role: ROLES.CUSTOMER,
          google_id: profile.sub,
        }])
        .select('id, role')
        .single();

      if (createError) throw createError;
      user = created;
    }

    const token = await signSession({ id: user.id, role: Number(user.role) });
    await setSessionCookie(token);

    const response = NextResponse.redirect(new URL('/auth/callback', request.url));
    response.cookies.delete(STATE_COOKIE);
    return response;
  } catch (error) {
    console.error('[google-oauth-callback]', error.message);
    return fail('google_login_failed');
  }
}
