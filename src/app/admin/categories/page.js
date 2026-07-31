'use client';
import { useEffect, useState } from 'react';
import { Tags, Plus, Edit, Trash2, X, Loader2, Save } from 'lucide-react';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // { id, name } | 'new'
  const [nameInput, setNameInput] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    fetch('/api/admin/categories')
      .then((r) => r.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing('new'); setNameInput(''); };
  const openEdit = (cat) => { setEditing(cat); setNameInput(cat.name); };
  const closeModal = () => { setEditing(null); setNameInput(''); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setSaving(true);
    try {
      const isNew = editing === 'new';
      const url = isNew ? '/api/admin/categories' : `/api/admin/categories/${editing.id}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nameInput.trim() }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi lưu danh mục');
      closeModal();
      load();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xoá danh mục này? Sản phẩm đang dùng tên danh mục này sẽ không tự đổi.')) return;
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi xoá danh mục');
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
            <Tags size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Danh mục</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Category Management</p>
          </div>
        </div>
        <button onClick={openCreate} className="bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-brand-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest">
          <Plus size={18} /> Thêm danh mục
        </button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[40vh]">
          <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
        </div>
      ) : (
        <div className="bg-white rounded-[35px] border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-50 bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Tên danh mục</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {categories.length > 0 ? categories.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-all">
                  <td className="px-8 py-5 font-black text-slate-800 text-sm">{c.name}</td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(c)} className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Edit size={16} /></button>
                      <button onClick={() => handleDelete(c.id)} className="p-2.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="2" className="py-20 text-center text-slate-300 font-bold text-sm uppercase tracking-widest italic">
                    Chưa có danh mục nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl relative">
            <button onClick={closeModal} className="absolute right-6 top-6 text-slate-300 hover:text-brand-600"><X size={24} /></button>
            <h4 className="text-xl font-black uppercase text-slate-800 mb-6">{editing === 'new' ? 'Thêm danh mục' : 'Sửa danh mục'}</h4>
            <form onSubmit={handleSave} className="space-y-4">
              <input
                autoFocus
                className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm"
                placeholder="Tên danh mục, vd: Laptop Gaming"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
              <button type="submit" disabled={saving} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-brand-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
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
