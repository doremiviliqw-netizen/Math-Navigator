import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Image as ImageIcon, Sparkles, Loader2 } from 'lucide-react';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';
import { useAiChat, useSolveImageTask } from '@workspace/api-client-react';
import { MathText } from '@/components/ui/math';

function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(' ');
}

export function AiChatWidget() {
  const { aiChatOpen, toggleAiChat, language } = useAppStore();
  const t = translations[language];
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role: string, content: string, isMath?: boolean}[]>([
    { role: 'ai', content: language === 'kz' ? 'Сәлем! Мен математика бойынша ЖИ-репетиторыңызбын. Есеп жіберіңіз немесе фото жүктеңіз!' : language === 'en' ? 'Hi! I\'m your AI math tutor. Send me a problem or upload a photo!' : 'Привет! Я твой ИИ-репетитор по математике. Отправь мне задачу или загрузи фото, и я помогу решить ее пошагово!' }
  ]);

  const chatMutation = useAiChat();
  const imageMutation = useSolveImageTask();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    try {
      const res = await chatMutation.mutateAsync({ data: { message: userMsg, history: messages.map(m => ({ role: m.role, content: m.content })) } });
      setMessages(prev => [...prev, { role: 'ai', content: res.response, isMath: true }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: language === 'kz' ? 'ЖИ-ге қосылу қатесі.' : language === 'en' ? 'AI connection error.' : 'Произошла ошибка при обращении к ИИ.' }]);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const fullBase64 = event.target?.result as string;
      // Strip the data:image/...;base64, prefix
      const base64 = fullBase64.includes(',') ? fullBase64.split(',')[1] : fullBase64;
      setMessages(prev => [...prev, { role: 'user', content: language === 'kz' ? '[Сурет жүктелді]' : language === 'en' ? '[Image uploaded]' : '[Изображение загружено]' }]);
      try {
        const res = await imageMutation.mutateAsync({ data: { imageBase64: base64 } });
        const aiResponse = `**${language === 'kz' ? 'Есеп' : language === 'en' ? 'Problem' : 'Задача'}:** ${res.problem}\n\n**${language === 'kz' ? 'Шешім' : language === 'en' ? 'Solution' : 'Решение'}:**\n${res.steps.join('\n')}\n\n**${language === 'kz' ? 'Жауап' : language === 'en' ? 'Answer' : 'Ответ'}:** ${res.solution}`;
        setMessages(prev => [...prev, { role: 'ai', content: aiResponse, isMath: true }]);
      } catch {
        setMessages(prev => [...prev, { role: 'ai', content: language === 'kz' ? 'Суретті тану мүмкін болмады.' : language === 'en' ? 'Could not recognize the image.' : 'Не удалось распознать изображение.' }]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <>
      <button onClick={toggleAiChat} aria-label="AI Chat"
        className="fixed bottom-6 right-6 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-primary to-accent text-white flex items-center justify-center shadow-lg shadow-primary/40 hover:shadow-xl hover:shadow-primary/60 hover:scale-110 transition-all duration-300 z-50 animate-float">
        {aiChatOpen ? <X size={24} /> : <Bot size={28} />}
      </button>

      <AnimatePresence>
        {aiChatOpen && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }} transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[380px] max-h-[70vh] glass-card rounded-2xl flex flex-col overflow-hidden z-40">
            {/* Header */}
            <div className="p-3 sm:p-4 border-b border-white/10 bg-black/20 flex items-center gap-3 shrink-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0">
                <Bot size={20} className="text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                  MathKZ AI <Sparkles size={12} className="text-warning" />
                </h3>
                <p className="text-[10px] text-muted-foreground">{language === 'kz' ? 'Сіздің жеке репетиторыңыз' : language === 'en' ? 'Your personal tutor' : 'Твой личный репетитор'}</p>
              </div>
              <button onClick={toggleAiChat} className="ml-auto text-muted-foreground hover:text-white transition-colors p-1">
                <X size={16} />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={cn(
                    "max-w-[88%] rounded-2xl px-3 py-2 text-sm",
                    msg.role === 'user' ? "bg-primary text-white rounded-tr-sm" : "bg-white/10 text-white rounded-tl-sm border border-white/5"
                  )}>
                    {msg.isMath ? (
                      <div className="space-y-1">
                        {msg.content.split('\n').map((line, j) => {
                          const clean = line.replace(/^\*\*|\*\*$/g, '').replace(/\*/g, '');
                          if (!clean.trim()) return null;
                          const hasMath = /[=\^\\{}\[\]]/.test(clean);
                          return hasMath ? <MathText key={j} math={clean} /> : <p key={j} className="m-0 text-sm leading-relaxed">{line.replace(/\*\*/g, '')}</p>;
                        })}
                      </div>
                    ) : <p>{msg.content}</p>}
                  </div>
                </div>
              ))}
              {(chatMutation.isPending || imageMutation.isPending) && (
                <div className="flex justify-start">
                  <div className="bg-white/10 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                    <Loader2 className="animate-spin w-3.5 h-3.5 text-primary" />
                    <span className="text-xs text-muted-foreground">{language === 'kz' ? 'Ойлануда...' : language === 'en' ? 'Thinking...' : 'Думает...'}</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-2 sm:p-3 bg-black/40 border-t border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <button onClick={() => fileInputRef.current?.click()} className="p-2 text-muted-foreground hover:text-accent transition-colors bg-white/5 rounded-xl hover:bg-white/10 shrink-0" title={t.uploadImage}>
                  <ImageIcon size={18} />
                </button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder={t.askMathQuestion}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all min-w-0" />
                <button onClick={handleSend} disabled={!input.trim() || chatMutation.isPending}
                  className="p-2 bg-primary text-white rounded-xl hover:bg-primary/80 disabled:opacity-50 transition-all shrink-0">
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
