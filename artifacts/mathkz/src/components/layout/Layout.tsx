import React from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Calculator, Globe, Home, LayoutDashboard, LogOut, Menu, MessageSquare, ShieldAlert, Sparkles, User, Video, GraduationCap, Instagram } from 'lucide-react';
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
  };

  const navItems = [
    { href: '/', label: t.home, icon: Home },
    { href: '/grades', label: t.grades, icon: BookOpen },
    { href: '/graph', label: t.graph, icon: Sparkles },
    { href: '/geometry', label: t.geometry, icon: Video },
    { href: '/calculators', label: t.calculators, icon: Calculator },
    { href: '/community', label: t.community, icon: MessageSquare },
    { href: '/tutoring', label: t.tutoring, icon: GraduationCap },
  ];

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Navbar */}
      <header className="glass-panel sticky top-0 z-50 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
              <span className="font-display font-bold text-xl text-white">∑</span>
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-white hidden sm:block">
              Math<span className="text-accent">KZ</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-accent flex items-center gap-1.5
                  ${location === item.href ? 'text-white' : 'text-muted-foreground'}`}
              >
                <item.icon size={16} className={location === item.href ? 'text-primary' : ''} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            {/* Language Selector */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                <Globe size={16} />
                <span className="uppercase">{language}</span>
              </button>
              <div className="absolute top-full right-0 mt-2 w-24 glass-card rounded-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                {(['ru', 'kz', 'en'] as Language[]).map(lang => (
                  <button 
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`w-full text-left px-4 py-1.5 text-sm hover:bg-white/10 uppercase ${language === lang ? 'text-primary font-bold' : 'text-white'}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Auth/User */}
            {user ? (
              <div className="flex items-center gap-3">
                <Link href={user.isDeveloper ? '/dev-dashboard' : '/dashboard'} className="hidden sm:flex items-center gap-2 hover:bg-white/5 px-3 py-1.5 rounded-lg transition-colors border border-transparent hover:border-white/10">
                  {user.isDeveloper ? <ShieldAlert size={18} className="text-warning" /> : <LayoutDashboard size={18} className="text-accent" />}
                  <span className="text-sm font-medium text-white">{user.username}</span>
                  <span className="text-xs font-bold text-primary bg-primary/20 px-1.5 py-0.5 rounded ml-1">Lvl {user.level}</span>
                </Link>
                <button onClick={handleLogout} className="p-2 text-muted-foreground hover:text-destructive transition-colors" title={t.logout}>
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link href="/auth" className="px-5 py-2 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-all hover:scale-105">
                {t.login}
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button className="lg:hidden p-2 text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Menu />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden glass-panel border-b border-white/10 overflow-hidden"
          >
            <nav className="flex flex-col p-4 gap-2">
               {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-3 rounded-xl flex items-center gap-3 ${location === item.href ? 'bg-primary/20 text-white border border-primary/30' : 'text-muted-foreground hover:bg-white/5'}`}
                >
                  <item.icon size={18} className={location === item.href ? 'text-primary' : ''} />
                  {item.label}
                </Link>
              ))}
              {user && (
                 <Link 
                 href={user.isDeveloper ? '/dev-dashboard' : '/dashboard'}
                 onClick={() => setMobileMenuOpen(false)}
                 className="p-3 rounded-xl flex items-center gap-3 text-white bg-white/5 mt-2"
               >
                 {user.isDeveloper ? <ShieldAlert size={18} className="text-warning" /> : <LayoutDashboard size={18} className="text-accent" />}
                 {user.isDeveloper ? t.devDashboard : t.dashboard}
               </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 relative z-10">
        <motion.div
          key={location}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-full"
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 py-8 relative z-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-50">
             <span className="font-display font-bold text-xl text-white">∑ Math<span className="text-accent">KZ</span></span>
             <span className="text-sm">© 2025</span>
          </div>
          <div className="flex gap-4">
             <a href="https://www.instagram.com/lioqllii?igsh=ajRob2dpYjI0aDdu" target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-white/5 hover:bg-gradient-to-tr hover:from-[#f09433] hover:via-[#e6683c] hover:to-[#bc1888] text-white/70 hover:text-white transition-all duration-300">
                <Instagram size={20} />
             </a>
          </div>
        </div>
      </footer>

      {/* AI Chat Widget */}
      <AiChatWidget />
    </div>
  );
}
