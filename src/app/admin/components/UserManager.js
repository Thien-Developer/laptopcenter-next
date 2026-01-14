'use client';
import { UserCog, Mail, Phone, MapPin, Trash2 } from 'lucide-react';

const UserManager = ({ users }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight uppercase antialiased">CẬP NHẬT NGƯỜI DÙNG</h2>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {users.map((user) => (
          <div key={user.id} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-start gap-5 hover:border-red-500 transition-all group">
            <div className="w-16 h-16 bg-[#1A1A1A] text-white rounded-2xl flex items-center justify-center text-xl font-black shrink-0 shadow-lg group-hover:bg-red-600 transition-colors">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-gray-900">{user.name}</h4>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${user.role === 2 ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                    {user.role === 2 ? 'Administrator' : 'Customer'}
                  </span>
                </div>
                <button className="text-gray-300 hover:text-red-600 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                  <Mail size={14} className="text-red-600" /> {user.email}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                  <Phone size={14} className="text-red-600" /> {user.phone || 'Chưa cập nhật'}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 font-medium md:col-span-2">
                  <MapPin size={14} className="text-red-600" /> {user.address || 'Không có địa chỉ'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserManager;