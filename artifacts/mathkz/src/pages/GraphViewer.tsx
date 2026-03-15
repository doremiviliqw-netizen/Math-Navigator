import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MathText } from '@/components/ui/math';
import { Plus, Trash2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import * as math from 'mathjs';

interface PlotLine {
  id: string;
  expr: string;
  color: string;
  visible: boolean;
}

const COLORS = ['#06b6d4', '#7c3aed', '#f59e0b', '#10b981', '#ef4444', '#ec4899', '#3b82f6'];

const EXAMPLES = [
  { label: 'y = x²', expr: 'x^2' },
  { label: 'y = sin(x)', expr: 'sin(x)' },
  { label: 'y = cos(x)', expr: 'cos(x)' },
  { label: 'y = x³ - x', expr: 'x^3 - x' },
  { label: 'y = 1/x', expr: '1/x' },
  { label: 'y = √x', expr: 'sqrt(x)' },
  { label: 'y = |x|', expr: 'abs(x)' },
  { label: 'y = e^x', expr: 'e^x' },
  { label: 'y = log(x)', expr: 'log(x)' },
  { label: 'y = tan(x)', expr: 'tan(x)' },
];

export default function GraphViewer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lines, setLines] = useState<PlotLine[]>([
    { id: '1', expr: 'x^2', color: COLORS[0], visible: true }
  ]);
  const [newExpr, setNewExpr] = useState('');
  const [zoom, setZoom] = useState(50); // pixels per unit
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const animFrameRef = useRef<number>(0);

  const drawGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2 + panX;
    const cy = H / 2 + panY;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, W, H);

    // Grid
    const gridStep = zoom;
    const startX = Math.floor(-cx / gridStep) - 1;
    const endX = Math.ceil((W - cx) / gridStep) + 1;
    const startY = Math.floor(-cy / gridStep) - 1;
    const endY = Math.ceil((H - cy) / gridStep) + 1;

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = startX; i <= endX; i++) {
      const px = cx + i * gridStep;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
    for (let j = startY; j <= endY; j++) {
      const py = cy + j * gridStep;
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.stroke();

    // Axis arrows
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(W - 8, cy - 5); ctx.lineTo(W, cy); ctx.lineTo(W - 8, cy + 5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 5, 8); ctx.lineTo(cx, 0); ctx.lineTo(cx + 5, 8); ctx.fill();

    // Axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText('x', W - 16, cy - 10);
    ctx.fillText('y', cx + 10, 16);
    ctx.fillText('O', cx + 4, cy + 14);

    // Tick marks and numbers
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (let i = startX; i <= endX; i++) {
      if (i === 0) continue;
      const px = cx + i * gridStep;
      ctx.beginPath(); ctx.moveTo(px, cy - 4); ctx.lineTo(px, cy + 4); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1; ctx.stroke();
      if (Math.abs(i) <= 10 && gridStep >= 20) ctx.fillText(String(i), px, cy + 16);
    }
    ctx.textAlign = 'right';
    for (let j = startY; j <= endY; j++) {
      if (j === 0) continue;
      const py = cy + j * gridStep;
      ctx.beginPath(); ctx.moveTo(cx - 4, py); ctx.lineTo(cx + 4, py); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1; ctx.stroke();
      if (Math.abs(j) <= 10 && gridStep >= 20) ctx.fillText(String(-j), cx - 8, py + 4);
    }

    // Plot functions
    const newErrors: Record<string, string> = {};
    lines.filter(l => l.visible).forEach(line => {
      try {
        const compiled = math.compile(line.expr);
        ctx.beginPath();
        ctx.strokeStyle = line.color;
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 6;
        ctx.shadowColor = line.color;
        let firstPoint = true;
        const steps = W * 2;
        for (let px = 0; px <= W; px += W / steps) {
          const x = (px - cx) / zoom;
          let y: number;
          try {
            const val = compiled.evaluate({ x, e: Math.E, pi: Math.PI });
            y = typeof val === 'number' ? val : NaN;
          } catch { y = NaN; }
          if (!isFinite(y) || Math.abs(y) > 1000) { firstPoint = true; continue; }
          const py = cy - y * zoom;
          if (firstPoint) { ctx.moveTo(px, py); firstPoint = false; }
          else { ctx.lineTo(px, py); }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } catch (e: any) {
        newErrors[line.id] = 'Ошибка в выражении';
      }
    });
    setErrors(newErrors);

    // Mouse crosshair & coordinates
    if (mousePos) {
      const mathX = (mousePos.x - cx) / zoom;
      const mathY = -(mousePos.y - cy) / zoom;
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(mousePos.x, 0); ctx.lineTo(mousePos.x, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, mousePos.y); ctx.lineTo(W, mousePos.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(mousePos.x + 10, mousePos.y - 28, 130, 22);
      ctx.fillStyle = 'white';
      ctx.font = '11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`x=${mathX.toFixed(2)}, y=${mathY.toFixed(2)}`, mousePos.x + 14, mousePos.y - 12);
    }
  }, [lines, zoom, panX, panY, mousePos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      drawGraph();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [drawGraph]);

  useEffect(() => { drawGraph(); }, [drawGraph]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panX, y: e.clientY - panY });
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    if (isDragging) { setPanX(e.clientX - dragStart.x); setPanY(e.clientY - dragStart.y); }
  };
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseLeave = () => { setMousePos(null); setIsDragging(false); };
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.9;
    setZoom(z => Math.min(300, Math.max(10, z * factor)));
  };
  const addLine = () => {
    if (!newExpr.trim()) return;
    const color = COLORS[lines.length % COLORS.length];
    setLines(prev => [...prev, { id: Date.now().toString(), expr: newExpr.trim(), color, visible: true }]);
    setNewExpr('');
  };
  const removeLine = (id: string) => setLines(prev => prev.filter(l => l.id !== id));
  const toggleLine = (id: string) => setLines(prev => prev.map(l => l.id === id ? { ...l, visible: !l.visible } : l));
  const reset = () => { setPanX(0); setPanY(0); setZoom(50); };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 h-[calc(100vh-80px)] flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Построение графиков</h1>
        <span className="text-xs px-2 py-1 rounded-full bg-accent/20 text-accent border border-accent/30">GeoGebra-style</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">
        {/* Controls */}
        <div className="w-full lg:w-72 glass-card rounded-2xl p-4 flex flex-col gap-4 overflow-y-auto shrink-0">
          {/* Add function */}
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Функция f(x) =</label>
            <div className="flex gap-2">
              <input type="text" value={newExpr} onChange={e => setNewExpr(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addLine()}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-sm focus:border-accent focus:outline-none"
                placeholder="x^2 + sin(x)" />
              <button onClick={addLine} className="p-2 bg-primary rounded-xl hover:bg-primary/80 transition-colors">
                <Plus size={18} className="text-white" />
              </button>
            </div>
          </div>

          {/* Active lines */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Графики:</label>
            {lines.map(line => (
              <div key={line.id} className="flex items-center gap-2 p-2 rounded-xl bg-black/20 border border-white/5">
                <button onClick={() => toggleLine(line.id)} className="w-4 h-4 rounded-sm border-2 shrink-0 transition-all" style={{ borderColor: line.color, background: line.visible ? line.color : 'transparent' }} />
                <span className="flex-1 text-xs font-mono text-white truncate">{line.expr}</span>
                {errors[line.id] && <span className="text-xs text-destructive">!</span>}
                <button onClick={() => removeLine(line.id)} className="text-muted-foreground hover:text-destructive transition-colors shrink-0">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>

          {/* Zoom controls */}
          <div className="flex gap-2">
            <button onClick={() => setZoom(z => Math.min(300, z * 1.2))} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs transition-colors">
              <ZoomIn size={14} /> Zoom+
            </button>
            <button onClick={() => setZoom(z => Math.max(10, z * 0.8))} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs transition-colors">
              <ZoomOut size={14} /> Zoom-
            </button>
            <button onClick={reset} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors">
              <RotateCcw size={14} />
            </button>
          </div>

          {/* Examples */}
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">Примеры:</label>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.map(ex => (
                <button key={ex.expr} onClick={() => { setLines(prev => [...prev, { id: Date.now().toString(), expr: ex.expr, color: COLORS[prev.length % COLORS.length], visible: true }]); }}
                  className="px-2 py-1 bg-white/5 hover:bg-white/10 text-xs font-mono text-white rounded-lg border border-white/10 transition-colors">
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-muted-foreground bg-black/20 rounded-xl p-3 border border-white/5">
            <p className="font-bold text-white mb-1">Подсказки:</p>
            <p>• Тяните для перемещения</p>
            <p>• Колесо мыши — масштаб</p>
            <p>• ^ — степень, sqrt() — корень</p>
            <p>• sin, cos, tan, log, abs</p>
            <p>• pi = π, e = e</p>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 min-h-[300px] sm:min-h-[400px] glass-card rounded-2xl overflow-hidden relative"
          style={{ cursor: isDragging ? 'grabbing' : 'crosshair' }}>
          <canvas ref={canvasRef} className="w-full h-full"
            onMouseDown={handleMouseDown} onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp} onMouseLeave={handleMouseLeave}
            onWheel={handleWheel} />
          <div className="absolute top-3 left-3 text-xs text-white/40">
            Масштаб: {zoom.toFixed(0)}px/ед | Сдвиг: ({(-panX/zoom).toFixed(1)}, {(panY/zoom).toFixed(1)})
          </div>
        </div>
      </div>
    </div>
  );
}
