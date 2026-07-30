import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { ROLES, hasRole } from './roles'

export const SESSION_COOKIE = 'session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 ngày

function getSecretKey() {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('Thiếu JWT_SECRET trong .env.local')
  return new TextEncoder().encode(secret)
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, 10)
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash)
}

// payload tối giản: { id, role } — không bao giờ nhét password vào đây
export async function signSession(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey())
}

export async function verifySessionToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    return payload
  } catch {
    return null
  }
}

// Dùng trong Route Handlers (app/api/**/route.js) để set cookie httpOnly
export async function setSessionCookie(token) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS
  })
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

// Trả về { id, role } của người đang đăng nhập, hoặc null nếu chưa đăng nhập / token sai
export async function getSessionUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  const payload = await verifySessionToken(token)
  if (!payload?.id) return null
  return { id: payload.id, role: payload.role }
}

// Chỉ Admin (role=2) — giữ nguyên như trước, dùng cho các thao tác
// nhạy cảm nhất (xoá, quản lý nhân sự, xem audit logs).
export async function requireAdmin() {
  const user = await getSessionUser()
  if (!user || Number(user.role) !== ROLES.ADMIN) return null
  return user
}

// Cho phép nhiều role admin-tier cùng lúc, vd. requireRole([ROLES.ADMIN, ROLES.MANAGER]).
export async function requireRole(allowedRoles) {
  const user = await getSessionUser()
  if (!hasRole(user, allowedRoles)) return null
  return user
}
