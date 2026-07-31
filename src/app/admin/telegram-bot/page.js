'use client';
import { useEffect, useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminTelegramBotPage() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    fetch('/api/admin/telegram/status')
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus({ tokenConfigured: false, chatIdConfigured: false }))
      .finally(() => setLoading(false));
  }, []);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/telegram/test', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi gửi thử');
      setTestResult({ ok: true, message: 'Đã gửi tin nhắn thử thành công! Kiểm tra Telegram.' });
    } catch (err) {
      setTestResult({ ok: false, message: err.message });
    } finally {
      setTesting(false);
    }
  };

  const fullyConfigured = status?.tokenConfigured && status?.chatIdConfigured;

  return (
    <div className="space-y-6 animate-in fade-in duration-700 max-w-2xl">
      <header className="flex items-center gap-4">
        <div className="w-14 h-14 bg-sky-500 rounded-[22px] flex items-center justify-center text-white shadow-xl">
          <Send size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Telegram Bot</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Thông báo tự động</p>
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="animate-spin text-brand-600" size={32} /></div>
      ) : (
        <>
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 space-y-4">
            <h4 className="font-black text-slate-800 uppercase text-sm">Trạng thái cấu hình</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`flex items-center gap-3 p-4 rounded-2xl ${status.tokenConfigured ? 'bg-emerald-50' : 'bg-amber-50'}`}>
                {status.tokenConfigured ? <CheckCircle2 className="text-emerald-600" size={20} /> : <AlertCircle className="text-amber-600" size={20} />}
                <div>
                  <p className="text-xs font-black text-slate-700">TELEGRAM_BOT_TOKEN</p>
                  <p className="text-[10px] font-bold text-slate-400">{status.tokenConfigured ? 'Đã cấu hình' : 'Chưa cấu hình'}</p>
                </div>
              </div>
              <div className={`flex items-center gap-3 p-4 rounded-2xl ${status.chatIdConfigured ? 'bg-emerald-50' : 'bg-amber-50'}`}>
                {status.chatIdConfigured ? <CheckCircle2 className="text-emerald-600" size={20} /> : <AlertCircle className="text-amber-600" size={20} />}
                <div>
                  <p className="text-xs font-black text-slate-700">TELEGRAM_CHAT_ID</p>
                  <p className="text-[10px] font-bold text-slate-400">{status.chatIdConfigured ? 'Đã cấu hình' : 'Chưa cấu hình'}</p>
                </div>
              </div>
            </div>

            {!fullyConfigured && (
              <div className="bg-slate-50 p-4 rounded-2xl text-xs text-slate-500 font-medium leading-relaxed">
                Thêm 2 dòng sau vào <code className="bg-white px-1.5 py-0.5 rounded font-mono">.env.local</code> rồi khởi động lại server:
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-xl mt-2 overflow-x-auto text-[11px]">TELEGRAM_BOT_TOKEN=your_bot_token_here{"\n"}TELEGRAM_CHAT_ID=your_chat_id_here</pre>
                Tạo bot qua <span className="font-bold">@BotFather</span> trên Telegram để lấy token; lấy chat id bằng cách nhắn bot rồi gọi <code className="bg-white px-1 rounded">/getUpdates</code>.
              </div>
            )}

            <button
              onClick={handleTest}
              disabled={testing || !fullyConfigured}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs hover:bg-sky-500 transition-all flex items-center justify-center gap-2 disabled:opacity-40"
            >
              {testing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              Gửi tin nhắn thử
            </button>

            {testResult && (
              <p className={`text-xs font-bold p-3 rounded-xl ${testResult.ok ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-50 text-brand-600'}`}>
                {testResult.message}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
