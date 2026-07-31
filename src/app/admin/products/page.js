'use client';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import ProductManager from '../components/ProductManager';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        <p className="text-gray-400 font-medium">Đang tải sản phẩm...</p>
      </div>
    );
  }

  return <ProductManager products={products} />;
}
