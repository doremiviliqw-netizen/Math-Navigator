import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { useLoginUser, useRegisterUser } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Mail, Lock, User as UserIcon, GraduationCap } from 'lucide-react';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

export default function Auth() {
  const [, setLocation] = useLocation();
  const { language } = useAppStore();
  const t = translations[language];
  const queryClient = useQueryClient();
  
  const [isLogin, setIsLogin] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [grade, setGrade] = useState('9');

  const loginMutation = useLoginUser();
  const registerMutation = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    try {
      if (isLogin) {
        await loginMutation.mutateAsync({ data: { email, password } });
      } else {
        await registerMutation.mutateAsync({ 
          data: { email, password, username, grade: parseInt(grade) } 
        });
      }
      // On success, invalidate user query and redirect
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      // Developer redirect logic based on known dev account
      if (email === 'developer@mathkz.kz') {
        setLocation('/dev-dashboard');
      } else {
        setLocation('/dashboard');
      }
    } catch (err: any) {
      // In a real app, parse error from response. Fallback to generic message
      setErrorMsg(isLogin ? 'Неверный email или пароль' : 'Ошибка регистрации. Возможно, email занят.');
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-96 bg-primary/20 blur-[100px] rounded-full pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="glass-card rounded-3xl p-8 relative z-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 mb-4">
               <span className="font-display font-bold text-3xl text-white">∑</span>
            </div>
            <h2 className="text-3xl font-display font-bold text-white mb-2">
              {isLogin ? 'С возвращением!' : 'Создать аккаунт'}
            </h2>
            <p className="text-muted-foreground">
              {isLogin ? 'Войдите, чтобы продолжить обучение' : 'Присоединяйтесь к тысячам учеников'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground px-1">Имя пользователя</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <input 
                      type="text" required value={username} onChange={e => setUsername(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="math_genius"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground px-1">Класс (1-11)</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <select 
                      value={grade} onChange={e => setGrade(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all appearance-none"
                    >
                      {[...Array(11)].map((_, i) => (
                        <option key={i+1} value={i+1} className="bg-background text-white">{i+1} класс</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground px-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input 
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  placeholder="student@school.kz"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground px-1">Пароль</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input 
                  type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isPending}
              className="w-full mt-6 bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isPending && <Loader2 className="animate-spin" size={18} />}
              {isLogin ? t.login : t.register}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-muted-foreground hover:text-white transition-colors"
            >
              {isLogin ? "Нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}
            </button>
          </div>
          
          <div className="mt-4 pt-4 border-t border-white/5 text-xs text-center text-muted-foreground/50">
            Для проверки панели разработчика используйте: <br/>
            Email: developer@mathkz.kz <br/>
            Пароль: dinamalika_luchshie_aitishniki2
          </div>
        </div>
      </motion.div>
    </div>
  );
}
