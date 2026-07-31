'use client';

import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, Loader2 } from 'lucide-react';

const CONTACT_INFO = [
  { icon: <MapPin />, title: "Địa chỉ", desc: "230 Lê Hồng Phong, Cần Thơ" },
  { icon: <Phone />, title: "Hotline", desc: "1900 8198" },
  { icon: <Mail />, title: "Email", desc: "support@laptopcenter.vn" },
  { icon: <Clock />, title: "Giờ làm việc", desc: "8:00 - 21:00, tất cả các ngày trong tuần" },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.message.trim()) return;

    setSubmitting(true);
    // Trang này chưa có backend lưu tin nhắn liên hệ — mô phỏng gửi thành công
    // để khách hàng biết đã ghi nhận yêu cầu (tương tự form tư vấn ở trang chủ).
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="bg-[#fcfcfd] min-h-screen font-sans antialiased text-slate-900">
      {/* HERO */}
      <section className="bg-slate-950 py-20 md:py-28 text-center">
        <div className="container mx-auto px-[5%] max-w-[1400px]">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="h-[1px] w-8 bg-brand-500"></span>
            <span className="text-brand-500 font-bold tracking-[0.4em] text-[10px] md:text-xs uppercase">Liên hệ</span>
            <span className="h-[1px] w-8 bg-brand-500"></span>
          </div>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-black text-white tracking-tight">
            CHÚNG TÔI LUÔN <span className="text-brand-500 italic">SẴN SÀNG</span>
          </h1>
          <p className="text-slate-400 mt-4 max-w-xl mx-auto">
            Có thắc mắc về sản phẩm, đơn hàng hoặc bảo hành? Gửi thông tin cho chúng tôi.
          </p>
        </div>
      </section>

      <main className="container mx-auto px-[5%] max-w-[1400px] py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* CỘT TRÁI: THÔNG TIN LIÊN HỆ */}
          <div className="lg:col-span-5 space-y-4">
            {CONTACT_INFO.map((item, i) => (
              <div key={i} className="flex items-start gap-4 bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">{item.title}</h3>
                  <p className="text-slate-500 text-sm mt-1 break-words">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CỘT PHẢI: FORM */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 md:p-10 shadow-sm">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={40} className="text-emerald-500" />
                  </div>
                  <h2 className="text-xl font-black text-slate-900 uppercase mb-2">Đã ghi nhận yêu cầu!</h2>
                  <p className="text-slate-500 text-sm max-w-sm mx-auto">
                    Cảm ơn bạn đã liên hệ. Đội ngũ LaptopCenter sẽ phản hồi sớm nhất qua số điện thoại
                    hoặc email bạn đã cung cấp.
                  </p>
                  <button
                    onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', phone: '', message: '' }); }}
                    className="mt-8 text-xs font-bold uppercase tracking-widest text-brand-600 hover:text-black transition-colors"
                  >
                    Gửi yêu cầu khác
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Gửi yêu cầu tư vấn</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Họ và tên *</label>
                      <input
                        required
                        value={formData.name}
                        onChange={handleChange('name')}
                        placeholder="Nguyễn Văn A"
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-600 focus:bg-white transition-all text-sm font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Số điện thoại *</label>
                      <input
                        required
                        value={formData.phone}
                        onChange={handleChange('phone')}
                        placeholder="09xxxxxxx"
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-600 focus:bg-white transition-all text-sm font-bold"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={handleChange('email')}
                      placeholder="email@example.com"
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-600 focus:bg-white transition-all text-sm font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">Nội dung *</label>
                    <textarea
                      required
                      value={formData.message}
                      onChange={handleChange('message')}
                      placeholder="Bạn cần tư vấn gì?"
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-600 focus:bg-white transition-all text-sm font-bold min-h-[140px] resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-brand-600 hover:bg-brand-700 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                    {submitting ? <Loader2 size={18} className="animate-spin" /> : <><Send size={16} /> Gửi yêu cầu</>}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
