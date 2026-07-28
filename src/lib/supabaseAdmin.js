import { createClient } from '@supabase/supabase-js'

// CHỈ được import file này trong các API route (server-side).
// Không bao giờ import vào component có 'use client'.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Lỗi: Chưa cấu hình SUPABASE_SERVICE_ROLE_KEY trong .env.local')
}

// Client này dùng service_role key -> bypass toàn bộ RLS.
// Mọi kiểm tra quyền (đúng chủ sở hữu, đúng admin) phải tự làm
// trong route handler trước khi gọi supabaseAdmin.
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})
