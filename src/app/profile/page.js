'use client';

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  User, Mail, Phone, MapPin, 
  UserCircle, Save, Edit3, Lock,
  CheckCircle, AlertCircle, 
  ShieldCheck, Users 
} from 'lucide-react';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    gender: ''
  });

  // Kiểm tra localStorage an toàn trong Next.js
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedId = localStorage.getItem('userId');
      setUserId(storedId);
    }
  }, []);

  const fetchUserProfile = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      // Gọi API nội bộ của Next.js
      const res = await axios.get(`/api/users/${userId}`);
      const data = res.data;
      
      setUser(data);
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        address: data.address || '',
        gender: data.gender || ''
      });
      setMessage({ type: '', text: '' });
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
      const errorMsg = error.response?.status === 404 
        ? `Tài khoản (ID: ${userId}) không tồn tại.` 
        : 'Lỗi kết nối máy chủ.';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchUserProfile();
    } else if (typeof window !== 'undefined' && !loading && !userId) {
      // Chỉ hiện lỗi nếu đã kiểm tra xong localStorage mà không có ID
      setLoading(false);
      setMessage({ type: 'error', text: 'Vui lòng đăng nhập để xem hồ sơ.' });
    }
  }, [userId, fetchUserProfile, loading]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setMessage({ type: 'error', text: 'Họ và tên không được để trống.' });
      return;
    }

    try {
      const res = await axios.put(`/api/users/${userId}`, formData);
      // Giả sử API trả về { success: true } hoặc status: "Success"
      if (res.data.status === "Success" || res.data.success) {
        setMessage({ type: 'success', text: 'Cập nhật thành công!' });
        setIsEditing(false);
        fetchUserProfile(); 
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Cập nhật thất bại. Vui lòng thử lại.' });
    }
  };

  if (loading && !userId) return <div style={centerStyle}>Đang tải hồ sơ...</div>;

  return (
    <div style={containerStyle}>
      <div style={headerSection}>
        <UserCircle size={70} color="#d32f2f" strokeWidth={1.2} />
        <h1 style={titleStyle}>Hồ sơ cá nhân</h1>
        <p style={subtitleStyle}>MÃ THÀNH VIÊN: #{user?.id || 'N/A'}</p>
      </div>

      {message.text && (
        <div style={{...messageBox, borderLeft: `5px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`}}>
          {message.type === 'success' ? <CheckCircle color="#10b981" size={20} /> : <AlertCircle color="#ef4444" size={20} />}
          <span>{message.text}</span>
        </div>
      )}

      <div style={contentGrid}>
        {/* Sidebar */}
        <div style={sideCard}>
          <h3 style={cardTitle}>Thông tin tài khoản</h3>
          <div style={readonlyItem}>
            <div style={iconBox}><Mail size={16} /></div>
            <div>
              <label style={miniLabel}>Email</label>
              <div style={valueText}>{user?.email}</div>
            </div>
          </div>
          <div style={readonlyItem}>
            <div style={iconBox}><ShieldCheck size={16} /></div>
            <div>
              <label style={miniLabel}>Vai trò</label>
              <div style={{...valueText, color: Number(user?.role) === 2 ? '#d32f2f' : '#1e293b'}}>
                {Number(user?.role) === 2 ? 'QUẢN TRỊ VIÊN' : 'KHÁCH HÀNG'}
              </div>
            </div>
          </div>
          <div style={infoAlert}>
            <Lock size={12} />
            <span>Email và Vai trò không thể thay đổi.</span>
          </div>
        </div>

        {/* Main Form */}
        <div style={mainCard}>
          <div style={formHeader}>
            <h3 style={cardTitle}>Chi tiết hồ sơ</h3>
            <button 
              type="button"
              onClick={() => setIsEditing(!isEditing)} 
              style={isEditing ? cancelBtn : editBtn}
            >
              {isEditing ? 'Hủy' : <><Edit3 size={14}/> Sửa hồ sơ</>}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={formGroup}>
              <label style={labelStyle}>Họ và tên</label>
              <div style={inputWrapper}>
                <User size={16} style={inputIcon} />
                <input 
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  style={isEditing ? inputActive : inputDisabled}
                />
              </div>
            </div>

            <div style={rowLayout}>
              <div style={formGroup}>
                <label style={labelStyle}>Số điện thoại</label>
                <div style={inputWrapper}>
                  <Phone size={16} style={inputIcon} />
                  <input 
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={isEditing ? inputActive : inputDisabled}
                  />
                </div>
              </div>

              <div style={formGroup}>
                <label style={labelStyle}>Giới tính</label>
                <div style={inputWrapper}>
                  <Users size={16} style={inputIcon} />
                  <select 
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={isEditing ? selectActive : inputDisabled}
                  >
                    <option value="">Chọn</option>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={formGroup}>
              <label style={labelStyle}>Địa chỉ</label>
              <div style={inputWrapper}>
                <MapPin size={16} style={inputIcon} />
                <input 
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  style={isEditing ? inputActive : inputDisabled}
                />
              </div>
            </div>

            {isEditing && (
              <button type="submit" style={saveBtn}>
                <Save size={16} /> Lưu thay đổi
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

// --- STYLES (Giữ nguyên từ mã của bạn) ---
const FONTS = '"Inter", sans-serif';
const containerStyle = { maxWidth: '1000px', margin: '40px auto', padding: '0 20px', fontFamily: FONTS };
const centerStyle = { textAlign: 'center', padding: '100px', color: '#64748b' };
const headerSection = { textAlign: 'center', marginBottom: '40px' };
const titleStyle = { fontSize: '28px', fontWeight: '800', color: '#0f172a' };
const subtitleStyle = { color: '#d32f2f', fontSize: '11px', fontWeight: '800', letterSpacing: '1px' };
const contentGrid = { display: 'flex', flexWrap: 'wrap', gap: '25px' };
const sideCard = { flex: '1 1 300px', background: '#fff', padding: '25px', borderRadius: '20px', border: '1px solid #f1f5f9' };
const mainCard = { flex: '2 1 500px', background: '#fff', padding: '25px', borderRadius: '20px', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)' };
const cardTitle = { fontSize: '12px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '25px', letterSpacing: '1px' };
const formHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const readonlyItem = { display: 'flex', gap: '15px', marginBottom: '20px' };
const iconBox = { width: '36px', height: '36px', background: '#f8fafc', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' };
const miniLabel = { fontSize: '11px', fontWeight: '600', color: '#94a3b8' };
const valueText = { fontSize: '15px', fontWeight: '700', color: '#1e293b' };
const infoAlert = { padding: '12px', background: '#fff7ed', borderRadius: '12px', fontSize: '11px', color: '#9a3412', display: 'flex', gap: '8px' };
const formGroup = { marginBottom: '20px', flex: 1 };
const rowLayout = { display: 'flex', gap: '15px' };
const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '8px' };
const inputWrapper = { position: 'relative' };
const inputIcon = { position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' };
const baseInput = { width: '100%', padding: '12px 15px 12px 45px', borderRadius: '12px', border: '1.5px solid #e2e8f0', fontSize: '14px', transition: 'all 0.3s' };
const inputActive = { ...baseInput, borderColor: '#d32f2f', background: '#fff' };
const inputDisabled = { ...baseInput, background: '#f8fafc', color: '#94a3b8', cursor: 'not-allowed' };
const selectActive = { ...inputActive, cursor: 'pointer' };
const editBtn = { background: '#f1f5f9', border: 'none', padding: '8px 16px', borderRadius: '10px', color: '#475569', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', gap: '6px', alignItems: 'center' };
const cancelBtn = { ...editBtn, background: '#fef2f2', color: '#ef4444' };
const saveBtn = { width: '100%', background: '#d32f2f', border: 'none', padding: '14px', borderRadius: '12px', color: '#fff', fontSize: '14px', fontWeight: '700', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '10px' };
const messageBox = { display: 'flex', alignItems: 'center', gap: '12px', padding: '15px 20px', background: '#fff', borderRadius: '15px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05)', marginBottom: '30px' };

export default Profile;