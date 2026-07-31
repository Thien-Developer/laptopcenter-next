'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

// Trang trung gian sau khi đăng nhập Google (redirect full-page nên
// không thể trả JSON trực tiếp như /api/login) — tự lấy hồ sơ hiện tại
// rồi đồng bộ localStorage giống luồng đăng nhập thường, để Header cập
// nhật đúng trạng thái đã đăng nhập.
export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/users/me')
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || 'Đăng nhập thất bại');

        localStorage.setItem('userId', data.id);
        localStorage.setItem('user', JSON.stringify(data));
        window.dispatchEvent(new Event('storage'));

        router.push('/');
        router.refresh();
      })
      .catch((err) => setError(err.message));
  }, [router]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      {error ? (
        <>
          <p className="text-brand-600 font-bold">{error}</p>
          <a href="/login" className="text-sm font-bold text-brand-600 underline">Quay lại đăng nhập</a>
        </>
      ) : (
        <>
          <Loader2 size={40} className="animate-spin text-brand-600" />
          <p className="text-gray-400 font-medium">Đang hoàn tất đăng nhập...</p>
        </>
      )}
    </div>
  );
}
