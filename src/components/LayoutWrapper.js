'use client';
import { usePathname } from 'next/navigation';
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  
  // Kiểm tra nếu đường dẫn bắt đầu bằng /admin
  const isAdminPage = pathname.startsWith('/admin');

  return (
    <>
      {/* Chỉ hiện Header nếu KHÔNG PHẢI trang admin */}
      {!isAdminPage && <Header />}
      
      <main style={{ minHeight: isAdminPage ? '100vh' : '80vh' }}>
        {children}
      </main>

      {/* Chỉ hiện Footer nếu KHÔNG PHẢI trang admin */}
      {!isAdminPage && <Footer />}
    </>
  );
}