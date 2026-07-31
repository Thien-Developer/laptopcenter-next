'use client';
import { useState } from 'react';
import { FileBarChart, Loader2, Sparkles } from 'lucide-react';

export default function AdminAiReportPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/ai/report', { method: 'POST' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tạo báo cáo');
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-purple-600 rounded-[22px] flex items-center justify-center text-white shadow-xl">
            <FileBarChart size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">AI Report</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Phân tích sản phẩm & đề xuất giá</p>
          </div>
        </div>
        <button onClick={handleGenerate} disabled={loading} className="bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-purple-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest disabled:opacity-50">
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          Tạo báo cáo
        </button>
      </header>

      {error && <p className="text-sm text-brand-600 font-bold bg-brand-50 p-4 rounded-2xl">{error}</p>}

      {!data && !loading && !error && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-16 text-center">
          <p className="text-slate-300 font-bold uppercase text-sm tracking-widest">Bấm &quot;Tạo báo cáo&quot; để AI phân tích dữ liệu bán hàng hiện tại</p>
        </div>
      )}

      {data && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8">
          <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{data.report}</p>
        </div>
      )}
    </div>
  );
}
