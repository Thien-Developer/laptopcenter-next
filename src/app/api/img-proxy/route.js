import { NextResponse } from 'next/server';

// Proxy ảnh cùng-domain cho phép trình duyệt đọc pixel qua canvas
// (useAutoTrimmedImage) mà không bị chặn bởi CORS của các CDN ảnh sản
// phẩm bên ngoài (Amazon, BestBuy, MSI...). Chỉ dùng nội bộ để phân tích/
// cắt ảnh, KHÔNG thay thế src ảnh hiển thị chính.
const MAX_BYTES = 8 * 1024 * 1024; // 8MB
const FETCH_TIMEOUT_MS = 8000;

const PRIVATE_HOSTNAME_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^169\.254\./,
  /^\[?::1\]?$/,
  /^\[?fe80:/i,
  /^\[?fc00:/i,
  /^\[?fd00:/i,
];

function isBlockedHostname(hostname) {
  return PRIVATE_HOSTNAME_PATTERNS.some((re) => re.test(hostname));
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get('url');

  if (!rawUrl) {
    return NextResponse.json({ message: 'Thiếu tham số url' }, { status: 400 });
  }

  let target;
  try {
    target = new URL(rawUrl);
  } catch {
    return NextResponse.json({ message: 'URL không hợp lệ' }, { status: 400 });
  }

  if (target.protocol !== 'http:' && target.protocol !== 'https:') {
    return NextResponse.json({ message: 'Chỉ hỗ trợ http/https' }, { status: 400 });
  }
  if (isBlockedHostname(target.hostname)) {
    return NextResponse.json({ message: 'Host không được phép' }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const upstream = await fetch(target.toString(), {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LaptopCenterImgProxy/1.0)' },
    });

    if (!upstream.ok) {
      return NextResponse.json({ message: 'Không tải được ảnh nguồn' }, { status: 502 });
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      return NextResponse.json({ message: 'URL không phải ảnh' }, { status: 415 });
    }

    const contentLength = Number(upstream.headers.get('content-length') || 0);
    if (contentLength > MAX_BYTES) {
      return NextResponse.json({ message: 'Ảnh quá lớn' }, { status: 413 });
    }

    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength > MAX_BYTES) {
      return NextResponse.json({ message: 'Ảnh quá lớn' }, { status: 413 });
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, immutable',
      },
    });
  } catch (err) {
    const message = err?.name === 'AbortError' ? 'Hết thời gian tải ảnh' : 'Lỗi tải ảnh nguồn';
    return NextResponse.json({ message }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
