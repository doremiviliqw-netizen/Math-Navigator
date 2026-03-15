import React, { useState, Suspense, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Line, Text, Html } from '@react-three/drei';
import { Box as BoxIcon, Loader2, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import * as THREE from 'three';

interface Point3D { id: string; name: string; x: number; y: number; z: number; }
interface Edge { from: string; to: string; }

const PRESET_SHAPES: Record<string, { points: Omit<Point3D, 'id'>[]; edges: [number, number][] }> = {
  cube: {
    points: [
      { name: 'A', x: -1, y: -1, z: -1 }, { name: 'B', x: 1, y: -1, z: -1 },
      { name: 'C', x: 1, y: 1, z: -1 }, { name: 'D', x: -1, y: 1, z: -1 },
      { name: 'E', x: -1, y: -1, z: 1 }, { name: 'F', x: 1, y: -1, z: 1 },
      { name: 'G', x: 1, y: 1, z: 1 }, { name: 'H', x: -1, y: 1, z: 1 },
    ],
    edges: [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]],
  },
  pyramid: {
    points: [
      { name: 'A', x: -1.2, y: 0, z: -1.2 }, { name: 'B', x: 1.2, y: 0, z: -1.2 },
      { name: 'C', x: 1.2, y: 0, z: 1.2 }, { name: 'D', x: -1.2, y: 0, z: 1.2 },
      { name: 'S', x: 0, y: 2.2, z: 0 },
    ],
    edges: [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]],
  },
  tetrahedron: {
    points: [
      { name: 'A', x: 0, y: 1.5, z: 0 },
      { name: 'B', x: -1.2, y: -0.5, z: -0.7 },
      { name: 'C', x: 1.2, y: -0.5, z: -0.7 },
      { name: 'D', x: 0, y: -0.5, z: 1.4 },
    ],
    edges: [[0,1],[0,2],[0,3],[1,2],[2,3],[3,1]],
  },
  prism: {
    points: [
      { name: 'A', x: -1, y: -1, z: -0.7 }, { name: 'B', x: 1, y: -1, z: -0.7 }, { name: 'C', x: 0, y: -1, z: 1 },
      { name: 'A1', x: -1, y: 1, z: -0.7 }, { name: 'B1', x: 1, y: 1, z: -0.7 }, { name: 'C1', x: 0, y: 1, z: 1 },
    ],
    edges: [[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]],
  },
  octahedron: {
    points: [
      { name: 'T', x: 0, y: 1.5, z: 0 }, { name: 'B', x: 0, y: -1.5, z: 0 },
      { name: 'A', x: 1.5, y: 0, z: 0 }, { name: 'C', x: -1.5, y: 0, z: 0 },
      { name: 'D', x: 0, y: 0, z: 1.5 }, { name: 'E', x: 0, y: 0, z: -1.5 },
    ],
    edges: [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]],
  },
  parallelogram: {
    points: [
      { name: 'A', x: -1.5, y: -1, z: 0 }, { name: 'B', x: 0.5, y: -1, z: 0 },
      { name: 'C', x: 1.5, y: 1, z: 0 }, { name: 'D', x: -0.5, y: 1, z: 0 },
    ],
    edges: [[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]],
  },
};

function GeomScene({ points, edges, wireframe, showLabels }: {
  points: Point3D[]; edges: Edge[]; wireframe: boolean; showLabels: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const edgePoints = edges.map(e => {
    const p1 = points.find(p => p.id === e.from);
    const p2 = points.find(p => p.id === e.to);
    if (!p1 || !p2) return null;
    return { from: new THREE.Vector3(p1.x, p1.y, p1.z), to: new THREE.Vector3(p2.x, p2.y, p2.z) };
  }).filter(Boolean) as { from: THREE.Vector3; to: THREE.Vector3 }[];

  return (
    <group ref={groupRef}>
      {/* Faces (solid) */}
      {!wireframe && points.length >= 3 && (
        <mesh>
          <bufferGeometry />
        </mesh>
      )}
      {/* Edges */}
      {edgePoints.map((e, i) => (
        <Line key={i} points={[e.from, e.to]} color="#7c3aed" lineWidth={2.5} />
      ))}
      {/* Vertices */}
      {points.map(p => (
        <group key={p.id} position={[p.x, p.y, p.z]}>
          <mesh>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
          </mesh>
          {showLabels && (
            <Html distanceFactor={8} center>
              <div className="bg-black/80 text-cyan-300 text-xs font-bold px-1.5 py-0.5 rounded border border-cyan-500/30 whitespace-nowrap pointer-events-none">
                {p.name}({p.x.toFixed(1)}, {p.y.toFixed(1)}, {p.z.toFixed(1)})
              </div>
            </Html>
          )}
        </group>
      ))}
      {/* Grid */}
      <gridHelper args={[10, 10, 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']} />
      {/* Axes */}
      <Line points={[new THREE.Vector3(-5,0,0), new THREE.Vector3(5,0,0)]} color="#ff4444" lineWidth={1.5} />
      <Line points={[new THREE.Vector3(0,-5,0), new THREE.Vector3(0,5,0)]} color="#44ff44" lineWidth={1.5} />
      <Line points={[new THREE.Vector3(0,0,-5), new THREE.Vector3(0,0,5)]} color="#4444ff" lineWidth={1.5} />
    </group>
  );
}

function makeId() { return Math.random().toString(36).slice(2, 9); }

function loadPreset(name: string): { points: Point3D[]; edges: Edge[] } {
  const preset = PRESET_SHAPES[name];
  const points: Point3D[] = preset.points.map((p, i) => ({ ...p, id: `p${i}` }));
  const edges: Edge[] = preset.edges.map(([a, b]) => ({ from: `p${a}`, to: `p${b}` }));
  return { points, edges };
}

const SHAPE_NAMES: Record<string, string> = {
  cube: 'Куб', pyramid: 'Пирамида', tetrahedron: 'Тетраэдр',
  prism: 'Тpёхгранная призма', octahedron: 'Октаэдр', parallelogram: 'Параллелограмм',
};

export default function Geometry3D() {
  const [activePreset, setActivePreset] = useState<string>('cube');
  const [{ points, edges }, setShape] = useState(() => loadPreset('cube'));
  const [wireframe, setWireframe] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [editPt, setEditPt] = useState<Point3D | null>(null);
  const [addEdgeFrom, setAddEdgeFrom] = useState<string>('');
  const [addEdgeTo, setAddEdgeTo] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'shapes' | 'points' | 'edges'>('shapes');

  const selectPreset = (name: string) => { setActivePreset(name); setShape(loadPreset(name)); setEditPt(null); };
  
  const updatePoint = (id: string, field: keyof Point3D, value: string | number) => {
    setShape(prev => ({ ...prev, points: prev.points.map(p => p.id === id ? { ...p, [field]: typeof value === 'string' ? value : Number(value) } : p) }));
    if (editPt?.id === id) setEditPt(prev => prev ? { ...prev, [field]: value } : null);
  };

  const addPoint = () => {
    const newPt: Point3D = { id: makeId(), name: `P${points.length + 1}`, x: 0, y: 0, z: 0 };
    setShape(prev => ({ ...prev, points: [...prev.points, newPt] }));
  };

  const removePoint = (id: string) => {
    setShape(prev => ({ points: prev.points.filter(p => p.id !== id), edges: prev.edges.filter(e => e.from !== id && e.to !== id) }));
  };

  const addEdge = () => {
    if (!addEdgeFrom || !addEdgeTo || addEdgeFrom === addEdgeTo) return;
    const exists = edges.find(e => (e.from === addEdgeFrom && e.to === addEdgeTo) || (e.from === addEdgeTo && e.to === addEdgeFrom));
    if (!exists) setShape(prev => ({ ...prev, edges: [...prev.edges, { from: addEdgeFrom, to: addEdgeTo }] }));
    setAddEdgeFrom(''); setAddEdgeTo('');
  };

  const removeEdge = (i: number) => setShape(prev => ({ ...prev, edges: prev.edges.filter((_, idx) => idx !== i) }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col" style={{ height: 'calc(100vh - 80px)' }}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <BoxIcon className="text-primary w-7 h-7" />
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">3D Геометрия</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setWireframe(!wireframe)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${wireframe ? 'bg-primary text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
            {wireframe ? 'Каркас: ВКЛ' : 'Каркас: ВЫКЛ'}
          </button>
          <button onClick={() => setShowLabels(!showLabels)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${showLabels ? 'bg-accent/20 text-accent border border-accent/30' : 'bg-white/10 text-white hover:bg-white/20'}`}>
            {showLabels ? <Eye size={14} /> : <EyeOff size={14} />} Метки
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0 glass-card rounded-2xl p-3 flex flex-col gap-3 overflow-y-auto">
          {/* Tabs */}
          <div className="flex gap-1 bg-black/20 rounded-xl p-1">
            {(['shapes', 'points', 'edges'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === tab ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}>
                {tab === 'shapes' ? 'Фигуры' : tab === 'points' ? 'Точки' : 'Рёбра'}
              </button>
            ))}
          </div>

          {activeTab === 'shapes' && (
            <div className="space-y-1">
              {Object.keys(PRESET_SHAPES).map(name => (
                <button key={name} onClick={() => selectPreset(name)}
                  className={`w-full text-left px-3 py-2 rounded-xl transition-all text-sm ${activePreset === name ? 'bg-primary/20 border border-primary/50 text-white font-bold' : 'text-muted-foreground hover:bg-white/5 hover:text-white'}`}>
                  {SHAPE_NAMES[name] || name}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'points' && (
            <div className="space-y-2">
              <button onClick={addPoint} className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-bold hover:bg-primary/20 transition-colors">
                <Plus size={14} /> Добавить точку
              </button>
              {points.map(p => (
                <div key={p.id} className="p-2 rounded-xl bg-black/30 border border-white/10">
                  <div className="flex items-center justify-between mb-1.5">
                    <input value={p.name} onChange={e => updatePoint(p.id, 'name', e.target.value)}
                      className="w-12 bg-transparent text-xs font-bold text-cyan-400 border-b border-cyan-500/30 focus:outline-none" />
                    <button onClick={() => removePoint(p.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['x', 'y', 'z'] as const).map(axis => (
                      <div key={axis}>
                        <label className="text-[10px] text-muted-foreground">{axis.toUpperCase()}</label>
                        <input type="number" step="0.5" value={p[axis]} onChange={e => updatePoint(p.id, axis, e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-1 py-0.5 text-xs text-white focus:outline-none focus:border-accent" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'edges' && (
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-black/30 border border-white/10">
                <p className="text-xs font-bold text-white mb-2">Новое ребро:</p>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <select value={addEdgeFrom} onChange={e => setAddEdgeFrom(e.target.value)}
                    className="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none">
                    <option value="">Точка A</option>
                    {points.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <select value={addEdgeTo} onChange={e => setAddEdgeTo(e.target.value)}
                    className="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none">
                    <option value="">Точка B</option>
                    {points.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <button onClick={addEdge} className="w-full py-1.5 rounded-lg bg-primary/20 text-primary text-xs font-bold hover:bg-primary/30 transition-colors">
                  Добавить ребро
                </button>
              </div>
              <div className="space-y-1">
                {edges.map((e, i) => {
                  const p1 = points.find(p => p.id === e.from);
                  const p2 = points.find(p => p.id === e.to);
                  return (
                    <div key={i} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/20 border border-white/5">
                      <span className="text-xs text-white">{p1?.name || '?'} — {p2?.name || '?'}</span>
                      <button onClick={() => removeEdge(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-auto p-3 bg-black/40 rounded-xl text-[10px] text-muted-foreground border border-white/5 leading-relaxed">
            <p className="font-bold text-white mb-1">Управление:</p>
            <p>🖱️ Левая кнопка + тяни — вращение</p>
            <p>🖱️ Колесо — масштаб</p>
            <p>🖱️ Правая кнопка — перемещение</p>
          </div>
        </div>

        {/* 3D Canvas */}
        <div className="flex-1 min-h-[300px] glass-card rounded-2xl overflow-hidden relative bg-[#050510] border border-white/10">
          <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>}>
            <Canvas shadows camera={{ position: [4, 4, 4], fov: 50 }} gl={{ antialias: true }}>
              <color attach="background" args={['#050510']} />
              <ambientLight intensity={0.4} />
              <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
              <pointLight position={[-10, -10, -5]} intensity={0.3} color="#7c3aed" />
              <GeomScene points={points} edges={edges} wireframe={wireframe} showLabels={showLabels} />
              <OrbitControls makeDefault enablePan={true} enableZoom={true} />
            </Canvas>
          </Suspense>
          <div className="absolute bottom-3 left-3 flex gap-2">
            <span className="px-2 py-1 bg-black/70 rounded-lg text-[10px] text-red-400">X ось</span>
            <span className="px-2 py-1 bg-black/70 rounded-lg text-[10px] text-green-400">Y ось</span>
            <span className="px-2 py-1 bg-black/70 rounded-lg text-[10px] text-blue-400">Z ось</span>
          </div>
        </div>
      </div>
    </div>
  );
}
