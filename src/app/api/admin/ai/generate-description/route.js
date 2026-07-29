import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getGroqClient, GROQ_TEXT_MODEL } from '@/lib/groq';

export async function POST(request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, brand, category_name, cpu, ram, storage, vga, screen, battery, os, weight_size, ports } = body;

    if (!name?.trim()) {
      return NextResponse.json({ message: "Cần nhập tên sản phẩm trước khi tạo mô tả bằng AI" }, { status: 400 });
    }

    const specsText = [
      cpu && `CPU: ${cpu}`,
      ram && `RAM: ${ram}`,
      storage && `Ổ cứng: ${storage}`,
      vga && `Card đồ họa: ${vga}`,
      screen && `Màn hình: ${screen}`,
      battery && `Pin: ${battery}`,
      os && `Hệ điều hành: ${os}`,
      weight_size && `Trọng lượng: ${weight_size}`,
      ports && `Cổng kết nối: ${ports}`,
    ].filter(Boolean).join('\n');

    const prompt = `Bạn là copywriter chuyên viết mô tả sản phẩm laptop bằng tiếng Việt cho website bán hàng LaptopCenter.

Thông tin sản phẩm:
Tên: ${name}
Thương hiệu: ${brand || 'chưa rõ'}
Danh mục: ${category_name || 'chưa rõ'}
${specsText || '(chưa có thông số chi tiết, hãy viết chung chung dựa trên tên và danh mục)'}

Hãy trả về ĐÚNG định dạng sau, không thêm lời dẫn/giải thích nào khác:

SHORT: <1 câu mô tả ngắn gọn 1-2 câu dùng cho card sản phẩm>
---
### Hiệu năng xử lý
<đoạn văn 2-3 câu về CPU/hiệu năng>

### Đồ họa & Màn hình
<đoạn văn 2-3 câu về card đồ họa và màn hình>

### Thiết kế & Trọng lượng
<đoạn văn 2-3 câu về thiết kế, trọng lượng>

### Kết nối & Pin
<đoạn văn 2-3 câu về cổng kết nối, hệ điều hành, pin>

Chỉ dùng đúng thông số đã cho ở trên, KHÔNG bịa thêm số liệu cụ thể không có sẵn. Văn phong tự nhiên, chuyên nghiệp, không sáo rỗng.`;

    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: GROQ_TEXT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 900,
    });

    const raw = completion.choices[0]?.message?.content?.trim();
    if (!raw) throw new Error('AI không trả về nội dung');

    const [shortPart, ...descParts] = raw.split(/\n-{3,}\n/);
    const short_description = shortPart.replace(/^SHORT:\s*/i, '').trim();
    const description = (descParts.join('\n---\n') || raw).trim();

    return NextResponse.json({ short_description, description });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi AI: " + error.message }, { status: 500 });
  }
}
