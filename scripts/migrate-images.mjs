// Chuyển ảnh sản phẩm đang hotlink từ web ngoài (Amazon, BestBuy...) về
// Supabase Storage (bucket "products"), rồi cập nhật URL trong database.
// Áp dụng cho products.image_main và product_images.image_url.
//
// Chạy thử (KHÔNG thay đổi gì, chỉ báo cáo):
//   node --env-file=.env.local scripts/migrate-images.mjs
// Chạy thật:
//   node --env-file=.env.local scripts/migrate-images.mjs --apply
//
// Cần NEXT_PUBLIC_SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY trong .env.local.
// Ảnh nào không tải được (link chết 404/403) sẽ được giữ nguyên và liệt kê
// ở cuối để thay thủ công trong trang Admin.

import { createClient } from '@supabase/supabase-js';

const APPLY = process.argv.includes('--apply');
const BUCKET = 'products';
const MAX_BYTES = 8 * 1024 * 1024;
const CONCURRENCY = 5;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY. Chạy với --env-file=.env.local');
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const ownHost = new URL(url).host;

const EXT_BY_TYPE = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };

function isExternal(u) {
  if (!u || !/^https?:\/\//i.test(u)) return false;
  try { return new URL(u).host !== ownHost; } catch { return false; }
}

function guessType(u, headerType) {
  const t = (headerType || '').split(';')[0].trim().toLowerCase();
  if (EXT_BY_TYPE[t]) return t;
  const ext = new URL(u).pathname.split('.').pop().toLowerCase();
  return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' }[ext] || null;
}

// Tải 1 ảnh, upload lên Storage, trả về public URL mới (hoặc ném lỗi).
async function migrateOne(src, idx) {
  const res = await fetch(src, {
    redirect: 'follow',
    signal: AbortSignal.timeout(20000),
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
      Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = guessType(src, res.headers.get('content-type'));
  if (!type) throw new Error(`không phải ảnh (${res.headers.get('content-type')})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500) throw new Error('ảnh quá nhỏ/rỗng');
  if (buf.length > MAX_BYTES) throw new Error('ảnh quá lớn');

  const fileName = `laptop-${Date.now()}-${idx}.${EXT_BY_TYPE[type]}`;
  if (!APPLY) return `(dry-run) ${fileName}`;

  const { error } = await supabase.storage.from(BUCKET).upload(fileName, buf, { contentType: type });
  if (error) throw new Error('upload lỗi: ' + error.message);
  return supabase.storage.from(BUCKET).getPublicUrl(fileName).data.publicUrl;
}

async function main() {
  console.log(APPLY ? '== CHẠY THẬT (--apply) ==' : '== CHẠY THỬ (không thay đổi gì) ==');

  const { data: products, error: e1 } = await supabase.from('products').select('id, name, image_main');
  if (e1) throw e1;
  const { data: gallery, error: e2 } = await supabase.from('product_images').select('id, product_id, image_url');
  if (e2) throw e2;

  // Gom URL trùng: mỗi URL chỉ tải/upload 1 lần
  const uses = new Map(); // url -> [{table, id, label}]
  for (const p of products) {
    if (isExternal(p.image_main)) {
      if (!uses.has(p.image_main)) uses.set(p.image_main, []);
      uses.get(p.image_main).push({ table: 'products', column: 'image_main', id: p.id, label: `#${p.id} ${p.name}` });
    }
  }
  for (const g of gallery) {
    if (isExternal(g.image_url)) {
      if (!uses.has(g.image_url)) uses.set(g.image_url, []);
      uses.get(g.image_url).push({ table: 'product_images', column: 'image_url', id: g.id, label: `gallery #${g.id} (sp #${g.product_id})` });
    }
  }

  const urls = [...uses.keys()];
  console.log(`Sản phẩm: ${products.length}, ảnh gallery: ${gallery.length}, URL ngoài cần chuyển: ${urls.length}\n`);

  const failed = [];
  let ok = 0;
  let next = 0;
  async function worker() {
    while (next < urls.length) {
      const i = next++;
      const src = urls[i];
      try {
        const newUrl = await migrateOne(src, i);
        if (APPLY) {
          for (const u of uses.get(src)) {
            const { error } = await supabase.from(u.table).update({ [u.column]: newUrl }).eq('id', u.id);
            if (error) throw new Error(`cập nhật ${u.label} lỗi: ${error.message}`);
          }
        }
        ok++;
        console.log(`OK   ${uses.get(src).map((u) => u.label).join(', ')}`);
      } catch (err) {
        failed.push({ src, err: err.message, refs: uses.get(src) });
        console.log(`LỖI  ${uses.get(src).map((u) => u.label).join(', ')} -> ${err.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  console.log(`\nThành công: ${ok}/${urls.length}`);
  if (failed.length) {
    console.log(`\nKhông tải được ${failed.length} ảnh (link chết) — cần tải ảnh mới trong trang Admin:`);
    for (const f of failed) console.log(`- ${f.refs.map((r) => r.label).join(', ')}  [${f.err}]\n    ${f.src}`);
  }
  if (!APPLY) console.log('\nĐây là chạy thử. Thêm --apply để chuyển thật.');
}

main().catch((err) => {
  console.error('Lỗi:', err.message || err);
  process.exit(1);
});
