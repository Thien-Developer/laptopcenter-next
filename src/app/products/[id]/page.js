import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import ProductDetailClient from '@/components/ProductDetailClient';

const STORAGE_BASE_URL = "https://atwhdsrkopcymxltyqjy.supabase.co/storage/v1/object/public/products/";

async function getProduct(id) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) return null;

  const display_image = data.image_main
    ? (data.image_main.startsWith('http') ? data.image_main : `${STORAGE_BASE_URL}${data.image_main}`)
    : "https://placehold.co/600x400?text=No+Image";

  return { ...data, display_image };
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
  const description = product.description?.trim()
    ? product.description.trim().slice(0, 160)
    : `${product.name}${specs ? ` — ${specs}` : ''}. Giá ${price}₫ tại LaptopCenter, hàng chính hãng, bảo hành 24 tháng.`;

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

  return <ProductDetailClient product={product} />;
}
