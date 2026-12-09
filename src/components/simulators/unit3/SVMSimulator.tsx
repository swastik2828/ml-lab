import React, { useState } from 'react';
import { LabeledPoint2D, trainLinearSVM2D } from '../../../math/classification';
import { RotateCcw } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const DEFAULT_SVM_PTS: LabeledPoint2D[] = [
  { id: '1', x: -2.2, y: -1.4, label: 0 },
  { id: '2', x: -1.6, y: -0.6, label: 0 },
  { id: '3', x: -1.0, y: -1.8, label: 0 },
  { id: '4', x: -0.8, y: 0.4, label: 0 },
  { id: '5', x: 1.0, y: 0.8, label: 1 },
  { id: '6', x: 1.5, y: 1.9, label: 1 },
  { id: '7', x: 2.2, y: 0.5, label: 1 },
  { id: '8', x: 2.0, y: 2.2, label: 1 },
];

export const SVMSimulator: React.FC<Props> = ({ onInteract }) => {
  const [points, setPoints] = useState<LabeledPoint2D[]>(DEFAULT_SVM_PTS);
  const [C, setC] = useState(2.0);
  const [addLabel, setAddLabel] = useState<0 | 1>(0);

  const svm = trainLinearSVM2D(points, C);

  const toSvgX = (x: number) => 150 + x * 42;
  const toSvgY = (y: number) => 120 - y * 36;

  // Solve w1*x + w2*y + b = level for line endpoints x=-3.5..3.5
  const lineCoords = (level: number) => {
    const [w1, w2] = svm.w;
    if (Math.abs(w2) > 1e-4) {
      const y1 = (level - svm.b - w1 * -3.5) / w2;
      const y2 = (level - svm.b - w1 * 3.5) / w2;
      return { x1: toSvgX(-3.5), y1: toSvgY(y1), x2: toSvgX(3.5), y2: toSvgY(y2) };
    }
    const xConst = Math.abs(w1) > 1e-4 ? (level - svm.b) / w1 : 0;
    return { x1: toSvgX(xConst), y1: 10, x2: toSvgX(xConst), y2: 230 };
  };

  const boundary = lineCoords(0);
  const posMargin = lineCoords(1);
  const negMargin = lineCoords(-1);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 300;
    const sy = ((e.clientY - rect.top) / rect.height) * 240;
    const x = Math.max(-3.2, Math.min(3.2, (sx - 150) / 42));
    const y = Math.max(-3.0, Math.min(3.0, (120 - sy) / 36));
    setPoints((prev) => [
      ...prev,
      { id: String(Date.now()), x, y, label: addLabel },
    ]);
    onInteract();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex gap-1.5 font-semibold">
          <button
            onClick={() => setAddLabel(0)}
            className={`px-3 py-1.5 rounded-lg ${
              addLabel === 0 ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
            }`}
          >
            Click Plot: Add Blue (0)
          </button>
          <button
            onClick={() => setAddLabel(1)}
            className={`px-3 py-1.5 rounded-lg ${
              addLabel === 1 ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'
            }`}
          >
            Click Plot: Add Red (1)
          </button>
          <button
            onClick={() => {
              setPoints((prev) => [
                ...prev,
                { id: String(Date.now()), x: 0.4, y: 0.3, label: 0 },
              ]);
              onInteract();
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200"
          >
            + Add Overlapping Blue Dot
          </button>
        </div>

        <button
          onClick={() => {
            setPoints(DEFAULT_SVM_PTS);
            setC(2.0);
            onInteract();
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        <svg
          viewBox="0 0 300 240"
          onClick={handleSvgClick}
          className="w-full bg-slate-50 rounded-xl border border-slate-200 cursor-crosshair"
        >
          <line x1="150" y1="10" x2="150" y2="230" stroke="#e2e8f0" />
          <line x1="10" y1="120" x2="290" y2="120" stroke="#e2e8f0" />

          {/* Margin lines */}
          <line {...posMargin} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.5" />
          <line {...negMargin} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.5" />

          {/* Hyperplane */}
          <line {...boundary} stroke="#0f172a" strokeWidth="2.5" />

          {points.map((pt) => {
            const isSV = svm.supportVectorIds.includes(pt.id);
            return (
              <g key={pt.id}>
                {isSV && (
                  <circle
                    cx={toSvgX(pt.x)}
                    cy={toSvgY(pt.y)}
                    r="9.5"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                  />
                )}
                <circle
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r="5.5"
                  fill={pt.label === 0 ? '#2563eb' : '#e11d48'}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
        </svg>

        <div className="space-y-3 text-xs">
          <label className="block p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-bold mb-1">
              <span>Soft-Margin Penalty C</span>
              <span className="math-formula text-violet-700">C = {C.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={25}
              step={0.3}
              value={C}
              onChange={(e) => {
                setC(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-violet-600"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>Small C = Wide Margin (Tolerant)</span>
              <span>Large C = Narrow Margin (Strict)</span>
            </div>
          </label>

          <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula space-y-1.5">
            <div className="text-[11px] font-sans uppercase text-slate-400">
              Maximum Margin Hyperplane State
            </div>
            <div>w = [{svm.w[0].toFixed(2)}, {svm.w[1].toFixed(2)}], b = {svm.b.toFixed(2)}</div>
            <div className="text-emerald-300 font-bold">
              Margin Road Width (2/||w||) = {svm.marginWidth.toFixed(3)}
            </div>
            <div className="text-amber-300">
              Support Vectors (Yellow Rings): {svm.supportVectorIds.length} points
            </div>
          </div>

          <p className="text-slate-600">
            Yellow-ringed dots are the <strong>Support Vectors</strong> sitting on or inside the margin edges. Add an overlapping blue dot and adjust <strong>C</strong> to watch the road narrow or widen!
          </p>
        </div>
      </div>
    </div>
  );
};
