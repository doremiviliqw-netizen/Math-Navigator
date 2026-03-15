import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

const grades = [5, 6, 7, 8, 9, 10, 11];
const subjects = ['algebra', 'geometry_subj', 'trigonometry', 'arithmetic', 'functions'];

export default function Grades() {
  const { language } = useAppStore();
  const t = translations[language];
  const [selectedGrade, setSelectedGrade] = React.useState<number>(9);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-display font-bold text-white mb-4">Учебная программа</h1>
        <p className="text-muted-foreground">Выберите класс и предмет для изучения формул и решения задач</p>
      </div>

      {/* Grade Selector */}
      <div className="flex flex-wrap justify-center gap-2 mb-12">
        {grades.map(g => (
          <button
            key={g}
            onClick={() => setSelectedGrade(g)}
            className={`w-14 h-14 rounded-2xl font-bold text-lg transition-all ${
              selectedGrade === g 
                ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110' 
                : 'glass-card text-muted-foreground hover:text-white hover:bg-white/10'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <motion.div 
        key={selectedGrade}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {subjects.map((sub, i) => (
          <div key={sub} className="glass-card p-6 rounded-3xl group hover:-translate-y-1 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
              <BookOpen size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{t[sub as keyof typeof t] || sub}</h3>
            <p className="text-sm text-muted-foreground mb-6">Программа {selectedGrade} класса. Теория, формулы и практика.</p>
            
            {/* Dummy link since we don't have deeply nested topic pages built out in this prompt, but UI implies it */}
            <Link href={`/grades/${selectedGrade}/${sub}`} className="flex items-center justify-between p-3 rounded-xl bg-black/20 group-hover:bg-white/5 transition-colors border border-white/5">
              <span className="text-sm font-medium text-white">Перейти к темам</span>
              <ChevronRight size={16} className="text-muted-foreground group-hover:text-accent" />
            </Link>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
