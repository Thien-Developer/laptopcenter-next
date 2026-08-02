'use client';

import { useEffect, useState } from 'react';

// Cache theo URL ảnh gốc để không phân tích lại khi ảnh xuất hiện nhiều nơi
// (trang chủ, /products, sản phẩm tương tự...). Giá trị null nghĩa là đã thử
// và không trim được (giữ nguyên ảnh gốc).
const trimCache = new Map();

const BG_CHANNEL_TOLERANCE = 18;
const CONTENT_ALPHA_MIN = 10;

function analyzeAndTrim(image) {
  const W = image.naturalWidth;
  const H = image.naturalHeight;
  if (!W || !H) return null;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);

  let data;
  try {
    data = ctx.getImageData(0, 0, W, H).data;
  } catch {
    // Canvas bị "tainted" do ảnh cross-origin không cho phép CORS
    return null;
  }

  const px = (x, y) => {
    const i = (y * W + x) * 4;
    return [data[i], data[i + 1], data[i + 2], data[i + 3]];
  };

  const corners = [px(0, 0), px(W - 1, 0), px(0, H - 1), px(W - 1, H - 1)];
  const bg = [0, 1, 2].map((c) => corners.reduce((s, p) => s + p[c], 0) / 4);
  const hasAlpha = corners.some((p) => p[3] < 250);

  const isBackground = (x, y) => {
    const [r, g, b, a] = px(x, y);
    if (hasAlpha && a < CONTENT_ALPHA_MIN) return true;
    const dist = Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]);
    return dist < BG_CHANNEL_TOLERANCE * 3;
  };

  // Quét với bước nhảy để tránh duyệt từng pixel trên ảnh lớn
  const step = Math.max(1, Math.round(Math.max(W, H) / 300));
  let minX = W, minY = H, maxX = 0, maxY = 0, found = false;

  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (!isBackground(x, y)) {
        found = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!found) return null;

  const marginX = Math.round((maxX - minX) * 0.08) + step;
  const marginY = Math.round((maxY - minY) * 0.08) + step;
  minX = Math.max(0, minX - marginX);
  minY = Math.max(0, minY - marginY);
  maxX = Math.min(W, maxX + marginX);
  maxY = Math.min(H, maxY + marginY);

  const boxW = maxX - minX;
  const boxH = maxY - minY;

  // Ảnh đã khít sẵn (gần như không có viền thừa) thì khỏi cần xử lý
  if (boxW > W * 0.94 && boxH > H * 0.94) return null;

  const out = document.createElement('canvas');
  out.width = boxW;
  out.height = boxH;
  out.getContext('2d').drawImage(image, minX, minY, boxW, boxH, 0, 0, boxW, boxH);

  try {
    return out.toDataURL('image/png');
  } catch {
    return null;
  }
}

// Tự động canh giữa + cắt viền trắng/nền thừa quanh sản phẩm trong ảnh,
// giúp các ảnh có tỷ lệ khung/khoảng trắng gốc khác nhau hiển thị đồng đều
// khi đặt trong cùng một khung object-contain. Không bao giờ làm mất nội
// dung ảnh: nếu phân tích thất bại (CORS, lỗi tải...) sẽ giữ nguyên ảnh gốc.
export default function useAutoTrimmedImage(originalSrc, elementRef) {
  const [src, setSrc] = useState(originalSrc);

  useEffect(() => {
    setSrc(originalSrc);
  }, [originalSrc]);

  useEffect(() => {
    if (!originalSrc) return undefined;

    const cached = trimCache.get(originalSrc);
    if (cached !== undefined) {
      if (cached) setSrc(cached);
      return undefined;
    }

    const el = elementRef?.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    let cancelled = false;

    const run = () => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        const trimmed = analyzeAndTrim(img);
        trimCache.set(originalSrc, trimmed || null);
        if (trimmed) setSrc(trimmed);
      };
      img.onerror = () => {
        trimCache.set(originalSrc, null);
      };
      // Đi qua proxy same-origin để canvas luôn đọc được pixel — nhiều CDN
      // ảnh sản phẩm bên ngoài (Amazon, BestBuy...) không bật CORS, khiến
      // phân tích trực tiếp bị "tainted canvas" và âm thầm bỏ qua.
      img.src = `/api/img-proxy?url=${encodeURIComponent(originalSrc)}`;
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { rootMargin: '400px' }
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [originalSrc, elementRef]);

  return src;
}
