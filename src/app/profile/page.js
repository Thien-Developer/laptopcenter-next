'use client';

import { handleImageError } from '@/lib/imageFallback';
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  User, Mail, Phone, MapPin, UserCircle, Save, Edit3, Lock,
  CheckCircle, AlertCircle, ShieldCheck, Users, ShoppingBag,
  Package, Clock, CreditCard, Hash, Calendar, ChevronRight, Loader2, X
} from 'lucide-react';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [userId, setUserId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [formData, setFormData] = useState({
    name: '', phone: '', address: '', gender: ''
  });

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  });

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
      const res = await axios.get(`/api/users/${userId}`);
      const data = res.data;
      setUser(data);
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        address: data.address || '',
        gender: data.gender || 'Nam'
      });
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const fetchUserOrders = useCallback(async () => {
    if (!userId) return;
    try {
      setOrdersLoading(true);
      const res = await axios.get('/api/orders');
      setOrders(res.data || []);
    } catch (err) {
      console.error("Lỗi lấy đơn hàng:", err.message);
    } finally {
      setOrdersLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchUserProfile();
      fetchUserOrders();
    }
  }, [userId, fetchUserProfile, fetchUserOrders]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`/api/users/${userId}`, formData);
      if (res.data.status === "Success" || res.data.success) {
        setMessage({ type: 'success', text: 'Cập nhật thành công!' });
        setIsEditing(false);
        fetchUserProfile(); 
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Cập nhật thất bại.' });
    }
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
      return;
    }

    setPasswordSubmitting(true);
    try {
      await axios.put(`/api/users/${userId}/password`, {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPasswordMessage({ type: 'success', text: 'Đổi mật khẩu thành công!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => { setShowPasswordForm(false); setPasswordMessage({ type: '', text: '' }); }, 2000);
    } catch (error) {
      setPasswordMessage({ type: 'error', text: error.response?.data?.message || 'Đổi mật khẩu thất bại.' });
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const getStatusInfo = (status) => {
    const config = {
      0: { label: 'Chờ xác nhận', color: '#f59e0b', bg: '#fffbeb' },
      1: { label: 'Đang xử lý', color: '#3b82f6', bg: '#eff6ff' },
      2: { label: 'Đang giao', color: '#8b5cf6', bg: '#f5f3ff' },
      3: { label: 'Hoàn thành', color: '#10b981', bg: '#ecfdf5' },
      4: { label: 'Đã hủy', color: '#dc2626', bg: '#fef2f2' }
    };
    return config[status] || { label: 'N/A', color: '#64748b', bg: '#f8fafc' };
  };

  if (loading && !userId) return <div style={centerStyle}><Loader2 className="animate-spin" /> Đang tải dữ liệu...</div>;

  return (
    <div style={containerStyle}>
      {/* HEADER SECTION */}
      <div style={profileHeaderCard}>
        <div style={headerOverlay} />
        <div style={headerContent}>
          <div style={avatarWrapper}>
            <UserCircle size={100} color="#fff" strokeWidth={1} />
            <div style={roleBadge}>{Number(user?.role) === 2 ? 'Admin' : 'Member'}</div>
          </div>
          <div style={headerInfo}>
            <h1 style={titleStyle}>{user?.name || 'Thành viên'}</h1>
            <p style={subtitleStyle}><Hash size={12} /> {userId?.slice(0,8)}</p>
          </div>
        </div>
        
        <div style={tabNavigation}>
          <button onClick={() => setActiveTab('profile')} style={activeTab === 'profile' ? tabActive : tabInactive}>
            <User size={18} /> <span>Hồ sơ cá nhân</span>
          </button>
          <button onClick={() => setActiveTab('orders')} style={activeTab === 'orders' ? tabActive : tabInactive}>
            <ShoppingBag size={18} /> <span>Lịch sử đơn hàng</span>
          </button>
        </div>
      </div>

      {message.text && (
        <div style={{...messageBox, borderLeft: `6px solid ${message.type === 'success' ? '#10b981' : '#dc2626'}`}}>
          {message.type === 'success' ? <CheckCircle color="#10b981" size={24} /> : <AlertCircle color="#dc2626" size={24} />}
          <span style={{fontWeight: '600'}}>{message.text}</span>
        </div>
      )}

      {activeTab === 'profile' ? (
        <div style={contentLayout}>
          <div style={sidebarCard}>
            <h3 style={sectionTitle}>Bảo mật tài khoản</h3>
            <div style={readonlyGroup}>
              <div style={infoItem}>
                <Mail size={18} color="#94a3b8" />
                <div><label style={miniLabel}>Email</label><div style={valText}>{user?.email}</div></div>
              </div>
              <div style={infoItem}>
                <ShieldCheck size={18} color="#94a3b8" />
                <div><label style={miniLabel}>Trạng thái</label><div style={valText}>Đã xác thực</div></div>
              </div>
            </div>
            <div style={lockNote}><Lock size={14} /> Thông tin hệ thống không thể sửa đổi</div>

            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' }}>
              <button
                type="button"
                onClick={() => { setShowPasswordForm(!showPasswordForm); setPasswordMessage({ type: '', text: '' }); }}
                style={showPasswordForm ? cancelBtn : editBtn}
              >
                <Lock size={16} /> {showPasswordForm ? 'Hủy bỏ' : 'Đổi mật khẩu'}
              </button>

              {showPasswordForm && (
                <form onSubmit={handlePasswordSubmit} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={fieldLabel}>Mật khẩu hiện tại</label>
                    <input
                      type="password" name="currentPassword" required
                      value={passwordData.currentPassword} onChange={handlePasswordChange}
                      style={inputActive}
                    />
                  </div>
                  <div>
                    <label style={fieldLabel}>Mật khẩu mới</label>
                    <input
                      type="password" name="newPassword" required minLength={6}
                      value={passwordData.newPassword} onChange={handlePasswordChange}
                      style={inputActive}
                    />
                  </div>
                  <div>
                    <label style={fieldLabel}>Xác nhận mật khẩu mới</label>
                    <input
                      type="password" name="confirmPassword" required minLength={6}
                      value={passwordData.confirmPassword} onChange={handlePasswordChange}
                      style={inputActive}
                    />
                  </div>

                  {passwordMessage.text && (
                    <div style={{
                      fontSize: '12px', fontWeight: 600, padding: '10px 12px', borderRadius: '10px',
                      color: passwordMessage.type === 'success' ? '#10b981' : '#dc2626',
                      background: passwordMessage.type === 'success' ? '#ecfdf5' : '#fef2f2',
                    }}>
                      {passwordMessage.text}
                    </div>
                  )}

                  <button type="submit" disabled={passwordSubmitting} style={{ ...saveBtn, opacity: passwordSubmitting ? 0.6 : 1 }}>
                    {passwordSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Cập nhật mật khẩu
                  </button>
                </form>
              )}
            </div>
          </div>

          <div style={mainFormCard}>
            <div style={cardHeader}>
              <h3 style={sectionTitle}>Chỉnh sửa thông tin</h3>
              <button type="button" onClick={() => setIsEditing(!isEditing)} style={isEditing ? cancelBtn : editBtn}>
                {isEditing ? 'Hủy bỏ' : <><Edit3 size={16}/> Chỉnh sửa</>}
              </button>
            </div>
            <form onSubmit={handleSubmit} style={gridForm}>
              <div style={fullRow}><label style={fieldLabel}>Họ và tên</label><input name="name" value={formData.name} onChange={handleInputChange} disabled={!isEditing} style={isEditing ? inputActive : inputDisabled} /></div>
              <div style={halfRow}><label style={fieldLabel}>Số điện thoại</label><input name="phone" value={formData.phone} onChange={handleInputChange} disabled={!isEditing} style={isEditing ? inputActive : inputDisabled} /></div>
              <div style={halfRow}><label style={fieldLabel}>Giới tính</label>
                <select name="gender" value={formData.gender} onChange={handleInputChange} disabled={!isEditing} style={isEditing ? selectActive : inputDisabled}>
                  <option value="Nam">Nam</option><option value="Nữ">Nữ</option>
                </select>
              </div>
              <div style={fullRow}><label style={fieldLabel}>Địa chỉ giao hàng</label><input name="address" value={formData.address} onChange={handleInputChange} disabled={!isEditing} style={isEditing ? inputActive : inputDisabled} /></div>
              {isEditing && <div style={fullRow}><button type="submit" style={saveBtn}><Save size={18} /> Cập nhật hồ sơ</button></div>}
            </form>
          </div>
        </div>
      ) : (
        <div style={orderContent}>
          <div style={orderStats}>
            <div style={statItem}><span style={statNum}>{orders.length}</span><span style={statLabel}>Tổng đơn hàng</span></div>
            <div style={statItem}><span style={statNum}>{orders.filter(o => o.order_status === 3).length}</span><span style={statLabel}>Đã hoàn thành</span></div>
          </div>
          <div style={orderList}>
            {ordersLoading ? (
              <div style={centerStyle}><Loader2 className="animate-spin" /> Đang tải...</div>
            ) : orders.length === 0 ? (
              <div style={emptyState}><Package size={48} color="#cbd5e1" /><p>Bạn chưa có đơn hàng nào.</p></div>
            ) : (
              orders.map((order) => {
                const status = getStatusInfo(order.order_status);
                return (
                  <div key={order.id} style={orderItemCard}>
                    <div style={orderTop}>
                      <div style={idGroup}>
                        <div style={orderIdText}>Đơn hàng: #{order.id.toString().slice(0,8).toUpperCase()}</div>
                        <div style={orderTimeText}><Calendar size={12}/> {new Date(order.created_at).toLocaleDateString('vi-VN')}</div>
                      </div>
                      <div style={{...statusTag, color: status.color, backgroundColor: status.bg}}>{status.label}</div>
                    </div>

                    <div style={itemsSection}>
                      {order.order_items?.map((item, idx) => (
                        <div key={idx} style={itemRow}>
                          <div style={itemPlaceholder}><ShoppingBag size={20} color="#cbd5e1"/></div>
                          <div style={itemInfo}>
                            <div style={itemName}>{item.product_name}</div>
                            <div style={itemMeta}>x{item.quantity} • {Number(item.price).toLocaleString()}₫</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={orderMiddle}>
                      <div style={orderDetailRow}><MapPin size={14} color="#94a3b8" /> <span>{order.address}</span></div>
                      <div style={orderDetailRow}><CreditCard size={14} color="#94a3b8" /> <span>{order.payment_method}</span></div>
                    </div>

                    <div style={orderBottom}>
                      <div style={totalGroup}><span style={totalLabel}>Thành tiền</span><span style={totalAmount}>{Number(order.final_amount).toLocaleString()}₫</span></div>
                      <button type="button" style={detailBtn} onClick={() => setSelectedOrder(order)}>Xem hóa đơn <ChevronRight size={14}/></button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {selectedOrder && (
        <div style={modalOverlay} onClick={() => setSelectedOrder(null)}>
          <div style={modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeader}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1e293b', margin: 0 }}>
                  Hoá đơn #{selectedOrder.id}
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={12} /> {new Date(selectedOrder.created_at).toLocaleString('vi-VN')}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} style={modalCloseBtn}><X size={20} /></button>
            </div>

            <div style={{ ...statusTag, color: getStatusInfo(selectedOrder.order_status).color, backgroundColor: getStatusInfo(selectedOrder.order_status).bg, display: 'inline-flex', marginBottom: '20px' }}>
              {getStatusInfo(selectedOrder.order_status).label}
            </div>

            <div style={modalInfoGrid}>
              <div style={orderDetailRow}><User size={14} color="#94a3b8" /> <span>{selectedOrder.full_name}</span></div>
              <div style={orderDetailRow}><Phone size={14} color="#94a3b8" /> <span>{selectedOrder.phone}</span></div>
              <div style={orderDetailRow}><MapPin size={14} color="#94a3b8" /> <span>{selectedOrder.address}</span></div>
              <div style={orderDetailRow}><CreditCard size={14} color="#94a3b8" /> <span>{selectedOrder.payment_method}</span></div>
              {selectedOrder.applied_voucher && (
                <div style={orderDetailRow}><Hash size={14} color="#94a3b8" /> <span>Mã giảm giá: {selectedOrder.applied_voucher}</span></div>
              )}
              {selectedOrder.notetext && (
                <div style={orderDetailRow}><AlertCircle size={14} color="#94a3b8" /> <span>Ghi chú: {selectedOrder.notetext}</span></div>
              )}
            </div>

            <p style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', margin: '20px 0 10px' }}>
              Sản phẩm ({selectedOrder.order_items?.length || 0})
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {selectedOrder.order_items?.map((item, idx) => (
                <div key={idx} style={modalItemRow}>
                  <div style={modalItemThumb}>
                    {item.image_main ? (
                      <img src={item.image_main} alt={item.product_name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={handleImageError} />
                    ) : (
                      <ShoppingBag size={20} color="#cbd5e1" />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={itemName}>{item.product_name}</div>
                    <div style={itemMeta}>SL: {item.quantity} × {Number(item.price).toLocaleString()}₫</div>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e293b', whiteSpace: 'nowrap' }}>
                    {(item.quantity * item.price).toLocaleString()}₫
                  </div>
                </div>
              ))}
            </div>

            <div style={modalTotals}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
                <span>Tạm tính</span><span>{Number(selectedOrder.total_amount).toLocaleString()}₫</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
                <span>Giảm giá</span><span>-{Number(selectedOrder.discount_amount || 0).toLocaleString()}₫</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', color: '#1e293b', fontWeight: 800, paddingTop: '10px', borderTop: '1px solid #f1f5f9', marginTop: '4px' }}>
                <span>Thành tiền</span><span>{Number(selectedOrder.final_amount).toLocaleString()}₫</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- STYLES (Giữ nguyên các styles cũ của bạn và fix border) ---
const containerStyle = { maxWidth: '1100px', margin: '30px auto', padding: '0 20px', fontFamily: '"Inter", sans-serif' };
const profileHeaderCard = { background: '#fff', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '30px', position: 'relative' };
const headerOverlay = { height: '120px', background: 'linear-gradient(135deg, #a16207 0%, #422006 100%)' };
const headerContent = { padding: '0 40px', marginTop: '-50px', display: 'flex', alignItems: 'flex-end', gap: '25px', marginBottom: '30px' };
const avatarWrapper = { width: '120px', height: '120px', background: '#a16207', borderRadius: '30px', border: '6px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' };
const roleBadge = { position: 'absolute', bottom: '-10px', background: '#1e293b', color: '#fff', fontSize: '10px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '10px' };
const headerInfo = { paddingBottom: '10px' };
const titleStyle = { fontSize: '28px', fontWeight: '800', color: '#1e293b', margin: '0 0 5px 0' };
const subtitleStyle = { color: '#94a3b8', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' };
const tabNavigation = { display: 'flex', gap: '30px', padding: '0 40px', borderTop: '1px solid #f1f5f9' };
const tabBase = { padding: '20px 0', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottomWidth: '3px', borderBottomStyle: 'solid', borderBottomColor: 'transparent', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', fontWeight: '600', transition: 'all 0.3s' };
const tabActive = { ...tabBase, color: '#a16207', borderBottomColor: '#a16207' };
const tabInactive = { ...tabBase, color: '#94a3b8', borderBottomColor: 'transparent' };
const contentLayout = { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' };
const sidebarCard = { background: '#fff', padding: '30px', borderRadius: '24px', border: '1px solid #f1f5f9' };
const mainFormCard = { background: '#fff', padding: '30px', borderRadius: '24px', border: '1px solid #f1f5f9' };
const sectionTitle = { fontSize: '16px', fontWeight: '700', color: '#1e293b', marginBottom: '25px' };
const readonlyGroup = { display: 'flex', flexDirection: 'column', gap: '10px' };
const infoItem = { display: 'flex', gap: '15px', marginBottom: '20px', alignItems: 'center' };
const miniLabel = { fontSize: '11px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' };
const valText = { fontSize: '14px', fontWeight: '600', color: '#334155' };
const lockNote = { marginTop: '20px', padding: '12px', background: '#f8fafc', borderRadius: '12px', fontSize: '12px', color: '#94a3b8', display: 'flex', gap: '8px', alignItems: 'center' };
const gridForm = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' };
const fullRow = { gridColumn: '1 / span 2' };
const halfRow = { gridColumn: 'span 1' };
const fieldLabel = { display: 'block', fontSize: '13px', fontWeight: '600', color: '#64748b', marginBottom: '8px' };
const inputGroup = { position: 'relative' };
const inputIcon = { position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#cbd5e1' };
const baseInput = { width: '100%', padding: '14px 16px 14px 16px', borderRadius: '14px', borderWidth: '1.5px', borderStyle: 'solid', borderColor: '#e2e8f0', fontSize: '14px', outline: 'none' };
const inputActive = { ...baseInput, borderColor: '#a16207' };
const inputDisabled = { ...baseInput, background: '#f8fafc', color: '#94a3b8', borderStyle: 'dashed' };
const selectActive = { ...inputActive, cursor: 'pointer' };
const cardHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' };
const editBtn = { background: '#fefce8', color: '#a16207', border: 'none', padding: '8px 16px', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center' };
const cancelBtn = { ...editBtn, background: '#f1f5f9', color: '#64748b' };
const saveBtn = { width: '100%', background: '#a16207', color: '#fff', border: 'none', padding: '16px', borderRadius: '16px', fontWeight: '700', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '10px' };
const messageBox = { display: 'flex', alignItems: 'center', gap: '15px', padding: '20px', background: '#fff', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', marginBottom: '30px' };
const orderContent = { display: 'flex', flexDirection: 'column', gap: '25px' };
const orderStats = { display: 'flex', gap: '20px' };
const statItem = { flex: 1, background: '#fff', padding: '20px', borderRadius: '20px', border: '1px solid #f1f5f9', textAlign: 'center' };
const statNum = { display: 'block', fontSize: '24px', fontWeight: '800', color: '#a16207' };
const statLabel = { fontSize: '12px', color: '#94a3b8', fontWeight: '600' };
const orderList = { display: 'flex', flexDirection: 'column', gap: '15px' };
const orderItemCard = { background: '#fff', borderRadius: '20px', padding: '20px', border: '1px solid #f1f5f9' };
const orderTop = { display: 'flex', justifyContent: 'space-between', marginBottom: '15px' };
const idGroup = { display: 'flex', flexDirection: 'column' };
const orderIdText = { fontSize: '15px', fontWeight: '700', color: '#1e293b' };
const orderTimeText = { fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' };
const statusTag = { padding: '6px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: '700' };
const itemsSection = { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' };
const itemRow = { display: 'flex', gap: '12px', alignItems: 'center' };
const itemPlaceholder = { width: '45px', height: '45px', borderRadius: '8px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const itemInfo = { flex: 1 };
const itemName = { fontSize: '13px', fontWeight: '700', color: '#334155' };
const itemMeta = { fontSize: '11px', color: '#94a3b8' };
const orderMiddle = { borderTop: '1px solid #f8fafc', borderBottom: '1px solid #f8fafc', padding: '15px 0', margin: '15px 0' };
const orderDetailRow = { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', fontSize: '13px', color: '#64748b' };
const orderBottom = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const totalGroup = { display: 'flex', flexDirection: 'column' };
const totalLabel = { fontSize: '12px', color: '#94a3b8' };
const totalAmount = { fontSize: '18px', fontWeight: '800', color: '#a16207' };
const detailBtn = { background: '#f8fafc', border: '1.5px solid #e2e8f0', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center' };
const centerStyle = { textAlign: 'center', padding: '100px', color: '#64748b' };
const emptyState = { textAlign: 'center', padding: '40px', color: '#94a3b8' };
const modalOverlay = { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 200 };
const modalCard = { background: '#fff', borderRadius: '24px', padding: '30px', width: '100%', maxWidth: '560px', maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' };
const modalHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' };
const modalCloseBtn = { background: '#f1f5f9', border: 'none', width: '36px', height: '36px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', flexShrink: 0 };
const modalInfoGrid = { display: 'flex', flexDirection: 'column', gap: '8px', background: '#f8fafc', borderRadius: '16px', padding: '16px' };
const modalItemRow = { display: 'flex', gap: '12px', alignItems: 'center', padding: '10px', border: '1px solid #f1f5f9', borderRadius: '16px' };
const modalItemThumb = { width: '48px', height: '48px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: '4px' };
const modalTotals = { marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '6px' };

export default Profile;