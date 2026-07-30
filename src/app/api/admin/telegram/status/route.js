import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Chỉ trả về TRẠNG THÁI đã cấu hình hay chưa (true/false) — không bao
// giờ trả giá trị thật của token ra client.
export async function GET() {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  return NextResponse.json({
    tokenConfigured: !!process.env.TELEGRAM_BOT_TOKEN,
    chatIdConfigured: !!process.env.TELEGRAM_CHAT_ID,
  });
}
