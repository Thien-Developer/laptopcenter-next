'use client';
import { useEffect, useState } from 'react';
import { UserCog, Plus, X, Loader2, Save, Lock, Unlock, KeyRound } from 'lucide-react';
import { ROLES, ROLE_LABELS } from '@/lib/roles';

const emptyForm = { name: '', email: '', phone: '', password: '', role: ROLES.STAFF };

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [resettingId, setResettingId] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const load = () => {
    setLoading(true);
    fetch('/api/admin/staff')
      .then((r) => r.json())
      .then((data) => setStaff(Array.isArray(data) ? data : []))
      .catch(() => setStaff([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tạo tài khoản');
      setIsCreating(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member) => {
    setTogglingId(member.id);
    try {
      const res = await fetch(`/api/admin/staff/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !member.is_active }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi cập nhật');
      setStaff((prev) => prev.map((s) => (s.id === member.id ? result : s)));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/staff/${resettingId}/reset-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi đặt lại mật khẩu');
      alert('Đã đặt lại mật khẩu thành công.');
      setResettingId(null);
      setNewPassword('');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
            <UserCog size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Nhân sự</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Manager & Staff</p>
          </div>
        </div>
        <button onClick={() => setIsCreating(true)} className="bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-brand-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest">
          <Plus size={18} /> Thêm nhân sự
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
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Nhân sự</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Vai trò</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-center">Trạng thái</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {staff.length > 0 ? staff.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50 transition-all">
                  <td className="px-8 py-5">
                    <p className="font-black text-slate-800 text-sm">{s.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold">{s.email}</p>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${Number(s.role) === ROLES.MANAGER ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                      {ROLE_LABELS[Number(s.role)]}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <button
                      onClick={() => handleToggleActive(s)}
                      disabled={togglingId === s.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all disabled:opacity-50 ${
                        s.is_active !== false ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
                      }`}
                    >
                      {s.is_active !== false ? <Unlock size={12} /> : <Lock size={12} />}
                      {s.is_active !== false ? 'Hoạt động' : 'Đã khoá'}
                    </button>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button onClick={() => { setResettingId(s.id); setNewPassword(''); }} className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-slate-200 transition-all">
                      <KeyRound size={14} /> Reset mật khẩu
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="py-20 text-center text-slate-300 font-bold text-sm uppercase tracking-widest italic">
                    Chưa có Manager/Staff nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {isCreating && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl relative">
            <button onClick={() => setIsCreating(false)} className="absolute right-6 top-6 text-slate-300 hover:text-brand-600"><X size={24} /></button>
            <h4 className="text-xl font-black uppercase text-slate-800 mb-6">Thêm nhân sự</h4>
            <form onSubmit={handleCreate} className="space-y-4">
              <input className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm" placeholder="Họ tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <input type="email" className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              <input className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm" placeholder="Số điện thoại (tuỳ chọn)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input type="password" className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm" placeholder="Mật khẩu (tối thiểu 6 ký tự)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <select className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" value={form.role} onChange={(e) => setForm({ ...form, role: Number(e.target.value) })}>
                <option value={ROLES.MANAGER}>Manager</option>
                <option value={ROLES.STAFF}>Staff</option>
              </select>
              <button type="submit" disabled={saving} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-brand-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Lưu
              </button>
            </form>
          </div>
        </div>
      )}

      {resettingId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl relative">
            <button onClick={() => setResettingId(null)} className="absolute right-6 top-6 text-slate-300 hover:text-brand-600"><X size={24} /></button>
            <h4 className="text-xl font-black uppercase text-slate-800 mb-6">Đặt lại mật khẩu</h4>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <input
                type="password"
                autoFocus
                className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm"
                placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button type="submit" disabled={saving} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-brand-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Đặt lại mật khẩu
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
