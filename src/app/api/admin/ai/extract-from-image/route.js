import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { getGroqClient, GROQ_VISION_MODEL } from '@/lib/groq';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const PROMPT = `Bạn là trợ lý nhận diện thông tin laptop từ hình ảnh cho hệ thống quản trị cửa hàng LaptopCenter.
Hãy phân tích ảnh và trả về ĐÚNG một object JSON (không thêm markdown, không thêm giải thích) với các trường:
{
  "name": "tên/model laptop nếu đọc được rõ ràng từ ảnh (vd trên tem, trên máy), để trống \"\" nếu không chắc chắn",
  "brand": "thương hiệu nếu nhận diện được (Dell, Asus, HP, Lenovo, Apple, MSI, Acer, Gigabyte, Samsung...), để trống \"\" nếu không rõ",
  "cpu": "thông tin CPU nếu có tem/nhãn hiển thị rõ trong ảnh, để trống \"\" nếu không có",
  "ram": "dung lượng RAM nếu có tem/nhãn hiển thị rõ trong ảnh, để trống \"\" nếu không có",
  "description": "mô tả ngắn gọn 1-2 câu, CHỈ dùng tiếng Việt (không chèn tiếng Anh/tiếng Trung), về những gì nhìn thấy trong ảnh (màu sắc, kiểu dáng, tình trạng máy...)"
}
CHỈ điền name/brand/cpu/ram nếu thực sự đọc được chữ/thông tin đó trong ảnh — không đoán hay bịa. Luôn điền trường "description".`;

export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ message: "Thiếu file ảnh" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ message: "Chỉ chấp nhận ảnh JPEG, PNG hoặc WEBP" }, { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ message: "Ảnh vượt quá dung lượng cho phép (5MB)" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`;

    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: GROQ_VISION_MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: PROMPT },
            { type: 'image_url', image_url: { url: dataUrl } },
          ],
        },
      ],
      temperature: 0.3,
      max_tokens: 600,
      reasoning_effort: 'none',
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('AI không trả về định dạng hợp lệ');

    const parsed = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      name: parsed.name || '',
      brand: parsed.brand || '',
      cpu: parsed.cpu || '',
      ram: parsed.ram || '',
      description: parsed.description || '',
    });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi AI: " + error.message }, { status: 500 });
  }
}
