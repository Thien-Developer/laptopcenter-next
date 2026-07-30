import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { logAction } from '@/lib/auditLog';

export async function PUT(request, { params }) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { name } = await request.json();
    if (!name?.trim()) {
      return NextResponse.json({ message: "Vui lòng nhập tên danh mục" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('categories')
      .update({ name: name.trim() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: user, action: 'category.update', entityType: 'category', entityId: id, detail: { name: data.name } });

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi cập nhật danh mục: " + error.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { error } = await supabaseAdmin.from('categories').delete().eq('id', id);
    if (error) throw error;

    await logAction({ actor: user, action: 'category.delete', entityType: 'category', entityId: id });

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi xoá danh mục: " + error.message }, { status: 400 });
  }
}
