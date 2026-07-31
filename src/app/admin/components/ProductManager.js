'use client';
import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus, Edit, Trash2, Search, Printer, FileDown,
  X, Loader2, ChevronRight, RotateCcw, Archive, Package2,
  Cpu, HardDrive, Tag, Shield,
  Eye, CheckCircle2, AlertCircle, Monitor, Laptop,
} from 'lucide-react';
import ProductForm from './ProductForm';
import { OPTIONS } from './ProductForm';
import { ROLES } from '@/lib/roles';

// Danh sách + sửa sản phẩm (trang /admin/products). Tạo mới nằm ở trang
// riêng /admin/products/create, dùng chung ProductForm với modal sửa ở đây.
// Có 2 view: Sản phẩm (mặc định) và Thùng rác (chỉ Admin, xoá mềm/khôi phục).
const ProductManager = ({ products: initialProducts = [] }) => {
  const [products, setProducts] = useState(initialProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('Tất cả');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState('active'); // 'active' | 'trash'
  const [trashProducts, setTrashProducts] = useState([]);
  const [trashLoading, setTrashLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const itemsPerPage = 8;

  useEffect(() => {
    fetch('/api/users/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => setIsAdmin(Number(me?.role) === ROLES.ADMIN))
      .catch(() => setIsAdmin(false));
  }, []);

  useEffect(() => {
    if (view !== 'trash') return;
    setTrashLoading(true);
    fetch('/api/products?trash=1')
      .then((r) => r.json())
      .then((data) => setTrashProducts(Array.isArray(data) ? data : []))
      .catch(() => setTrashProducts([]))
      .finally(() => setTrashLoading(false));
  }, [view]);

  const categories = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      const name = p.category_name || 'Khác';
      counts[name] = (counts[name] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [products]);

  const sourceList = view === 'trash' ? trashProducts : products;

  const filteredProducts = useMemo(() => {
    return sourceList.filter(p => {
      const matchSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchBrand = selectedBrand === 'Tất cả' || p.brand === selectedBrand;
      const matchCategory = selectedCategory === 'Tất cả' || p.category_name === selectedCategory;
      return matchSearch && matchBrand && matchCategory;
    });
  }, [sourceList, searchTerm, selectedBrand, selectedCategory]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentData = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    if (!window.confirm('Chuyển sản phẩm này vào thùng rác?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi xoá sản phẩm');
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const handleRestore = async (id) => {
    if (!window.confirm('Khôi phục sản phẩm này?')) return;

    try {
      const res = await fetch(`/api/admin/products/${id}/restore`, { method: 'POST' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi khôi phục sản phẩm');
      setTrashProducts((prev) => prev.filter((p) => p.id !== id));
      setProducts((prev) => [result, ...prev]);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const switchView = (nextView) => {
    setView(nextView);
    setSearchTerm('');
    setSelectedBrand('Tất cả');
    setSelectedCategory('Tất cả');
    setCurrentPage(1);
  };

  const openModal = (product = null) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleUpdateState = (updatedProduct, isNew) => {
    if (isNew) setProducts(prev => [updatedProduct, ...prev]);
    else setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    setIsModalOpen(false);
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);

      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text('DANH SÁCH SẢN PHẨM - LAPTOPCENTER', 14, 18);
      doc.setFontSize(10);
      doc.text(`Ngày xuất: ${new Date().toLocaleString('vi-VN')}`, 14, 26);
      doc.text(`Tổng số: ${filteredProducts.length} sản phẩm`, 14, 32);

      autoTable(doc, {
        startY: 40,
        head: [['Tên sản phẩm', 'Hãng', 'Danh mục', 'Giá bán', 'Tồn kho']],
        body: filteredProducts.map((p) => [
          p.name,
          p.brand || '',
          p.category_name || '',
          `${Number(p.price).toLocaleString('vi-VN')}đ`,
          String(p.stock_quantity ?? 0),
        ]),
        styles: { fontSize: 8 },
      });

      doc.save(`danh-sach-san-pham-${Date.now()}.pdf`);
    } catch (err) {
      alert('Lỗi xuất PDF: ' + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl shadow-brand-100">
            <Laptop size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Kho Hàng Laptop</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Cloud & Local Synced</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => window.print()} className="px-5 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 font-black text-xs uppercase tracking-wider">
            <Printer size={18} /> In danh sách
          </button>
          <button onClick={handleExportPdf} disabled={isExporting} className="px-5 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 font-black text-xs uppercase tracking-wider disabled:opacity-50">
            {isExporting ? <Loader2 size={18} className="animate-spin" /> : <FileDown size={18} />} Xuất PDF
          </button>
          {view === 'active' && (
            <Link href="/admin/products/create" className="bg-slate-900 text-white px-7 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-brand-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest">
              <Plus size={20} /> Nhập máy mới
            </Link>
          )}
        </div>
      </header>

      {/* View tabs: Sản phẩm / Thùng rác */}
      {isAdmin && (
        <div className="flex items-center gap-2 no-print">
          <button
            onClick={() => switchView('active')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all ${view === 'active' ? 'bg-slate-900 text-white' : 'bg-white text-slate-400 border border-slate-200 hover:text-slate-600'}`}
          >
            <Package2 size={14} /> Sản phẩm
          </button>
          <button
            onClick={() => switchView('trash')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all ${view === 'trash' ? 'bg-brand-600 text-white' : 'bg-white text-slate-400 border border-slate-200 hover:text-brand-600'}`}
          >
            <Archive size={14} /> Thùng rác
          </button>
        </div>
      )}

      {view === 'trash' && (
        <div className="flex items-center gap-3 bg-brand-50 border border-brand-100 text-brand-600 rounded-2xl px-5 py-3.5 text-xs font-bold no-print">
          <AlertCircle size={16} />
          Sản phẩm trong thùng rác đã ẩn khỏi website. Chỉ Admin khôi phục được.
        </div>
      )}

      {/* Filter Bar */}
      <section className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Tìm theo tên máy, hãng..."
              className="w-full bg-slate-50 border-none py-4 pl-14 pr-6 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl ring-1 ring-slate-100">
            <Tag size={16} className="ml-2 text-slate-400" />
            <select
              className="bg-transparent border-none py-2 pr-8 pl-1 rounded-xl text-sm font-black text-slate-600 outline-none cursor-pointer"
              value={selectedBrand}
              onChange={(e) => { setSelectedBrand(e.target.value); setCurrentPage(1); }}
            >
              <option value="Tất cả">Tất cả hãng</option>
              {OPTIONS.brands.map(brand => <option key={brand} value={brand}>{brand}</option>)}
            </select>
          </div>
        </div>

        {/* Category pill filter */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => { setSelectedCategory('Tất cả'); setCurrentPage(1); }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-black transition-all ${selectedCategory === 'Tất cả' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
            >
              Tất cả
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${selectedCategory === 'Tất cả' ? 'bg-white/20' : 'bg-slate-200 text-slate-500'}`}>{sourceList.length}</span>
            </button>
            {categories.map(([name, count]) => (
              <button
                key={name}
                onClick={() => { setSelectedCategory(name); setCurrentPage(1); }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-black transition-all ${selectedCategory === name ? 'bg-brand-600 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
              >
                {name}
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${selectedCategory === name ? 'bg-white/20' : 'bg-slate-200 text-slate-500'}`}>{count}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <main className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden p-3">
        {view === 'trash' && trashLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-brand-600 mb-3" />
            <p className="text-slate-400 text-xs font-bold">Đang tải thùng rác...</p>
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-[2px]">
                <th className="px-6 py-4">Sản phẩm & Nhãn</th>
                <th className="px-6 py-4">Cấu hình</th>
                <th className="px-6 py-4">Giá bán</th>
                {view === 'trash' ? (
                  <th className="px-6 py-4">Xoá lúc</th>
                ) : (
                  <th className="px-6 py-4">Kho hàng</th>
                )}
                <th className="px-6 py-4 text-center no-print">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((product) => (
                <tr key={product.id} className="group hover:bg-slate-50 transition-all duration-300">
                  <td className="px-6 py-4 bg-white group-hover:bg-transparent rounded-l-[28px] border-y border-l border-transparent group-hover:border-slate-100">
                    <div className="flex items-center gap-5">
                      <div className={`w-16 h-16 bg-slate-50 rounded-2xl p-2 border border-slate-100 shadow-sm overflow-hidden ${view === 'trash' ? 'grayscale opacity-60' : ''}`}>
                        <img src={product.image_main} alt="" className="w-full h-full object-contain" />
                      </div>
                      <div className="space-y-1.5">
                        <p className={`font-black text-sm line-clamp-1 uppercase tracking-tighter ${view === 'trash' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{product.name}</p>
                        <div className="flex items-center gap-2">
                          {view === 'trash' ? (
                            <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg border bg-brand-50 text-brand-500 border-brand-100">
                              <Trash2 size={10} />
                              <span className="text-[8px] font-black uppercase">Đã xoá</span>
                            </div>
                          ) : (
                            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border ${product.status === 1 ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                              {product.status === 1 ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                              <span className="text-[8px] font-black uppercase">{product.status === 1 ? 'Đang bán' : 'Ẩn'}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 group-hover:border-y group-hover:border-slate-100">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-black text-brand-600 uppercase tracking-tight">{product.brand} • {product.category_name}</p>
                      <div className="flex items-center gap-3 text-slate-400">
                        <div className="flex items-center gap-1"><Cpu size={12}/> <span className="text-[10px] font-bold">{product.ram}</span></div>
                        <div className="flex items-center gap-1"><HardDrive size={12}/> <span className="text-[10px] font-bold">{product.storage}</span></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 group-hover:border-y group-hover:border-slate-100">
                    <p className="font-black text-slate-800 text-sm tabular-nums">{Number(product.price).toLocaleString()}₫</p>
                    <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md font-black uppercase tracking-widest mt-1 inline-block italic">
                      {product.condition}
                    </span>
                  </td>
                  {view === 'trash' ? (
                    <td className="px-6 py-4 group-hover:border-y group-hover:border-slate-100">
                      <span className="text-[11px] font-bold text-slate-500">
                        {product.deleted_at ? new Date(product.deleted_at).toLocaleString('vi-VN') : '—'}
                      </span>
                    </td>
                  ) : (
                    <td className="px-6 py-4 group-hover:border-y group-hover:border-slate-100">
                      <div className="space-y-2">
                        <span className="text-[10px] font-black text-slate-600 uppercase">Tồn: {product.stock_quantity} máy</span>
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${product.stock_quantity > 5 ? 'bg-green-500' : product.stock_quantity > 0 ? 'bg-amber-500' : 'bg-brand-500'}`}
                            style={{ width: `${Math.min((product.stock_quantity / 20) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4 no-print text-center rounded-r-[28px] group-hover:border-y group-hover:border-r group-hover:border-slate-100">
                    <div className="flex items-center justify-center gap-1">
                      {view === 'trash' ? (
                        <button onClick={() => handleRestore(product.id)} className="p-2.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all" title="Khôi phục"><RotateCcw size={18}/></button>
                      ) : (
                        <>
                          <button onClick={() => setViewProduct(product)} className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={18}/></button>
                          <button onClick={() => openModal(product)} className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Edit size={18}/></button>
                          {isAdmin && (
                            <button onClick={() => handleDelete(product.id)} className="p-2.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"><Trash2 size={18}/></button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {currentData.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-slate-300">
                    <Archive size={32} className="mx-auto mb-3" />
                    <p className="text-xs font-black uppercase tracking-wider">
                      {view === 'trash' ? 'Thùng rác trống' : 'Không tìm thấy sản phẩm nào'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 py-6 no-print">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`w-9 h-9 rounded-xl font-black text-xs transition-all ${currentPage === i + 1 ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </main>

      {viewProduct && (
         <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden relative">
            <button onClick={() => setViewProduct(null)} className="absolute right-8 top-8 z-10 p-2 bg-slate-100 rounded-full text-slate-400 hover:text-brand-600"><X size={24}/></button>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="bg-slate-50 p-12 flex items-center justify-center border-r border-slate-100">
                <img src={viewProduct.image_main} className="w-full h-auto object-contain max-h-[350px]" alt="" />
              </div>
              <div className="p-12 space-y-6">
                <header>
                  <span className="text-[10px] font-black uppercase text-brand-600 tracking-[3px]">{viewProduct.brand}</span>
                  <h5 className="text-2xl font-black text-slate-800 leading-tight mt-1">{viewProduct.name}</h5>
                </header>
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex items-center gap-3"><Cpu className="text-slate-400" size={20}/> <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vi xử lý</p><p className="text-sm font-bold">{viewProduct.cpu || 'N/A'}</p></div></div>
                  <div className="flex items-center gap-3"><Monitor className="text-slate-400" size={20}/> <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Màn hình</p><p className="text-sm font-bold">{viewProduct.screen || 'N/A'}</p></div></div>
                </div>
                <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                  <p className="text-3xl font-black text-brand-600">{Number(viewProduct.price).toLocaleString()}₫</p>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase italic">Trong kho</p>
                    <p className="font-bold text-slate-800">{viewProduct.stock_quantity} Máy</p>
                  </div>
                </div>
                <button onClick={() => setViewProduct(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-brand-600 transition-all text-xs">Đóng</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-6xl rounded-[48px] p-10 shadow-2xl relative my-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute right-10 top-10 text-slate-300 hover:text-brand-600"><X size={32}/></button>
            <header className="mb-10 flex items-center gap-4">
              <div className="w-2 h-10 bg-brand-600 rounded-full" />
              <h4 className="text-3xl font-black uppercase text-slate-800">Cập nhật</h4>
            </header>
            <ProductForm
              product={editingProduct}
              onSuccess={handleUpdateState}
              onCancel={() => setIsModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManager;
