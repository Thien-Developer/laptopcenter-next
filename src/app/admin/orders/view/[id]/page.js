'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import OrderDetail from '../../../components/OrderDetail';

export default function AdminOrderViewPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || 'Lỗi tải đơn hàng');
        setOrder(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        <p className="text-gray-400 font-medium">Đang tải đơn hàng...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <p className="text-brand-500 font-bold">{error || 'Không tìm thấy đơn hàng'}</p>
      </div>
    );
  }

  return <OrderDetail order={order} />;
}
