import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer"; // 1. Import Footer đã tối ưu

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "LaptopCenter - Thế giới Laptop chính hãng",
  description: "Hệ thống bán lẻ laptop uy tín, chất lượng cao",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Header />
        
        {/* Thêm min-height để đẩy Footer xuống đáy nếu nội dung trang quá ngắn */}
        <main style={{ minHeight: '80vh' }}>
          {children}
        </main>

        <Footer /> {/* 2. Đặt Footer ở đây để hiện ở mọi trang */}
      </body>
    </html>
  );
}