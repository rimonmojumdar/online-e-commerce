import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MessageSquare, Send, X, Bot, Sparkles, User, AlertCircle, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export const AIAssistant: React.FC = () => {
  const { addToast } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      text: 'আসসালামু আলাইকুম! আমি আপনার **TrendSphere Smart AI শপিং অ্যাসিস্ট্যান্ট**। \n\nআপনার বাজেট কত অথবা আপনি কী ধরনের প্রোডাক্ট খুঁজছেন? আমাকে বলুন, আমি আপনাকে আমাদের সেরা প্রোডাক্টগুলো সাজেস্ট করছি। \n\n(যেমন: "বাজেট ১০০ ডলারের মধ্যে গ্যাজেট", "সেরা ফেস মাস্ক", বা "winter dress suggestions" )',
    },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to the bottom of the chat logs
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isGenerating, isOpen]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isGenerating) return;

    const userMsgText = textToSend.trim();
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      text: userMsgText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsGenerating(true);

    try {
      // Map history to server-side expected format
      const chatHistory = messages
        .filter((m) => m.id !== 'welcome-msg') // exclude first welcome greeting to keep context clean
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const response = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMsgText,
          chatHistory,
        }),
      });

      if (!response.ok) {
        throw new Error('Server responded with an error');
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'model',
        text: data.text || 'দুঃখিত, কোনো ভুল হয়েছে। দয়া করে আবার চেষ্টা করুন।',
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error('AI Assistant Query Error:', error);
      addToast('Failed to connect to AI Assistant. Showing local recommendation.', 'warning');
      
      // Fallback local response
      const fallbackMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai-fallback`,
        role: 'model',
        text: `**[Demo Mode]** দুঃখিত, আপনার রিকোয়েস্টটি প্রসেস করতে সাময়িক সমস্যা হচ্ছে। \n\nআমাদের সেরা ডিল দেখতে স্লাইডারটি স্ক্রোল করুন অথবা সরাসরি ক্যাটাগরি মেনু থেকে ব্রাউজ করতে পারেন। **TREND20** কুপন কোড ব্যবহার করে অতিরিক্ত ২০% ছাড় পান!`,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  const suggestionChips = [
    { label: 'বাজেট ৫০ ডলারের মধ্যে 💸', query: 'বাজেট ৫০ ডলারের মধ্যে সেরা প্রোডাক্ট দেখাও' },
    { label: 'Electronics & Audio 🎧', query: 'Show me premium noise cancelling headphones or smart watches' },
    { label: 'সেরা অফার ও কুপন 🎁', query: 'কোন কুপন ব্যবহার করলে কত ছাড় পাবো?' },
    { label: 'Beauty & Skincare 🧴', query: 'ত্বকের যত্নে বা রূপচর্চার জন্য ভালো পণ্য কি কি আছে?' },
  ];

  return (
    <>
      {/* Floating Toggle Bubble (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className="relative group p-4 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all border border-indigo-500/30 flex items-center justify-center cursor-pointer"
          animate={{
            y: [0, -6, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          title="Smart AI Shopping Assistant / এআই শপিং অ্যাসিস্ট্যান্ট"
        >
          {/* Notification dynamic pulsing dot */}
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500 text-[8px] font-black items-center justify-center text-white scale-90">AI</span>
          </span>

          <MessageSquare className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        </motion.button>
      </div>

      {/* Expandable Chat Tray Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed bottom-24 right-6 w-full max-w-[370px] sm:max-w-[400px] h-[550px] bg-white dark:bg-zinc-900 rounded-3xl border border-gray-150 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col z-40"
          >
            {/* Header section with real-time status */}
            <div className="p-4 bg-gradient-to-r from-zinc-900 to-indigo-950 text-white flex items-center justify-between border-b border-white/5 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="relative p-2 rounded-xl bg-white/10 backdrop-blur-md text-amber-300">
                  <Bot className="w-5 h-5 animate-pulse" />
                  <span className="absolute bottom-1 right-1 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-zinc-950" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-1">
                    AI Personal Shopper <Sparkles className="w-3 h-3 text-amber-300 animate-spin" />
                  </h4>
                  <div className="flex items-center gap-1 text-[9px] text-zinc-350 font-semibold">
                    <span>● Online Assistant</span>
                    <span className="text-emerald-400 font-black">Ready / প্রস্তুত</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Messages Body Scroll lists */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-zinc-950/20 scrollbar-thin">
              {messages.map((msg) => {
                const isAi = msg.role === 'model';
                return (
                  <div key={msg.id} className={`flex items-start gap-2.5 ${!isAi ? 'flex-row-reverse' : ''}`}>
                    {/* Role Icon */}
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      isAi 
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/15' 
                        : 'bg-zinc-150 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}>
                      {isAi ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    </div>

                    {/* Chat Bubble card */}
                    <div className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed font-medium shadow-sm ${
                      isAi
                        ? 'bg-white dark:bg-zinc-900 border border-gray-150/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-250'
                        : 'bg-indigo-600 text-white rounded-tr-none'
                    }`}>
                      {/* Formatted Text rendering */}
                      <div className="space-y-1 text-xs whitespace-pre-line prose prose-xs prose-invert">
                        {msg.text}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Ticking thinking indicator */}
              {isGenerating && (
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0 border border-indigo-500/15 animate-bounce">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white dark:bg-zinc-900 border border-gray-150/80 dark:border-zinc-800 p-3 rounded-2xl">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce delay-75" />
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce delay-150" />
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce delay-300" />
                      <span className="text-[10px] text-zinc-400 font-extrabold tracking-wider uppercase ml-1">Assistant is thinking / ভাবছে...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Shelf */}
            <div className="px-4 py-2 bg-gray-50 dark:bg-zinc-950/40 border-t border-gray-100 dark:border-zinc-850 shrink-0">
              <span className="text-[9px] font-black tracking-wider text-zinc-400 dark:text-zinc-500 uppercase block mb-1">
                Quick Prompts / চটজলদি প্রশ্ন:
              </span>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
                {suggestionChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(chip.query)}
                    className="shrink-0 snap-center bg-white dark:bg-zinc-900 border border-gray-200 hover:border-indigo-400 dark:border-zinc-800 dark:hover:border-indigo-500/50 py-1 px-2.5 rounded-xl text-[10px] font-bold text-zinc-600 hover:text-indigo-600 dark:text-zinc-350 dark:hover:text-indigo-400 transition-colors"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input form controller */}
            <form
              onSubmit={handleFormSubmit}
              className="p-3 bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-zinc-800 shrink-0 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isGenerating}
                placeholder="Type budget or style preference / লিখুন..."
                className="flex-1 py-2 px-3.5 bg-gray-50 border border-gray-200 dark:bg-zinc-950 dark:border-zinc-800 text-xs font-semibold rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-55"
              />
              <button
                type="submit"
                disabled={!input.trim() || isGenerating}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-zinc-150 disabled:text-zinc-400 dark:disabled:bg-zinc-800 transition-all cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
