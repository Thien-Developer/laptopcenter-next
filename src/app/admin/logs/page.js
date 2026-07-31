'use client';
import { useEffect, useState } from 'react';
import { History, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { ROLE_LABELS } from '@/lib/roles';

export default function AdminLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const pageSize = 30;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/logs?page=${page}&pageSize=${pageSize}`)
      .then((r) => r.json())
      .then((data) => {
        setLogs(data.logs || []);
        setTotal(data.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center gap-4">
        <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
          <History size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Audit Logs</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Lịch sử thao tác hệ thống</p>
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[40vh]">
          <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        </div>
      ) : (
        <>
          <div className="bg-white rounded-[35px] border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Thời gian</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Người thực hiện</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Hành động</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Đối tượng</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {logs.length > 0 ? logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-all">
                    <td className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-black text-slate-800">{log.actor_name || `User #${log.actor_id ?? '?'}`}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{ROLE_LABELS[log.actor_role] || ''}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-black uppercase">{log.action}</span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-500">{log.entity_type} #{log.entity_id}</td>
                    <td className="px-6 py-4 text-[10px] text-slate-400 font-mono max-w-xs truncate">{log.detail ? JSON.stringify(log.detail) : '—'}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="py-20 text-center text-slate-300 font-bold text-sm uppercase tracking-widest italic">
                      Chưa có lịch sử thao tác nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-slate-900 disabled:opacity-30 transition-all">
                <ChevronLeft size={18} />
              </button>
              <span className="text-xs font-black text-slate-500">Trang {page}/{totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-slate-900 disabled:opacity-30 transition-all">
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
