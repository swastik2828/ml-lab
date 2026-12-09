import React, { useMemo, useState } from 'react';
import {
  KernelType,
  LabeledPoint2D,
  trainKernelSVM2D,
} from '../../../math/classification';

interface Props {
  onInteract: () => void;
}

// Concentric ring dataset (inner blue circle vs outer red ring)
const CIRCLE_PTS: LabeledPoint2D[] = [
  { id: 'i1', x: 0, y: 0, label: 0 },
  { id: 'i2', x: 0.4, y: 0.3, label: 0 },
  { id: 'i3', x: -0.4, y: 0.3, label: 0 },
  { id: 'i4', x: 0.3, y: -0.4, label: 0 },
  { id: 'i5', x: -0.3, y: -0.4, label: 0 },
  { id: 'o1', x: 1.5, y: 0, label: 1 },
  { id: 'o2', x: -1.5, y: 0, label: 1 },
  { id: 'o3', x: 0, y: 1.5, label: 1 },
  { id: 'o4', x: 0, y: -1.5, label: 1 },
  { id: 'o5', x: 1.1, y: 1.1, label: 1 },
  { id: 'o6', x: -1.1, y: 1.1, label: 1 },
  { id: 'o7', x: 1.1, y: -1.1, label: 1 },
  { id: 'o8', x: -1.1, y: -1.1, label: 1 },
];

export const KernelSVMSimulator: React.FC<Props> = ({ onInteract }) => {
  const [kernel, setKernel] = useState<KernelType>('rbf');
  const [gamma, setGamma] = useState(1.0);
  const [C, setC] = useState(5.0);

  const model = useMemo(
    () => trainKernelSVM2D(CIRCLE_PTS, kernel, C, gamma, 2),
    [kernel, C, gamma]
  );

  // Coarse 20x20 decision surface grid (fast even on low-spec computers!)
  const gridCells = useMemo(() => {
    const cells: { gx: number; gy: number; score: number }[] = [];
    const nGrid = 20;
    for (let ix = 0; ix < nGrid; ix++) {
      for (let iy = 0; iy < nGrid; iy++) {
        const x = -2.0 + (ix + 0.5) * (4.0 / nGrid);
        const y = 2.0 - (iy + 0.5) * (4.0 / nGrid);
        cells.push({ gx: ix, gy: iy, score: model.predictScore(x, y) });
      }
    }
    return cells;
  }, [model]);

  const correctCount = CIRCLE_PTS.filter((p) => {
    const pred = model.predictScore(p.x, p.y) >= 0 ? 1 : 0;
    return pred === p.label;
  }).length;

  const toSvgX = (x: number) => ((x + 2) / 4) * 240;
  const toSvgY = (y: number) => ((2 - y) / 4) * 240;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          {(
            [
              ['linear', 'Linear Kernel (x·y)'],
              ['poly', 'Polynomial Kernel (d=2)'],
              ['rbf', 'RBF Kernel (Gaussian)'],
            ] as [KernelType, string][]
          ).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => {
                setKernel(k);
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                kernel === k ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
          Accuracy: {correctCount} / {CIRCLE_PTS.length} (
          {Math.round((correctCount / CIRCLE_PTS.length) * 100)}%)
        </span>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        <svg viewBox="0 0 240 240" className="w-full max-w-[290px] mx-auto rounded-xl border border-slate-200">
          {gridCells.map((c, idx) => (
            <rect
              key={idx}
              x={c.gx * 12}
              y={c.gy * 12}
              width="12.2"
              height="12.2"
              fill={
                c.score >= 0
                  ? 'rgba(225, 29, 72, 0.22)'
                  : 'rgba(37, 99, 235, 0.22)'
              }
            />
          ))}

          {CIRCLE_PTS.map((pt) => {
            const isSV = model.supportVectorIds.includes(pt.id);
            return (
              <g key={pt.id}>
                {isSV && (
                  <circle
                    cx={toSvgX(pt.x)}
                    cy={toSvgY(pt.y)}
                    r="8.5"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r="5"
                  fill={pt.label === 0 ? '#2563eb' : '#e11d48'}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
        </svg>

        <div className="space-y-3 text-xs">
          {kernel === 'rbf' && (
            <label className="block p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-bold mb-1">
                <span>RBF Gamma (γ) — Island Tightness</span>
                <span className="math-formula text-violet-700">γ = {gamma.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={6.0}
                step={0.2}
                value={gamma}
                onChange={(e) => {
                  setGamma(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-violet-600"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>Low γ = Broad Smooth</span>
                <span>High γ = Tight Wiggly Islands</span>
              </div>
            </label>
          )}

          <label className="block p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-bold mb-1">
              <span>Penalty C</span>
              <span className="math-formula text-blue-700">C = {C.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={20}
              step={0.5}
              value={C}
              onChange={(e) => {
                setC(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
          </label>

          <div className="p-3.5 rounded-xl bg-violet-50 border border-violet-200 space-y-1.5 text-slate-700">
            <p className="font-bold text-violet-900">Higher-Dimensional Lift Intuition</p>
            <p>
              {kernel === 'linear'
                ? 'Linear Kernel draws a flat line in 2D—impossible to separate an inner circle from an outer ring!'
                : kernel === 'poly'
                ? 'Polynomial Kernel (degree 2) implicitly adds features like x² and y² (just like lifting by z = x² + y²!), effortlessly separating the ring!'
                : 'RBF Kernel projects into infinite dimensions, wrapping a smooth island boundary around the blue center.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
