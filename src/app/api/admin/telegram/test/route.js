import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

// Gửi thử 1 tin nhắn Telegram để kiểm tra cấu hình. Token/chat id khai
// báo tay trong .env.local (KHÔNG lưu qua DB vì đây là secret).
export async function POST() {
  const user = await requireRole([ROLES.ADMIN, ROLES.MANAGER]);
  if (!user) {
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return NextResponse.json(
      { message: "Chưa cấu hình TELEGRAM_BOT_TOKEN và/hoặc TELEGRAM_CHAT_ID trong .env.local" },
      { status: 501 }
    );
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `✅ Test thông báo từ LaptopCenter Admin — gửi bởi ${user.name || 'admin'} lúc ${new Date().toLocaleString('vi-VN')}`,
      }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.description || 'Telegram API trả lỗi');

    return NextResponse.json({ status: "Success" });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi gửi Telegram: " + error.message }, { status: 500 });
  }
}
