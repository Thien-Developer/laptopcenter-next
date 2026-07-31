'use client';
import React, { useState, useEffect } from 'react';
import { 
  UserCog, Mail, Phone, MapPin, Trash2, 
  Search, ShieldCheck, User, MoreHorizontal,
  Plus, ExternalLink
} from 'lucide-react';

const UserManager = ({ users: initialUsers = [] }) => {
  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { setUsers(initialUsers); }, [initialUsers]);

  const handleDelete = async (id) => {
    if (!window.confirm('Xoá tài khoản này? Hành động không thể hoàn tác.')) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi xoá người dùng');
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  // Filter logic đơn giản
  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
            <UserCog size={28} />
          </div>
          <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase antialiased">
DANH SÁCH TÀI KHOẢN
</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">User & Permissions Control</p>
          </div>
        </div>
        
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Tìm email, tên người dùng..." 
            className="w-full bg-white border-none py-4 pl-14 pr-6 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm shadow-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {/* USER GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {filteredUsers.map((user) => (
          <div 
            key={user.id} 
            className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-start gap-6 hover:border-brand-500/50 hover:shadow-xl hover:shadow-slate-200/50 transition-all group relative overflow-hidden"
          >
            {/* AVATAR / INITIALS */}
            <div className="w-20 h-20 bg-slate-50 text-slate-800 rounded-[24px] flex items-center justify-center text-2xl font-black shrink-0 shadow-inner border border-slate-100 group-hover:bg-slate-900 group-hover:text-white transition-all duration-500">
              {user.name?.charAt(0).toUpperCase() || <User size={32} />}
            </div>
            
            <div className="flex-1 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-slate-800 text-lg uppercase tracking-tighter leading-none group-hover:text-brand-600 transition-colors">
                    {user.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-2">
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-black text-[9px] uppercase tracking-widest ${
                      user.role === 2 
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-200 animate-pulse' 
                      : 'bg-slate-100 text-slate-500'
                    }`}>
                      {user.role === 2 && <ShieldCheck size={10} />}
                      {user.role === 2 ? 'Administrator' : 'Customer'}
                    </div>
                    <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">ID: #{user.id.toString().slice(-4)}</span>
                  </div>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="p-2.5 text-slate-300 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              {/* CONTACT INFO GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-slate-50">
                <div className="flex items-center gap-2.5 text-[11px] text-slate-500 font-bold">
                  <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-brand-50 transition-colors">
                    <Mail size={14} className="text-slate-400 group-hover:text-brand-600" />
                  </div>
                  {user.email}
                </div>
                
                <div className="flex items-center gap-2.5 text-[11px] text-slate-500 font-bold">
                  <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-brand-50 transition-colors">
                    <Phone size={14} className="text-slate-400 group-hover:text-brand-600" />
                  </div>
                  {user.phone || 'Chưa cập nhật'}
                </div>

                <div className="flex items-center gap-2.5 text-[11px] text-slate-500 font-bold sm:col-span-2">
                  <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-brand-50 transition-colors">
                    <MapPin size={14} className="text-slate-400 group-hover:text-brand-600" />
                  </div>
                  <span className="line-clamp-1">{user.address || 'Chưa thiết lập địa chỉ mặc định'}</span>
                </div>
              </div>
            </div>

            {/* DECORATIVE ELEMENT */}
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
               <UserCog size={120} />
            </div>
          </div>
        ))}
      </div>

      {/* EMPTY STATE */}
      {filteredUsers.length === 0 && (
        <div className="bg-white rounded-[40px] p-20 border border-dashed border-slate-200 text-center">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
            <Search size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-800 uppercase">Không tìm thấy kết quả</h3>
          <p className="text-slate-400 text-sm font-medium">Vui lòng thử lại với một từ khóa khác.</p>
        </div>
      )}
    </div>
  );
};

export default UserManager;