'use client';

import { useState } from 'react';
import { MessageCircle, Phone, X } from 'lucide-react';

const HOTLINE = '19008198';
const HOTLINE_DISPLAY = '1900 8198';

export default function SupportChatBubble() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-[999] flex flex-col items-end gap-3">
      {open && (
        <div className="w-64 bg-white rounded-2xl border border-neutral-200 shadow-2xl overflow-hidden">
          <div className="bg-[#1A1A1A] text-white px-4 py-3">
            <p className="font-bold text-sm">Hỗ trợ khách hàng</p>
            <p className="text-neutral-400 text-xs mt-0.5">Sẵn sàng tư vấn 24/7</p>
          </div>
          <div className="p-3 flex flex-col gap-2">
            <a
              href={`tel:${HOTLINE}`}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-neutral-200 hover:border-brand-600 hover:bg-brand-50/50 transition-colors"
            >
              <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                <Phone size={16} />
              </span>
              <span>
                <span className="block text-sm font-bold text-[#1A1A1A]">Gọi hotline</span>
                <span className="block text-xs text-neutral-500">{HOTLINE_DISPLAY}</span>
              </span>
            </a>
            <a
              href={`https://zalo.me/${HOTLINE}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-neutral-200 hover:border-brand-600 hover:bg-brand-50/50 transition-colors"
            >
              <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                <MessageCircle size={16} />
              </span>
              <span>
                <span className="block text-sm font-bold text-[#1A1A1A]">Chat Zalo</span>
                <span className="block text-xs text-neutral-500">Phản hồi trong vài phút</span>
              </span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Đóng hỗ trợ' : 'Mở hỗ trợ khách hàng'}
        className="w-14 h-14 rounded-full bg-brand-600 text-white shadow-xl shadow-brand-600/30 flex items-center justify-center hover:bg-brand-700 active:scale-95 transition-all"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}
