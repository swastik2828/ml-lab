import React, { useMemo, useState } from 'react';
import { fitRegularizedLinearWeights } from '../../../math/regressionAndLda';
import { mean, std } from '../../../math/statsAndLinearAlgebra';

interface Props {
  onInteract: () => void;
}

const FEATURES = ['Area (sqft)', 'Bedrooms', 'House Age', 'Owner Lucky #', 'Paint Shade'];
const X_DATA = [
  [1.0, 2, 15, 7, 1],
  [1.5, 3, 12, 3, 4],
  [2.0, 3, 8, 9, 2],
  [2.5, 4, 5, 2, 5],
  [3.0, 4, 2, 8, 3],
  [3.5, 5, 1, 1, 2],
  [1.8, 2, 10, 5, 4],
  [2.8, 4, 4, 6, 1],
];
const Y_DATA = X_DATA.map(
  (r, i) => 40 * r[0] + 8 * r[1] - 1.2 * r[2] + (i % 2 === 0 ? 1.5 : -1.5)
);

function pearsonCorr(x: number[], y: number[]): number {
  const mx = mean(x);
  const my = mean(y);
  const sx = std(x);
  const sy = std(y);
  if (sx < 1e-9 || sy < 1e-9) return 0;
  const cov = x.reduce((acc, xi, i) => acc + (xi - mx) * (y[i] - my), 0) / x.length;
  return cov / (sx * sy);
}

export const FeatureSelectionSimulator: React.FC<Props> = ({ onInteract }) => {
  const [family, setFamily] = useState<'filter' | 'wrapper' | 'embedded'>('filter');
  const [selectedMask, setSelectedMask] = useState<boolean[]>([true, true, true, false, false]);

  const filterScores = useMemo(
    () =>
      FEATURES.map((name, j) => ({
        name,
        score: Math.abs(pearsonCorr(X_DATA.map((r) => r[j]), Y_DATA)),
      })),
    []
  );

  const lassoWeights = useMemo(
    () => fitRegularizedLinearWeights(X_DATA, Y_DATA, 'lasso', 1.2).weights,
    []
  );

  // Wrapper: evaluate R2 of currently selected subset
  const subsetR2 = useMemo(() => {
    const activeCols = selectedMask
      .map((on, idx) => (on ? idx : -1))
      .filter((i) => i >= 0);
    if (activeCols.length === 0) return 0;
    const subX = X_DATA.map((row) => activeCols.map((c) => row[c]));
    const fit = fitRegularizedLinearWeights(subX, Y_DATA, 'ridge', 0.01);
    const yMean = mean(Y_DATA);
    const ssTot = Y_DATA.reduce((a, y) => a + (y - yMean) ** 2, 0);
    const ssRes = fit.mse * Y_DATA.length;
    const r2 = Math.max(0, 1 - ssRes / ssTot);
    const adjR2 =
      Y_DATA.length - activeCols.length - 1 > 0
        ? 1 - ((1 - r2) * (Y_DATA.length - 1)) / (Y_DATA.length - activeCols.length - 1)
        : r2;
    return adjR2;
  }, [selectedMask]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap rounded-xl bg-slate-100 p-1 text-xs font-semibold">
        {(
          [
            ['filter', 'Filter (Correlation Before Training)'],
            ['wrapper', 'Wrapper (Test Subsets via Model)'],
            ['embedded', 'Embedded (Lasso During Training)'],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            onClick={() => {
              setFamily(k);
              onInteract();
            }}
            className={`flex-1 px-3 py-2 rounded-lg ${
              family === k ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {family === 'filter' && (
        <div className="space-y-2.5 text-xs">
          <p className="text-slate-600">
            <strong>Filter Method:</strong> Instantly scores each feature independently with |Pearson r| before training any ML model.
          </p>
          {filterScores.map((f) => (
            <div key={f.name} className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{f.name}</span>
                <span className="math-formula text-blue-700">|r| = {f.score.toFixed(3)}</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full ${f.score > 0.5 ? 'bg-emerald-500' : 'bg-amber-400'}`}
                  style={{ width: `${Math.min(100, f.score * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {family === 'wrapper' && (
        <div className="space-y-3 text-xs">
          <p className="text-slate-600">
            <strong>Wrapper Method (Interactive Subset Tester):</strong> Toggle columns on/off to retrain the model and check Adjusted R². Notice adding Lucky # or Paint Shade actually drops Adjusted R²!
          </p>
          <div className="flex flex-wrap gap-2">
            {FEATURES.map((name, idx) => (
              <button
                key={name}
                onClick={() => {
                  setSelectedMask((prev) =>
                    prev.map((v, i) => (i === idx ? !v : v))
                  );
                  onInteract();
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold border ${
                  selectedMask[idx]
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white border-slate-300 text-slate-600'
                }`}
              >
                {selectedMask[idx] ? '✓ ' : '+ '}
                {name}
              </button>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula flex items-center justify-between">
            <span>Selected Features: {selectedMask.filter(Boolean).length} / 5</span>
            <span className="text-base font-bold text-emerald-300">
              Adjusted R² = {subsetR2.toFixed(4)}
            </span>
          </div>
        </div>
      )}

      {family === 'embedded' && (
        <div className="space-y-2.5 text-xs">
          <p className="text-slate-600">
            <strong>Embedded Method (Lasso L1):</strong> Automatically zeros out useless columns <em>while</em> training the regression weights!
          </p>
          {FEATURES.map((name, idx) => {
            const w = lassoWeights[idx] ?? 0;
            const dropped = Math.abs(w) < 1e-3;
            return (
              <div
                key={name}
                className={`p-3 rounded-xl border flex justify-between items-center ${
                  dropped
                    ? 'bg-slate-50 border-slate-200 text-slate-400'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-950 font-semibold'
                }`}
              >
                <span>{name}</span>
                <span className="math-formula">
                  w = {w.toFixed(2)} {dropped ? '→ DROPPED BY LASSO' : '→ KEPT'}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-900">
        <strong>Feature Selection vs PCA: </strong>
        All 3 methods above keep original columns intact (e.g., "Area (sqft)"). PCA instead transforms columns into weighted combinations like 0.65·Area + 0.65·Bedrooms − 0.39·Age.
      </div>
    </div>
  );
};
