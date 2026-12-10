// Sửa 6 sản phẩm có ảnh chính bị chết (zdnet 404, bhphotovideo 403):
// lấy ảnh của sản phẩm cùng model đang hoạt động, upload lên Supabase
// Storage (bucket "products") rồi cập nhật products.image_main.
//
//   node --env-file=.env.local scripts/fix-dead-images.mjs           (chạy thử)
//   node --env-file=.env.local scripts/fix-dead-images.mjs --apply   (chạy thật)

import { createClient } from '@supabase/supabase-js';

const APPLY = process.argv.includes('--apply');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// sản phẩm lỗi -> sản phẩm cùng model có ảnh tốt
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean).map(Number);
const ALL_FIXES = [
  { id: 93, from: 9 },  // Huawei MateBook D16 (2)
  { id: 95, from: 9 },  // Huawei MateBook D16 (3)
  { id: 88, from: 34 }, // Huawei MateBook X Pro (2)
  { id: 91, from: 98 }, // Apple MacBook Pro 14 M3
  { id: 39, from: 29 }, // Fujitsu LifeBook A3 (2)
  { id: 6, from: 16 },  // Vaio VAIO SX14
];
// --only=91,6 để chạy lại riêng vài sản phẩm
const FIXES = ONLY.length ? ALL_FIXES.filter((f) => ONLY.includes(f.id)) : ALL_FIXES;

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const uploaded = new Map(); // URL nguồn -> URL Supabase (không upload trùng)

async function toStorage(src) {
  if (uploaded.has(src)) return uploaded.get(src);
  const res = await fetch(src, {
    signal: AbortSignal.timeout(20000),
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36' },
  });
  if (!res.ok) throw new Error(`tải ảnh lỗi HTTP ${res.status}`);
  const type = (res.headers.get('content-type') || '').split(';')[0];
  if (!EXT[type]) throw new Error(`không phải ảnh: ${type}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const fileName = `laptop-${Date.now()}-${uploaded.size}.${EXT[type]}`;
  if (!APPLY) { uploaded.set(src, `(dry-run) ${fileName}, ${buf.length} bytes`); return uploaded.get(src); }
  const { error } = await supabase.storage.from('products').upload(fileName, buf, { contentType: type });
  if (error) throw new Error('upload lỗi: ' + error.message);
  const url = supabase.storage.from('products').getPublicUrl(fileName).data.publicUrl;
  uploaded.set(src, url);
  return url;
}

const ids = [...new Set(FIXES.flatMap((f) => [f.id, f.from]))];
const { data, error } = await supabase.from('products').select('id, name, image_main').in('id', ids);
if (error) { console.error(error.message); process.exit(1); }
const byId = Object.fromEntries(data.map((p) => [p.id, p]));

let failed = 0;
for (const f of FIXES) {
  const target = byId[f.id], source = byId[f.from];
  try {
    if (!target || !source) throw new Error('không tìm thấy sản phẩm');
    const newUrl = await toStorage(source.image_main);
    if (APPLY) {
      const { error: e } = await supabase.from('products').update({ image_main: newUrl }).eq('id', f.id);
      if (e) throw new Error(e.message);
    }
    console.log(`OK   #${f.id} ${target.name}  <- ảnh của #${f.from}\n     ${newUrl}`);
  } catch (err) {
    failed++;
    console.log(`LỖI  #${f.id} ${target?.name}: ${err.message}`);
  }
}
console.log(APPLY ? `\nXong, lỗi: ${failed}` : '\nChạy thử xong. Thêm --apply để chạy thật.');
process.exit(failed ? 1 : 0);
