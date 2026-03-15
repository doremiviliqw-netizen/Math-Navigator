import React from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Brain, Calculator, Trophy, Zap, Sparkles, FlaskConical, Users2, BarChart3 } from 'lucide-react';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';
import { useGetMe } from '@workspace/api-client-react';

export default function Home() {
  const { language } = useAppStore();
  const t = translations[language];
  const { data: user } = useGetMe({ query: { retry: false } });

  const features = [
    { icon: BookOpen, title: t.grades, desc: language === 'ru' ? 'Полная школьная программа 1-11 класс с формулами и задачами' : language === 'kz' ? '1-11 сынып оқу бағдарламасы формулалар мен есептермен' : 'Full school curriculum grades 1-11 with formulas and problems', color: 'from-blue-500 to-cyan-500', link: '/grades' },
    { icon: Calculator, title: t.graph, desc: language === 'ru' ? 'Интерактивные графики функций как в GeoGebra' : language === 'kz' ? 'GeoGebra сияқты интерактивті функция графиктері' : 'Interactive function graphs like GeoGebra', color: 'from-purple-500 to-pink-500', link: '/graph' },
    { icon: Brain, title: t.aiAssistant, desc: language === 'ru' ? 'ИИ решает задачи с фото, пошагово объясняет' : language === 'kz' ? 'ЖИ суреттен есептерді шығарып, қадамдап түсіндіреді' : 'AI solves problems from photos with step-by-step explanations', color: 'from-accent to-blue-600', link: '#' },
    { icon: Trophy, title: t.examPrep, desc: language === 'ru' ? 'Подготовка к ЕНТ, SAT и ОГЭ' : language === 'kz' ? 'ҰБТ, SAT және ОГЭ-ға дайындық' : 'Preparation for ENT, SAT and OGE', color: 'from-warning to-orange-500', link: '/exam-prep' },
    { icon: FlaskConical, title: t.formulas, desc: language === 'ru' ? 'Таблицы степеней, корней, тригонометрия' : language === 'kz' ? 'Дәрежелер, түбірлер, тригонометрия кестелері' : 'Power, root, trigonometry tables', color: 'from-green-500 to-emerald-500', link: '/formulas' },
    { icon: Zap, title: t.dailyTest, desc: language === 'ru' ? 'Ежедневный тест и уравнение с системой XP' : language === 'kz' ? 'XP жүйесімен күнделікті тест және теңдеу' : 'Daily test and equation with XP system', color: 'from-yellow-500 to-amber-500', link: '/daily-test' },
    { icon: BarChart3, title: t.calculators, desc: language === 'ru' ? 'Простой и инженерный калькулятор' : language === 'kz' ? 'Қарапайым және инженерлік калькулятор' : 'Simple and engineering calculator', color: 'from-rose-500 to-pink-500', link: '/calculators' },
    { icon: Users2, title: t.community, desc: language === 'ru' ? 'Сообщество учеников, друзья, обсуждения' : language === 'kz' ? 'Оқушылар қауымдастығы, достар, талқылаулар' : 'Student community, friends, discussions', color: 'from-indigo-500 to-violet-500', link: '/community' },
  ];

  const examTypes = [
    { name: 'ЕНТ', desc: language === 'ru' ? 'Единое Национальное Тестирование' : language === 'kz' ? 'Ұлттық Бірыңғай Тестілеу' : 'National Unified Testing', color: 'from-blue-600 to-cyan-500' },
    { name: 'SAT', desc: language === 'ru' ? 'Международный экзамен для поступления за рубеж' : language === 'kz' ? 'Шетелге түсуге арналған халықаралық емтихан' : 'International exam for foreign universities', color: 'from-purple-600 to-pink-500' },
    { name: 'ОГЭ', desc: language === 'ru' ? 'Основной Государственный Экзамен' : language === 'kz' ? 'Негізгі Мемлекеттік Емтихан' : 'Basic State Exam', color: 'from-green-600 to-emerald-500' },
  ];

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 lg:pt-36 lg:pb-24 px-4 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={`${import.meta.env.BASE_URL}images/hero-bg.png`} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
              <Sparkles size={14} />
              {language === 'ru' ? 'Платформа для изучения математики' : language === 'kz' ? 'Математиканы үйренуге арналған платформа' : 'Platform for learning mathematics'}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-display font-black text-white leading-tight mb-6">
              {t.heroTitle} <br />
              <span className="text-gradient">MathKZ</span>
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">{t.heroSubtitle}</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/grades" className="px-6 sm:px-8 py-3 sm:py-4 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-1 transition-all flex items-center gap-2 text-sm sm:text-base">
                {t.startLearning} <ArrowRight size={18} />
              </Link>
              {!user && (
                <Link href="/auth" className="px-6 sm:px-8 py-3 sm:py-4 rounded-xl glass-card text-white font-bold hover:bg-white/10 transition-all text-sm sm:text-base">
                  {t.register}
                </Link>
              )}
              {user && (
                <Link href="/dashboard" className="px-6 sm:px-8 py-3 sm:py-4 rounded-xl glass-card text-white font-bold hover:bg-white/10 transition-all text-sm sm:text-base">
                  {t.dashboard}
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Exam Prep Section */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white text-center mb-8">
            {t.examPrep}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {examTypes.map(exam => (
              <Link key={exam.name} href="/exam-prep">
                <div className={`bg-gradient-to-br ${exam.color} p-px rounded-2xl cursor-pointer hover:-translate-y-1 transition-all duration-300`}>
                  <div className="bg-background/90 rounded-2xl p-6 h-full">
                    <h3 className="text-2xl font-display font-black text-white mb-2">{exam.name}</h3>
                    <p className="text-sm text-muted-foreground">{exam.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-white mb-4">
              {language === 'ru' ? 'Всё для успешного изучения' : language === 'kz' ? 'Табысты оқуға арналған барлығы' : 'Everything for successful learning'}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              {language === 'ru' ? 'Интерактивные инструменты и ИИ-помощник делают математику понятной и интересной.' : language === 'kz' ? 'Интерактивті құралдар мен ЖИ көмекшісі математиканы түсінікті және қызықты етеді.' : 'Interactive tools and AI assistant make math understandable and interesting.'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {features.map((f, i) => (
              <Link key={i} href={f.link}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-5 sm:p-6 rounded-3xl hover-lift h-full flex flex-col group cursor-pointer"
                >
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 sm:mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                    <f.icon className="text-white" size={22} />
                  </div>
                  <h3 className="text-base sm:text-xl font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-auto">{f.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
