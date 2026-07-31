'use client';
import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Plus, X, Loader2, Save, Trash2, Edit, Power } from 'lucide-react';

const emptyForm = { image_url: '', title: '', link_url: '', sort_order: 0, active: true };

export default function AdminAssetsPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // banner | 'new'
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  const load = () => {
    setLoading(true);
    fetch('/api/admin/banners')
      .then((r) => r.json())
      .then((data) => setBanners(Array.isArray(data) ? data : []))
      .catch(() => setBanners([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing('new'); setForm(emptyForm); };
  const openEdit = (b) => { setEditing(b); setForm({ image_url: b.image_url, title: b.title || '', link_url: b.link_url || '', sort_order: b.sort_order, active: b.active }); };
  const closeModal = () => setEditing(null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tải ảnh');
      setForm((prev) => ({ ...prev, image_url: result.publicUrl }));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isNew = editing === 'new';
      const url = isNew ? '/api/admin/banners' : `/api/admin/banners/${editing.id}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi lưu banner');
      closeModal();
      load();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (b) => {
    try {
      const res = await fetch(`/api/admin/banners/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !b.active }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      load();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xoá banner này?')) return;
    try {
      const res = await fetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).message);
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
            <ImageIcon size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Banner & Ảnh</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">
              Quản lý nội bộ — chưa gắn vào trang chủ
            </p>
          </div>
        </div>
        <button onClick={openCreate} className="bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-brand-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest">
          <Plus size={18} /> Thêm banner
        </button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[40vh]">
          <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {banners.length > 0 ? banners.map((b) => (
            <div key={b.id} className="bg-white rounded-[28px] border border-slate-100 shadow-sm overflow-hidden">
              <div className="aspect-video bg-slate-50 relative">
                <img src={b.image_url} alt={b.title || ''} className="w-full h-full object-cover" />
                {!b.active && <div className="absolute inset-0 bg-white/70 flex items-center justify-center"><span className="text-[10px] font-black uppercase text-slate-500 bg-white px-3 py-1 rounded-full shadow">Đã tắt</span></div>}
              </div>
              <div className="p-4 space-y-2">
                <p className="font-black text-slate-800 text-sm truncate">{b.title || '(Không có tiêu đề)'}</p>
                <p className="text-[10px] text-slate-400 font-bold truncate">{b.link_url || 'Không có link'}</p>
                <div className="flex items-center gap-2 pt-2">
                  <button onClick={() => handleToggleActive(b)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-black uppercase ${b.active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                    <Power size={12} /> {b.active ? 'Đang bật' : 'Đang tắt'}
                  </button>
                  <button onClick={() => openEdit(b)} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(b.id)} className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          )) : (
            <p className="col-span-full text-center text-slate-300 font-bold text-sm uppercase tracking-widest italic py-20">Chưa có banner nào</p>
          )}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute right-6 top-6 text-slate-300 hover:text-brand-600"><X size={24} /></button>
            <h4 className="text-xl font-black uppercase text-slate-800 mb-6">{editing === 'new' ? 'Thêm banner' : 'Sửa banner'}</h4>
            <form onSubmit={handleSave} className="space-y-4">
              <div onClick={() => !uploading && fileInputRef.current.click()} className="aspect-video bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 hover:border-brand-500 flex items-center justify-center cursor-pointer overflow-hidden relative transition-all">
                {form.image_url ? <img src={form.image_url} className="w-full h-full object-cover" alt="" /> : <ImageIcon className="text-slate-200" size={40} />}
                {uploading && <div className="absolute inset-0 bg-white/90 flex items-center justify-center"><Loader2 className="animate-spin text-brand-600" size={28} /></div>}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" />
              <input className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Tiêu đề (tuỳ chọn)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Link khi bấm vào (tuỳ chọn)" value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} />
              <input type="number" className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Thứ tự hiển thị" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
              <label className="flex items-center gap-2 text-sm font-bold text-slate-600">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Kích hoạt
              </label>
              <button type="submit" disabled={saving || uploading} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-brand-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Lưu
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
