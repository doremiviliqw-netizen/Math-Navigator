import React from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Brain, Calculator, Trophy, Users, Zap, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';
import { useGetDailyEquation, useSolveDailyEquation, useGetMe } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { MathText } from '@/components/ui/math';

function DailyEquationCard() {
  const { language } = useAppStore();
  const t = translations[language];
  const { data: equation, isLoading } = useGetDailyEquation();
  const solveMutation = useSolveDailyEquation();
  const queryClient = useQueryClient();
  const { data: user } = useGetMe({ query: { retry: false } });
  
  const [answer, setAnswer] = React.useState('');
  const [resultMsg, setResultMsg] = React.useState<{text: string, correct: boolean} | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equation || !answer) return;
    
    try {
      const res = await solveMutation.mutateAsync({
        data: { equationId: equation.id, answer }
      });
      setResultMsg({ text: res.message, correct: res.correct });
      if (res.correct) {
         queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      }
    } catch (err) {
      setResultMsg({ text: t.incorrect, correct: false });
    }
  };

  if (isLoading || !equation) return <div className="glass-card rounded-2xl h-48 animate-pulse"></div>;

  return (
    <div className="glass-card rounded-3xl p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-warning/20 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-warning/30 transition-all"></div>
      
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Zap className="text-warning fill-warning/20" /> 
          {t.dailyEquation}
        </h3>
        <span className="px-3 py-1 rounded-full bg-warning/20 text-warning text-sm font-bold border border-warning/30">
          +{equation.xpReward} XP
        </span>
      </div>
      
      <div className="py-6 flex justify-center text-2xl lg:text-3xl font-display">
        <MathText math={equation.equation} block />
      </div>
      
      {!user ? (
        <p className="text-center text-muted-foreground text-sm mb-2">{t.solveForXp}. <Link href="/auth" className="text-primary hover:underline">{t.login}</Link></p>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-3 relative z-10">
          <input 
            type="text" 
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={`${t.answer} (x = ...)`}
            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-warning/50 focus:outline-none focus:ring-1 focus:ring-warning/50"
          />
          <button 
            type="submit"
            disabled={solveMutation.isPending || !answer}
            className="bg-gradient-to-r from-warning to-[#fcd34d] text-black font-bold px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-warning/25 transition-all disabled:opacity-50"
          >
            {t.submit}
          </button>
        </form>
      )}
      
      {resultMsg && (
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium text-center ${resultMsg.correct ? 'bg-success/20 text-success border border-success/30' : 'bg-destructive/20 text-destructive border border-destructive/30'}`}>
          {resultMsg.text}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { language } = useAppStore();
  const t = translations[language];

  const features = [
    { icon: BookOpen, title: t.grades, desc: 'Полная школьная программа 1-11 класс', color: 'from-blue-500 to-cyan-500', link: '/grades' },
    { icon: Calculator, title: t.graph, desc: 'Построение сложных графиков функций', color: 'from-purple-500 to-pink-500', link: '/graph' },
    { icon: Brain, title: 'ИИ-Репетитор', desc: 'Умный бот для пошагового решения', color: 'from-accent to-blue-600', link: '#' },
    { icon: Trophy, title: 'ЕНТ & SAT', desc: 'Специальная подготовка к экзаменам', color: 'from-warning to-orange-500', link: '/exam-prep' },
  ];

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 overflow-hidden">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Hero Math Background" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
              <Sparkles size={14} />
              Платформа №1 в Казахстане
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-black text-white leading-tight mb-6">
              {t.heroTitle} <br/>
              <span className="text-gradient">MathKZ</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl leading-relaxed">
              {t.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/grades" className="px-8 py-4 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-1 transition-all flex items-center gap-2">
                {t.startLearning} <ArrowRight size={18} />
              </Link>
              <Link href="/auth" className="px-8 py-4 rounded-xl glass-card text-white font-bold hover:bg-white/10 transition-all">
                {t.register}
              </Link>
            </div>
            
            <div className="mt-12 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Users size={18} className="text-accent" /> 10,000+ учеников</div>
              <div className="flex items-center gap-2"><BookOpen size={18} className="text-primary" /> 500+ тем</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Decorative elements behind card */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-primary/30 to-accent/30 blur-3xl rounded-full z-0 pointer-events-none"></div>
            
            <DailyEquationCard />
            
            {/* Floating smaller cards */}
            <div className="absolute -bottom-10 -left-10 glass-card p-4 rounded-2xl animate-float" style={{ animationDelay: '1s' }}>
               <div className="flex items-center gap-3">
                 <img src={`${import.meta.env.BASE_URL}images/reward-badge.png`} className="w-12 h-12" alt="Badge" />
                 <div>
                   <p className="text-xs text-muted-foreground">Новое достижение</p>
                   <p className="text-sm font-bold text-white">Мастер Алгебры</p>
                 </div>
               </div>
            </div>
            
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-display font-bold text-white mb-4">Всё для успешного изучения</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Интерактивные инструменты и ИИ-помощник делают математику понятной и интересной.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <Link key={i} href={f.link}>
                <div className="glass-card p-6 rounded-3xl hover-lift h-full flex flex-col group cursor-pointer">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                    <f.icon className="text-white" size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-auto">{f.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
