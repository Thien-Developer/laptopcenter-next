'use client';
import React, { useState, useMemo, useRef, useEffect, memo } from 'react';
import {
  Plus, Edit, Trash2, Search, Printer,
  X, Image as ImageIcon, Loader2, ChevronLeft, ChevronRight,
  Cpu, HardDrive, Battery, Shield, Settings2,
  LayoutDashboard, Package, Tag, Layers, Info, History,
  Eye, Flame, CheckCircle2, AlertCircle, Monitor, Laptop, ExternalLink, RefreshCw,
  Sparkles, ScanEye, Zap, Images
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

// --- CONFIG OPTIONS ---
const OPTIONS = {
  brands: ['Apple', 'Asus', 'Dell', 'HP', 'Lenovo', 'MSI', 'Acer', 'Gigabyte', 'Surface', 'LG'],
  os: ['Windows 10', 'Windows 11', 'macOS', 'Linux', 'ChromeOS', 'Không có OS'],
  ram: ['8GB', '16GB', '32GB', '64GB', '128GB'],
  storage: ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD', '4TB SSD'],
  battery: ['45Wh', '50Wh', '56Wh', '60Wh', '70Wh', '75Wh', '80Wh', '90Wh', '99Wh'],
  condition: ['Mới 100%', 'Like New 99%', '98%', '95%', 'Cũ (Second Hand)'],
  category: ['Laptop Gaming', 'Laptop Văn Phòng', 'Laptop Đồ họa', 'Workstation', 'Ultrabook', 'MacBook']
};

const InputField = memo(({ label, name, type = "text", value, onChange, required = false, isSelect = false, selectOptions = [], icon: Icon, placeholder }) => (
  <div className="space-y-1.5">
    <div className="flex items-center gap-2 ml-2">
      {Icon && <Icon size={12} className="text-slate-400" />}
      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{label}</label>
    </div>
    {isSelect ? (
      <div className="relative">
        <select 
          className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-red-500/20 font-bold text-sm cursor-pointer appearance-none transition-all"
          value={value || ''}
          onChange={(e) => onChange(name, e.target.value)}
          required={required}
        >
          <option value="">Chọn {label}</option>
          {selectOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
      </div>
    ) : (
      <input 
        className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-red-500/20 font-bold text-sm transition-all" 
        type={type} 
        placeholder={placeholder}
        value={value || ''} 
        onChange={(e) => onChange(name, e.target.value)} 
        required={required} 
      />
    )}
  </div>
));
InputField.displayName = 'InputField';

const ProductManager = ({ products: initialProducts = [] }) => {
  const [products, setProducts] = useState(initialProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const itemsPerPage = 8;

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchBrand = selectedBrand === 'Tất cả' || p.brand === selectedBrand;
      return matchSearch && matchBrand;
    });
  }, [products, searchTerm, selectedBrand]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentData = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // --- DELETE HANDLER ---
  const handleDelete = async (id) => {
    if (!window.confirm('Hành động này không thể hoàn tác. Xóa sản phẩm này?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi xoá sản phẩm');
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const openModal = (product = null) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleUpdateState = (updatedProduct, isNew) => {
    if (isNew) setProducts(prev => [updatedProduct, ...prev]);
    else setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700 p-6 bg-slate-50/50 min-h-screen">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl shadow-red-100">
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
          <button onClick={() => openModal()} className="bg-slate-900 text-white px-7 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-red-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest">
            <Plus size={20} /> Nhập máy mới
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <section className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Tìm theo tên máy, hãng..." 
            className="w-full bg-slate-50 border-none py-4 pl-14 pr-6 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-red-500/20 font-bold text-sm"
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
      </section>

      {/* Main Table Content (Dữ liệu từ products state) */}
      <main className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden p-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-[2px]">
                <th className="px-6 py-4">Sản phẩm & Nhãn</th>
                <th className="px-6 py-4">Cấu hình</th>
                <th className="px-6 py-4">Giá bán</th>
                <th className="px-6 py-4">Kho hàng</th>
                <th className="px-6 py-4 text-center no-print">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((product) => (
                <tr key={product.id} className="group hover:bg-slate-50 transition-all duration-300">
                  <td className="px-6 py-4 bg-white group-hover:bg-transparent rounded-l-[28px] border-y border-l border-transparent group-hover:border-slate-100">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 bg-slate-50 rounded-2xl p-2 border border-slate-100 shadow-sm overflow-hidden">
                        <img src={product.image_main} alt="" className="w-full h-full object-contain" />
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-black text-slate-800 text-sm line-clamp-1 uppercase tracking-tighter">{product.name}</p>
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border ${product.status === 1 ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                            {product.status === 1 ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                            <span className="text-[8px] font-black uppercase">{product.status === 1 ? 'Đang bán' : 'Ẩn'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 group-hover:border-y group-hover:border-slate-100">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-black text-red-600 uppercase tracking-tight">{product.brand} • {product.category_name}</p>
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
                  <td className="px-6 py-4 group-hover:border-y group-hover:border-slate-100">
                    <div className="space-y-2">
                      <span className="text-[10px] font-black text-slate-600 uppercase">Tồn: {product.stock_quantity} máy</span>
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${product.stock_quantity > 5 ? 'bg-green-500' : product.stock_quantity > 0 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${Math.min((product.stock_quantity / 20) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 no-print text-center rounded-r-[28px] group-hover:border-y group-hover:border-r group-hover:border-slate-100">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => setViewProduct(product)} className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Eye size={18}/></button>
                      <button onClick={() => openModal(product)} className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Edit size={18}/></button>
                      <button onClick={() => handleDelete(product.id)} className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modals remain the same but use updated handleSubmit */}
      {viewProduct && (
         <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden relative">
            <button onClick={() => setViewProduct(null)} className="absolute right-8 top-8 z-10 p-2 bg-slate-100 rounded-full text-slate-400 hover:text-red-600"><X size={24}/></button>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="bg-slate-50 p-12 flex items-center justify-center border-r border-slate-100">
                <img src={viewProduct.image_main} className="w-full h-auto object-contain max-h-[350px]" alt="" />
              </div>
              <div className="p-12 space-y-6">
                <header>
                  <span className="text-[10px] font-black uppercase text-red-600 tracking-[3px]">{viewProduct.brand}</span>
                  <h5 className="text-2xl font-black text-slate-800 leading-tight mt-1">{viewProduct.name}</h5>
                </header>
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex items-center gap-3"><Cpu className="text-slate-400" size={20}/> <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vi xử lý</p><p className="text-sm font-bold">{viewProduct.cpu || 'N/A'}</p></div></div>
                  <div className="flex items-center gap-3"><Monitor className="text-slate-400" size={20}/> <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Màn hình</p><p className="text-sm font-bold">{viewProduct.screen || 'N/A'}</p></div></div>
                </div>
                <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                  <p className="text-3xl font-black text-red-600">{Number(viewProduct.price).toLocaleString()}₫</p>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase italic">Trong kho</p>
                    <p className="font-bold text-slate-800">{viewProduct.stock_quantity} Máy</p>
                  </div>
                </div>
                <button onClick={() => setViewProduct(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-red-600 transition-all text-xs">Đóng</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <ProductFormModal 
          product={editingProduct} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={handleUpdateState} 
        />
      )}
    </div>
  );
};

// --- MODAL FORM WITH SYNC LOGIC ---
const ProductFormModal = ({ product, onClose, onSuccess }) => {
  const [formData, setFormData] = useState(product || {
    name: '', category_name: 'Laptop Đồ họa', brand: 'Asus', condition: 'Mới 100%',
    cpu: '', ram: '16GB', storage: '512GB SSD', vga: '', screen: '',
    battery: '60Wh', os: 'Windows 11', weight_size: '', ports: '',
    price: 0, old_price: 0, stock_quantity: 1,
    image_main: '', description: '', short_description: '', is_featured: 0, status: 1
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isReadingImage, setIsReadingImage] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const fileInputRef = useRef(null);
  const aiImageInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  // Nạp ảnh phụ hiện có khi mở form sửa sản phẩm
  useEffect(() => {
    if (product?.id) {
      supabase
        .from('product_images')
        .select('image_url')
        .eq('product_id', product.id)
        .order('sort_order', { ascending: true })
        .then(({ data }) => setGalleryImages((data || []).map((r) => r.image_url)));
    }
  }, [product?.id]);

  const handleUpdateField = (name, value) => setFormData(prev => ({ ...prev, [name]: value }));

  const handleGalleryFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remaining = 4 - galleryImages.length;
    if (remaining <= 0) {
      alert('Đã đủ 4 ảnh phụ, xoá bớt trước khi thêm ảnh mới.');
      return;
    }
    setIsUploadingGallery(true);
    try {
      const filesToUpload = files.slice(0, remaining);
      const uploadedUrls = [];
      for (const file of filesToUpload) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Lỗi tải ảnh phụ');
        uploadedUrls.push(result.publicUrl);
      }
      setGalleryImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) { alert('Lỗi: ' + err.message); }
    finally {
      setIsUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const removeGalleryImage = (index) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  const moveGalleryImage = (index, direction) => {
    setGalleryImages((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleGenerateDescription = async () => {
    if (!formData.name?.trim()) {
      alert('Vui lòng nhập tên sản phẩm trước khi tạo mô tả bằng AI.');
      return;
    }
    setIsGeneratingDesc(true);
    try {
      const res = await fetch('/api/admin/ai/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name, brand: formData.brand, category_name: formData.category_name,
          cpu: formData.cpu, ram: formData.ram, storage: formData.storage, vga: formData.vga,
          screen: formData.screen, battery: formData.battery, os: formData.os,
          weight_size: formData.weight_size, ports: formData.ports,
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tạo mô tả');
      setFormData(prev => ({ ...prev, description: result.description, short_description: result.short_description }));
    } catch (err) { alert('Lỗi AI: ' + err.message); }
    finally { setIsGeneratingDesc(false); }
  };

  const handleReadImageWithAI = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsReadingImage(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/ai/extract-from-image', { method: 'POST', body: fd });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi đọc ảnh bằng AI');

      // Chỉ điền vào các trường đang trống, không ghi đè dữ liệu admin đã nhập
      setFormData(prev => ({
        ...prev,
        name: prev.name || result.name || prev.name,
        brand: result.brand && OPTIONS.brands.includes(result.brand) ? result.brand : prev.brand,
        cpu: prev.cpu || result.cpu || prev.cpu,
        ram: prev.ram, // giữ nguyên select RAM, không auto-đổi dropdown
      }));
      if (result.description) {
        alert('AI mô tả ảnh: ' + result.description + (result.cpu || result.ram || result.name ? '\n\nĐã tự điền các trường nhận diện được (nếu đang trống). Vui lòng kiểm tra lại.' : '\n\n(Không đọc được thông số cụ thể từ ảnh, chỉ có mô tả chung.)'));
      }
    } catch (err) { alert('Lỗi AI: ' + err.message); }
    finally {
      setIsReadingImage(false);
      if (aiImageInputRef.current) aiImageInputRef.current.value = '';
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tải ảnh');

      handleUpdateField('image_main', result.publicUrl);
    } catch (err) { alert('Lỗi tải ảnh: ' + err.message); }
    finally { setIsUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = { ...formData };
      delete dataToSave.created_at;

      const url = product?.id ? `/api/products/${product.id}` : '/api/products';
      const method = product?.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave),
      });
      const finalProduct = await res.json();
      if (!res.ok) throw new Error(finalProduct.message || 'Lỗi lưu sản phẩm');

      // Lưu ảnh phụ sau khi đã có id sản phẩm (tạo mới hoặc cập nhật)
      await fetch(`/api/admin/products/${finalProduct.id}/images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: galleryImages }),
      });

      onSuccess(finalProduct, !product);
      onClose();
    } catch (err) { alert('Lỗi: ' + err.message); }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-white w-full max-w-6xl rounded-[48px] p-10 shadow-2xl relative my-auto">
        <button onClick={onClose} className="absolute right-10 top-10 text-slate-300 hover:text-red-600"><X size={32}/></button>
        <header className="mb-10 flex items-center gap-4">
          <div className="w-2 h-10 bg-red-600 rounded-full" />
          <h4 className="text-3xl font-black uppercase text-slate-800">{product ? 'Cập nhật' : 'Nhập máy'}</h4>
        </header>
        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="space-y-6">
              <div onClick={() => !isUploading && fileInputRef.current.click()} className="aspect-square bg-slate-50 rounded-[40px] border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden relative border-slate-200 hover:border-red-500 transition-all group">
                {formData.image_main ? <img src={formData.image_main} className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform" /> : <div className="text-center"><ImageIcon className="text-slate-200 mx-auto" size={48} /><p className="text-[10px] font-black text-slate-300 uppercase mt-4">Tải ảnh máy</p></div>}
                {isUploading && <div className="absolute inset-0 bg-white/90 flex items-center justify-center"><Loader2 className="animate-spin text-red-600" size={32} /></div>}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              </div>

              <button
                type="button"
                onClick={() => !isReadingImage && aiImageInputRef.current.click()}
                disabled={isReadingImage}
                className="w-full flex items-center justify-center gap-2 py-3 bg-purple-50 text-purple-700 rounded-2xl font-black text-[11px] uppercase tracking-wider hover:bg-purple-100 transition-all disabled:opacity-50"
              >
                {isReadingImage ? <Loader2 size={16} className="animate-spin" /> : <ScanEye size={16} />}
                {isReadingImage ? 'AI đang đọc ảnh...' : 'Đọc thông tin từ ảnh (AI)'}
              </button>
              <input type="file" ref={aiImageInputRef} onChange={handleReadImageWithAI} className="hidden" accept="image/jpeg,image/png,image/webp" />

              <InputField icon={Tag} label="Giá bán (VND)" name="price" type="number" value={formData.price} onChange={handleUpdateField} required />
              <div className="grid grid-cols-2 gap-4">
                <InputField icon={Package} label="Số lượng" name="stock_quantity" type="number" value={formData.stock_quantity} onChange={handleUpdateField} required />
                <InputField icon={Shield} label="Tình trạng" name="condition" isSelect selectOptions={OPTIONS.condition} value={formData.condition} onChange={handleUpdateField} required />
              </div>
            </div>
            <div className="space-y-6">
              <InputField label="Model máy" name="name" placeholder="ROG Strix G16" value={formData.name} onChange={handleUpdateField} required />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Thương hiệu" name="brand" isSelect selectOptions={OPTIONS.brands} value={formData.brand} onChange={handleUpdateField} required />
                <InputField label="Dòng máy" name="category_name" isSelect selectOptions={OPTIONS.category} value={formData.category_name} onChange={handleUpdateField} required />
              </div>
              <InputField icon={Cpu} label="RAM" name="ram" isSelect selectOptions={OPTIONS.ram} value={formData.ram} onChange={handleUpdateField} />
              <InputField icon={HardDrive} label="Ổ cứng" name="storage" isSelect selectOptions={OPTIONS.storage} value={formData.storage} onChange={handleUpdateField} />
            </div>
            <div className="space-y-6">
              <InputField label="CPU chi tiết" name="cpu" placeholder="i9-13980HX" value={formData.cpu} onChange={handleUpdateField} />
              <InputField icon={Zap} label="Card đồ họa (VGA)" name="vga" placeholder="RTX 4060 8GB" value={formData.vga} onChange={handleUpdateField} />
              <InputField label="Màn hình" name="screen" placeholder="16 inch 240Hz" value={formData.screen} onChange={handleUpdateField} />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sản phẩm HOT?</label>
                  <select className="w-full bg-slate-50 p-3.5 rounded-2xl ring-1 ring-slate-100 font-bold text-sm outline-none" value={formData.is_featured} onChange={e => handleUpdateField('is_featured', parseInt(e.target.value))}>
                    <option value={0}>Thường</option>
                    <option value={1}>Bật HOT</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Trạng thái web</label>
                  <select className="w-full bg-slate-50 p-3.5 rounded-2xl ring-1 ring-slate-100 font-bold text-sm outline-none" value={formData.status} onChange={e => handleUpdateField('status', parseInt(e.target.value))}>
                    <option value={1}>Hiện (Đang bán)</option>
                    <option value={0}>Ẩn (Tạm khóa)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider ml-2 flex items-center gap-2">
                <Images size={14} /> Ảnh phụ (tối đa 4 ảnh)
              </label>
              <button
                type="button"
                onClick={() => !isUploadingGallery && galleryImages.length < 4 && galleryInputRef.current.click()}
                disabled={isUploadingGallery || galleryImages.length >= 4}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-slate-200 transition-all disabled:opacity-50"
              >
                {isUploadingGallery ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                {isUploadingGallery ? 'Đang tải...' : `Thêm ảnh (${galleryImages.length}/4)`}
              </button>
              <input type="file" ref={galleryInputRef} onChange={handleGalleryFileChange} className="hidden" accept="image/*" multiple />
            </div>

            {galleryImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {galleryImages.map((url, idx) => (
                  <div key={url + idx} className="relative aspect-square bg-slate-50 rounded-2xl border border-slate-100 p-2 group">
                    <img src={url} alt={`Ảnh phụ ${idx + 1}`} className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                    <div className="absolute bottom-1.5 left-1.5 right-1.5 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(idx, -1)}
                        disabled={idx === 0}
                        className="w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ChevronLeft size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGalleryImage(idx, 1)}
                        disabled={idx === galleryImages.length - 1}
                        className="w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider ml-2">Mô tả sản phẩm</label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={isGeneratingDesc}
                className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-purple-100 transition-all disabled:opacity-50"
              >
                {isGeneratingDesc ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {isGeneratingDesc ? 'AI đang viết...' : 'Tạo mô tả bằng AI'}
              </button>
            </div>
            <input
              className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-red-500/20 font-bold text-sm"
              placeholder="Mô tả ngắn (1-2 câu, dùng cho card sản phẩm)"
              value={formData.short_description || ''}
              onChange={(e) => handleUpdateField('short_description', e.target.value)}
            />
            <textarea
              className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-red-500/20 font-medium text-sm min-h-[180px] resize-y"
              placeholder="Mô tả chi tiết (có thể dùng ### Tiêu đề phụ để tách đoạn, ví dụ: ### Hiệu năng xử lý)"
              value={formData.description || ''}
              onChange={(e) => handleUpdateField('description', e.target.value)}
            />
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-100">
             <button type="button" onClick={onClose} className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-[28px] font-black uppercase text-xs">Hủy</button>
             <button type="submit" disabled={isUploading} className="flex-[3] py-5 bg-slate-900 text-white rounded-[28px] font-black uppercase text-xs hover:bg-red-600 shadow-xl transition-all">
              {isUploading ? 'Đang xử lý...' : (product ? 'Lưu thay đổi' : 'Nhập kho ngay')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductManager;