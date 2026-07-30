import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';

// Lịch sử thao tác (audit_logs) — chỉ Admin xem được.
export async function GET(request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const pageSize = Math.min(100, Math.max(10, Number(searchParams.get('pageSize')) || 30));
    const action = searchParams.get('action');
    const actorId = searchParams.get('actor_id');

    let query = supabaseAdmin
      .from('audit_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (action) query = query.eq('action', action);
    if (actorId) query = query.eq('actor_id', actorId);

    const { data, error, count } = await query;
    if (error) throw error;

    return NextResponse.json({ logs: data, total: count, page, pageSize });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi lấy audit logs: " + error.message }, { status: 500 });
  }
}
