import React, { useState } from 'react';
import { fitRegularizedLinearWeights } from '../../../math/regressionAndLda';

interface Props {
  onInteract: () => void;
}

// Deterministic dataset: y = 3.0*Area + 1.5*Rooms + 0*LuckyNumber + 0*HouseColor
const X_REG = [
  [1, 2, 0.2, -0.4],
  [2, 3, -0.5, 0.3],
  [3, 3, 0.4, -0.1],
  [4, 4, -0.2, 0.5],
  [5, 5, 0.1, -0.3],
  [6, 5, -0.3, 0.2],
  [7, 6, 0.3, 0.1],
  [8, 7, -0.1, -0.2],
];
const Y_REG = X_REG.map(
  (r, idx) => 3.0 * r[0] + 1.5 * r[1] + (idx % 2 === 0 ? 0.3 : -0.3)
);
const FEATURE_NAMES = [
  'Area (Strong True)',
  'Rooms (Useful True)',
  'Lucky # (Pure Noise)',
  'Door Color (Pure Noise)',
];

export const RegularizationSimulator: React.FC<Props> = ({ onInteract }) => {
  const [mode, setMode] = useState<'ridge' | 'lasso' | 'elastic'>('lasso');
  const [lambda, setLambda] = useState(0.6);

  const res = fitRegularizedLinearWeights(X_REG, Y_REG, mode, lambda, 0.6);
  const unreg = fitRegularizedLinearWeights(X_REG, Y_REG, 'ridge', 0);

  const maxAbsW = Math.max(1, ...unreg.weights.map(Math.abs), ...res.weights.map(Math.abs));
  const zeroedCount = res.weights.filter((w) => Math.abs(w) < 1e-4).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          {(
            [
              ['ridge', 'Ridge (L2: λΣβ²)'],
              ['lasso', 'Lasso (L1: λΣ|β|)'],
              ['elastic', 'Elastic Net (L1 + L2)'],
            ] as const
          ).map(([m, lbl]) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                mode === m ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          Features Eliminated (= 0.00): {zeroedCount} / 4
        </span>
      </div>

      <label className="block p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div className="flex justify-between font-bold mb-1">
          <span>Regularization Strength λ (Complexity Tax)</span>
          <span className="math-formula text-violet-700">λ = {lambda.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={4}
          step={0.1}
          value={lambda}
          onChange={(e) => {
            setLambda(Number(e.target.value));
            onInteract();
          }}
          className="w-full accent-violet-600"
        />
        <div className="flex justify-between text-[11px] text-slate-500 mt-1">
          <span>λ = 0 (Ordinary Regression)</span>
          <span>Moderate λ</span>
          <span>Huge λ (Risks Underfitting!)</span>
        </div>
      </label>

      {/* Weight Comparison Bars */}
      <div className="space-y-3">
        {FEATURE_NAMES.map((name, i) => {
          const w = res.weights[i] ?? 0;
          const isZero = Math.abs(w) < 1e-4;
          const pct = Math.min(100, (Math.abs(w) / maxAbsW) * 100);
          return (
            <div key={name} className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">{name}</span>
                <div className="flex items-center gap-2 math-formula">
                  <span className="text-slate-400">
                    Unreg: {(unreg.weights[i] ?? 0).toFixed(2)}
                  </span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded ${
                      isZero
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-blue-50 text-blue-800'
                    }`}
                  >
                    β{i + 1} = {w.toFixed(3)} {isZero ? '(DROPPED!)' : ''}
                  </span>
                </div>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    i < 2 ? 'bg-blue-600' : 'bg-amber-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
        {lambda === 0
          ? 'At λ = 0, no complexity tax is charged—even noisy columns keep small non-zero weights.'
          : mode === 'ridge'
          ? 'Ridge (L2) shrinks all weights smoothly toward 0, never forcing them to exact 0 (all 4 features stay).'
          : mode === 'lasso'
          ? 'Lasso (L1) snaps useless noise weights to EXACT 0.000 — performing automatic feature selection!'
          : 'Elastic Net blends L1 sparsity with L2 stability.'}
      </p>
    </div>
  );
};
