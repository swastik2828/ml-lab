import React, { useState } from 'react';
import { mulberry32 } from '../../../math/unsupervised';

interface Props {
  onInteract: () => void;
}

export const BiasVarianceSimulator: React.FC<Props> = ({ onInteract }) => {
  const [complexity, setComplexity] = useState(5);
  const [noise, setNoise] = useState(1.5);

  const bias = Math.max(0.2, (11 - complexity) * 0.65);
  const variance = Math.max(0.2, (complexity ** 1.6) * 0.14 + noise * 0.25);
  const trainErr = Math.max(0.1, bias ** 2 * 0.35 + noise * 0.35);
  const testErr = bias ** 2 + variance + noise;

  // Generate 10 deterministic dart points on dartboard (center 75, 75)
  const rng = mulberry32(complexity * 101 + Math.round(noise * 10));
  const biasOffsetX = complexity <= 3 ? 34 : complexity <= 6 ? 6 : 2;
  const biasOffsetY = complexity <= 3 ? -26 : complexity <= 6 ? -4 : 2;
  const spread = complexity <= 3 ? 7 : complexity <= 6 ? 12 : 34;

  const darts = Array.from({ length: 10 }, () => {
    const angle = rng() * Math.PI * 2;
    const rad = rng() * spread;
    return {
      x: 75 + biasOffsetX + Math.cos(angle) * rad,
      y: 75 + biasOffsetY + Math.sin(angle) * rad,
    };
  });

  // U-shape curve data across complexity 1..10
  const curvePts = Array.from({ length: 10 }, (_, i) => {
    const c = i + 1;
    const b = Math.max(0.2, (11 - c) * 0.65);
    const v = Math.max(0.2, (c ** 1.6) * 0.14 + noise * 0.25);
    return {
      c,
      train: Math.max(0.1, b ** 2 * 0.35 + noise * 0.35),
      test: b ** 2 + v + noise,
    };
  });
  const maxErr = Math.max(15, ...curvePts.map((p) => p.test));

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex justify-between font-bold mb-1">
            <span>Model Complexity (1=Simple, 10=Complex)</span>
            <span className="math-formula text-blue-700">{complexity}</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={complexity}
            onChange={(e) => {
              setComplexity(Number(e.target.value));
              onInteract();
            }}
            className="w-full accent-blue-600"
          />
        </label>

        <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex justify-between font-bold mb-1">
            <span>Dataset Irreducible Noise</span>
            <span className="math-formula text-violet-700">{noise.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={4.0}
            step={0.5}
            value={noise}
            onChange={(e) => {
              setNoise(Number(e.target.value));
              onInteract();
            }}
            className="w-full accent-violet-600"
          />
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-5 items-center">
        {/* Visual Dartboard */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center space-y-2">
          <p className="text-xs font-bold uppercase text-slate-600">
            Dartboard Analogy ({complexity <= 3 ? 'High Bias' : complexity >= 8 ? 'High Variance' : 'Sweet Spot'})
          </p>
          <svg viewBox="0 0 150 150" className="w-44 h-44">
            <circle cx="75" cy="75" r="68" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="75" cy="75" r="46" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.5" />
            <circle cx="75" cy="75" r="24" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1.5" />
            <circle cx="75" cy="75" r="7" fill="#ef4444" />
            {darts.map((d, i) => (
              <circle
                key={i}
                cx={Math.max(8, Math.min(142, d.x))}
                cy={Math.max(8, Math.min(142, d.y))}
                r="3.8"
                fill="#0f172a"
                stroke="#fff"
                strokeWidth="1"
              />
            ))}
          </svg>
          <p className="text-xs text-slate-600 text-center">
            {complexity <= 3
              ? 'Darts cluster tightly together, but far from the bullseye (High Bias / Underfitting).'
              : complexity >= 8
              ? 'Darts scatter wildly everywhere (High Variance / Overfitting).'
              : 'Darts hit near the bullseye with low scatter (Good Fit!).'}
          </p>
        </div>

        {/* Train vs Test U-Curve */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
          <p className="text-xs font-bold uppercase text-slate-600">
            Training Error vs Test Error (Total = Bias² + Variance + Noise)
          </p>
          <svg viewBox="0 0 260 140" className="w-full bg-slate-50 rounded-lg border border-slate-200">
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.2"
              points={curvePts
                .map((p) => `${20 + ((p.c - 1) / 9) * 220},${120 - (p.train / maxErr) * 100}`)
                .join(' ')}
            />
            <polyline
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.5"
              points={curvePts
                .map((p) => `${20 + ((p.c - 1) / 9) * 220},${120 - (p.test / maxErr) * 100}`)
                .join(' ')}
            />
            <line
              x1={20 + ((complexity - 1) / 9) * 220}
              y1="10"
              x2={20 + ((complexity - 1) / 9) * 220}
              y2="122"
              stroke="#0f172a"
              strokeDasharray="3 3"
            />
            <text x="150" y="24" fontSize="9" fill="#e11d48" fontWeight="bold">
              — Test Error (U-shape)
            </text>
            <text x="150" y="36" fontSize="9" fill="#2563eb" fontWeight="bold">
              — Train Error
            </text>
          </svg>

          <div className="grid grid-cols-2 gap-2 text-xs math-formula">
            <div className="p-2 rounded bg-blue-50 text-blue-900">
              Train Error: {trainErr.toFixed(2)}
            </div>
            <div className="p-2 rounded bg-rose-50 text-rose-900 font-bold">
              Test Error: {testErr.toFixed(2)}
            </div>
            <div className="p-2 rounded bg-slate-100 text-slate-800">
              Bias²: {(bias ** 2).toFixed(2)}
            </div>
            <div className="p-2 rounded bg-slate-100 text-slate-800">
              Variance: {variance.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
