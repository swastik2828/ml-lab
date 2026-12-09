import React, { useState } from 'react';
import { inspectMatrixProperties } from '../../../math/statsAndLinearAlgebra';

interface Props {
  onInteract: () => void;
}

const PRESETS: { label: string; m: number[][] }[] = [
  { label: 'Identity I', m: [[1, 0], [0, 1]] },
  { label: 'Diagonal Stretch', m: [[2, 0], [0, 0.5]] },
  { label: 'Symmetric', m: [[2, 1], [1, 2]] },
  { label: 'Orthogonal (90° Rot)', m: [[0, -1], [1, 0]] },
  { label: 'Singular (det=0)', m: [[1, 2], [2, 4]] },
];

export const MatrixPropertiesSimulator: React.FC<Props> = ({ onInteract }) => {
  const [M, setM] = useState<number[][]>([
    [2, 1],
    [1, 2],
  ]);

  const props = inspectMatrixProperties(M);

  const setCell = (r: number, c: number, val: number) => {
    setM((prev) =>
      prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? val : v)))
    );
    onInteract();
  };

  // Transform unit square corners (0,0), (1,0), (1,1), (0,1)
  const corners: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const txCorners = corners.map(([x, y]) => [
    M[0][0] * x + M[0][1] * y,
    M[1][0] * x + M[1][1] * y,
  ]);
  const polyPts = txCorners.map(([x, y]) => `${x},${-y}`).join(' ');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => {
              setM(p.m.map((r) => [...r]));
              onInteract();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-semibold text-slate-700"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-5 items-center">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase text-slate-500 mb-3">
              Edit 2×2 Matrix A
            </p>
            <div className="grid grid-cols-2 gap-2.5 max-w-[200px]">
              {M.map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`${r}-${c}`}
                    type="number"
                    step={0.5}
                    value={val}
                    onChange={(e) => setCell(r, c, Number(e.target.value) || 0)}
                    className="p-2 text-center rounded-xl border border-slate-300 bg-white font-bold math-formula text-sm"
                  />
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
            {[
              ['Square', props.isSquare],
              ['Identity (I)', props.isIdentity],
              ['Diagonal', props.isDiagonal],
              ['Symmetric (A=Aᵀ)', props.isSymmetric],
              ['Orthogonal (QᵀQ=I)', props.isOrthogonal],
              ['Singular (det=0)', props.isSingular],
            ].map(([name, ok]) => (
              <span
                key={String(name)}
                className={`px-2.5 py-1 rounded-full border ${
                  ok
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-400 border-slate-200'
                }`}
              >
                {ok ? '✓ ' : ''}
                {name}
              </span>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 text-cyan-300 math-formula text-xs space-y-1">
            <div>Determinant det(A) = {props.determinant?.toFixed(2)}</div>
            <div>Matrix Rank = {props.rank} / 2</div>
            <div>
              Inverse A⁻¹ ={' '}
              {props.inverse
                ? `[[${props.inverse[0][0].toFixed(2)}, ${props.inverse[0][1].toFixed(2)}], [${props.inverse[1][0].toFixed(2)}, ${props.inverse[1][1].toFixed(2)}]]`
                : 'NONE (Singular! Space squashed to 0 area)'}
            </div>
          </div>
        </div>

        {/* Geometric unit square visualization */}
        <div className="space-y-2 text-center">
          <svg
            viewBox="-3.5 -3.5 7 7"
            className="w-full max-w-[260px] mx-auto bg-slate-50 rounded-xl border border-slate-200"
          >
            <line x1="-3.5" y1="0" x2="3.5" y2="0" stroke="#cbd5e1" strokeWidth="0.04" />
            <line x1="0" y1="-3.5" x2="0" y2="3.5" stroke="#cbd5e1" strokeWidth="0.04" />
            {/* Original unit square */}
            <polygon
              points="0,0 1,0 1,-1 0,-1"
              fill="rgba(148,163,184,0.2)"
              stroke="#94a3b8"
              strokeDasharray="0.1 0.1"
              strokeWidth="0.04"
            />
            {/* Transformed shape */}
            <polygon
              points={polyPts}
              fill="rgba(37,99,235,0.25)"
              stroke="#2563eb"
              strokeWidth="0.07"
            />
          </svg>
          <p className="text-xs text-slate-600">
            Grey dashed = original 1×1 unit square (Area = 1). Blue = transformed shape (Area = |det| ={' '}
            <strong className="math-formula">{Math.abs(props.determinant ?? 0).toFixed(2)}</strong>).
          </p>
        </div>
      </div>
    </div>
  );
};
