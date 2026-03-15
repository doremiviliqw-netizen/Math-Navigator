import React, { useState } from 'react';
import { MathText } from '@/components/ui/math';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

const TRIG_VALUES: { angle: string; sin: string; cos: string; tan: string; cot: string }[] = [
  { angle: '0°', sin: '0', cos: '1', tan: '0', cot: '—' },
  { angle: '30°', sin: '\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tan: '\\frac{\\sqrt{3}}{3}', cot: '\\sqrt{3}' },
  { angle: '45°', sin: '\\frac{\\sqrt{2}}{2}', cos: '\\frac{\\sqrt{2}}{2}', tan: '1', cot: '1' },
  { angle: '60°', sin: '\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tan: '\\sqrt{3}', cot: '\\frac{\\sqrt{3}}{3}' },
  { angle: '90°', sin: '1', cos: '0', tan: '—', cot: '0' },
  { angle: '120°', sin: '\\frac{\\sqrt{3}}{2}', cos: '-\\frac{1}{2}', tan: '-\\sqrt{3}', cot: '-\\frac{\\sqrt{3}}{3}' },
  { angle: '135°', sin: '\\frac{\\sqrt{2}}{2}', cos: '-\\frac{\\sqrt{2}}{2}', tan: '-1', cot: '-1' },
  { angle: '150°', sin: '\\frac{1}{2}', cos: '-\\frac{\\sqrt{3}}{2}', tan: '-\\frac{\\sqrt{3}}{3}', cot: '-\\sqrt{3}' },
  { angle: '180°', sin: '0', cos: '-1', tan: '0', cot: '—' },
  { angle: '270°', sin: '-1', cos: '0', tan: '—', cot: '0' },
  { angle: '360°', sin: '0', cos: '1', tan: '0', cot: '—' },
];

const SQUARES = Array.from({ length: 20 }, (_, i) => ({ n: i + 1, sq: (i + 1) ** 2, cube: (i + 1) ** 3 }));
const SQUARES_MORE = Array.from({ length: 10 }, (_, i) => ({ n: (i + 21), sq: (i + 21) ** 2, cube: (i + 21) ** 3 }));

const SQRT_VALUES = [
  { n: 2, val: '1.4142' }, { n: 3, val: '1.7321' }, { n: 5, val: '2.2361' },
  { n: 6, val: '2.4495' }, { n: 7, val: '2.6458' }, { n: 8, val: '2.8284' },
  { n: 10, val: '3.1623' }, { n: 11, val: '3.3166' }, { n: 12, val: '3.4641' },
  { n: 13, val: '3.6056' }, { n: 14, val: '3.7417' }, { n: 15, val: '3.8730' },
  { n: 17, val: '4.1231' }, { n: 18, val: '4.2426' }, { n: 19, val: '4.3589' },
  { n: 20, val: '4.4721' }, { n: 21, val: '4.5826' }, { n: 22, val: '4.6904' },
  { n: 23, val: '4.7958' }, { n: 24, val: '4.8990' }, { n: 26, val: '5.0990' },
  { n: 27, val: '5.1962' }, { n: 28, val: '5.2915' }, { n: 29, val: '5.3852' },
  { n: 30, val: '5.4772' },
];

const KEY_FORMULAS = [
  { section: 'Алгебра', items: [
    { name: '(a+b)²', formula: 'a^2 + 2ab + b^2' },
    { name: '(a-b)²', formula: 'a^2 - 2ab + b^2' },
    { name: 'a²-b²', formula: '(a+b)(a-b)' },
    { name: '(a+b)³', formula: 'a^3 + 3a^2b + 3ab^2 + b^3' },
    { name: 'a³-b³', formula: '(a-b)(a^2+ab+b^2)' },
    { name: 'a³+b³', formula: '(a+b)(a^2-ab+b^2)' },
    { name: 'Квадратное ур.', formula: 'x_{1,2} = \\dfrac{-b \\pm \\sqrt{b^2-4ac}}{2a}' },
    { name: 'Дискриминант', formula: 'D = b^2 - 4ac' },
    { name: 'Теорема Виета', formula: 'x_1+x_2 = -\\tfrac{b}{a},\\; x_1 x_2 = \\tfrac{c}{a}' },
    { name: 'aⁿ × aᵐ', formula: 'a^{n+m}' },
    { name: 'aⁿ / aᵐ', formula: 'a^{n-m}' },
    { name: '(aⁿ)ᵐ', formula: 'a^{nm}' },
  ]},
  { section: 'Тригонометрия', items: [
    { name: 'Осн. тождество', formula: '\\sin^2 x + \\cos^2 x = 1' },
    { name: 'tg через sin/cos', formula: '\\tan x = \\dfrac{\\sin x}{\\cos x}' },
    { name: 'ctg через cos/sin', formula: '\\cot x = \\dfrac{\\cos x}{\\sin x}' },
    { name: '1+tan²', formula: '1 + \\tan^2 x = \\dfrac{1}{\\cos^2 x}' },
    { name: '1+ctg²', formula: '1 + \\cot^2 x = \\dfrac{1}{\\sin^2 x}' },
    { name: 'sin(α+β)', formula: '\\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta' },
    { name: 'cos(α+β)', formula: '\\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta' },
    { name: 'sin 2α', formula: '2\\sin\\alpha\\cos\\alpha' },
    { name: 'cos 2α', formula: '\\cos^2\\alpha - \\sin^2\\alpha' },
    { name: 'sin²α/2', formula: '\\dfrac{1 - \\cos\\alpha}{2}' },
    { name: 'cos²α/2', formula: '\\dfrac{1 + \\cos\\alpha}{2}' },
  ]},
  { section: 'Геометрия', items: [
    { name: 'Площадь треугольника', formula: 'S = \\tfrac{1}{2}ah' },
    { name: 'Площадь через стороны', formula: 'S = \\tfrac{1}{2}ab\\sin C' },
    { name: 'Теорема Пифагора', formula: 'c^2 = a^2 + b^2' },
    { name: 'Теорема косинусов', formula: 'c^2 = a^2 + b^2 - 2ab\\cos C' },
    { name: 'Теорема синусов', formula: '\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = 2R' },
    { name: 'Площадь трапеции', formula: 'S = \\tfrac{(a+b)}{2} h' },
    { name: 'Площадь круга', formula: 'S = \\pi r^2' },
    { name: 'Длина окружности', formula: 'C = 2\\pi r' },
    { name: 'Объём шара', formula: 'V = \\tfrac{4}{3}\\pi r^3' },
    { name: 'Объём цилиндра', formula: 'V = \\pi r^2 h' },
    { name: 'Объём конуса', formula: 'V = \\tfrac{1}{3}\\pi r^2 h' },
    { name: 'Объём пирамиды', formula: 'V = \\tfrac{1}{3}S_{осн}h' },
  ]},
  { section: 'Производные', items: [
    { name: "C'", formula: '0' },
    { name: "(x^n)'", formula: 'nx^{n-1}' },
    { name: "(\\sin x)'", formula: '\\cos x' },
    { name: "(\\cos x)'", formula: '-\\sin x' },
    { name: "(\\tan x)'", formula: '\\dfrac{1}{\\cos^2 x}' },
    { name: "(e^x)'", formula: 'e^x' },
    { name: "(a^x)'", formula: 'a^x \\ln a' },
    { name: "(\\ln x)'", formula: '\\dfrac{1}{x}' },
    { name: "(uv)'", formula: "u'v + uv'" },
    { name: "(u/v)'", formula: "\\dfrac{u'v - uv'}{v^2}" },
  ]},
  { section: 'Интегралы', items: [
    { name: '∫ xⁿ dx', formula: '\\dfrac{x^{n+1}}{n+1} + C' },
    { name: '∫ sin x dx', formula: '-\\cos x + C' },
    { name: '∫ cos x dx', formula: '\\sin x + C' },
    { name: '∫ eˣ dx', formula: 'e^x + C' },
    { name: '∫ 1/x dx', formula: '\\ln|x| + C' },
    { name: 'Ньютон-Лейбниц', formula: '\\displaystyle\\int_a^b f(x)dx = F(b)-F(a)' },
  ]},
  { section: 'Прогрессии', items: [
    { name: 'aₙ (арифм.)', formula: 'a_1 + (n-1)d' },
    { name: 'Sₙ (арифм.)', formula: '\\dfrac{n(a_1 + a_n)}{2}' },
    { name: 'bₙ (геом.)', formula: 'b_1 \\cdot q^{n-1}' },
    { name: 'Sₙ (геом.)', formula: 'b_1 \\cdot \\dfrac{q^n - 1}{q - 1}' },
    { name: 'S∞ (геом.)', formula: '\\dfrac{b_1}{1 - q},\\; |q|<1' },
  ]},
  { section: 'Логарифмы', items: [
    { name: 'Определение', formula: '\\log_a b = c \\Leftrightarrow a^c = b' },
    { name: 'log(mn)', formula: '\\log_a m + \\log_a n' },
    { name: 'log(m/n)', formula: '\\log_a m - \\log_a n' },
    { name: 'log(mᵏ)', formula: 'k\\log_a m' },
    { name: 'Смена основания', formula: '\\log_a b = \\dfrac{\\ln b}{\\ln a}' },
    { name: 'ln e', formula: '1' },
    { name: 'log₁₀ 10', formula: '1' },
  ]},
];

type Tab = 'formulas' | 'trig' | 'powers' | 'roots';

export default function FormulaTables() {
  const { language } = useAppStore();
  const t = translations[language];
  const [tab, setTab] = useState<Tab>('formulas');
  const [activeSection, setActiveSection] = useState(0);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'formulas', label: language === 'kz' ? 'Формулалар' : language === 'en' ? 'Formulas' : 'Формулы' },
    { id: 'trig', label: language === 'kz' ? 'Тригонометрия' : language === 'en' ? 'Trigonometry' : 'Тригонометрия' },
    { id: 'powers', label: language === 'kz' ? 'Дәрежелер' : language === 'en' ? 'Powers' : 'Степени' },
    { id: 'roots', label: language === 'kz' ? 'Түбірлер' : language === 'en' ? 'Roots' : 'Корни' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-3">{t.formulas}</h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          {language === 'kz' ? 'Барлық математика формулалары бір жерде' : language === 'en' ? 'All math formulas in one place' : 'Все математические формулы в одном месте'}
        </p>
      </div>

      {/* Tab selector */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${tab === t.id ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'glass-card text-muted-foreground hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'formulas' && (
        <div className="grid lg:grid-cols-4 gap-6">
          <div className="glass-card rounded-2xl p-3 h-fit lg:sticky lg:top-24">
            {KEY_FORMULAS.map((s, i) => (
              <button key={i} onClick={() => setActiveSection(i)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all ${activeSection === i ? 'bg-primary/20 text-white font-bold' : 'text-muted-foreground hover:text-white hover:bg-white/5'}`}>
                {s.section}
              </button>
            ))}
          </div>
          <div className="lg:col-span-3">
            <h2 className="text-xl font-bold text-white mb-4">{KEY_FORMULAS[activeSection].section}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {KEY_FORMULAS[activeSection].items.map((f, i) => (
                <div key={i} className="glass-card p-4 rounded-2xl">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">{f.name}</p>
                  <div className="flex justify-center overflow-x-auto py-1">
                    <MathText math={f.formula} block />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'trig' && (
        <div className="glass-card rounded-3xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-4 py-4 text-left text-muted-foreground font-bold">Угол</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">sin</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">cos</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">tan</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">cot</th>
              </tr>
            </thead>
            <tbody>
              {TRIG_VALUES.map((row, i) => (
                <tr key={i} className={`border-b border-white/5 ${i % 2 === 0 ? 'bg-white/2' : ''} hover:bg-white/5 transition-colors`}>
                  <td className="px-4 py-3 font-bold text-accent">{row.angle}</td>
                  {[row.sin, row.cos, row.tan, row.cot].map((val, j) => (
                    <td key={j} className="px-4 py-3 text-center text-white">
                      {val === '—' ? <span className="text-muted-foreground">—</span> : <MathText math={val} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'powers' && (
        <div className="glass-card rounded-3xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">n</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">n²</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">n³</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">n</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">n²</th>
                <th className="px-4 py-4 text-center text-muted-foreground font-bold">n³</th>
              </tr>
            </thead>
            <tbody>
              {SQUARES.map((row, i) => {
                const row2 = SQUARES_MORE[i];
                return (
                  <tr key={i} className={`border-b border-white/5 ${i % 2 === 0 ? '' : 'bg-white/2'} hover:bg-white/5 transition-colors`}>
                    <td className="px-4 py-2.5 text-center font-bold text-accent">{row.n}</td>
                    <td className="px-4 py-2.5 text-center text-white">{row.sq}</td>
                    <td className="px-4 py-2.5 text-center text-white">{row.cube.toLocaleString()}</td>
                    {row2 ? <>
                      <td className="px-4 py-2.5 text-center font-bold text-accent">{row2.n}</td>
                      <td className="px-4 py-2.5 text-center text-white">{row2.sq}</td>
                      <td className="px-4 py-2.5 text-center text-white">{row2.cube.toLocaleString()}</td>
                    </> : <><td /><td /><td /></>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'roots' && (
        <div>
          <div className="glass-card rounded-3xl overflow-x-auto mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-4 py-4 text-center text-muted-foreground font-bold">n</th>
                  <th className="px-4 py-4 text-center text-muted-foreground font-bold"><MathText math="\\sqrt{n}" /></th>
                  <th className="px-4 py-4 text-center text-muted-foreground font-bold">n</th>
                  <th className="px-4 py-4 text-center text-muted-foreground font-bold"><MathText math="\\sqrt{n}" /></th>
                  <th className="px-4 py-4 text-center text-muted-foreground font-bold">n</th>
                  <th className="px-4 py-4 text-center text-muted-foreground font-bold"><MathText math="\\sqrt{n}" /></th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: Math.ceil(SQRT_VALUES.length / 3) }, (_, ri) => (
                  <tr key={ri} className={`border-b border-white/5 ${ri % 2 ? 'bg-white/2' : ''} hover:bg-white/5`}>
                    {[0, 1, 2].map(ci => {
                      const item = SQRT_VALUES[ri * 3 + ci];
                      return item ? (
                        <React.Fragment key={ci}>
                          <td className="px-4 py-2.5 text-center font-bold text-accent">{item.n}</td>
                          <td className="px-4 py-2.5 text-center text-white font-mono">{item.val}...</td>
                        </React.Fragment>
                      ) : <React.Fragment key={ci}><td /><td /></React.Fragment>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="glass-card rounded-3xl p-6">
            <h3 className="font-bold text-white mb-4">
              {language === 'kz' ? 'Нақты квадрат түбірлер:' : language === 'en' ? 'Perfect square roots:' : 'Точные значения корней:'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[1,4,9,16,25,36,49,64,81,100,121,144,169,196,225,256].map(n => (
                <div key={n} className="p-3 rounded-xl bg-black/30 border border-white/10 text-center">
                  <MathText math={`\\sqrt{${n}} = ${Math.sqrt(n)}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
