import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { getGroqClient, GROQ_TEXT_MODEL } from '@/lib/groq';

// Phân tích thật từ dữ liệu bán hàng hiện có (không so giá đối thủ, vì
// không có API cho việc đó): sản phẩm bán chậm, tồn kho cao, biên lợi
// nhuận thấp — rồi nhờ Groq viết thành báo cáo dễ đọc + gợi ý điều chỉnh giá.
export async function POST() {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { data: products, error: productsError } = await supabaseAdmin
      .from('products')
      .select('id, name, price, old_price, stock_quantity, category_name, status')
      .eq('status', 1);
    if (productsError) throw productsError;

    const { data: allOrders } = await supabaseAdmin.from('orders').select('id, order_status');
    const validOrderIds = new Set((allOrders || []).filter((o) => Number(o.order_status) !== 4).map((o) => o.id));

    const { data: items } = await supabaseAdmin.from('order_items').select('order_id, product_id, quantity');
    const soldMap = new Map();
    for (const item of items || []) {
      if (!validOrderIds.has(item.order_id)) continue;
      soldMap.set(item.product_id, (soldMap.get(item.product_id) || 0) + Number(item.quantity || 0));
    }

    const analyzed = products.map((p) => {
      const sold = soldMap.get(p.id) || 0;
      const margin = p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
      return { ...p, sold };
    });

    const slowMovers = analyzed.filter((p) => p.sold === 0 && p.stock_quantity > 0).sort((a, b) => b.stock_quantity - a.stock_quantity).slice(0, 8);
    const highStock = analyzed.filter((p) => p.stock_quantity >= 10).sort((a, b) => b.stock_quantity - a.stock_quantity).slice(0, 8);
    const bestSellers = analyzed.filter((p) => p.sold > 0).sort((a, b) => b.sold - a.sold).slice(0, 8);

    const summaryText = `
SẢN PHẨM BÁN CHẠY (top ${bestSellers.length}):
${bestSellers.map((p) => `- ${p.name}: đã bán ${p.sold}, tồn ${p.stock_quantity}, giá ${Number(p.price).toLocaleString('vi-VN')}đ`).join('\n') || '(không có)'}

SẢN PHẨM BÁN CHẬM (chưa bán được cái nào, còn tồn kho, top ${slowMovers.length}):
${slowMovers.map((p) => `- ${p.name}: tồn ${p.stock_quantity}, giá ${Number(p.price).toLocaleString('vi-VN')}đ`).join('\n') || '(không có)'}

SẢN PHẨM TỒN KHO CAO (>=10 máy, top ${highStock.length}):
${highStock.map((p) => `- ${p.name}: tồn ${p.stock_quantity}, giá ${Number(p.price).toLocaleString('vi-VN')}đ`).join('\n') || '(không có)'}
`.trim();

    const prompt = `Bạn là chuyên gia phân tích bán lẻ laptop. Dựa vào dữ liệu bán hàng THẬT dưới đây của cửa hàng LaptopCenter, hãy viết 1 báo cáo ngắn gọn bằng tiếng Việt gồm:
1. Nhận xét tổng quan tình hình bán hàng
2. Danh sách sản phẩm nên cân nhắc GIẢM GIÁ để đẩy hàng tồn (nêu rõ tên, lý do)
3. Danh sách sản phẩm bán chạy nên cân nhắc NHẬP THÊM hoặc GIỮ GIÁ

KHÔNG so sánh với đối thủ cạnh tranh (không có dữ liệu đó). CHỈ dựa vào số liệu đã cho, không bịa thêm số liệu.

${summaryText}`;

    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: GROQ_TEXT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
      max_tokens: 1200,
    });

    const report = completion.choices[0]?.message?.content?.trim() || '';

    return NextResponse.json({ report, slowMovers, highStock, bestSellers });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi tạo báo cáo: " + error.message }, { status: 500 });
  }
}
