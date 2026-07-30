import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';

export async function GET() {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const { data, error } = await supabaseAdmin
    .from('categories')
    .select('id, name, created_at')
    .order('name', { ascending: true });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { name } = await request.json();
    if (!name?.trim()) {
      return NextResponse.json({ message: "Vui lòng nhập tên danh mục" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('categories')
      .insert([{ name: name.trim() }])
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: user, action: 'category.create', entityType: 'category', entityId: data.id, detail: { name: data.name } });

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi tạo danh mục: " + error.message }, { status: 400 });
  }
}
