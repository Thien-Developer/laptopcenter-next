'use client';
import { useEffect, useState } from 'react';
import {
  Image as ImageIcon, Plus, X, Loader2, Save, Trash2, Edit, Power,
  Layout, Sparkles, LayoutTemplate, ChevronUp, ChevronDown, Search, RotateCcw,
} from 'lucide-react';
import ImagePicker from '../components/ImagePicker';

const emptyBannerForm = { image_url: '', title: '', link_url: '', sort_order: 0, active: true };

const DEFAULT_SETTINGS = {
  hero_title_line1: '',
  hero_title_highlight: '',
  hero_title_line2: '',
  hero_subtitle: '',
  hero_image: '',
  cta_title: '',
  cta_subtitle: '',
  trust_items: [],
  featured_product_ids: [],
  theme: {},
  category_images: {},
};

const CATEGORY_IMAGE_FIELDS = [
  { key: 'Laptop Văn Phòng', label: 'Văn Phòng' },
  { key: 'Laptop Gaming', label: 'Gaming' },
  { key: 'MacBook', label: 'MacBook' },
  { key: 'Ultrabook', label: 'Ultrabook' },
  { key: 'Workstation', label: 'Workstation' },
];

const TRUST_ICON_OPTIONS = [
  { value: 'truck', label: 'Xe giao hàng' },
  { value: 'shield', label: 'Khiên bảo hành' },
  { value: 'refresh', label: 'Đổi trả' },
  { value: 'headphones', label: 'Hỗ trợ / Tai nghe' },
  { value: 'clock', label: 'Đồng hồ' },
  { value: 'star', label: 'Ngôi sao' },
  { value: 'phone', label: 'Điện thoại' },
];

const TABS = [
  { id: 'banner', label: 'Banner', icon: ImageIcon },
  { id: 'content', label: 'Nội dung', icon: Layout },
  { id: 'featured', label: 'Sản phẩm nổi bật', icon: Sparkles },
  { id: 'theme', label: 'Giao diện', icon: LayoutTemplate },
];

export default function AdminAssetsPage() {
  const [tab, setTab] = useState('banner');

  // --- Banner (bảng banners, CRUD riêng) ---
  const [banners, setBanners] = useState([]);
  const [bannersLoading, setBannersLoading] = useState(true);
  const [editing, setEditing] = useState(null); // banner | 'new'
  const [bannerForm, setBannerForm] = useState(emptyBannerForm);
  const [savingBanner, setSavingBanner] = useState(false);

  // --- Nội dung / Sản phẩm nổi bật / Giao diện (bảng home_settings, 1 dòng) ---
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [productSearch, setProductSearch] = useState('');

  const loadBanners = () => {
    setBannersLoading(true);
    fetch('/api/admin/banners')
      .then((r) => r.json())
      .then((data) => setBanners(Array.isArray(data) ? data : []))
      .catch(() => setBanners([]))
      .finally(() => setBannersLoading(false));
  };

  const loadSettings = () => {
    setSettingsLoading(true);
    fetch('/api/admin/home-settings')
      .then((r) => r.json())
      .then((data) => setSettings({ ...DEFAULT_SETTINGS, ...data, trust_items: data.trust_items || [], featured_product_ids: data.featured_product_ids || [], theme: data.theme || {}, category_images: data.category_images || {} }))
      .catch(() => setSettings(DEFAULT_SETTINGS))
      .finally(() => setSettingsLoading(false));
  };

  useEffect(() => {
    loadBanners();
    loadSettings();
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => setAllProducts(Array.isArray(data) ? data : []))
      .catch(() => setAllProducts([]));
  }, []);

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/home-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi lưu cấu hình');
      alert('Đã lưu. Trang chủ đã cập nhật ngay.');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  // --- Banner handlers ---
  const openCreate = () => { setEditing('new'); setBannerForm(emptyBannerForm); };
  const openEdit = (b) => { setEditing(b); setBannerForm({ image_url: b.image_url, title: b.title || '', link_url: b.link_url || '', sort_order: b.sort_order, active: b.active }); };
  const closeModal = () => setEditing(null);

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      const isNew = editing === 'new';
      const url = isNew ? '/api/admin/banners' : `/api/admin/banners/${editing.id}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bannerForm),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Lỗi lưu banner');
      closeModal();
      loadBanners();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSavingBanner(false);
    }
  };

  const handleToggleActive = async (b) => {
    try {
      const res = await fetch(`/api/admin/banners/${b.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !b.active }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      loadBanners();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Xoá banner này?')) return;
    try {
      const res = await fetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).message);
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  // --- Trust items handlers ---
  const addTrustItem = () => {
    setSettings((prev) => ({ ...prev, trust_items: [...(prev.trust_items || []), { icon: 'truck', title: '', desc: '' }] }));
  };
  const updateTrustItem = (index, field, value) => {
    setSettings((prev) => {
      const next = [...(prev.trust_items || [])];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, trust_items: next };
    });
  };
  const removeTrustItem = (index) => {
    setSettings((prev) => ({ ...prev, trust_items: (prev.trust_items || []).filter((_, i) => i !== index) }));
  };

  // --- Sản phẩm nổi bật handlers ---
  const featuredIds = settings.featured_product_ids || [];
  const featuredProducts = featuredIds.map((id) => allProducts.find((p) => p.id === id)).filter(Boolean);
  const filteredProducts = allProducts.filter((p) => p.name?.toLowerCase().includes(productSearch.toLowerCase()));

  const toggleFeatured = (id) => {
    setSettings((prev) => {
      const current = prev.featured_product_ids || [];
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      return { ...prev, featured_product_ids: next };
    });
  };
  const moveFeatured = (index, direction) => {
    setSettings((prev) => {
      const next = [...(prev.featured_product_ids || [])];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, featured_product_ids: next };
    });
  };
  const resetFeatured = () => setSettings((prev) => ({ ...prev, featured_product_ids: [] }));

  // --- Theme handlers ---
  const updateTheme = (field, value) => setSettings((prev) => ({ ...prev, theme: { ...(prev.theme || {}), [field]: value } }));

  // --- Ảnh danh mục sản phẩm ---
  const updateCategoryImage = (key, url) => setSettings((prev) => ({ ...prev, category_images: { ...(prev.category_images || {}), [key]: url } }));

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-slate-900 rounded-[22px] flex items-center justify-center text-white shadow-xl">
            <ImageIcon size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Trang chủ</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">
              Banner, nội dung, sản phẩm nổi bật &amp; giao diện
            </p>
          </div>
        </div>
        {tab === 'banner' ? (
          <button onClick={openCreate} className="bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-brand-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest">
            <Plus size={18} /> Thêm banner
          </button>
        ) : (
          <button onClick={handleSaveSettings} disabled={savingSettings} className="bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-brand-600 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest disabled:opacity-50">
            {savingSettings ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Lưu
          </button>
        )}
      </header>

      {/* Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all ${tab === t.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-400 border border-slate-200 hover:text-slate-600'}`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ============ TAB: BANNER ============ */}
      {tab === 'banner' && (
        bannersLoading ? (
          <div className="flex flex-col items-center justify-center h-[40vh]">
            <Loader2 size={40} className="animate-spin text-brand-600 mb-4" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {banners.length > 0 ? banners.map((b) => (
              <div key={b.id} className="bg-white rounded-[28px] border border-slate-100 shadow-sm overflow-hidden">
                <div className="aspect-video bg-slate-50 relative">
                  <img src={b.image_url} alt={b.title || ''} className="w-full h-full object-cover" />
                  {!b.active && <div className="absolute inset-0 bg-white/70 flex items-center justify-center"><span className="text-[10px] font-black uppercase text-slate-500 bg-white px-3 py-1 rounded-full shadow">Đã tắt</span></div>}
                </div>
                <div className="p-4 space-y-2">
                  <p className="font-black text-slate-800 text-sm truncate">{b.title || '(Không có tiêu đề)'}</p>
                  <p className="text-[10px] text-slate-400 font-bold truncate">{b.link_url || 'Không có link'}</p>
                  <div className="flex items-center gap-2 pt-2">
                    <button onClick={() => handleToggleActive(b)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-black uppercase ${b.active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                      <Power size={12} /> {b.active ? 'Đang bật' : 'Đang tắt'}
                    </button>
                    <button onClick={() => openEdit(b)} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><Edit size={16} /></button>
                    <button onClick={() => handleDeleteBanner(b.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            )) : (
              <p className="col-span-full text-center text-slate-300 font-bold text-sm uppercase tracking-widest italic py-20">Chưa có banner nào</p>
            )}
          </div>
        )
      )}

      {/* ============ TAB: NỘI DUNG ============ */}
      {tab === 'content' && !settingsLoading && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 space-y-8">
          <div>
            <h4 className="text-sm font-black uppercase text-slate-700 mb-4">Tiêu đề Hero (đầu trang chủ)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Dòng 1 (vd: LAPTOP CHÍNH HÃNG,)" value={settings.hero_title_line1} onChange={(e) => setSettings({ ...settings, hero_title_line1: e.target.value })} />
              <input className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Nhấn màu (vd: GIÁ TỐT NHẤT)" value={settings.hero_title_highlight} onChange={(e) => setSettings({ ...settings, hero_title_highlight: e.target.value })} />
              <input className="bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Dòng 2 (vd: THỊ TRƯỜNG)" value={settings.hero_title_line2} onChange={(e) => setSettings({ ...settings, hero_title_line2: e.target.value })} />
            </div>
            <textarea className="w-full mt-4 bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-medium text-sm min-h-[80px]" placeholder="Mô tả dưới tiêu đề" value={settings.hero_subtitle} onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })} />

            <div className="mt-6 max-w-sm">
              <ImagePicker
                value={settings.hero_image}
                onChange={(url) => setSettings((prev) => ({ ...prev, hero_image: url }))}
                searchQuery={settings.hero_title_line1}
                label="Ảnh khu Hero (khung bên phải)"
                aspectClass="aspect-[4/3]"
              />
              <p className="text-[11px] text-slate-400 font-bold italic mt-2">Để trống = tự lấy ảnh sản phẩm đầu tiên như hiện tại. Ảnh hiển thị trọn vẹn, không bị cắt/méo dù tỷ lệ khác 4:3.</p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h4 className="text-sm font-black uppercase text-slate-700 mb-1">Ảnh khu &quot;Danh mục sản phẩm&quot;</h4>
            <p className="text-[11px] text-slate-400 font-bold italic mb-4">Để trống = tự lấy ảnh sản phẩm đầu tiên thuộc danh mục đó như hiện tại.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {CATEGORY_IMAGE_FIELDS.map((f) => (
                <ImagePicker
                  key={f.key}
                  value={settings.category_images?.[f.key] || ''}
                  onChange={(url) => updateCategoryImage(f.key, url)}
                  searchQuery={f.label}
                  label={f.label}
                  aspectClass="aspect-square"
                />
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-black uppercase text-slate-700">Dải tin cậy (4 mục dưới Hero)</h4>
              <button onClick={addTrustItem} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase hover:bg-slate-200"><Plus size={12} /> Thêm mục</button>
            </div>
            <div className="space-y-3">
              {(settings.trust_items || []).map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-50 rounded-2xl p-3">
                  <select className="bg-white border-none p-2.5 rounded-xl ring-1 ring-slate-100 font-bold text-xs w-40 shrink-0" value={item.icon} onChange={(e) => updateTrustItem(idx, 'icon', e.target.value)}>
                    {TRUST_ICON_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <input className="bg-white border-none p-2.5 rounded-xl ring-1 ring-slate-100 font-bold text-xs flex-1" placeholder="Tiêu đề" value={item.title} onChange={(e) => updateTrustItem(idx, 'title', e.target.value)} />
                  <input className="bg-white border-none p-2.5 rounded-xl ring-1 ring-slate-100 font-bold text-xs flex-1" placeholder="Mô tả" value={item.desc} onChange={(e) => updateTrustItem(idx, 'desc', e.target.value)} />
                  <button onClick={() => removeTrustItem(idx)} className="p-2 text-slate-400 hover:text-brand-600 shrink-0"><X size={16} /></button>
                </div>
              ))}
              {(settings.trust_items || []).length === 0 && (
                <p className="text-[11px] text-slate-400 font-bold italic">Chưa tuỳ chỉnh — trang chủ đang dùng 4 mục mặc định.</p>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h4 className="text-sm font-black uppercase text-slate-700 mb-4">Khối CTA cuối trang</h4>
            <input className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm mb-4" placeholder="Tiêu đề CTA" value={settings.cta_title} onChange={(e) => setSettings({ ...settings, cta_title: e.target.value })} />
            <textarea className="w-full bg-slate-50 border-none p-3.5 rounded-2xl outline-none ring-1 ring-slate-100 font-medium text-sm min-h-[80px]" placeholder="Mô tả CTA" value={settings.cta_subtitle} onChange={(e) => setSettings({ ...settings, cta_subtitle: e.target.value })} />
          </div>
        </div>
      )}

      {/* ============ TAB: SẢN PHẨM NỔI BẬT ============ */}
      {tab === 'featured' && !settingsLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black uppercase text-slate-700">Chọn sản phẩm</h4>
              <button onClick={resetFeatured} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase hover:bg-slate-200"><RotateCcw size={12} /> Reset về tự động</button>
            </div>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input className="w-full bg-slate-50 border-none py-3 pl-11 pr-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Tìm theo tên..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
            </div>
            <div className="max-h-[420px] overflow-y-auto space-y-1.5">
              {filteredProducts.map((p) => (
                <label key={p.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" checked={featuredIds.includes(p.id)} onChange={() => toggleFeatured(p.id)} />
                  <div className="w-9 h-9 bg-slate-50 rounded-lg overflow-hidden shrink-0"><img src={p.image_main} alt="" className="w-full h-full object-contain" /></div>
                  <span className="text-xs font-bold text-slate-700 truncate">{p.name}</span>
                </label>
              ))}
              {filteredProducts.length === 0 && <p className="text-[11px] text-slate-400 font-bold italic p-2.5">Không tìm thấy sản phẩm.</p>}
            </div>
          </div>

          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 space-y-4">
            <h4 className="text-sm font-black uppercase text-slate-700">Thứ tự hiển thị ({featuredProducts.length})</h4>
            {featuredProducts.length === 0 ? (
              <p className="text-[11px] text-slate-400 font-bold italic">Chưa chọn sản phẩm nào — khu &quot;Bán chạy nhất&quot; sẽ tự động lấy theo cờ &quot;Sản phẩm HOT&quot;.</p>
            ) : (
              <div className="space-y-1.5">
                {featuredProducts.map((p, idx) => (
                  <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50">
                    <span className="w-5 text-center text-[10px] font-black text-slate-400">{idx + 1}</span>
                    <div className="w-9 h-9 bg-white rounded-lg overflow-hidden shrink-0"><img src={p.image_main} alt="" className="w-full h-full object-contain" /></div>
                    <span className="text-xs font-bold text-slate-700 truncate flex-1">{p.name}</span>
                    <button onClick={() => moveFeatured(idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"><ChevronUp size={14} /></button>
                    <button onClick={() => moveFeatured(idx, 1)} disabled={idx === featuredProducts.length - 1} className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"><ChevronDown size={14} /></button>
                    <button onClick={() => toggleFeatured(p.id)} className="p-1 text-slate-400 hover:text-brand-600"><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ TAB: GIAO DIỆN ============ */}
      {tab === 'theme' && !settingsLoading && (
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 space-y-8">
          <div>
            <h4 className="text-sm font-black uppercase text-slate-700 mb-4">Bố cục khu Hero</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { value: 'image-right', label: 'Ảnh bên phải (mặc định)' },
                { value: 'image-left', label: 'Ảnh bên trái' },
                { value: 'centered', label: 'Căn giữa, không ảnh' },
              ].map((opt) => (
                <label key={opt.value} className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer ${(settings.theme?.heroLayout || 'image-right') === opt.value ? 'border-brand-500 bg-brand-50' : 'border-slate-200'}`}>
                  <input type="radio" name="heroLayout" checked={(settings.theme?.heroLayout || 'image-right') === opt.value} onChange={() => updateTheme('heroLayout', opt.value)} />
                  <span className="text-xs font-bold text-slate-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h4 className="text-sm font-black uppercase text-slate-700 mb-4">Hiển thị section</h4>
            <div className="space-y-3">
              {[
                { field: 'showTrustBar', label: 'Dải tin cậy (4 icon dưới Hero)' },
                { field: 'showTestimonials', label: 'Giới thiệu · Dịch vụ · Liên hệ' },
                { field: 'showNewArrivals', label: 'Hàng mới về' },
              ].map((opt) => (
                <label key={opt.field} className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={settings.theme?.[opt.field] !== false} onChange={(e) => updateTheme(opt.field, e.target.checked)} />
                  <span className="text-sm font-bold text-slate-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute right-6 top-6 text-slate-300 hover:text-brand-600"><X size={24} /></button>
            <h4 className="text-xl font-black uppercase text-slate-800 mb-6">{editing === 'new' ? 'Thêm banner' : 'Sửa banner'}</h4>
            <form onSubmit={handleSaveBanner} className="space-y-4">
              <ImagePicker
                value={bannerForm.image_url}
                onChange={(url) => setBannerForm((prev) => ({ ...prev, image_url: url }))}
                searchQuery={bannerForm.title}
                label="Ảnh banner"
                aspectClass="aspect-video"
              />
              <input className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Tiêu đề (tuỳ chọn)" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} />
              <input className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Link khi bấm vào (tuỳ chọn)" value={bannerForm.link_url} onChange={(e) => setBannerForm({ ...bannerForm, link_url: e.target.value })} />
              <input type="number" className="w-full bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 font-bold text-sm" placeholder="Thứ tự hiển thị" value={bannerForm.sort_order} onChange={(e) => setBannerForm({ ...bannerForm, sort_order: e.target.value })} />
              <label className="flex items-center gap-2 text-sm font-bold text-slate-600">
                <input type="checkbox" checked={bannerForm.active} onChange={(e) => setBannerForm({ ...bannerForm, active: e.target.checked })} /> Kích hoạt
              </label>
              <button type="submit" disabled={savingBanner} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-brand-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {savingBanner ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Lưu
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
