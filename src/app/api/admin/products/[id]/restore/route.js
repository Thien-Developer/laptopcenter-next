import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/auth';
import { logAction } from '@/lib/auditLog';

// Khôi phục sản phẩm từ thùng rác (deleted_at = null). Chỉ Admin.
export async function POST(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const { data, error } = await supabaseAdmin
      .from('products')
      .update({ deleted_at: null })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await logAction({ actor: admin, action: 'product.restore', entityType: 'product', entityId: id, detail: { name: data.name } });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath(`/products/${id}`);

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Lỗi khôi phục sản phẩm: " + error.message }, { status: 400 });
  }
}
