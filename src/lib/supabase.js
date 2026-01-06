import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Lỗi: Chưa cấu hình biến môi trường trong .env.local")
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)