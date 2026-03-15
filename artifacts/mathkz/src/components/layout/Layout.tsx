import React from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Calculator, Globe, Home, LayoutDashboard, LogOut, Menu, MessageSquare,
  ShieldAlert, Sparkles, Users, GraduationCap, Instagram, Send, Zap, FlaskConical, X
} from 'lucide-react';
import { useAppStore } from '@/store';
import { translations, type Language } from '@/lib/i18n';
import { useGetMe, useLogoutUser } from '@workspace/api-client-react';
import { AiChatWidget } from './AiChatWidget';
import { useQueryClient } from '@tanstack/react-query';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { language, setLanguage } = useAppStore();
  const t = translations[language];
  const { data: user } = useGetMe({ query: { retry: false } });
  const logoutMutation = useLogoutUser();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    setMobileMenuOpen(false);
  };

  const navItems = [
    { href: '/', label: t.home, icon: Home },
    { href: '/grades', label: t.grades, icon: BookOpen },
    { href: '/graph', label: t.graph, icon: Sparkles },
    { href: '/geometry', label: t.geometry, icon: FlaskConical },
    { href: '/calculators', label: t.calculators, icon: Calculator },
    { href: '/formulas', label: t.formulas.split(' ')[0], icon: BookOpen },
    { href: '/daily-test', label: t.dailyTest, icon: Zap },
    { href: '/community', label: t.community, icon: MessageSquare },
    { href: '/friends', label: t.friends, icon: Users },
    { href: '/tutoring', label: t.tutoring, icon: GraduationCap },
  ];

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Navbar */}
      <header className="glass-panel sticky top-0 z-50 px-4 md:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
              <span className="font-display font-bold text-lg text-white">∑</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white hidden sm:block">
              Math<span className="text-accent">KZ</span>
            </span>
          </Link>

          {/* Desktop Nav — scrollable */}
          <nav className="hidden lg:flex items-center gap-4 overflow-x-auto flex-1 mx-4 scrollbar-hide">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}
                className={`text-xs font-medium transition-colors hover:text-accent flex items-center gap-1 whitespace-nowrap shrink-0
                  ${location === item.href ? 'text-white' : 'text-muted-foreground'}`}>
                <item.icon size={14} className={location === item.href ? 'text-primary' : ''} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Selector */}
            <div className="relative group">
              <button className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-white transition-colors bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10">
                <Globe size={14} />
                <span className="uppercase">{language}</span>
              </button>
              <div className="absolute top-full right-0 mt-1 w-16 glass-card rounded-xl py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                {(['ru', 'kz', 'en'] as Language[]).map(lang => (
                  <button key={lang} onClick={() => setLanguage(lang)}
                    className={`w-full text-left px-3 py-1 text-xs hover:bg-white/10 uppercase ${language === lang ? 'text-primary font-bold' : 'text-white'}`}>
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Auth/User */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link href={user.isDeveloper ? '/dev-dashboard' : '/dashboard'}
                  className="hidden sm:flex items-center gap-1.5 hover:bg-white/5 px-2 py-1.5 rounded-lg transition-colors border border-transparent hover:border-white/10">
                  {user.isDeveloper ? <ShieldAlert size={16} className="text-warning" /> : <LayoutDashboard size={16} className="text-accent" />}
                  <span className="text-xs font-medium text-white max-w-[80px] truncate">{user.username}</span>
                  <span className="text-[10px] font-bold text-primary bg-primary/20 px-1 py-0.5 rounded">Lv{user.level}</span>
                </Link>
                <button onClick={handleLogout} className="p-2 text-muted-foreground hover:text-destructive transition-colors" title={t.logout}>
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link href="/auth" className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-all hover:scale-105">
                {t.login}
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button className="lg:hidden p-2 text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="lg:hidden glass-panel border-b border-white/10 overflow-hidden z-40 relative">
            <nav className="flex flex-col p-3 gap-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}
                  className={`p-3 rounded-xl flex items-center gap-3 ${location === item.href ? 'bg-primary/20 text-white border border-primary/30' : 'text-muted-foreground hover:bg-white/5 hover:text-white'} transition-colors`}>
                  <item.icon size={18} className={location === item.href ? 'text-primary' : ''} />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              ))}
              {user && (
                <Link href={user.isDeveloper ? '/dev-dashboard' : '/dashboard'} onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-xl flex items-center gap-3 text-white bg-white/5 mt-1 hover:bg-white/10 transition-colors">
                  {user.isDeveloper ? <ShieldAlert size={18} className="text-warning" /> : <LayoutDashboard size={18} className="text-accent" />}
                  <span className="text-sm font-medium">{user.isDeveloper ? t.devDashboard : t.dashboard}</span>
                </Link>
              )}
              {user && (
                <button onClick={handleLogout} className="p-3 rounded-xl flex items-center gap-3 text-destructive hover:bg-destructive/10 transition-colors mt-1">
                  <LogOut size={18} />
                  <span className="text-sm font-medium">{t.logout}</span>
                </button>
              )}
              {!user && (
                <Link href="/auth" onClick={() => setMobileMenuOpen(false)} className="p-3 mt-1 rounded-xl bg-primary/20 text-primary border border-primary/20 text-sm font-bold text-center">
                  {t.login} / {t.register}
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 relative z-10">
        <motion.div key={location} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="min-h-full">
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 py-6 relative z-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-50">
            <span className="font-display font-bold text-lg text-white">∑ Math<span className="text-accent">KZ</span></span>
            <span className="text-xs text-muted-foreground">© 2025</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground text-center">
            {language === 'kz' ? 'Қазақстан оқушылары үшін математика платформасы' : language === 'en' ? 'Math platform for Kazakhstan students' : 'Платформа математики для учеников Казахстана'}
          </div>
          <div className="flex gap-3">
            <a href="https://www.instagram.com/lioqllii?igsh=ajRob2dpYjI0aDdu" target="_blank" rel="noopener noreferrer"
              className="p-2.5 rounded-full bg-white/5 hover:bg-gradient-to-tr hover:from-[#f09433] hover:via-[#e6683c] hover:to-[#bc1888] text-white/70 hover:text-white transition-all duration-300"
              title="Instagram">
              <Instagram size={18} />
            </a>
            <a href="https://t.me/djsjkdfb" target="_blank" rel="noopener noreferrer"
              className="p-2.5 rounded-full bg-white/5 hover:bg-[#2AABEE] text-white/70 hover:text-white transition-all duration-300"
              title="Telegram">
              <Send size={18} />
            </a>
          </div>
        </div>
      </footer>

      {/* AI Chat Widget */}
      <AiChatWidget />
    </div>
  );
}
