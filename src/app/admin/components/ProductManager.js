'use client';
import React, { useState, useMemo, useRef, memo } from 'react';
import { 
  Plus, Edit, Trash2, Search, Printer, 
  X, Image as ImageIcon, Loader2 
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

// 1. TÁCH BIỆT INPUTFIELD RA NGOÀI ĐỂ KHÔNG BỊ MẤT FOCUS
const InputField = memo(({ label, name, type = "text", value, onChange, required = false }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">{label}</label>
    <input 
      className="w-full bg-slate-50 border-none p-3 rounded-xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-red-500/20 font-bold text-sm" 
      type={type} 
      value={value || ''} 
      onChange={(e) => onChange(name, e.target.value)} 
      required={required} 
    />
  </div>
));

InputField.displayName = 'InputField';

const ProductManager = ({ products: initialProducts = [] }) => {
  const [products, setProducts] = useState(initialProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const itemsPerPage = 8;

  const brands = useMemo(() => {
    const b = products.map(p => p.brand);
    return ['Tất cả', ...new Set(b)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchBrand = selectedBrand === 'Tất cả' || p.brand === selectedBrand;
      return matchSearch && matchBrand;
    });
  }, [products, searchTerm, selectedBrand]);

  const currentData = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage, 
    currentPage * itemsPerPage
  );

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) alert('Lỗi khi xóa: ' + error.message);
    else setProducts(products.filter(p => p.id !== id));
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
    <div className="space-y-6 animate-in fade-in duration-500 p-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
        <div>
          <h3 className="text-2xl font-bold text-slate-800 tracking-tight uppercase antialiased">Cập Nhật Sản Phẩm</h3>
          <p className="text-slate-500 font-medium mt-1 italic">Hiển thị {filteredProducts.length} mục</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => window.print()} className="p-3 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 font-bold text-sm">
            <Printer size={18} /> <span className="hidden sm:inline">In danh sách</span>
          </button>
          <button onClick={() => openModal()} className="bg-red-600 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-red-700 transition-all shadow-lg active:scale-95">
            <Plus size={20} /> Thêm sản phẩm mới
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-[32px] border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Tìm theo tên, hãng..." 
            className="w-full bg-slate-50 border-none py-3 pl-12 pr-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-red-500/20 font-medium text-sm"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <select 
          className="bg-slate-50 border-none py-3 px-4 rounded-xl text-sm font-bold text-slate-600 outline-none ring-1 ring-slate-100 cursor-pointer"
          value={selectedBrand}
          onChange={(e) => { setSelectedBrand(e.target.value); setCurrentPage(1); }}
        >
          {brands.map(brand => <option key={brand} value={brand}>{brand}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden p-2">
        <table className="w-full text-left border-separate border-spacing-y-1">
          <thead>
            <tr className="text-slate-400 text-[11px] font-black uppercase tracking-[2px]">
              <th className="px-6 py-4">Sản phẩm</th>
              <th className="px-6 py-4">Hãng</th>
              <th className="px-6 py-4">Giá</th>
              <th className="px-6 py-4">Tồn kho</th>
              <th className="px-6 py-4 text-center no-print">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {currentData.map((product) => (
              <tr key={product.id} className="group hover:bg-slate-50/80 transition-all duration-300">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl p-2 flex-shrink-0 border border-slate-50">
                      <img src={product.image_main} alt="" className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <p className="font-black text-slate-800 text-sm line-clamp-1">{product.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase italic">ID: #{product.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">{product.brand}</td>
                <td className="px-6 py-4 font-black text-red-600 text-sm">{Number(product.price).toLocaleString()}₫</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${product.stock_quantity > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    Kho: {product.stock_quantity}
                  </span>
                </td>
                <td className="px-6 py-4 no-print text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => openModal(product)} className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Edit size={18}/></button>
                    <button onClick={() => handleDelete(product.id)} className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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

const ProductFormModal = ({ product, onClose, onSuccess }) => {
  const defaultForm = {
    name: '', category_name: '', brand: '',
    cpu: '', ram: '', storage: '', vga: '', screen: '',
    cpu_detail: '', ram_detail: '', storage_detail: '', vga_detail: '', screen_detail: '',
    ports: '', keyboard: '', battery: '', os: '', weight_size: '',
    price: 0, old_price: 0, stock_quantity: 0,
    image_main: '', image_list: '', description: '',
    is_featured: 0, status: 1
  };

  const [formData, setFormData] = useState(product || defaultForm);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpdateField = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setIsUploading(true);
      const fileName = `up-${Date.now()}.${file.name.split('.').pop()}`;
      const { error: uploadError } = await supabase.storage.from('products').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(fileName);
      handleUpdateField('image_main', publicUrl);
    } catch (err) { alert('Lỗi tải ảnh: ' + err.message); }
    finally { setIsUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = { ...formData };
      delete dataToSave.id; delete dataToSave.created_at;
      let result;
      if (product?.id) result = await supabase.from('products').update(dataToSave).eq('id', product.id).select();
      else result = await supabase.from('products').insert([dataToSave]).select();
      if (result.error) throw result.error;
      onSuccess(result.data[0], !product);
      onClose();
    } catch (err) { alert('Lỗi: ' + err.message); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-[32px] p-8 shadow-2xl relative my-auto">
        <button onClick={onClose} className="absolute right-6 top-6 text-slate-400 hover:text-slate-900"><X /></button>
        <h4 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
          <div className="w-2 h-8 bg-red-600 rounded-full" />
          {product ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
        </h4>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <label className="text-xs font-black uppercase text-slate-400 ml-2">Ảnh chính</label>
              <div onClick={() => !isUploading && fileInputRef.current.click()} className="aspect-video bg-slate-50 rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden relative border-slate-200">
                {formData.image_main ? <img src={formData.image_main} className="w-full h-full object-contain" /> : <ImageIcon className="text-slate-300" size={40} />}
                {isUploading && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 className="animate-spin text-red-600" /></div>}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              </div>
              <InputField label="Giá bán" name="price" type="number" value={formData.price} onChange={handleUpdateField} required />
              <InputField label="Giá cũ" name="old_price" type="number" value={formData.old_price} onChange={handleUpdateField} />
              <InputField label="Tồn kho" name="stock_quantity" type="number" value={formData.stock_quantity} onChange={handleUpdateField} required />
            </div>

            <div className="space-y-4">
              <InputField label="Tên máy" name="name" value={formData.name} onChange={handleUpdateField} required />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Hãng" name="brand" value={formData.brand} onChange={handleUpdateField} required />
                <InputField label="Danh mục" name="category_name" value={formData.category_name} onChange={handleUpdateField} required />
              </div>
              <p className="text-[11px] font-black text-red-600 uppercase border-b pb-1">Cấu hình tóm tắt</p>
              <InputField label="CPU" name="cpu" value={formData.cpu} onChange={handleUpdateField} />
              <InputField label="RAM" name="ram" value={formData.ram} onChange={handleUpdateField} />
              <InputField label="Ổ cứng" name="storage" value={formData.storage} onChange={handleUpdateField} />
              <InputField label="VGA" name="vga" value={formData.vga} onChange={handleUpdateField} />
              <InputField label="Màn hình" name="screen" value={formData.screen} onChange={handleUpdateField} />
            </div>

            <div className="space-y-4">
              <p className="text-[11px] font-black text-red-600 uppercase border-b pb-1">Chi tiết</p>
              <InputField label="Chi tiết CPU" name="cpu_detail" value={formData.cpu_detail} onChange={handleUpdateField} />
              <InputField label="Chi tiết RAM" name="ram_detail" value={formData.ram_detail} onChange={handleUpdateField} />
              <InputField label="Cổng kết nối" name="ports" value={formData.ports} onChange={handleUpdateField} />
              <InputField label="Pin & Trọng lượng" name="weight_size" value={formData.weight_size} onChange={handleUpdateField} />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 ml-2">Nổi bật?</label>
                  <select className="w-full bg-slate-50 p-3 rounded-xl ring-1 ring-slate-100 font-bold text-sm" value={formData.is_featured} onChange={e => handleUpdateField('is_featured', parseInt(e.target.value))}>
                    <option value={0}>Không</option>
                    <option value={1}>Có</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 ml-2">Trạng thái</label>
                  <select className="w-full bg-slate-50 p-3 rounded-xl ring-1 ring-slate-100 font-bold text-sm" value={formData.status} onChange={e => handleUpdateField('status', parseInt(e.target.value))}>
                    <option value={1}>Đang bán</option>
                    <option value={0}>Ẩn</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Mô tả</label>
            <textarea rows={2} className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 text-sm font-medium" value={formData.description || ''} onChange={e => handleUpdateField('description', e.target.value)} />
          </div>

          <button type="submit" disabled={isUploading} className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-900 transition-all">
            {isUploading ? 'Đang tải...' : (product ? 'Xác nhận cập nhật' : 'Lưu sản phẩm')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductManager;