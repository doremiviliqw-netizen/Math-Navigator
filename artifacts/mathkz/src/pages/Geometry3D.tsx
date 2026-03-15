import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, Box, Sphere, Cone, Cylinder, Torus } from '@react-three/drei';
import { Box as BoxIcon, Loader2 } from 'lucide-react';

const shapes = [
  { id: 'cube', name: 'Куб', component: Box },
  { id: 'sphere', name: 'Сфера', component: Sphere },
  { id: 'cone', name: 'Конус', component: Cone },
  { id: 'cylinder', name: 'Цилиндр', component: Cylinder },
  { id: 'torus', name: 'Тор', component: Torus },
];

export default function Geometry3D() {
  const [activeShape, setActiveShape] = useState(shapes[0]);
  const [wireframe, setWireframe] = useState(false);

  const ShapeComponent = activeShape.component;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 h-[80vh] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <BoxIcon className="text-primary w-8 h-8" />
          <h1 className="text-3xl font-display font-bold text-white">3D Геометрия</h1>
        </div>
        
        <button 
          onClick={() => setWireframe(!wireframe)}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${wireframe ? 'bg-primary text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
        >
          Сетка: {wireframe ? 'ВКЛ' : 'ВЫКЛ'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 h-full min-h-[500px]">
        {/* Sidebar Controls */}
        <div className="w-full lg:w-64 glass-card rounded-3xl p-4 flex flex-col gap-2 overflow-y-auto">
          {shapes.map(shape => (
            <button
              key={shape.id}
              onClick={() => setActiveShape(shape)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all ${activeShape.id === shape.id ? 'bg-primary/20 border border-primary/50 text-white font-bold' : 'text-muted-foreground hover:bg-white/5 border border-transparent hover:text-white'}`}
            >
              {shape.name}
            </button>
          ))}
          
          <div className="mt-auto p-4 bg-black/40 rounded-xl text-xs text-muted-foreground border border-white/5 leading-relaxed">
            Используйте мышь для вращения модели. Колесико для масштабирования.
          </div>
        </div>

        {/* 3D Canvas Area */}
        <div className="flex-1 glass-card rounded-3xl overflow-hidden relative bg-black/50 border border-white/10">
          <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>}>
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 5], fov: 50 }}>
              <color attach="background" args={['#0a0a1a']} />
              <ambientLight intensity={0.2} />
              <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
              
              <Stage environment="city" intensity={0.6}>
                {/* @ts-ignore - The component is dynamically resolved but props align */}
                <ShapeComponent args={activeShape.id === 'torus' ? [1, 0.4, 32, 64] : undefined}>
                  <meshStandardMaterial 
                    color="#7c3aed" 
                    roughness={0.2} 
                    metalness={0.8} 
                    wireframe={wireframe} 
                  />
                </ShapeComponent>
              </Stage>
              
              <OrbitControls makeDefault autoRotate autoRotateSpeed={2} />
            </Canvas>
          </Suspense>
        </div>
      </div>
    </div>
  );
}
