import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';
import { getGroqClient, GROQ_TEXT_MODEL } from '@/lib/groq';

// Tra cứu thông số laptop dựa trên tên/model sản phẩm, dùng kiến thức có
// sẵn của AI (KHÔNG tìm kiếm web) — dùng cho nút "Quét thông số bằng AI"
// trong ProductForm. brand/category_name BẮT BUỘC AI chọn đúng 1 giá trị
// trong danh sách dropdown thật (client gửi kèm), tránh AI trả về giá trị
// không khớp dropdown. ram/storage/cpu/vga/screen là text tự do.
const PROMPT_TEMPLATE = (name, brandOptions, categoryOptions) => `Bạn là chuyên gia phần cứng laptop. Dựa vào tên/model laptop sau đây, hãy cho biết CẤU HÌNH GỐC (bản phổ biến nhất được bán ra) của máy này:

Tên/model: "${name}"

Trả về ĐÚNG một object JSON (không markdown, không giải thích thêm) với các trường:
{
  "brand": "PHẢI là đúng 1 giá trị nguyên văn trong danh sách [${brandOptions.join(', ')}], để trống \"\" nếu không nhận diện được",
  "category_name": "PHẢI là đúng 1 giá trị nguyên văn trong danh sách [${categoryOptions.join(', ')}], để trống \"\" nếu không chắc",
  "ram": "dung lượng + loại RAM, vd 16GB DDR5, để trống \"\" nếu không chắc",
  "storage": "loại + dung lượng ổ cứng, vd 512GB SSD NVMe, để trống \"\" nếu không chắc",
  "cpu": "tên CPU đầy đủ nếu biết chắc, vd Intel Core i5-13500H, để trống \"\" nếu không chắc",
  "vga": "card đồ họa nếu máy có card rời, để trống \"\" nếu là card tích hợp hoặc không chắc",
  "screen": "thông số màn hình, vd 15.6 inch FHD (1920x1080) IPS, để trống \"\" nếu không chắc"
}
Với brand/category_name: TUYỆT ĐỐI chỉ được chọn nguyên văn 1 giá trị có trong danh sách cho phép ở trên, KHÔNG tự bịa định dạng khác — nếu giá trị thật không khớp giá trị nào trong danh sách thì để trống \"\". Với ram/storage/cpu/vga/screen: CHỈ điền nếu bạn THỰC SỰ chắc chắn về model này, TUYỆT ĐỐI không bịa/đoán đại số liệu.`;

export async function POST(request) {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  try {
    const { name, brandOptions, categoryOptions } = await request.json();
    if (!name?.trim()) {
      return NextResponse.json({ message: "Cần nhập Model máy trước khi quét thông số" }, { status: 400 });
    }
    if (![brandOptions, categoryOptions].every((l) => Array.isArray(l) && l.length > 0)) {
      return NextResponse.json({ message: "Thiếu danh sách lựa chọn (brand/category)" }, { status: 400 });
    }

    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: GROQ_TEXT_MODEL,
      messages: [{ role: 'user', content: PROMPT_TEMPLATE(name.trim(), brandOptions, categoryOptions) }],
      temperature: 0.2,
      max_tokens: 400,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('AI không trả về định dạng hợp lệ');

    const parsed = JSON.parse(jsonMatch[0]);

    // Chốt lại lần cuối: chỉ chấp nhận brand/category nếu khớp NGUYÊN VĂN
    // 1 giá trị trong danh sách cho phép — phòng trường hợp AI vẫn lỡ trả
    // sai định dạng dù đã dặn trong prompt.
    const pickIfValid = (list, value) => (list.includes(value) ? value : '');

    return NextResponse.json({
      brand: pickIfValid(brandOptions, parsed.brand),
      category_name: pickIfValid(categoryOptions, parsed.category_name),
      ram: parsed.ram || '',
      storage: parsed.storage || '',
      cpu: parsed.cpu || '',
      vga: parsed.vga || '',
      screen: parsed.screen || '',
    });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi AI: " + error.message }, { status: 500 });
  }
}
