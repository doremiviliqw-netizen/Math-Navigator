import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Zap, RefreshCcw, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { MathText } from '@/components/ui/math';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';
import { useGetMe, useCompleteTask } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

interface Question {
  q: string;
  math?: string;
  options: string[];
  correct: number;
  explanation: string;
}

const ALL_QUESTIONS: Question[] = [
  { q: 'Реши уравнение:', math: '2x + 4 = 10', options: ['x = 2', 'x = 3', 'x = 7', 'x = -3'], correct: 1, explanation: '2x = 10 - 4 = 6, x = 3' },
  { q: 'Вычисли:', math: '\\sqrt{144}', options: ['11', '12', '13', '14'], correct: 1, explanation: '12² = 144, значит √144 = 12' },
  { q: 'Найди значение:', math: '\\sin 30°', options: ['0', '0.5', '1', '√3/2'], correct: 1, explanation: 'sin 30° = 1/2 = 0.5' },
  { q: 'Упрости:', math: '(a+b)^2', options: ['a² + b²', 'a² + ab + b²', 'a² + 2ab + b²', '2a + 2b'], correct: 2, explanation: '(a+b)² = a² + 2ab + b²' },
  { q: 'Площадь круга с радиусом 5?', math: 'S = \\pi r^2', options: ['10π', '25π', '5π', '50π'], correct: 1, explanation: 'S = π × 5² = 25π' },
  { q: 'Найди производную:', math: "f(x) = x^3", options: ["x²", "3x²", "3x", "x⁴/4"], correct: 1, explanation: "(x³)' = 3x²" },
  { q: 'Геометрическая прогрессия: 2, 6, 18, ... Следующий член?', options: ['36', '48', '54', '72'], correct: 2, explanation: 'q = 3, 18 × 3 = 54' },
  { q: 'cos 60° = ?', options: ['0', '0.5', '1', '√3/2'], correct: 1, explanation: 'cos 60° = 1/2' },
  { q: 'Реши:', math: 'x^2 - 5x + 6 = 0', options: ['x=1, x=6', 'x=2, x=3', 'x=-2, x=-3', 'x=1, x=5'], correct: 1, explanation: '(x-2)(x-3) = 0, x=2 или x=3' },
  { q: 'Объём куба со стороной 4?', options: ['16', '48', '64', '32'], correct: 2, explanation: 'V = 4³ = 64' },
  { q: 'Дискриминант уравнения', math: 'x^2 + 4x + 4 = 0', options: ['8', '4', '0', '-4'], correct: 2, explanation: 'D = b² - 4ac = 16 - 16 = 0' },
  { q: 'Чему равно log₂ 8?', options: ['2', '3', '4', '8'], correct: 1, explanation: '2³ = 8, значит log₂ 8 = 3' },
  { q: 'tan 45° = ?', options: ['0', '0.5', '1', 'Не определён'], correct: 2, explanation: 'tan 45° = sin 45° / cos 45° = 1' },
  { q: '10-й член арифм. прогрессии: 1, 4, 7, ...', options: ['25', '28', '31', '22'], correct: 1, explanation: 'a₁₀ = 1 + 9×3 = 28' },
  { q: 'Интеграл:', math: '\\int 2x \\, dx', options: ['x + C', 'x² + C', '2 + C', '2x² + C'], correct: 1, explanation: '∫ 2x dx = x² + C' },
  { q: 'Упрости:', math: 'a^3 \\cdot a^4', options: ['a⁷', 'a¹²', 'a⁶', '2a⁷'], correct: 0, explanation: 'a³ × a⁴ = a^(3+4) = a⁷' },
  { q: 'Чему равно |−15|?', options: ['-15', '15', '0', '1/15'], correct: 1, explanation: 'Модуль числа всегда ≥ 0, |-15| = 15' },
  { q: 'Сумма углов треугольника?', options: ['90°', '180°', '270°', '360°'], correct: 1, explanation: 'Сумма углов любого треугольника = 180°' },
  { q: 'Реши уравнение:', math: '3x - 9 = 0', options: ['x = 0', 'x = 3', 'x = -3', 'x = 9'], correct: 1, explanation: '3x = 9, x = 3' },
  { q: 'Площадь треугольника с основанием 6 и высотой 4?', options: ['10', '12', '24', '8'], correct: 1, explanation: 'S = ½ × 6 × 4 = 12' },
];

function pickRandom<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

type Stage = 'intro' | 'test' | 'result';

export default function DailyTest() {
  const { language } = useAppStore();
  const t = translations[language];
  const { data: user } = useGetMe({ query: { retry: false } });
  const completeMutation = useCompleteTask();
  const queryClient = useQueryClient();

  const [stage, setStage] = useState<Stage>('intro');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [showAnswer, setShowAnswer] = useState(false);

  const startTest = () => {
    const qs = pickRandom(ALL_QUESTIONS, 8);
    setQuestions(qs);
    setCurrent(0);
    setSelected(null);
    setAnswers(new Array(qs.length).fill(null));
    setShowAnswer(false);
    setStage('test');
  };

  const confirmAnswer = () => {
    if (selected === null) return;
    setAnswers(prev => { const n = [...prev]; n[current] = selected; return n; });
    setShowAnswer(true);
  };

  const nextQuestion = async () => {
    if (current < questions.length - 1) {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowAnswer(false);
    } else {
      setStage('result');
      const correctCount = answers.filter((a, i) => a === questions[i].correct).length;
      if (user && correctCount > 0) {
        try {
          await completeMutation.mutateAsync({ data: { taskType: 'daily_test', topicId: 'daily', xpReward: correctCount * 15 } });
          queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
        } catch {}
      }
    }
  };

  const score = answers.filter((a, i) => a !== null && a === questions[i]?.correct).length;
  const q = questions[current];
  const isCorrect = selected === q?.correct;

  const scoreColor = score >= questions.length * 0.8 ? 'text-green-400' : score >= questions.length * 0.5 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <AnimatePresence mode="wait">
        {stage === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-warning to-amber-500 flex items-center justify-center shadow-lg shadow-warning/30">
              <Zap size={40} className="text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">{t.testTitle}</h1>
            <p className="text-muted-foreground mb-8 text-sm sm:text-base">{t.testDesc}</p>
            <div className="glass-card rounded-3xl p-6 mb-8 text-left space-y-3">
              <h3 className="font-bold text-white text-lg">
                {language === 'kz' ? 'Ережелер:' : language === 'en' ? 'Rules:' : 'Правила:'}
              </h3>
              {(language === 'ru' ? [
                '8 случайных вопросов по математике',
                'Выберите один правильный ответ',
                'За каждый правильный ответ +15 XP',
                'В конце показываются все ответы',
              ] : language === 'kz' ? [
                '8 кездейсоқ математика сұрағы',
                'Бір дұрыс жауапты таңдаңыз',
                'Әр дұрыс жауап үшін +15 XP',
                'Соңында барлық жауаптар көрсетіледі',
              ] : [
                '8 random math questions',
                'Choose one correct answer',
                '+15 XP for each correct answer',
                'All answers shown at the end',
              ]).map((rule, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">{i+1}</span>
                  {rule}
                </div>
              ))}
            </div>
            <button onClick={startTest} className="px-10 py-4 rounded-2xl bg-primary text-white font-bold text-lg hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 transition-all">
              {t.startTest} →
            </button>
          </motion.div>
        )}

        {stage === 'test' && q && (
          <motion.div key={`q-${current}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            {/* Progress */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm text-muted-foreground">{t.question} {current + 1} {t.of} {questions.length}</span>
              <div className="flex gap-1.5">
                {questions.map((_, i) => (
                  <div key={i} className={`h-2 rounded-full transition-all ${i < current ? (answers[i] === questions[i].correct ? 'bg-green-500' : 'bg-red-500') : i === current ? 'bg-primary w-6' : 'bg-white/10'} w-3`} />
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-5 sm:p-8">
              {/* Question */}
              <div className="mb-6">
                <p className="text-lg sm:text-xl font-bold text-white mb-3">{q.q}</p>
                {q.math && (
                  <div className="flex justify-center py-3 sm:py-4 bg-black/30 rounded-2xl border border-white/10">
                    <MathText math={q.math} block />
                  </div>
                )}
              </div>

              {/* Options */}
              <div className="space-y-3 mb-6">
                {q.options.map((opt, i) => {
                  let style = 'border-white/10 bg-white/5 text-white hover:bg-white/10';
                  if (showAnswer) {
                    if (i === q.correct) style = 'border-green-500/50 bg-green-500/10 text-green-400';
                    else if (i === selected && selected !== q.correct) style = 'border-red-500/50 bg-red-500/10 text-red-400';
                    else style = 'border-white/5 bg-black/10 text-muted-foreground';
                  } else if (selected === i) {
                    style = 'border-primary/60 bg-primary/20 text-white';
                  }
                  return (
                    <button key={i} onClick={() => !showAnswer && setSelected(i)} disabled={showAnswer}
                      className={`w-full text-left p-4 rounded-2xl border transition-all ${style} flex items-center gap-3`}>
                      <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 transition-all ${selected === i && !showAnswer ? 'border-primary bg-primary text-white' : 'border-current'}`}>
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span>{opt}</span>
                      {showAnswer && i === q.correct && <CheckCircle size={18} className="ml-auto text-green-400 shrink-0" />}
                      {showAnswer && i === selected && selected !== q.correct && <XCircle size={18} className="ml-auto text-red-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {showAnswer && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  className="mb-6 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm">
                  <span className="font-bold">{language === 'kz' ? 'Түсініктеме: ' : language === 'en' ? 'Explanation: ' : 'Объяснение: '}</span>
                  {q.explanation}
                </motion.div>
              )}

              {!showAnswer ? (
                <button onClick={confirmAnswer} disabled={selected === null}
                  className="w-full py-3.5 rounded-2xl bg-primary text-white font-bold hover:bg-primary/80 disabled:opacity-40 transition-all">
                  {language === 'kz' ? 'Жауапты растау' : language === 'en' ? 'Confirm Answer' : 'Подтвердить ответ'}
                </button>
              ) : (
                <button onClick={nextQuestion} className="w-full py-3.5 rounded-2xl bg-primary text-white font-bold hover:bg-primary/80 transition-all flex items-center justify-center gap-2">
                  {current < questions.length - 1 ? t.nextQuestion : t.finishTest} <ArrowRight size={18} />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {stage === 'result' && (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                <Trophy size={40} className="text-white" />
              </div>
              <h2 className="text-3xl font-display font-bold text-white mb-2">{t.yourScore}</h2>
              <div className={`text-6xl font-black font-display ${scoreColor} mb-2`}>{score}/{questions.length}</div>
              <p className="text-muted-foreground text-sm">{score} {t.correctAnswers} {questions.length}</p>
              {user && <p className="text-warning font-bold mt-2">+{score * 15} XP {language === 'kz' ? 'алдыңыз' : language === 'en' ? 'earned' : 'получено'}!</p>}
            </div>

            {/* Answers review */}
            <div className="glass-card rounded-3xl p-5 sm:p-6 mb-6 space-y-3">
              <h3 className="font-bold text-white mb-4">{t.showAnswers}:</h3>
              {questions.map((q, i) => {
                const userAns = answers[i];
                const correct = userAns === q.correct;
                return (
                  <div key={i} className={`p-3 rounded-2xl border ${correct ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                    <div className="flex items-start gap-2 mb-1">
                      {correct ? <CheckCircle size={16} className="text-green-400 shrink-0 mt-0.5" /> : <XCircle size={16} className="text-red-400 shrink-0 mt-0.5" />}
                      <p className="text-sm text-white font-medium">{q.q}</p>
                    </div>
                    <p className="text-xs text-muted-foreground ml-6">
                      {language === 'kz' ? 'Дұрыс' : language === 'en' ? 'Correct' : 'Правильно'}: {q.options[q.correct]}
                      {!correct && userAns !== null && ` | ${language === 'kz' ? 'Сіздің' : language === 'en' ? 'Your' : 'Ваш'}: ${q.options[userAns]}`}
                    </p>
                    <p className="text-xs text-blue-400/70 ml-6 mt-1">{q.explanation}</p>
                  </div>
                );
              })}
            </div>

            <button onClick={startTest} className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
              <RefreshCcw size={20} /> {t.playAgain}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
