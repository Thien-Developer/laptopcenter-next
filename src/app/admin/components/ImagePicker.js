'use client';
import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Loader2, Globe, Eraser, Check, X } from 'lucide-react';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB — đồng bộ giới hạn với /api/admin/upload

export function validateImageFile(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    alert('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.');
    return false;
  }
  if (file.size > MAX_IMAGE_SIZE) {
    alert('Ảnh vượt quá 5MB, vui lòng chọn ảnh nhỏ hơn.');
    return false;
  }
  return true;
}

// Ô chọn 1 ảnh dùng chung cho ProductForm (ảnh chính) và banner form ở
// /admin/assets — upload/kéo-thả/dán (Ctrl+V)/tìm ảnh Google/tách nền.
// Không gồm "Gắn logo" hay ảnh phụ (gallery) — 2 phần đó đặc thù cho sản
// phẩm, vẫn giữ riêng trong ProductForm.js.
export default function ImagePicker({
  value, onChange, searchQuery, label = 'Ảnh chính',
  aspectClass = 'aspect-video', roundedClass = 'rounded-3xl', imgPadding = 'p-4',
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const fileInputRef = useRef(null);

  const uploadImageFile = async (file) => {
    if (!validateImageFile(file)) return;
    try {
      setIsUploading(true);
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tải ảnh');
      onChange(result.publicUrl);
    } catch (err) { alert('Lỗi tải ảnh: ' + err.message); }
    finally { setIsUploading(false); }
  };

  // Ctrl+V dán ảnh trực tiếp — gắn onPaste trực tiếp vào ô (thay vì
  // window) nên chỉ ô đang được click/focus mới nhận, không dán tràn
  // sang các ô ImagePicker khác đang hiển thị cùng lúc trên trang.
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const imageItem = Array.from(items).find((item) => item.type?.startsWith('image/'));
    if (!imageItem) return;
    e.preventDefault();
    const file = imageItem.getAsFile();
    if (file) uploadImageFile(file);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) uploadImageFile(file);
    e.target.value = '';
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadImageFile(file);
  };

  const handleSearchGoogle = async () => {
    if (!searchQuery?.trim()) {
      alert('Vui lòng nhập tên/tiêu đề trước khi tìm ảnh.');
      return;
    }
    setIsSearching(true);
    setSearchError('');
    setSearchResults(null);
    try {
      const res = await fetch('/api/admin/ai/search-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tìm ảnh');
      setSearchResults(result.images || []);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handlePickResult = (url) => {
    onChange(url);
    setSearchResults(null);
  };

  const handleRemoveBackground = async () => {
    if (!value) {
      alert('Vui lòng tải ảnh lên trước khi tách nền.');
      return;
    }
    setIsRemovingBg(true);
    try {
      // Gửi thẳng URL để server (remove.bg) tự tải ảnh — tránh browser tự
      // fetch ảnh ngoài domain khác dễ bị lỗi CORS/hotlink-block.
      const res = await fetch('/api/admin/ai/remove-bg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: value }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi tách nền');

      const cleanedRes = await fetch(result.imageDataUrl);
      const cleanedBlob = await cleanedRes.blob();
      const uploadFd = new FormData();
      uploadFd.append('file', cleanedBlob, 'image-no-bg.png');
      const uploadRes = await fetch('/api/admin/upload', { method: 'POST', body: uploadFd });
      const uploadResult = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadResult.message || 'Lỗi lưu ảnh đã tách nền');

      onChange(uploadResult.publicUrl);
    } catch (err) {
      alert('Lỗi tách nền: ' + err.message);
    } finally {
      setIsRemovingBg(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between ml-2">
        <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{label}</label>
        <button
          type="button"
          onClick={handleSearchGoogle}
          disabled={isSearching}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full font-black text-[10px] uppercase tracking-wider hover:bg-blue-100 transition-all disabled:opacity-50"
        >
          {isSearching ? <Loader2 size={12} className="animate-spin" /> : <Globe size={12} />}
          {isSearching ? 'Đang tìm...' : 'Tìm ảnh Google'}
        </button>
      </div>

      <div
        tabIndex={0}
        onClick={() => !isUploading && fileInputRef.current.click()}
        onPaste={handlePaste}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`${aspectClass} bg-slate-50 ${roundedClass} border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden relative transition-all group outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 ${isDragging ? 'border-brand-500 bg-brand-50/40' : 'border-slate-200 hover:border-brand-500'}`}
      >
        {value ? (
          <img src={value} className={`w-full h-full object-contain ${imgPadding} group-hover:scale-105 transition-transform`} alt="" />
        ) : (
          <div className="text-center">
            <ImageIcon className="text-slate-200 mx-auto" size={40} />
            <p className="text-[10px] font-black text-slate-300 uppercase mt-3">Tải ảnh lên</p>
          </div>
        )}
        {value && !isUploading && (
          <button
            type="button"
            onClick={handleClear}
            title="Xoá ảnh"
            className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center bg-slate-900/70 text-white rounded-full hover:bg-red-600 transition-all z-10"
          >
            <X size={14} />
          </button>
        )}
        {isUploading && <div className="absolute inset-0 bg-white/90 flex items-center justify-center"><Loader2 className="animate-spin text-brand-600" size={28} /></div>}
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/jpeg,image/png,image/webp" />
      </div>
      <div className="text-center -mt-1">
        <p className="text-[10px] font-bold text-slate-400">Click / Kéo thả / Ctrl+V để tải ảnh</p>
        <p className="text-[9px] text-slate-300 font-black uppercase tracking-wider mt-0.5">JPG · PNG · WEBP ≤ 5MB</p>
      </div>

      <button
        type="button"
        onClick={handleRemoveBackground}
        disabled={isRemovingBg || !value}
        className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-[11px] uppercase tracking-wider hover:bg-emerald-100 transition-all disabled:opacity-50"
      >
        {isRemovingBg ? <Loader2 size={16} className="animate-spin" /> : <Eraser size={16} />}
        {isRemovingBg ? 'Đang tách...' : 'Tách nền ảnh'}
      </button>

      {searchError && (
        <p className="text-[11px] font-bold text-red-600 bg-red-50 rounded-xl px-4 py-3">{searchError}</p>
      )}

      {searchResults && (
        searchResults.length === 0 ? (
          <p className="text-[11px] font-bold text-slate-400 bg-slate-50 rounded-xl px-4 py-3">Không tìm thấy ảnh phù hợp.</p>
        ) : (
          <div className="grid grid-cols-4 gap-2 bg-slate-50 rounded-2xl p-3">
            {searchResults.map((url, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => handlePickResult(url)}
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
    </div>
  );
}
