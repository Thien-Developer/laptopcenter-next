'use client';
import { useEffect, useState } from 'react';
import { BarChart3, Trophy, Loader2 } from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';

const formatShortVND = (value) => {
  if (value >= 1000000000) return `${(value / 1000000000).toFixed(1)}B`;
  if (value >= 1000000) return `${(value / 1000000).toFixed(0)}tr`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
  return String(value);
};

const formatLabel = (granularity, date) => {
  if (granularity === 'day') return new Date(date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  if (granularity === 'month') {
    const [y, m] = date.split('-');
    return `${m}/${y}`;
  }
  return date;
};

const RevenueTooltip = ({ active, payload, label, granularity }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs">
      <p className="font-bold text-slate-300 mb-1">{formatLabel(granularity, label)}</p>
      <p className="font-black text-brand-400">{Number(payload[0].value).toLocaleString()}₫</p>
    </div>
  );
};

export default function AdminStatsPage() {
  const [granularity, setGranularity] = useState('day');
  const [data, setData] = useState({ revenueByDay: [], topProducts: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/analytics?granularity=${granularity}&topLimit=10`)
      .then((r) => r.json())
      .then((d) => setData({ revenueByDay: d.revenueByDay || [], topProducts: d.topProducts || [] }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [granularity]);

  const maxQuantity = Math.max(1, ...data.topProducts.map((p) => p.totalQuantity));

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
            <BarChart3 size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Thống kê</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Doanh thu & bán chạy</p>
          </div>
        </div>
        <div className="flex bg-white border border-slate-100 rounded-2xl p-1.5 shadow-sm">
          {[
            { key: 'day', label: 'Theo ngày' },
            { key: 'month', label: 'Theo tháng' },
            { key: 'year', label: 'Theo năm' },
          ].map((opt) => (
            <button
              key={opt.key}
              onClick={() => setGranularity(opt.key)}
              className={`px-5 py-2.5 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all ${
                granularity === opt.key ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-gray-100 shadow-sm p-6">
          <h3 className="text-xs font-black tracking-widest uppercase text-gray-400 mb-6">Doanh thu</h3>
          {loading ? (
            <div className="h-[300px] flex items-center justify-center text-gray-300 text-xs font-bold uppercase"><Loader2 className="animate-spin" /></div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data.revenueByDay} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0000ff" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0000ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => formatLabel(granularity, d)}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatShortVND}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip content={<RevenueTooltip granularity={granularity} />} />
                <Area type="monotone" dataKey="revenue" stroke="#0000ff" strokeWidth={2.5} fill="url(#revenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6">
          <h3 className="text-xs font-black tracking-widest uppercase text-gray-400 mb-6 flex items-center gap-2">
            <Trophy size={14} className="text-amber-500" /> Top 10 bán chạy
          </h3>
          {loading ? (
            <div className="h-[260px] flex items-center justify-center text-gray-300 text-xs font-bold uppercase"><Loader2 className="animate-spin" /></div>
          ) : data.topProducts.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center text-gray-300 text-xs font-bold uppercase text-center px-4">Chưa có dữ liệu bán hàng</div>
          ) : (
            <div className="space-y-4">
              {data.topProducts.map((p, i) => (
                <div key={p.product_id || i} className="flex items-center gap-3">
                  <span className="w-5 text-center text-xs font-black text-slate-300">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate">{p.product_name}</p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full transition-all"
                        style={{ width: `${(p.totalQuantity / maxQuantity) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 shrink-0">{p.totalQuantity} máy</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
