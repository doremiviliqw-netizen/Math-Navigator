import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Delete } from 'lucide-react';
import * as math from 'mathjs';
import { useAppStore } from '@/store';
import { translations } from '@/lib/i18n';

function SimpleCalc() {
  const [display, setDisplay] = useState('0');
  const [expr, setExpr] = useState('');
  const [justCalc, setJustCalc] = useState(false);

  const btn = (val: string, label?: string) => ({
    val,
    label: label ?? val,
  });

  const buttons = [
    [btn('C', 'C'), btn('±', '±'), btn('%', '%'), btn('/', '÷')],
    [btn('7'), btn('8'), btn('9'), btn('*', '×')],
    [btn('4'), btn('5'), btn('6'), btn('-', '−')],
    [btn('1'), btn('2'), btn('3'), btn('+')],
    [btn('0'), btn('.'), btn('DEL', '⌫'), btn('=')],
  ];

  const press = (val: string) => {
    if (val === 'C') { setDisplay('0'); setExpr(''); setJustCalc(false); return; }
    if (val === 'DEL') {
      if (expr.length <= 1) { setDisplay('0'); setExpr(''); }
      else { const ne = expr.slice(0, -1); setExpr(ne); setDisplay(ne); }
      return;
    }
    if (val === '=') {
      try {
        const result = math.evaluate(expr || display);
        setDisplay(String(result));
        setExpr('');
        setJustCalc(true);
      } catch { setDisplay('Ошибка'); setExpr(''); }
      return;
    }
    if (val === '±') {
      const cur = expr || display;
      const neg = cur.startsWith('-') ? cur.slice(1) : '-' + cur;
      setExpr(neg); setDisplay(neg); return;
    }
    if (val === '%') {
      try { const r = math.evaluate((expr || display) + '/100'); setDisplay(String(r)); setExpr(String(r)); } catch {}
      return;
    }
    const ne = (justCalc && ['+','-','*','/'].includes(val)) ? display + val : (justCalc ? val : (expr === '0' && !isNaN(Number(val)) ? val : expr + val));
    setJustCalc(false);
    setExpr(ne); setDisplay(ne);
  };

  const getColor = (v: string) => {
    if (['C','±','%'].includes(v)) return 'bg-white/20 text-white hover:bg-white/30';
    if (['/', '*', '-', '+'].includes(v)) return 'bg-primary/80 text-white hover:bg-primary';
    if (v === '=') return 'bg-primary text-white hover:bg-primary/80';
    return 'bg-white/10 text-white hover:bg-white/20';
  };

  return (
    <div className="glass-card rounded-3xl p-4 w-full max-w-xs mx-auto">
      <div className="mb-4 p-4 rounded-2xl bg-black/40 border border-white/10 text-right min-h-[70px] flex flex-col justify-end overflow-hidden">
        <div className="text-muted-foreground text-xs h-4 truncate">{expr || ' '}</div>
        <div className="text-white text-3xl font-mono font-bold truncate">{display}</div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {buttons.flat().map((b, i) => (
          <button key={i} onClick={() => press(b.val)}
            className={`py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 ${getColor(b.val)}`}>
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const ENG_BTNS = [
  ['sin(', 'cos(', 'tan(', 'asin(', 'acos(', 'atan('],
  ['log(', 'log2(', 'sqrt(', 'cbrt(', 'abs(', 'round('],
  ['pi', 'e', 'Inf', '(', ')', '^'],
  ['7', '8', '9', '/', 'DEL', 'C'],
  ['4', '5', '6', '*', '%', '±'],
  ['1', '2', '3', '-', '', ''],
  ['0', '.', '00', '+', '', '='],
];

function EngineeringCalc() {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState<string[]>([]);

  const press = (val: string) => {
    if (val === '' || val === undefined) return;
    if (val === 'C') { setExpr(''); setResult(''); return; }
    if (val === 'DEL') { setExpr(prev => prev.slice(0, -1)); return; }
    if (val === '±') { setExpr(prev => prev.startsWith('-') ? prev.slice(1) : '-' + prev); return; }
    if (val === '=') {
      try {
        const evalExpr = expr.replace(/pi/g, 'pi').replace(/Inf/g, 'Infinity');
        const r = math.evaluate(evalExpr);
        const rs = typeof r === 'number' ? (Number.isInteger(r) ? String(r) : r.toFixed(6).replace(/\.?0+$/, '')) : String(r);
        setResult(rs);
        setHistory(prev => [`${expr} = ${rs}`, ...prev.slice(0, 9)]);
      } catch { setResult('Ошибка'); }
      return;
    }
    if (val === 'pi') { setExpr(prev => prev + 'π'); return; }
    setExpr(prev => prev + val);
    setResult('');
  };

  const getBtnStyle = (v: string) => {
    if (!v) return 'invisible';
    if (v === '=') return 'bg-primary text-white hover:bg-primary/80 col-span-1';
    if (['C', 'DEL'].includes(v)) return 'bg-destructive/20 text-destructive hover:bg-destructive/30';
    if (['+','-','*','/','^','%','±'].includes(v)) return 'bg-primary/20 text-primary hover:bg-primary/30';
    if (['sin(','cos(','tan(','asin(','acos(','atan(','log(','log2(','sqrt(','cbrt(','abs(','round('].includes(v)) return 'bg-accent/10 text-accent hover:bg-accent/20 text-xs';
    if (['pi','e','Inf','(', ')'].includes(v)) return 'bg-white/10 text-white hover:bg-white/20 text-xs';
    return 'bg-white/10 text-white hover:bg-white/20';
  };

  const btnLabel = (v: string) => {
    if (v === 'sqrt(') return '√('; if (v === 'cbrt(') return '∛('; if (v === 'log(') return 'lg(';
    if (v === 'log2(') return 'log₂('; if (v === 'pi') return 'π'; if (v === 'Inf') return '∞';
    if (v === 'DEL') return '⌫'; if (v === '*') return '×'; if (v === '/') return '÷';
    return v;
  };

  return (
    <div className="glass-card rounded-3xl p-4 w-full max-w-sm mx-auto">
      <div className="mb-3 p-3 rounded-2xl bg-black/40 border border-white/10 min-h-[70px] flex flex-col justify-end">
        <div className="text-muted-foreground text-xs font-mono h-5 overflow-hidden">{expr || '0'}</div>
        <div className={`text-right font-mono font-bold text-2xl ${result === 'Ошибка' ? 'text-destructive' : 'text-white'}`}>{result || ' '}</div>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {ENG_BTNS.flat().map((v, i) => (
          <button key={i} onClick={() => press(v)}
            disabled={!v}
            className={`py-3 rounded-xl font-bold text-sm transition-all active:scale-95 disabled:opacity-0 ${getBtnStyle(v)}`}>
            {btnLabel(v)}
          </button>
        ))}
      </div>
      {history.length > 0 && (
        <div className="mt-3 p-3 rounded-xl bg-black/30 border border-white/5 max-h-28 overflow-y-auto">
          <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">История</p>
          {history.map((h, i) => <p key={i} className="text-xs text-white/60 font-mono">{h}</p>)}
        </div>
      )}
    </div>
  );
}

export default function Calculators() {
  const { language } = useAppStore();
  const t = translations[language];
  const [mode, setMode] = useState<'simple' | 'engineering'>('simple');

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-3">{t.calculators}</h1>
        <div className="inline-flex glass-card rounded-xl p-1 gap-1">
          <button onClick={() => setMode('simple')}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${mode === 'simple' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}>
            {t.simpleCalc}
          </button>
          <button onClick={() => setMode('engineering')}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${mode === 'engineering' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}>
            {t.engineeringCalc}
          </button>
        </div>
      </div>

      <motion.div key={mode} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
        {mode === 'simple' ? <SimpleCalc /> : <EngineeringCalc />}
      </motion.div>
    </div>
  );
}
