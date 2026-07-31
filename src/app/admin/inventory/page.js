'use client';
import { useEffect, useState } from 'react';
import { Boxes, Loader2, X, Save, ArrowUpCircle, ArrowDownCircle, History } from 'lucide-react';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adjusting, setAdjusting] = useState(null); // product
  const [deltaInput, setDeltaInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    fetch('/api/admin/inventory')
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
        setTransactions(data.transactions || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openAdjust = (product) => {
    setAdjusting(product);
    setDeltaInput('');
    setReasonInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const deltaNum = parseInt(deltaInput);
    if (!Number.isFinite(deltaNum) || deltaNum === 0) {
      alert('Vui lòng nhập số lượng điều chỉnh (số dương = nhập thêm, số âm = giảm).');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/inventory/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: adjusting.id, delta: deltaNum, reason: reasonInput }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi điều chỉnh tồn kho');
      setAdjusting(null);
      load();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const productMap = new Map(products.map((p) => [p.id, p]));

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center gap-4">
        <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
          <Boxes size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Tồn kho</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Inventory Management</p>
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[40vh]">
          <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[35px] border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Sản phẩm</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-center">Tồn kho</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-all">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-50 rounded-xl p-1.5 border border-slate-100 shrink-0">
                          <img src={p.image_main} alt="" className="w-full h-full object-contain" />
                        </div>
                        <p className="font-black text-slate-800 text-sm line-clamp-1">{p.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-black ${p.stock_quantity > 5 ? 'bg-green-50 text-green-600' : p.stock_quantity > 0 ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-600'}`}>
                        {p.stock_quantity} máy
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openAdjust(p)} className="px-4 py-2 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-brand-600 transition-all">
                        Điều chỉnh
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-[35px] border border-slate-100 shadow-sm p-6">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2 mb-4">
              <History size={14} /> Lịch sử gần đây
            </p>
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {transactions.length > 0 ? transactions.map((tx) => (
                <div key={tx.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                  {tx.delta > 0 ? <ArrowUpCircle size={18} className="text-green-500 shrink-0" /> : <ArrowDownCircle size={18} className="text-brand-500 shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-slate-700 truncate">{productMap.get(tx.product_id)?.name || `SP #${tx.product_id}`}</p>
                    <p className="text-[10px] text-slate-400 font-bold">{tx.reason || 'Không ghi lý do'} • {new Date(tx.created_at).toLocaleString('vi-VN')}</p>
                  </div>
                  <span className={`text-xs font-black ${tx.delta > 0 ? 'text-green-600' : 'text-brand-600'}`}>{tx.delta > 0 ? '+' : ''}{tx.delta}</span>
                </div>
              )) : (
                <p className="text-center text-slate-300 font-bold text-xs uppercase tracking-widest py-10">Chưa có lịch sử</p>
              )}
            </div>
          </div>
        </div>
      )}

      {adjusting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl relative">
            <button onClick={() => setAdjusting(null)} className="absolute right-6 top-6 text-slate-300 hover:text-brand-600"><X size={24} /></button>
            <h4 className="text-xl font-black uppercase text-slate-800 mb-1">Điều chỉnh tồn kho</h4>
            <p className="text-slate-400 text-sm font-bold mb-6">{adjusting.name} — hiện có {adjusting.stock_quantity} máy</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Số lượng (dương = nhập thêm, âm = giảm)</label>
                <input
                  type="number"
                  autoFocus
                  className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm"
                  placeholder="vd: 10 hoặc -2"
                  value={deltaInput}
                  onChange={(e) => setDeltaInput(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Lý do</label>
                <input
                  className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm"
                  placeholder="vd: Nhập hàng từ NPP, Kiểm kê thiếu..."
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                />
              </div>
              <button type="submit" disabled={saving} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-brand-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Lưu điều chỉnh
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
