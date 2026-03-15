import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, BookOpen, CheckCircle, ArrowRight, Target } from 'lucide-react';
import { Link } from 'wouter';
import { MathText } from '@/components/ui/math';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

const EXAM_CONTENT = {
  ENT: {
    color: 'from-blue-600 to-cyan-500',
    sections: [
      { name: 'Математическая грамотность', topics: ['Арифметика', 'Алгебра', 'Геометрия', 'Статистика'], weight: '20 вопросов' },
      { name: 'Математика (профиль)', topics: ['Алгебра', 'Геометрия', 'Тригонометрия', 'Начала анализа'], weight: '20 вопросов' },
    ],
    tips: ['Изучайте формулы наизусть', 'Решайте тесты прошлых лет', 'Делайте акцент на алгебре', 'Тренируйте скорость решения'],
    formula_examples: [
      { name: 'Формула корней', formula: 'x_{1,2} = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}' },
      { name: 'Теорема Пифагора', formula: 'a^2 + b^2 = c^2' },
    ]
  },
  SAT: {
    color: 'from-purple-600 to-pink-500',
    sections: [
      { name: 'Heart of Algebra', topics: ['Linear equations', 'Linear inequalities', 'Systems of equations'], weight: '19 вопросов' },
      { name: 'Problem Solving & Data Analysis', topics: ['Ratios', 'Percentages', 'Statistics', 'Probability'], weight: '17 вопросов' },
      { name: 'Passport to Advanced Math', topics: ['Quadratic equations', 'Functions', 'Polynomials'], weight: '16 вопросов' },
    ],
    tips: ['Learn English mathematical vocabulary', 'Practice with official SAT tests', 'Focus on word problems', 'Time management is key'],
    formula_examples: [
      { name: 'Slope', formula: 'm = \\frac{y_2 - y_1}{x_2 - x_1}' },
      { name: 'Quadratic formula', formula: 'x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}' },
    ]
  },
  ОГЭ: {
    color: 'from-green-600 to-emerald-500',
    sections: [
      { name: 'Часть 1 (без калькулятора)', topics: ['Вычисления', 'Уравнения', 'Неравенства', 'Текстовые задачи'], weight: '20 заданий' },
      { name: 'Часть 2 (сложные задачи)', topics: ['Геометрия', 'Алгебра', 'Теория вероятностей'], weight: '6 заданий' },
    ],
    tips: ['Повторите всю программу 5-9 классов', 'Решайте задачи на скорость', 'Не пропускайте геометрию', 'Проверяйте вычисления'],
    formula_examples: [
      { name: 'Площадь треугольника', formula: 'S = \\frac{1}{2} a \\cdot h' },
      { name: 'Арифметическая прогрессия', formula: 'a_n = a_1 + (n-1)d' },
    ]
  }
};

type ExamType = keyof typeof EXAM_CONTENT;

export default function ExamPrep() {
  const { language } = useAppStore();
  const t = translations[language];
  const [activeExam, setActiveExam] = useState<ExamType>('ENT');
  const exam = EXAM_CONTENT[activeExam];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <div className="w-14 h-14 mx-auto bg-gradient-to-br from-warning to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-warning/20 mb-4">
          <Trophy className="text-white w-7 h-7" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-3">{t.examPrep}</h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
          {language === 'kz' ? 'ҰБТ, SAT, ОГЭ-ға арналған мамандандырылған дайындық. Нақты бағдарлама, формулалар, кеңестер.' : language === 'en' ? 'Specialized preparation for ENT, SAT, OGE. Curriculum overview, formulas, tips.' : 'Специализированная подготовка к ЕНТ, SAT, ОГЭ. Программа, формулы, советы.'}
        </p>
      </div>

      {/* Exam selector */}
      <div className="flex gap-3 justify-center mb-10">
        {(Object.keys(EXAM_CONTENT) as ExamType[]).map(key => (
          <button key={key} onClick={() => setActiveExam(key)}
            className={`px-6 py-3 rounded-2xl font-display font-bold text-lg transition-all ${activeExam === key ? `bg-gradient-to-br ${EXAM_CONTENT[key].color} text-white shadow-lg scale-105` : 'glass-card text-muted-foreground hover:text-white'}`}>
            {key}
          </button>
        ))}
      </div>

      <motion.div key={activeExam} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Sections */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <BookOpen size={20} className="text-primary" />
            {language === 'kz' ? 'Бөлімдер' : language === 'en' ? 'Sections' : 'Разделы'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {exam.sections.map((section, i) => (
              <div key={i} className="glass-card p-5 rounded-2xl">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-white text-sm leading-tight">{section.name}</h3>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2 shrink-0">{section.weight}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {section.topics.map((topic, j) => (
                    <span key={j} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs text-white">{topic}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key formulas */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Target size={20} className="text-accent" />
            {language === 'kz' ? 'Негізгі формулалар' : language === 'en' ? 'Key Formulas' : 'Ключевые формулы'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {exam.formula_examples.map((f, i) => (
              <div key={i} className="glass-card p-4 rounded-2xl">
                <p className="text-xs text-muted-foreground mb-2">{f.name}</p>
                <div className="flex justify-center overflow-x-auto">
                  <MathText math={f.formula} block />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-center">
            <Link href="/formulas" className="text-sm text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-1">
              {language === 'kz' ? 'Барлық формулаларды көру' : language === 'en' ? 'See all formulas' : 'Смотреть все формулы'} <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Tips */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <CheckCircle size={20} className="text-success" />
            {language === 'kz' ? 'Кеңестер' : language === 'en' ? 'Tips' : 'Советы'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {exam.tips.map((tip, i) => (
              <div key={i} className="glass-card p-4 rounded-2xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-success/20 text-success flex items-center justify-center text-sm font-bold shrink-0">{i+1}</div>
                <p className="text-sm text-white">{tip}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="glass-card p-6 rounded-3xl text-center">
          <h3 className="text-xl font-bold text-white mb-3">
            {language === 'kz' ? 'Дайындықты бастайық!' : language === 'en' ? "Let's start preparing!" : 'Начнём подготовку!'}
          </h3>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/daily-test" className="px-6 py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all flex items-center gap-2 text-sm">
              {t.dailyTest} <ArrowRight size={16} />
            </Link>
            <Link href="/grades" className="px-6 py-3 rounded-xl glass-card text-white font-bold hover:bg-white/10 transition-all text-sm">
              {t.grades}
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
