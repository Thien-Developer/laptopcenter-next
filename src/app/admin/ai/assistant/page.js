'use client';
import { useState, useRef, useEffect } from 'react';
import { MessageSquareText, Send, Loader2, Bot, User } from 'lucide-react';

export default function AdminAiAssistantPage() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Chào bạn! Tôi có thể trả lời các câu hỏi về doanh thu, đơn hàng, tồn kho hiện tại của shop. Bạn cần hỏi gì?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: nextMessages.map(({ role, content }) => ({ role, content })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Lỗi AI');
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Lỗi: ' + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700 h-full flex flex-col">
      <header className="flex items-center gap-4">
        <div className="w-14 h-14 bg-purple-600 rounded-[22px] flex items-center justify-center text-white shadow-xl">
          <MessageSquareText size={28} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">AI Assistant</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[3px] mt-0.5 italic">Trợ lý nghiệp vụ</p>
        </div>
      </header>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm flex-1 flex flex-col overflow-hidden" style={{ minHeight: '480px' }}>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0"><Bot size={16} /></div>
              )}
              <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm font-medium whitespace-pre-line ${
                m.role === 'user' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-700'
              }`}>
                {m.content}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0"><User size={16} /></div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
              <Loader2 size={14} className="animate-spin" /> AI đang trả lời...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-slate-100 flex gap-3">
          <input
            className="flex-1 bg-slate-50 border-none p-4 rounded-2xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-purple-500/20 font-bold text-sm"
            placeholder="Hỏi về doanh thu, đơn hàng, tồn kho..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading} className="px-6 py-4 bg-slate-900 text-white rounded-2xl hover:bg-purple-600 transition-all disabled:opacity-50">
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
