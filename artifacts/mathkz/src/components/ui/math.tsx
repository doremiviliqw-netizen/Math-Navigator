import React from 'react';
import { BlockMath, InlineMath } from 'react-katex';

interface MathProps {
  math: string;
  block?: boolean;
  className?: string;
}

export function MathText({ math, block = false, className }: MathProps) {
  return (
    <div className={`overflow-x-auto ${className || ''}`}>
      {block ? <BlockMath math={math} /> : <InlineMath math={math} />}
    </div>
  );
}
