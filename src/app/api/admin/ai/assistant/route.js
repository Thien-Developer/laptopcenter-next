import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { getGroqClient, GROQ_TEXT_MODEL } from '@/lib/groq';

// Lấy nhanh số liệu hiện tại của shop làm ngữ cảnh cho AI trả lời sát
// thực tế (doanh thu 7 ngày, đơn chờ xử lý, sản phẩm sắp hết hàng).
async function buildContext() {
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const [{ data: recentOrders }, { data: lowStock }] = await Promise.all([
    supabaseAdmin.from('orders').select('final_amount, order_status, created_at').gte('created_at', since.toISOString()),
    supabaseAdmin.from('products').select('name, stock_quantity').lte('stock_quantity', 3).order('stock_quantity', { ascending: true }).limit(10),
  ]);

  const orders = recentOrders || [];
  const revenue7d = orders.filter((o) => Number(o.order_status) !== 4).reduce((s, o) => s + (Number(o.final_amount) || 0), 0);
  const pendingCount = orders.filter((o) => Number(o.order_status) === 0).length;

  return `Số liệu hiện tại của cửa hàng (tự động lấy từ hệ thống, dùng để trả lời chính xác):
- Doanh thu 7 ngày gần nhất: ${revenue7d.toLocaleString('vi-VN')}đ
- Số đơn hàng chờ xác nhận: ${pendingCount}
- Sản phẩm sắp hết hàng (tồn kho ≤ 3): ${(lowStock || []).map((p) => `${p.name} (còn ${p.stock_quantity})`).join(', ') || 'Không có'}`;
}

export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { message, history } = await request.json();
    if (!message?.trim()) {
      return NextResponse.json({ message: "Vui lòng nhập câu hỏi" }, { status: 400 });
    }

    const context = await buildContext();

    const messages = [
      {
        role: 'system',
        content: `Bạn là trợ lý AI hỗ trợ nghiệp vụ cho nhân viên quản trị website bán laptop LaptopCenter. Trả lời ngắn gọn, thực tế, bằng tiếng Việt. Dùng số liệu dưới đây khi câu hỏi liên quan, không bịa số liệu khác. Bạn CHỈ trả lời câu hỏi/tư vấn, KHÔNG thể tự thao tác sửa dữ liệu.\n\n${context}`,
      },
      ...(Array.isArray(history) ? history.slice(-10) : []),
      { role: 'user', content: message },
    ];

    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: GROQ_TEXT_MODEL,
      messages,
      temperature: 0.5,
      max_tokens: 700,
    });

    const reply = completion.choices[0]?.message?.content?.trim() || '(AI không trả lời được)';
    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi AI: " + error.message }, { status: 500 });
  }
}
