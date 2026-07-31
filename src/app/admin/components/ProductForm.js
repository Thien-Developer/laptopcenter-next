'use client';
import React, { useState, useRef, useEffect, memo } from 'react';
import {
  Plus, X, Image as ImageIcon, Loader2, ChevronLeft, ChevronRight,
  Cpu, HardDrive, Tag, Package, Shield, Zap, Sparkles, ScanEye, Images,
  Search, Eraser, Check, Globe, Layers,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB — đồng bộ giới hạn với /api/admin/upload

// --- CONFIG OPTIONS ---
// TODO(Phase 2): category sẽ chuyển sang fetch từ GET /api/categories
// (bảng categories quản lý qua /admin/categories) thay vì hard-code.
export const OPTIONS = {
  brands: ['Apple', 'Asus', 'Dell', 'HP', 'Lenovo', 'MSI', 'Acer', 'Gigabyte', 'Surface', 'LG'],
  os: ['Windows 10', 'Windows 11', 'macOS', 'Linux', 'ChromeOS', 'Không có OS'],
  ram: ['8GB', '16GB', '32GB', '64GB', '128GB'],
  storage: ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD', '4TB SSD'],
  battery: ['45Wh', '50Wh', '56Wh', '60Wh', '70Wh', '75Wh', '80Wh', '90Wh', '99Wh'],
  condition: ['Mới 100%', 'Like New 99%', '98%', '95%', 'Cũ (Second Hand)'],
  category: ['Laptop Gaming', 'Laptop Văn Phòng', 'Laptop Đồ họa', 'Workstation', 'Ultrabook', 'MacBook'],
};

export const InputField = memo(({ label, name, type = "text", value, onChange, required = false, isSelect = false, selectOptions = [], icon: Icon, placeholder }) => (
  <div className="space-y-1.5">
    <div className="flex items-center gap-2 ml-2">
      {Icon && <Icon size={12} className="text-slate-400" />}
      <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{label}</label>
    </div>
    {isSelect ? (
      <div className="relative">
        <select
          className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm cursor-pointer appearance-none transition-all"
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
        className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm transition-all"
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

// Form nhập/sửa sản phẩm — component DUY NHẤT dùng chung cho modal sửa
// (trong /admin/products) và trang /admin/products/create. KHÔNG viết
// form riêng ở nơi khác.
export default function ProductForm({ product, onSuccess, onCancel, submitLabel }) {
  const [formData, setFormData] = useState(product || {
    name: '', category_name: 'Laptop Đồ họa', brand: 'Asus', condition: 'Mới 100%',
    cpu: '', ram: '16GB', storage: '512GB SSD', vga: '', screen: '',
    battery: '60Wh', os: 'Windows 11', weight_size: '', ports: '',
    price: 0, old_price: 0, stock_quantity: 1,
    image_main: '', description: '', short_description: '', is_featured: 0, status: 1,
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isReadingImage, setIsReadingImage] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState(OPTIONS.category);
  const [isSearchingImage, setIsSearchingImage] = useState(false);
  const [imageSearchResults, setImageSearchResults] = useState(null);
  const [imageSearchError, setImageSearchError] = useState('');
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [isAttachingLogo, setIsAttachingLogo] = useState(false);
  const [isDraggingMain, setIsDraggingMain] = useState(false);
  const [isDraggingGallery, setIsDraggingGallery] = useState(false);
  const [isSearchingGallery, setIsSearchingGallery] = useState(false);
  const [galleryImageSearchResults, setGalleryImageSearchResults] = useState(null);
  const [galleryImageSearchError, setGalleryImageSearchError] = useState('');
  const fileInputRef = useRef(null);
  const aiImageInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  // Danh mục lấy từ /admin/categories (bảng categories) — fallback về
  // danh sách mặc định nếu API lỗi/chưa có danh mục nào.
  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        const names = Array.isArray(data) ? data.map((c) => c.name) : [];
        if (names.length > 0) setCategoryOptions(names);
      })
      .catch(() => {});
  }, []);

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

  // Ctrl+V dán ảnh trực tiếp vào ảnh chính. Chỉ preventDefault khi clipboard
  // thực sự có ảnh — dán text bình thường ở các ô nhập khác không bị ảnh hưởng.
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageItem = Array.from(items).find((item) => item.type?.startsWith('image/'));
      if (!imageItem) return;
      e.preventDefault();
      const file = imageItem.getAsFile();
      if (file) uploadMainImageFile(file);
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateField = (name, value) => setFormData(prev => ({ ...prev, [name]: value }));

  const validateImageFile = (file) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      alert('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.');
      return false;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      alert('Ảnh vượt quá 5MB, vui lòng chọn ảnh nhỏ hơn.');
      return false;
    }
    return true;
  };

  const uploadGalleryFiles = async (files) => {
    if (files.length === 0) return;
    const remaining = 4 - galleryImages.length;
    if (remaining <= 0) {
      alert('Đã đủ 4 ảnh phụ, xoá bớt trước khi thêm ảnh mới.');
      return;
    }
    const validFiles = files.filter(validateImageFile);
    if (validFiles.length === 0) return;
    setIsUploadingGallery(true);
    try {
      const filesToUpload = validFiles.slice(0, remaining);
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
    finally { setIsUploadingGallery(false); }
  };

  const handleGalleryFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    uploadGalleryFiles(files);
    e.target.value = '';
  };

  const handleGalleryDragOver = (e) => { e.preventDefault(); setIsDraggingGallery(true); };
  const handleGalleryDragLeave = (e) => { e.preventDefault(); setIsDraggingGallery(false); };
  const handleGalleryDrop = (e) => {
    e.preventDefault();
    setIsDraggingGallery(false);
    uploadGalleryFiles(Array.from(e.dataTransfer.files || []));
  };

  const handleSearchGalleryImage = async () => {
    if (!formData.name?.trim()) {
      alert('Vui lòng nhập tên sản phẩm trước khi tìm ảnh.');
      return;
    }
    if (galleryImages.length >= 4) {
      alert('Đã đủ 4 ảnh phụ, xoá bớt trước khi tìm thêm.');
      return;
    }
    setIsSearchingGallery(true);
    setGalleryImageSearchError('');
    setGalleryImageSearchResults(null);
    try {
      const res = await fetch('/api/admin/ai/search-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: formData.name }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tìm ảnh');
      setGalleryImageSearchResults(result.images || []);
    } catch (err) {
      setGalleryImageSearchError(err.message);
    } finally {
      setIsSearchingGallery(false);
    }
  };

  const handlePickGalleryResult = (url) => {
    if (galleryImages.length >= 4) return;
    setGalleryImages((prev) => [...prev, url]);
    setGalleryImageSearchResults((prev) => (prev || []).filter((u) => u !== url));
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

  const uploadMainImageFile = async (file) => {
    if (!validateImageFile(file)) return;
    try {
      setIsUploading(true);
      const fd = new FormData();
      fd.append('file', file);

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tải ảnh');

      handleUpdateField('image_main', result.publicUrl);
    } catch (err) { alert('Lỗi tải ảnh: ' + err.message); }
    finally { setIsUploading(false); }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) uploadMainImageFile(file);
    e.target.value = '';
  };

  const handleMainDragOver = (e) => { e.preventDefault(); setIsDraggingMain(true); };
  const handleMainDragLeave = (e) => { e.preventDefault(); setIsDraggingMain(false); };
  const handleMainDrop = (e) => {
    e.preventDefault();
    setIsDraggingMain(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadMainImageFile(file);
  };

  // Gắn logo watermark (vẽ chữ "LAPTOPCENTER" góc dưới phải) lên ảnh chính
  // hiện có, dùng canvas — không cần file logo ảnh riêng.
  const handleAttachLogo = async () => {
    if (!formData.image_main) {
      alert('Vui lòng tải ảnh máy lên trước khi gắn logo.');
      return;
    }
    setIsAttachingLogo(true);
    try {
      const img = await new Promise((resolve, reject) => {
        const image = new window.Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Không tải được ảnh để gắn logo (có thể do CORS)'));
        image.src = formData.image_main;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const fontSize = Math.max(16, Math.round(canvas.width * 0.035));
      ctx.font = `900 ${fontSize}px sans-serif`;
      const text = 'LAPTOPCENTER';
      const paddingX = fontSize * 0.7;
      const paddingY = fontSize * 0.5;
      const textWidth = ctx.measureText(text).width;
      const boxWidth = textWidth + paddingX * 2;
      const boxHeight = fontSize + paddingY * 2;
      const x = canvas.width - boxWidth - fontSize * 0.6;
      const y = canvas.height - boxHeight - fontSize * 0.6;

      ctx.fillStyle = 'rgba(0, 0, 255, 0.88)';
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, y, boxWidth, boxHeight, 8);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, boxWidth, boxHeight);
      }

      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x + paddingX, y + boxHeight / 2);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Không tạo được ảnh sau khi gắn logo');

      const fd = new FormData();
      fd.append('file', blob, 'product-logo.png');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi lưu ảnh đã gắn logo');

      handleUpdateField('image_main', result.publicUrl);
    } catch (err) {
      alert('Lỗi gắn logo: ' + err.message);
    } finally {
      setIsAttachingLogo(false);
    }
  };

  const handleSearchImageByName = async () => {
    if (!formData.name?.trim()) {
      alert('Vui lòng nhập tên sản phẩm trước khi tìm ảnh.');
      return;
    }
    setIsSearchingImage(true);
    setImageSearchError('');
    setImageSearchResults(null);
    try {
      const res = await fetch('/api/admin/ai/search-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: formData.name }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tìm ảnh');
      setImageSearchResults(result.images || []);
    } catch (err) {
      setImageSearchError(err.message);
    } finally {
      setIsSearchingImage(false);
    }
  };

  const handlePickSearchResult = (url) => {
    handleUpdateField('image_main', url);
    setImageSearchResults(null);
  };

  const handleRemoveBackground = async () => {
    if (!formData.image_main) {
      alert('Vui lòng tải ảnh máy lên trước khi tách nền.');
      return;
    }
    setIsRemovingBg(true);
    try {
      // Lấy lại ảnh hiện tại từ URL đã upload để gửi đi tách nền
      const imgRes = await fetch(formData.image_main);
      const imgBlob = await imgRes.blob();

      const fd = new FormData();
      fd.append('file', imgBlob, 'product.png');
      const res = await fetch('/api/admin/ai/remove-bg', { method: 'POST', body: fd });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tách nền');

      // Upload lại ảnh đã tách nền để có URL lưu trữ lâu dài (không dùng data URL)
      const cleanedRes = await fetch(result.imageDataUrl);
      const cleanedBlob = await cleanedRes.blob();
      const uploadFd = new FormData();
      uploadFd.append('file', cleanedBlob, 'product-no-bg.png');
      const uploadRes = await fetch('/api/admin/upload', { method: 'POST', body: uploadFd });
      const uploadResult = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadResult.message || 'Lỗi lưu ảnh đã tách nền');

      handleUpdateField('image_main', uploadResult.publicUrl);
    } catch (err) {
      alert('Lỗi tách nền: ' + err.message);
    } finally {
      setIsRemovingBg(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = { ...formData };
      delete dataToSave.created_at;
      delete dataToSave.created_by;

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
    } catch (err) { alert('Lỗi: ' + err.message); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="space-y-6">
          <div className="flex items-center justify-between ml-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Ảnh chính</label>
            <button
              type="button"
              onClick={handleSearchImageByName}
              disabled={isSearchingImage}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full font-black text-[10px] uppercase tracking-wider hover:bg-blue-100 transition-all disabled:opacity-50"
            >
              {isSearchingImage ? <Loader2 size={12} className="animate-spin" /> : <Globe size={12} />}
              {isSearchingImage ? 'Đang tìm...' : 'Tìm ảnh Google'}
            </button>
          </div>

          <div
            onClick={() => !isUploading && fileInputRef.current.click()}
            onDragOver={handleMainDragOver}
            onDragLeave={handleMainDragLeave}
            onDrop={handleMainDrop}
            className={`aspect-square bg-slate-50 rounded-[40px] border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden relative transition-all group ${isDraggingMain ? 'border-brand-500 bg-brand-50/40' : 'border-slate-200 hover:border-brand-500'}`}
          >
            {formData.image_main ? <img src={formData.image_main} className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform" alt="" /> : <div className="text-center"><ImageIcon className="text-slate-200 mx-auto" size={48} /><p className="text-[10px] font-black text-slate-300 uppercase mt-4">Tải ảnh máy</p></div>}
            {isUploading && <div className="absolute inset-0 bg-white/90 flex items-center justify-center"><Loader2 className="animate-spin text-brand-600" size={32} /></div>}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/jpeg,image/png,image/webp" />
          </div>
          <div className="text-center -mt-2">
            <p className="text-[10px] font-bold text-slate-400">Click / Kéo thả / Ctrl+V để tải ảnh</p>
            <p className="text-[9px] text-slate-300 font-black uppercase tracking-wider mt-0.5">JPG · PNG · WEBP ≤ 5MB</p>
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

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleRemoveBackground}
              disabled={isRemovingBg || !formData.image_main}
              className="flex items-center justify-center gap-2 py-3 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-[11px] uppercase tracking-wider hover:bg-emerald-100 transition-all disabled:opacity-50"
            >
              {isRemovingBg ? <Loader2 size={16} className="animate-spin" /> : <Eraser size={16} />}
              {isRemovingBg ? 'Đang tách...' : 'Tách nền ảnh'}
            </button>
            <button
              type="button"
              onClick={handleAttachLogo}
              disabled={isAttachingLogo || !formData.image_main}
              className="flex items-center justify-center gap-2 py-3 bg-amber-50 text-amber-700 rounded-2xl font-black text-[11px] uppercase tracking-wider hover:bg-amber-100 transition-all disabled:opacity-50"
            >
              {isAttachingLogo ? <Loader2 size={16} className="animate-spin" /> : <Layers size={16} />}
              {isAttachingLogo ? 'Đang gắn...' : 'Gắn logo'}
            </button>
          </div>

          {imageSearchError && (
            <p className="text-[11px] font-bold text-brand-600 bg-brand-50 rounded-xl px-4 py-3">{imageSearchError}</p>
          )}

          {imageSearchResults && (
            imageSearchResults.length === 0 ? (
              <p className="text-[11px] font-bold text-slate-400 bg-slate-50 rounded-xl px-4 py-3">Không tìm thấy ảnh phù hợp.</p>
            ) : (
              <div className="grid grid-cols-4 gap-2 bg-slate-50 rounded-2xl p-3">
                {imageSearchResults.map((url, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => handlePickSearchResult(url)}
                    className="aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-brand-500 transition-all relative group bg-white"
                  >
                    <img src={url} alt="" className="w-full h-full object-contain p-1" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all">
                      <Check size={18} className="text-white opacity-0 group-hover:opacity-100" />
                    </div>
                  </button>
                ))}
              </div>
            )
          )}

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
            <InputField label="Dòng máy" name="category_name" isSelect selectOptions={categoryOptions} value={formData.category_name} onChange={handleUpdateField} required />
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
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider ml-2 flex items-center gap-2">
            <Images size={14} /> Ảnh phụ (tối đa 4 ảnh)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSearchGalleryImage}
              disabled={isSearchingGallery || galleryImages.length >= 4}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-blue-100 transition-all disabled:opacity-50"
            >
              {isSearchingGallery ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
              {isSearchingGallery ? 'Đang tìm...' : 'Tìm ảnh'}
            </button>
            <button
              type="button"
              onClick={() => !isUploadingGallery && galleryImages.length < 4 && galleryInputRef.current.click()}
              disabled={isUploadingGallery || galleryImages.length >= 4}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-slate-200 transition-all disabled:opacity-50"
            >
              {isUploadingGallery ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {isUploadingGallery ? 'Đang tải...' : `Thêm ảnh (${galleryImages.length}/4)`}
            </button>
            <input type="file" ref={galleryInputRef} onChange={handleGalleryFileChange} className="hidden" accept="image/jpeg,image/png,image/webp" multiple />
          </div>
        </div>

        {galleryImageSearchError && (
          <p className="text-[11px] font-bold text-brand-600 bg-brand-50 rounded-xl px-4 py-3">{galleryImageSearchError}</p>
        )}

        {galleryImageSearchResults && (
          galleryImageSearchResults.length === 0 ? (
            <p className="text-[11px] font-bold text-slate-400 bg-slate-50 rounded-xl px-4 py-3">Không tìm thấy ảnh phù hợp.</p>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 bg-slate-50 rounded-2xl p-3">
              {galleryImageSearchResults.map((url, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => handlePickGalleryResult(url)}
                  className="aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-brand-500 transition-all relative group bg-white"
                >
                  <img src={url} alt="" className="w-full h-full object-contain p-1" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all">
                    <Check size={16} className="text-white opacity-0 group-hover:opacity-100" />
                  </div>
                </button>
              ))}
            </div>
          )
        )}

        <div
          onDragOver={handleGalleryDragOver}
          onDragLeave={handleGalleryDragLeave}
          onDrop={handleGalleryDrop}
          className={`grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl transition-all ${isDraggingGallery ? 'ring-2 ring-brand-500 bg-brand-50/30 p-2' : ''}`}
        >
          {galleryImages.map((url, idx) => (
            <div key={url + idx} className="relative aspect-square bg-slate-50 rounded-2xl border border-slate-100 p-2 group">
              <img src={url} alt={`Ảnh phụ ${idx + 1}`} className="w-full h-full object-contain" />
              <button
                type="button"
                onClick={() => removeGalleryImage(idx)}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center text-slate-400 hover:text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity"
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
          {galleryImages.length < 4 && (
            <div
              onClick={() => !isUploadingGallery && galleryInputRef.current.click()}
              className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 hover:border-brand-500 flex flex-col items-center justify-center cursor-pointer transition-all text-center p-2"
            >
              <ImageIcon className="text-slate-200" size={28} />
              <p className="text-[9px] font-black text-slate-300 uppercase mt-2">Kéo thả<br/>hoặc bấm để chọn</p>
            </div>
          )}
        </div>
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
          className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-bold text-sm"
          placeholder="Mô tả ngắn (1-2 câu, dùng cho card sản phẩm)"
          value={formData.short_description || ''}
          onChange={(e) => handleUpdateField('short_description', e.target.value)}
        />
        <textarea
          className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-brand-500/20 font-medium text-sm min-h-[180px] resize-y"
          placeholder="Mô tả chi tiết (có thể dùng ### Tiêu đề phụ để tách đoạn, ví dụ: ### Hiệu năng xử lý)"
          value={formData.description || ''}
          onChange={(e) => handleUpdateField('description', e.target.value)}
        />
      </div>

      <div className="flex gap-4 pt-6 border-t border-slate-100">
        {onCancel && (
          <button type="button" onClick={onCancel} className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-[28px] font-black uppercase text-xs">Hủy</button>
        )}
        <button type="submit" disabled={isUploading} className="flex-[3] py-5 bg-slate-900 text-white rounded-[28px] font-black uppercase text-xs hover:bg-brand-600 shadow-xl transition-all">
          {isUploading ? 'Đang xử lý...' : (submitLabel || (product ? 'Lưu thay đổi' : 'Nhập kho ngay'))}
        </button>
      </div>
    </form>
  );
}
