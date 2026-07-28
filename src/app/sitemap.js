import { supabase } from '@/lib/supabase';
import { SITE_URL } from '@/lib/siteConfig';

export default async function sitemap() {
  const { data: products } = await supabase
    .from('products')
    .select('id, created_at')
    .eq('status', 1);

  const staticRoutes = [
    { path: '', changeFrequency: 'daily', priority: 1 },
    { path: '/products', changeFrequency: 'daily', priority: 0.9 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  ].map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const productRoutes = (products || []).map((p) => ({
    url: `${SITE_URL}/products/${p.id}`,
    lastModified: p.created_at ? new Date(p.created_at) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes];
}
