'use client';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import UserManager from '../components/UserManager';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/users')
      .then((r) => r.json())
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        <p className="text-gray-400 font-medium">Đang tải...</p>
      </div>
    );
  }

  return <UserManager users={users} />;
}
