import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LayoutWrapper from "@/components/LayoutWrapper";
import { Inter } from 'next/font/google'

// PHẢI CÓ PHẦN NÀY: Định nghĩa font ở ngoài hàm RootLayout
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({ 
  subsets: ['latin', 'vietnamese'], // Bắt buộc phải có vietnamese
  weight: ['400', '700', '900'],
})

export const metadata = {
  title: "LaptopCenter - Thế giới Laptop chính hãng",
  description: "Hệ thống bán lẻ laptop uy tín, chất lượng cao",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {/* LayoutWrapper sẽ xử lý việc ẩn/hiện Header và Footer */}
        <LayoutWrapper>
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}