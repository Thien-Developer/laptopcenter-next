'use client';

import React from 'react';
import { 
  Phone, Mail, MapPin, Facebook, 
  Instagram, Youtube, ShieldCheck, CreditCard 
} from 'lucide-react';

const Footer = () => {
  return (
    <footer style={footerStyle}>
      <div style={containerStyle}>
        {/* BỐ CỤC 4 CỘT */}
        <div style={gridStyle}>
          
          {/* Cột 1: Về chúng tôi */}
          <div style={columnStyle}>
            <h3 style={logoStyle}>
              LAPTOP<span style={{ color: '#eab308' }}>CENTER</span>
            </h3>
            <p style={descriptionStyle}>
              Hệ thống bán lẻ laptop Gaming, Văn phòng và Macbook uy tín hàng đầu Việt Nam. 
              Cam kết chất lượng chính hãng và dịch vụ hậu mãi tốt nhất.
            </p>
            <div style={socialWrapper}>
              <Facebook size={20} style={iconHoverStyle} />
              <Instagram size={20} style={iconHoverStyle} />
              <Youtube size={20} style={iconHoverStyle} />
            </div>
          </div>

          {/* Cột 2: Chính sách mua hàng */}
          <div style={columnStyle}>
            <h4 style={headingStyle}>HỖ TRỢ KHÁCH HÀNG</h4>
            <ul style={listReset}>
              <li style={listItemStyle}>Chính sách bảo hành</li>
              <li style={listItemStyle}>Chính sách đổi trả 30 ngày</li>
              <li style={listItemStyle}>Hướng dẫn mua trả góp</li>
              <li style={listItemStyle}>Vận chuyển & Giao hàng</li>
              <li style={listItemStyle}>Bảo mật thông tin</li>
            </ul>
          </div>

          {/* Cột 3: Liên hệ */}
          <div style={columnStyle}>
            <h4 style={headingStyle}>LIÊN HỆ</h4>
            <div style={contactWrapper}>
              <div style={contactItem}>
                <MapPin style={redIcon} size={18} />
                <span style={contactText}>230 Lê Hồng Phong, Cần Thơ</span>
              </div>
              <div style={contactItem}>
                <Phone style={redIcon} size={18} />
                <span style={contactText}>Hotline: 1900 8198</span>
              </div>
              <div style={contactItem}>
                <Mail style={redIcon} size={18} />
                <span style={contactText}>Email: support@laptopcenter.vn</span>
              </div>
            </div>
          </div>

          {/* Cột 4: Chứng nhận & Thanh toán */}
          <div style={columnStyle}>
            <h4 style={headingStyle}>THANH TOÁN & BẢO MẬT</h4>
            <div style={paymentWrapper}>
               <CreditCard size={32} style={{ color: '#9ca3af' }} />
               <ShieldCheck size={32} style={{ color: '#9ca3af' }} />
               <div style={badgeStyle}>VISA</div>
               <div style={badgeStyle}>MOMO</div>
            </div>
            <p style={bctLabelStyle}>Chứng nhận bởi Bộ Công Thương:</p>
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Logo_da_dang_ky_bo_cong_thuong.png/1200px-Logo_da_dang_ky_bo_cong_thuong.png" 
              alt="BCT" 
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              style={bctImageStyle}
            />
          </div>
        </div>

        {/* Thanh bản quyền phía dưới */}
        <div style={bottomBarStyle}>
          <p>© 2026 LaptopCenter Store. Tất cả quyền được bảo lưu.</p>
          <div style={{ display: 'flex', gap: '24px' }}>
            <span style={bottomLinkStyle}>Điều khoản dịch vụ</span>
            <span style={bottomLinkStyle}>Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// --- Styles System (Tối ưu cho Next.js & Cross-browser) ---
const footerStyle = {
  backgroundColor: '#000',
  color: '#fff',
  paddingTop: '64px',
  paddingBottom: '32px',
  borderTop: '4px solid #eab308',
  fontFamily: 'sans-serif'
};

const containerStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 16px'
};

const gridStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '40px',
  marginBottom: '48px',
  justifyContent: 'space-between'
};

const columnStyle = {
  flex: '1 1 240px',
  minWidth: '220px'
};

const logoStyle = {
  fontSize: '24px',
  fontWeight: '900',
  letterSpacing: '-1px',
  marginBottom: '16px',
  textTransform: 'uppercase'
};

const descriptionStyle = {
  color: '#9ca3af',
  fontSize: '14px',
  lineHeight: '1.6',
  marginBottom: '16px'
};

const socialWrapper = {
  display: 'flex',
  gap: '16px'
};

const iconHoverStyle = {
  cursor: 'pointer',
  color: '#fff'
};

const headingStyle = {
  fontWeight: 'bold',
  fontSize: '18px',
  marginBottom: '24px',
  borderLeft: '4px solid #eab308',
  paddingLeft: '12px'
};

const listReset = {
  listStyle: 'none',
  padding: 0,
  margin: 0
};

const listItemStyle = {
  fontSize: '14px',
  color: '#9ca3af',
  marginBottom: '12px',
  cursor: 'pointer'
};

const contactWrapper = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px'
};

const contactItem = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '12px'
};

const redIcon = {
  color: '#eab308',
  flexShrink: 0
};

const contactText = {
  color: '#9ca3af',
  fontSize: '14px',
  lineHeight: '1.4'
};

const paymentWrapper = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '16px',
  marginBottom: '24px',
  alignItems: 'center'
};

const badgeStyle = {
  backgroundColor: 'rgba(255,255,255,0.1)',
  padding: '4px 12px',
  borderRadius: '4px',
  fontSize: '10px',
  fontWeight: 'bold'
};

const bctLabelStyle = {
  fontSize: '12px',
  color: '#6b7280',
  marginBottom: '16px'
};

const bctImageStyle = {
  height: '40px',
  filter: 'grayscale(100%)',
  opacity: 0.7,
  cursor: 'pointer'
};

const bottomBarStyle = {
  borderTop: '1px solid rgba(255,255,255,0.1)',
  paddingTop: '32px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '16px',
  color: '#6b7280',
  fontSize: '12px'
};

const bottomLinkStyle = {
  cursor: 'pointer'
};

export default Footer;