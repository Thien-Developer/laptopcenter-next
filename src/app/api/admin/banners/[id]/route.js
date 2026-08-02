import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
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
    const body = await request.json();
    const updateData = {};
    for (const key of ['image_url', 'title', 'link_url', 'sort_order', 'active']) {
      if (key in body) updateData[key] = body[key];
    }

    const { data, error } = await supabaseAdmin
      .from('banners')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: user, action: 'banner.update', entityType: 'banner', entityId: id });
    revalidatePath('/');

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi cập nhật banner: " + error.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { error } = await supabaseAdmin.from('banners').delete().eq('id', id);
    if (error) throw error;

    await logAction({ actor: user, action: 'banner.delete', entityType: 'banner', entityId: id });
    revalidatePath('/');

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi xoá banner: " + error.message }, { status: 400 });
  }
}
