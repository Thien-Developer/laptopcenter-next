import {
  ShieldCheck, Truck, RefreshCw, Zap, Users, Award, Laptop,
  MapPin, Phone, Mail, Search, CreditCard, PackageCheck, Sparkles,
} from 'lucide-react';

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

const HERO_BADGES = ["8 năm hoạt động", "12.000+ khách hàng", "100% hàng chính hãng", "Bảo hành toàn quốc"];

const MILESTONES = [
  { year: "2018", title: "Ngày đầu tiên", desc: "Mở cửa hàng đầu tiên tại Cần Thơ, khởi đầu với vài chục mẫu laptop văn phòng và gaming." },
  { year: "2020", title: "Mở rộng đối tác", desc: "Trở thành đại lý phân phối trực tiếp của nhiều thương hiệu laptop lớn, đa dạng hoá danh mục sản phẩm." },
  { year: "2022", title: "Chuyển đổi số", desc: "Ra mắt nền tảng mua hàng trực tuyến, hỗ trợ giao hàng toàn quốc và thanh toán không tiền mặt." },
  { year: "2024", title: "Cột mốc 10.000 khách hàng", desc: "Vượt mốc 10.000 khách hàng tin dùng, mở rộng đội ngũ kỹ thuật hỗ trợ 24/7." },
  { year: "2026", title: "Hiện tại", desc: "12.000+ khách hàng, 100+ mẫu máy đang phân phối, tiếp tục đầu tư vào trải nghiệm mua sắm và hậu mãi." },
];

const PROCESS_STEPS = [
  { icon: <Search />, title: "Tìm & so sánh", desc: "Lọc theo nhu cầu, thương hiệu, ngân sách — xem cấu hình chi tiết từng máy." },
  { icon: <CreditCard />, title: "Đặt hàng & thanh toán", desc: "Chọn COD hoặc chuyển khoản, áp mã giảm giá nếu có, xác nhận đơn trong vài phút." },
  { icon: <PackageCheck />, title: "Nhận máy & bảo hành", desc: "Giao nhanh tận nơi, kiểm tra máy trước khi thanh toán, bảo hành chính hãng đi kèm." },
];

const DISTRIBUTED_BRANDS = ['Apple', 'Asus', 'Dell', 'HP', 'Lenovo', 'MSI', 'Acer', 'Gigabyte', 'Microsoft', 'Samsung'];

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen font-sans antialiased text-slate-900">
      {/* HERO */}
      <section className="relative bg-slate-950 py-24 md:py-32 overflow-hidden">
        <div className="absolute top-1/3 -left-20 w-96 h-96 bg-brand-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-24 -right-10 w-80 h-80 bg-brand-500/10 rounded-full blur-[100px]"></div>
        <div className="container mx-auto px-[5%] max-w-[1400px] relative z-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="h-[1px] w-8 bg-brand-500"></span>
            <span className="text-brand-500 font-bold tracking-[0.4em] text-[10px] md:text-xs uppercase">Về chúng tôi</span>
            <span className="h-[1px] w-8 bg-brand-500"></span>
          </div>
          <h1 className="text-[clamp(2.2rem,6vw,4rem)] font-black text-white leading-tight tracking-tight mb-6">
            LAPTOP<span className="text-brand-500">CENTER</span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed font-medium mb-8">
            Hệ thống bán lẻ laptop Gaming, Văn phòng và MacBook uy tín hàng đầu Việt Nam.
            Cam kết chất lượng chính hãng và dịch vụ hậu mãi tốt nhất.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {HERO_BADGES.map((badge, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-bold tracking-wide backdrop-blur-sm"
              >
                <Sparkles size={12} className="text-brand-500" /> {badge}
              </span>
            ))}
          </div>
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
              <div key={i} className="relative bg-slate-50/80 border border-slate-100 rounded-[2rem] p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <span className="absolute top-5 right-6 text-2xl font-black text-slate-200 tracking-tighter select-none">
                  {String(i + 1).padStart(2, '0')}
                </span>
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

      {/* HÀNH TRÌNH PHÁT TRIỂN */}
      <section className="py-24 bg-slate-50/60">
        <div className="container mx-auto px-[5%] max-w-[1400px]">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Award size={14} className="text-brand-500" />
              <span className="text-brand-600 font-black tracking-widest text-[10px] uppercase">Hành trình phát triển</span>
            </div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-black text-slate-900 tracking-tighter">
              8 năm đồng hành cùng khách hàng
            </h2>
          </div>

          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-[27px] md:left-1/2 top-2 bottom-2 w-[2px] bg-slate-200 md:-translate-x-1/2"></div>
            <div className="space-y-10">
              {MILESTONES.map((m, i) => (
                <div key={i} className={`relative flex items-start md:items-center gap-6 md:gap-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className="shrink-0 w-14 h-14 rounded-2xl bg-slate-950 text-brand-500 flex items-center justify-center font-black text-xs relative z-10 shadow-lg">
                    {m.year}
                  </div>
                  <div className={`flex-1 bg-white border border-slate-100 rounded-[1.75rem] p-6 shadow-sm ${i % 2 === 0 ? 'md:ml-8' : 'md:mr-8'}`}>
                    <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight mb-1">{m.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* QUY TRÌNH MUA HÀNG */}
      <section className="py-24">
        <div className="container mx-auto px-[5%] max-w-[1400px]">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-2 mb-4">
              <PackageCheck size={14} className="text-brand-500" />
              <span className="text-brand-600 font-black tracking-widest text-[10px] uppercase">Đơn giản chỉ với 3 bước</span>
            </div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-black text-slate-900 tracking-tighter">
              Mua laptop chưa bao giờ dễ dàng hơn
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {PROCESS_STEPS.map((step, i) => (
              <div key={i} className="relative bg-white border border-slate-100 rounded-[2rem] p-8 shadow-sm text-center">
                <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-6">
                  {step.icon}
                </div>
                <span className="inline-block text-[10px] font-black text-brand-600 tracking-widest uppercase mb-2">
                  Bước {i + 1}
                </span>
                <h3 className="font-black text-slate-900 text-base mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* THƯƠNG HIỆU PHÂN PHỐI */}
      <section className="py-24 bg-slate-50/60">
        <div className="container mx-auto px-[5%] max-w-[1400px]">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <ShieldCheck size={14} className="text-brand-500" />
              <span className="text-brand-600 font-black tracking-widest text-[10px] uppercase">Đối tác chính hãng</span>
            </div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-black text-slate-900 tracking-tighter">
              Thương hiệu chúng tôi phân phối
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {DISTRIBUTED_BRANDS.map((brand) => (
              <div
                key={brand}
                className="h-20 md:h-24 bg-white border border-slate-200 rounded-2xl flex items-center justify-center shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <span className="font-black text-base md:text-lg tracking-tight uppercase text-slate-700">
                  {brand}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-[5%] max-w-[1400px] py-24">
        <div className="relative bg-slate-950 rounded-[3rem] p-12 md:p-16 text-center overflow-hidden">
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-brand-600/20 rounded-full blur-[100px]"></div>
          <div className="absolute -top-16 -left-16 w-72 h-72 bg-brand-500/10 rounded-full blur-[100px]"></div>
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

          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 mt-10 pt-8 border-t border-white/10 relative z-10">
            <span className="inline-flex items-center gap-2 text-slate-400 text-xs font-bold">
              <MapPin size={14} className="text-brand-500" /> 230 Lê Hồng Phong, Cần Thơ
            </span>
            <span className="inline-flex items-center gap-2 text-slate-400 text-xs font-bold">
              <Phone size={14} className="text-brand-500" /> 1900 8198
            </span>
            <span className="inline-flex items-center gap-2 text-slate-400 text-xs font-bold">
              <Mail size={14} className="text-brand-500" /> support@laptopcenter.vn
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
