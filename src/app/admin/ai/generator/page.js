'use client';
import { useState, useRef } from 'react';
import { Sparkles, ScanEye, Search, Eraser, Loader2, Copy, Check } from 'lucide-react';

const BRANDS = ['Apple', 'Asus', 'Dell', 'HP', 'Lenovo', 'MSI', 'Acer', 'Gigabyte', 'Surface', 'LG'];
const CATEGORIES = ['Laptop Gaming', 'Laptop Văn Phòng', 'Laptop Đồ họa', 'Workstation', 'Ultrabook', 'MacBook'];

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-500 rounded-lg font-black text-[10px] uppercase hover:bg-slate-200 transition-all"
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Đã chép' : 'Chép'}
    </button>
  );
}

export default function AdminAiGeneratorPage() {
  const [form, setForm] = useState({ name: '', brand: '', category_name: '', cpu: '', ram: '', storage: '' });
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [reading, setReading] = useState(false);
  const [imageResult, setImageResult] = useState(null);
  const imgInputRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [bgFile, setBgFile] = useState(null);
  const [removingBg, setRemovingBg] = useState(false);
  const [bgResult, setBgResult] = useState(null);
  const [bgError, setBgError] = useState('');
  const bgInputRef = useRef(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setResult(null);
    try {
      const res = await fetch('/api/admin/ai/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi tạo nội dung');
      setResult(data);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleReadImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setReading(true);
    setImageResult(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/ai/extract-from-image', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi đọc ảnh');
      setImageResult(data);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setReading(false);
    }
  };

  const handleSearchImage = async (e) => {
    e.preventDefault();
    setSearching(true);
    setSearchError('');
    try {
      const res = await fetch('/api/admin/ai/search-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi tìm ảnh');
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleRemoveBg = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBgFile(file);
    setRemovingBg(true);
    setBgResult(null);
    setBgError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/ai/remove-bg', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi xoá nền');
      setBgResult(data.imageDataUrl);
    } catch (err) {
      setBgError(err.message);
    } finally {
      setRemovingBg(false);
      if (bgInputRef.current) bgInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center gap-4">
        <div className="w-14 h-14 bg-purple-600 rounded-[22px] flex items-center justify-center text-white shadow-xl">
          <Sparkles size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">AI Generator</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Tạo nội dung sản phẩm bằng AI</p>
        </div>
      </header>

      {/* 1. TÊN + MÔ TẢ */}
      <section className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 space-y-6">
        <h4 className="font-black text-slate-800 uppercase text-sm flex items-center gap-2"><Sparkles size={16} className="text-purple-600" /> Gợi ý tên & mô tả sản phẩm</h4>
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Tên sản phẩm (để trống để AI gợi ý)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}>
            <option value="">Chọn thương hiệu</option>
            {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <select className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" value={form.category_name} onChange={(e) => setForm({ ...form, category_name: e.target.value })}>
            <option value="">Chọn danh mục</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="CPU" value={form.cpu} onChange={(e) => setForm({ ...form, cpu: e.target.value })} />
          <input className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="RAM" value={form.ram} onChange={(e) => setForm({ ...form, ram: e.target.value })} />
          <input className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Ổ cứng" value={form.storage} onChange={(e) => setForm({ ...form, storage: e.target.value })} />
          <button type="submit" disabled={generating} className="md:col-span-3 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-purple-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
            {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            Tạo nội dung
          </button>
        </form>

        {result && (
          <div className="space-y-4 pt-4 border-t border-slate-100">
            {result.suggested_name && (
              <div className="bg-purple-50 p-4 rounded-2xl flex items-center justify-between">
                <div><p className="text-[10px] font-black text-purple-400 uppercase mb-1">Tên gợi ý</p><p className="font-black text-slate-800">{result.suggested_name}</p></div>
                <CopyButton text={result.suggested_name} />
              </div>
            )}
            <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between gap-4">
              <div className="min-w-0"><p className="text-[10px] font-black text-slate-400 uppercase mb-1">Mô tả ngắn</p><p className="text-sm font-bold text-slate-700">{result.short_description}</p></div>
              <CopyButton text={result.short_description} />
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl">
              <div className="flex items-center justify-between mb-2"><p className="text-[10px] font-black text-slate-400 uppercase">Mô tả chi tiết</p><CopyButton text={result.description} /></div>
              <p className="text-sm text-slate-600 whitespace-pre-line">{result.description}</p>
            </div>
          </div>
        )}
      </section>

      {/* 2. ĐỌC ẢNH */}
      <section className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 space-y-4">
        <h4 className="font-black text-slate-800 uppercase text-sm flex items-center gap-2"><ScanEye size={16} className="text-purple-600" /> Đọc thông tin từ ảnh</h4>
        <button type="button" onClick={() => !reading && imgInputRef.current.click()} disabled={reading} className="flex items-center gap-2 px-5 py-3 bg-purple-50 text-purple-700 rounded-2xl font-black text-xs uppercase hover:bg-purple-100 transition-all disabled:opacity-50">
          {reading ? <Loader2 size={16} className="animate-spin" /> : <ScanEye size={16} />}
          {reading ? 'AI đang đọc...' : 'Chọn ảnh để AI đọc'}
        </button>
        <input type="file" ref={imgInputRef} onChange={handleReadImage} className="hidden" accept="image/jpeg,image/png,image/webp" />
        {imageResult && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            {['name', 'brand', 'cpu', 'ram'].map((k) => imageResult[k] && (
              <div key={k} className="bg-slate-50 p-3 rounded-xl"><p className="text-[9px] font-black text-slate-400 uppercase">{k}</p><p className="text-xs font-bold text-slate-700">{imageResult[k]}</p></div>
            ))}
            {imageResult.description && <p className="col-span-full text-xs text-slate-500 italic">{imageResult.description}</p>}
          </div>
        )}
      </section>

      {/* 3. TÌM ẢNH */}
      <section className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 space-y-4">
        <h4 className="font-black text-slate-800 uppercase text-sm flex items-center gap-2"><Search size={16} className="text-purple-600" /> Tìm ảnh sản phẩm trên web</h4>
        <form onSubmit={handleSearchImage} className="flex gap-3">
          <input className="flex-1 bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="vd: Asus ROG Strix G16 2024" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          <button type="submit" disabled={searching} className="px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase hover:bg-purple-600 transition-all disabled:opacity-50">
            {searching ? <Loader2 size={16} className="animate-spin" /> : 'Tìm'}
          </button>
        </form>
        {searchError && <p className="text-xs text-amber-600 font-bold bg-amber-50 p-3 rounded-xl">{searchError}</p>}
      </section>

      {/* 4. XOÁ NỀN */}
      <section className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 space-y-4">
        <h4 className="font-black text-slate-800 uppercase text-sm flex items-center gap-2"><Eraser size={16} className="text-purple-600" /> Xoá nền ảnh sản phẩm</h4>
        <button type="button" onClick={() => !removingBg && bgInputRef.current.click()} disabled={removingBg} className="flex items-center gap-2 px-5 py-3 bg-purple-50 text-purple-700 rounded-2xl font-black text-xs uppercase hover:bg-purple-100 transition-all disabled:opacity-50">
          {removingBg ? <Loader2 size={16} className="animate-spin" /> : <Eraser size={16} />}
          {removingBg ? 'Đang xử lý...' : 'Chọn ảnh để xoá nền'}
        </button>
        <input type="file" ref={bgInputRef} onChange={handleRemoveBg} className="hidden" accept="image/jpeg,image/png,image/webp" />
        {bgError && <p className="text-xs text-amber-600 font-bold bg-amber-50 p-3 rounded-xl">{bgError}</p>}
        {bgResult && <img src={bgResult} alt="Đã xoá nền" className="w-40 h-40 object-contain bg-slate-50 rounded-2xl border border-slate-100 p-2" />}
      </section>
    </div>
  );
}
