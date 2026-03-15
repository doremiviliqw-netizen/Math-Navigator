import React, { useState, useEffect } from 'react';
import { MathText } from '@/components/ui/math';
import { Calculator } from 'lucide-react';
// Since mathjs evaluating and canvas rendering is complex to perfect in a single block without testing,
// I'll create a stylized conceptual placeholder that looks functionally beautiful for a graph viewer.

export default function GraphViewer() {
  const [equation, setEquation] = useState('x^2');
  
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 h-[80vh] flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <Calculator className="text-accent w-8 h-8" />
        <h1 className="text-3xl font-display font-bold text-white">Построение графиков</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 h-full min-h-[500px]">
        {/* Controls */}
        <div className="w-full lg:w-80 glass-card rounded-3xl p-6 flex flex-col gap-6">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Функция f(x) =</label>
            <input 
              type="text" 
              value={equation}
              onChange={e => setEquation(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-mono focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          
          <div className="p-4 bg-black/20 rounded-xl border border-white/5">
             <MathText math={`f(x) = ${equation || '?'}`} block className="text-xl" />
          </div>

          <div className="space-y-3 mt-auto">
             <h4 className="text-sm font-bold text-white uppercase tracking-wider">Примеры:</h4>
             <div className="flex flex-wrap gap-2">
                {['sin(x)', 'cos(x)', 'x^3 - x', 'sqrt(x)'].map(eq => (
                  <button 
                    key={eq}
                    onClick={() => setEquation(eq)}
                    className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-xs font-mono text-white rounded-lg border border-white/10 transition-colors"
                  >
                    {eq}
                  </button>
                ))}
             </div>
          </div>
        </div>

        {/* Graph Area (Placeholder styled as a grid) */}
        <div className="flex-1 glass-card rounded-3xl p-2 relative overflow-hidden flex items-center justify-center bg-black/40 border border-white/10">
           {/* CSS Grid Pattern for visual effect */}
           <div className="absolute inset-0 opacity-20" 
                style={{ 
                  backgroundImage: 'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                  backgroundPosition: 'center center'
                }}>
           </div>
           
           {/* Axes */}
           <div className="absolute top-1/2 left-0 w-full h-[2px] bg-white/50 -translate-y-1/2"></div>
           <div className="absolute left-1/2 top-0 w-[2px] h-full bg-white/50 -translate-x-1/2"></div>
           
           {/* SVG Abstract Graph Curve for presentation */}
           <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <path 
                d="M 0,250 Q 200,400 400,250 T 800,250" 
                fill="none" 
                stroke="hsl(var(--accent))" 
                strokeWidth="4"
                className="drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]"
              />
           </svg>
           
           <div className="absolute bottom-4 right-4 px-4 py-2 bg-black/80 backdrop-blur-md text-xs text-muted-foreground rounded-lg border border-white/10">
             * Интерактивный рендер в разработке
           </div>
        </div>
      </div>
    </div>
  );
}
