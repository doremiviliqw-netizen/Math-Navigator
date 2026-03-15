import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Image as ImageIcon, Sparkles, Loader2 } from 'lucide-react';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';
import { useAiChat, useSolveImageTask } from '@workspace/api-client-react';
import { MathText } from '@/components/ui/math';

export function AiChatWidget() {
  const { aiChatOpen, toggleAiChat, language } = useAppStore();
  const t = translations[language];
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role: string, content: string, isMath?: boolean}[]>([
    { role: 'ai', content: 'Привет! Я твой ИИ-репетитор по математике. Отправь мне задачу или загрузи фото, и я помогу решить ее пошагово!' }
  ]);
  
  const chatMutation = useAiChat();
  const imageMutation = useSolveImageTask();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    
    try {
      const res = await chatMutation.mutateAsync({
        data: {
          message: userMsg,
          history: messages.map(m => ({ role: m.role, content: m.content }))
        }
      });
      setMessages(prev => [...prev, { role: 'ai', content: res.response, isMath: true }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Произошла ошибка при обращении к ИИ.' }]);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setMessages(prev => [...prev, { role: 'user', content: '[Изображение загружено]' }]);
      
      try {
        const res = await imageMutation.mutateAsync({
          data: { imageBase64: base64 }
        });
        
        const aiResponse = `**Задача:** ${res.problem}\n\n**Решение:**\n${res.steps.join('\n')}\n\n**Ответ:** ${res.solution}`;
        setMessages(prev => [...prev, { role: 'ai', content: aiResponse, isMath: true }]);
      } catch (error) {
         setMessages(prev => [...prev, { role: 'ai', content: 'Не удалось распознать изображение.' }]);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <button 
        onClick={toggleAiChat}
        className="fixed bottom-6 right-6 w-16 h-16 rounded-full bg-gradient-to-r from-primary to-accent text-white flex items-center justify-center shadow-lg shadow-primary/40 hover:shadow-xl hover:shadow-primary/60 hover:scale-110 transition-all duration-300 z-50 animate-float"
      >
        {aiChatOpen ? <X size={28} /> : <Bot size={32} />}
      </button>

      <AnimatePresence>
        {aiChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-28 right-6 w-[380px] h-[550px] max-h-[80vh] glass-card rounded-2xl flex flex-col overflow-hidden z-40"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 bg-black/20 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent p-[2px]">
                <div className="w-full h-full bg-background rounded-full flex items-center justify-center overflow-hidden">
                   <img src={`${import.meta.env.BASE_URL}images/ai-avatar.png`} alt="AI" className="w-full h-full object-cover" />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-white flex items-center gap-2">
                  MathKZ AI <Sparkles size={14} className="text-warning" />
                </h3>
                <p className="text-xs text-muted-foreground">Твой личный репетитор</p>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2",
                    msg.role === 'user' 
                      ? "bg-primary text-white rounded-tr-sm" 
                      : "bg-white/10 text-white rounded-tl-sm border border-white/5"
                  )}>
                    {msg.isMath ? (
                      <div className="prose prose-invert prose-sm">
                        {/* Basic markdown parsing for demonstration, in a real app use ReactMarkdown */}
                        {msg.content.split('\n').map((line, j) => {
                          if (line.includes('y=') || line.includes('=')) {
                             return <MathText key={j} math={line.replace(/\*/g, '\\cdot')} />;
                          }
                          return <p key={j} className="m-0 mb-1">{line}</p>;
                        })}
                      </div>
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}
              {(chatMutation.isPending || imageMutation.isPending) && (
                <div className="flex justify-start">
                  <div className="bg-white/10 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                    <Loader2 className="animate-spin w-4 h-4 text-primary" />
                    <span className="text-xs text-muted-foreground">Думает...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-black/40 border-t border-white/10">
              <div className="relative flex items-center gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-muted-foreground hover:text-accent transition-colors bg-white/5 rounded-xl hover:bg-white/10"
                  title={t.uploadImage}
                >
                  <ImageIcon size={20} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={t.askMathQuestion}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || chatMutation.isPending}
                  className="p-2.5 bg-primary text-white rounded-xl hover:bg-primary/80 disabled:opacity-50 transition-all"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
