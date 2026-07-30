import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'
import { ADMIN_TIER_ROLES } from '@/lib/roles'

const SESSION_COOKIE = 'session'

async function verifyToken(token) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET)
    const { payload } = await jwtVerify(token, secret)
    return payload
  } catch {
    return null
  }
}

// Chặn ở mức "có phải nhân sự admin-tier không" (Admin/Manager/Staff).
// Giới hạn chi tiết hơn theo từng route (vd. /admin/staff, /admin/logs
// chỉ Admin) nằm ở tầng page/API, không phải middleware.
export async function proxy(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const payload = token ? await verifyToken(token) : null

  if (!payload || !ADMIN_TIER_ROLES.includes(Number(payload.role))) {
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
