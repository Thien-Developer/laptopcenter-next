import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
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
    .from('banners')
    .select('*')
    .order('sort_order', { ascending: true });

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
    const { image_url, title, link_url, sort_order, active } = await request.json();
    if (!image_url?.trim()) {
      return NextResponse.json({ message: "Cần upload ảnh banner trước" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('banners')
      .insert([{
        image_url,
        title: title || null,
        link_url: link_url || null,
        sort_order: Number(sort_order) || 0,
        active: active !== false,
      }])
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: user, action: 'banner.create', entityType: 'banner', entityId: data.id });
    revalidatePath('/');

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi tạo banner: " + error.message }, { status: 400 });
  }
}
