import { ShieldCheck, Truck, RefreshCw, Zap, Users, Award, Laptop } from 'lucide-react';

export const metadata = {
  title: "Giới thiệu — LaptopCenter",
  description: "LaptopCenter — hệ thống bán lẻ laptop Gaming, Văn phòng và MacBook chính hãng, uy tín hàng đầu Việt Nam.",
};

const VALUES = [
  { icon: <ShieldCheck />, title: "Chính hãng 100%", desc: "Mọi sản phẩm đều có nguồn gốc rõ ràng, đầy đủ giấy tờ bảo hành." },
  { icon: <Truck />, title: "Giao hàng nhanh", desc: "Giao trong 2 giờ tại nội thành, toàn quốc trong 1-3 ngày." },
  { icon: <RefreshCw />, title: "Đổi trả linh hoạt", desc: "30 ngày đổi trả nếu sản phẩm lỗi do nhà sản xuất." },
  { icon: <Zap />, title: "Hỗ trợ 24/7", desc: "Đội ngũ kỹ thuật sẵn sàng tư vấn và xử lý sự cố mọi lúc." },
];

const STATS = [
  { value: "12K+", label: "Khách hàng tin dùng" },
  { value: "100+", label: "Mẫu laptop đang phân phối" },
  { value: "8", label: "Năm kinh nghiệm" },
  { value: "24/7", label: "Hỗ trợ kỹ thuật" },
];

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen font-sans antialiased text-slate-900">
      {/* HERO */}
      <section className="relative bg-slate-950 py-24 md:py-32 overflow-hidden">
        <div className="absolute top-1/3 -left-20 w-96 h-96 bg-brand-600/20 rounded-full blur-[120px]"></div>
        <div className="container mx-auto px-[5%] max-w-[1400px] relative z-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="h-[1px] w-8 bg-brand-500"></span>
            <span className="text-brand-500 font-bold tracking-[0.4em] text-[10px] md:text-xs uppercase">Về chúng tôi</span>
            <span className="h-[1px] w-8 bg-brand-500"></span>
          </div>
          <h1 className="text-[clamp(2.2rem,6vw,4rem)] font-black text-white leading-tight tracking-tight mb-6">
            LAPTOP<span className="text-brand-500">CENTER</span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
            Hệ thống bán lẻ laptop Gaming, Văn phòng và MacBook uy tín hàng đầu Việt Nam.
            Cam kết chất lượng chính hãng và dịch vụ hậu mãi tốt nhất.
          </p>
        </div>
      </section>

      {/* STATS */}
      <section className="container mx-auto px-[5%] max-w-[1400px] -mt-14 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100">
          {STATS.map((s, i) => (
            <div key={i} className="p-8 text-center border-r border-b lg:border-b-0 border-slate-50">
              <p className="text-3xl md:text-4xl font-black text-brand-600 tracking-tighter mb-2">{s.value}</p>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CÂU CHUYỆN */}
      <section className="py-24">
        <div className="container mx-auto px-[5%] max-w-[1400px] grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Laptop size={14} className="text-brand-500" />
              <span className="text-brand-600 font-black tracking-widest text-[10px] uppercase">Câu chuyện của chúng tôi</span>
            </div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-black text-slate-900 tracking-tighter leading-tight mb-6">
              Từ đam mê công nghệ đến <span className="text-brand-600 italic">địa chỉ tin cậy</span>
            </h2>
            <div className="space-y-4 text-slate-500 leading-relaxed">
              <p>
                LaptopCenter được thành lập với sứ mệnh mang đến cho người dùng Việt Nam những chiếc
                laptop chính hãng, chất lượng cao với mức giá hợp lý nhất — từ laptop Gaming hiệu năng
                mạnh, MacBook cho công việc sáng tạo, đến ultrabook mỏng nhẹ cho dân văn phòng.
              </p>
              <p>
                Chúng tôi tin rằng mua laptop không chỉ là một giao dịch, mà là một quyết định đầu tư
                lâu dài. Vì vậy, đội ngũ tư vấn của LaptopCenter luôn đặt nhu cầu thực tế của khách hàng
                lên hàng đầu, giúp bạn chọn đúng cấu hình cho đúng mục đích sử dụng.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {VALUES.map((v, i) => (
              <div key={i} className="bg-slate-50/80 border border-slate-100 rounded-[2rem] p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-brand-600 mb-4">
                  {v.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">{v.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-[5%] max-w-[1400px] pb-24">
        <div className="relative bg-slate-950 rounded-[3rem] p-12 md:p-16 text-center overflow-hidden">
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-brand-600/20 rounded-full blur-[100px]"></div>
          <Users size={32} className="text-brand-500 mx-auto mb-6 relative z-10" />
          <h2 className="text-2xl md:text-3xl font-black text-white mb-4 tracking-tight relative z-10">
            Sẵn sàng tìm chiếc laptop phù hợp với bạn?
          </h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto relative z-10">
            Liên hệ ngay với đội ngũ LaptopCenter để được tư vấn miễn phí.
          </p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 bg-brand-600 text-white font-bold py-4 px-8 rounded-2xl hover:bg-white hover:text-brand-600 transition-all relative z-10"
          >
            <Award size={18} /> Liên hệ tư vấn
          </a>
          <p className="text-slate-500 text-xs mt-8 relative z-10">
            Showroom: 230 Lê Hồng Phong, Cần Thơ
          </p>
        </div>
      </section>
    </div>
  );
}
