import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { useLoginUser, useRegisterUser } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Mail, Lock, User as UserIcon, GraduationCap, ShieldAlert } from 'lucide-react';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

export default function Auth() {
  const [, setLocation] = useLocation();
  const { language } = useAppStore();
  const t = translations[language];
  const queryClient = useQueryClient();

  const [isLogin, setIsLogin] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [grade, setGrade] = useState('9');
  const [devMode, setDevMode] = useState(false);
  const [devPassword, setDevPassword] = useState('');

  const loginMutation = useLoginUser();
  const registerMutation = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (isLogin) {
        await loginMutation.mutateAsync({ data: { email, password } });
      } else {
        await registerMutation.mutateAsync({ data: { email, password, username, grade: parseInt(grade) } });
      }
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      setLocation('/dashboard');
    } catch {
      setErrorMsg(isLogin ? (language === 'kz' ? 'Қате email немесе пароль' : language === 'en' ? 'Invalid email or password' : 'Неверный email или пароль') : (language === 'kz' ? 'Тіркелу қатесі' : language === 'en' ? 'Registration error' : 'Ошибка регистрации'));
    }
  };

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (devPassword !== 'dinamalika_luchshie_aitishniki2') {
      setErrorMsg(language === 'kz' ? 'Қате пароль' : language === 'en' ? 'Wrong password' : 'Неверный пароль разработчика');
      return;
    }
    try {
      await loginMutation.mutateAsync({ data: { email: 'developer@mathkz.kz', password: 'dinamalika_luchshie_aitishniki2' } });
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      setLocation('/dev-dashboard');
    } catch {
      setErrorMsg(language === 'en' ? 'Developer login failed' : 'Ошибка входа разработчика');
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-96 bg-primary/20 blur-[100px] rounded-full pointer-events-none"></div>

      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
        <div className="glass-card rounded-3xl p-6 sm:p-8 relative z-10">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 mb-4">
              <span className="font-display font-bold text-2xl text-white">∑</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-1">
              {devMode ? t.devLoginTitle : isLogin ? (language === 'kz' ? 'Қош оралдыңыз!' : language === 'en' ? 'Welcome back!' : 'С возвращением!') : (language === 'kz' ? 'Аккаунт жасау' : language === 'en' ? 'Create account' : 'Создать аккаунт')}
            </h2>
            <p className="text-muted-foreground text-sm">
              {devMode ? t.devLoginDesc : isLogin ? (language === 'kz' ? 'Оқуды жалғастыру үшін кіріңіз' : language === 'en' ? 'Log in to continue learning' : 'Войдите, чтобы продолжить обучение') : (language === 'kz' ? 'Мыңдаған оқушыларға қосылыңыз' : language === 'en' ? 'Join thousands of students' : 'Присоединяйтесь к тысячам учеников')}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium text-center">{errorMsg}</div>
          )}

          {devMode ? (
            <form onSubmit={handleDevLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground px-1">{t.passwordLabel}</label>
                <div className="relative">
                  <ShieldAlert className="absolute left-3 top-1/2 -translate-y-1/2 text-warning" size={18} />
                  <input type="password" required value={devPassword} onChange={e => setDevPassword(e.target.value)}
                    className="w-full bg-black/40 border border-warning/30 rounded-xl py-3 pl-10 pr-4 text-white focus:border-warning focus:ring-1 focus:ring-warning outline-none transition-all"
                    placeholder="••••••••••••••••••••"
                  />
                </div>
              </div>
              <button type="submit" disabled={isPending}
                className="w-full mt-4 bg-gradient-to-r from-warning to-amber-500 text-black font-bold py-3 rounded-xl hover:shadow-lg hover:shadow-warning/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70">
                {isPending && <Loader2 className="animate-spin" size={18} />}
                <ShieldAlert size={18} /> {t.devLoginBtn}
              </button>
              <button type="button" onClick={() => { setDevMode(false); setDevPassword(''); setErrorMsg(''); }}
                className="w-full text-sm text-muted-foreground hover:text-white transition-colors">
                ← {t.loginAsUser}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-muted-foreground px-1">{t.usernameLabel}</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <input type="text" required value={username} onChange={e => setUsername(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        placeholder="math_genius" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-muted-foreground px-1">{t.gradeLabel}</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <select value={grade} onChange={e => setGrade(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all appearance-none">
                        {[...Array(11)].map((_, i) => (
                          <option key={i + 1} value={i + 1} className="bg-[#0a0a1a] text-white">{i + 1} {language === 'kz' ? 'сынып' : language === 'en' ? 'grade' : 'класс'}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground px-1">{t.emailLabel}</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="student@school.kz" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground px-1">{t.passwordLabel}</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="••••••••" />
                </div>
              </div>
              <button type="submit" disabled={isPending}
                className="w-full mt-2 bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2 disabled:opacity-70">
                {isPending && <Loader2 className="animate-spin" size={18} />}
                {isLogin ? t.login : t.register}
              </button>
            </form>
          )}

          {!devMode && (
            <>
              <div className="mt-5 text-center">
                <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-sm text-muted-foreground hover:text-white transition-colors">
                  {isLogin ? t.noAccount : t.hasAccount}
                </button>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <button type="button" onClick={() => { setDevMode(true); setErrorMsg(''); }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-warning/30 text-warning text-sm font-medium hover:bg-warning/10 transition-all">
                  <ShieldAlert size={16} /> {t.devLoginBtn}
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
