export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-500">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="font-semibold tracking-wide uppercase text-xs">Đang tải cấu hình thiết bị...</p>
    </div>
  );
}
