import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import ProductDetailClient from '@/components/ProductDetailClient';

const STORAGE_BASE_URL = "https://atwhdsrkopcymxltyqjy.supabase.co/storage/v1/object/public/products/";

function withDisplayImage(row) {
  const display_image = row.image_main
    ? (row.image_main.startsWith('http') ? row.image_main : `${STORAGE_BASE_URL}${row.image_main}`)
    : "https://placehold.co/600x400?text=No+Image";
  return { ...row, display_image };
}

async function getProduct(id) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) return null;

  const { data: galleryRows } = await supabase
    .from('product_images')
    .select('image_url')
    .eq('product_id', id)
    .order('sort_order', { ascending: true });

  return { ...withDisplayImage(data), gallery: (galleryRows || []).map((r) => r.image_url) };
}

async function getRelatedProducts(product) {
  const RELATED_LIMIT = 6;
  const COLUMNS = 'id, name, brand, category_name, price, old_price, image_main, cpu, ram, storage';

  const [byCategory, byBrand] = await Promise.all([
    supabase.from('products').select(COLUMNS).eq('category_name', product.category_name).neq('id', product.id).limit(RELATED_LIMIT),
    supabase.from('products').select(COLUMNS).eq('brand', product.brand).neq('id', product.id).limit(RELATED_LIMIT),
  ]);

  const merged = [...(byCategory.data || []), ...(byBrand.data || [])];
  const deduped = Array.from(new Map(merged.map((p) => [p.id, p])).values());

  return deduped.slice(0, RELATED_LIMIT).map(withDisplayImage);
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return { title: "Sản phẩm không tồn tại — LaptopCenter" };
  }

  const title = `${product.name} — ${product.brand || 'LaptopCenter'}`;
  const specs = [product.cpu, product.ram, product.storage].filter(Boolean).join(' · ');
  const price = Number(product.price || 0).toLocaleString('vi-VN');
  const description = product.short_description?.trim()
    || `${product.name}${specs ? ` — ${specs}` : ''}. Giá ${price}₫ tại LaptopCenter, hàng chính hãng, bảo hành ${product.warranty_months || 12} tháng.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.display_image ? [{ url: product.display_image }] : [],
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product);

  return <ProductDetailClient product={product} relatedProducts={relatedProducts} />;
}
