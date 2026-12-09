import React, { useState } from 'react';
import { computeRegressionMetrics } from '../../../math/regressionAndLda';
import { Plus, RotateCcw } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const DEFAULT_ROWS = [
  { actual: 50, pred: 52 },
  { actual: 60, pred: 58 },
  { actual: 70, pred: 73 },
  { actual: 80, pred: 78 },
  { actual: 90, pred: 88 },
];

export const RegressionMetricsSimulator: React.FC<Props> = ({ onInteract }) => {
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [numFeatures, setNumFeatures] = useState(1);

  const metrics = computeRegressionMetrics(
    rows.map((r) => r.actual),
    rows.map((r) => r.pred),
    numFeatures
  );

  const updateRow = (idx: number, field: 'actual' | 'pred', val: number) => {
    setRows((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r))
    );
    onInteract();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => {
              setRows((prev) => [...prev, { actual: 100, pred: 60 }]);
              onInteract();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Big Outlier Miss (Actual 100, Pred 60)
          </button>
          <button
            onClick={() => {
              setRows(DEFAULT_ROWS);
              setNumFeatures(1);
              onInteract();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
          <span>Features (p) for Adj R²: {numFeatures}</span>
          <input
            type="range"
            min={1}
            max={Math.max(1, rows.length - 2)}
            value={numFeatures}
            onChange={(e) => {
              setNumFeatures(Number(e.target.value));
              onInteract();
            }}
            className="w-24 accent-violet-600"
          />
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-start">
        <div className="overflow-x-auto bg-slate-50 rounded-xl border border-slate-200 p-3">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="text-slate-500 border-b border-slate-200">
                <th className="py-1.5">#</th>
                <th className="py-1.5">Actual (yᵢ)</th>
                <th className="py-1.5">Predicted (ŷᵢ)</th>
                <th className="py-1.5">Error |eᵢ|</th>
                <th className="py-1.5">Squared eᵢ²</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 math-formula">
              {rows.map((r, i) => {
                const err = r.actual - r.pred;
                return (
                  <tr key={i}>
                    <td className="py-1.5 font-sans text-slate-500">{i + 1}</td>
                    <td className="py-1.5">
                      <input
                        type="number"
                        value={r.actual}
                        onChange={(e) => updateRow(i, 'actual', Number(e.target.value))}
                        className="w-16 px-1.5 py-1 rounded border border-slate-300 bg-white"
                      />
                    </td>
                    <td className="py-1.5">
                      <input
                        type="number"
                        value={r.pred}
                        onChange={(e) => updateRow(i, 'pred', Number(e.target.value))}
                        className="w-16 px-1.5 py-1 rounded border border-slate-300 bg-white"
                      />
                    </td>
                    <td className="py-1.5 text-blue-700">{Math.abs(err).toFixed(1)}</td>
                    <td className="py-1.5 text-rose-700 font-bold">{(err * err).toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <p className="font-bold text-blue-900">MAE</p>
            <p className="text-xl font-bold math-formula text-blue-700">{metrics.mae.toFixed(2)}</p>
            <p className="text-[11px] text-slate-600">Robust to outliers</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
            <p className="font-bold text-rose-900">RMSE (√MSE)</p>
            <p className="text-xl font-bold math-formula text-rose-700">{metrics.rmse.toFixed(2)}</p>
            <p className="text-[11px] text-slate-600">Punishes big blunders</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <p className="font-bold text-amber-900">MSE (Squared)</p>
            <p className="text-xl font-bold math-formula text-amber-700">{metrics.mse.toFixed(2)}</p>
            <p className="text-[11px] text-slate-600">Units are squared</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="font-bold text-emerald-900">R² / Adjusted R²</p>
            <p className="text-lg font-bold math-formula text-emerald-700">
              {metrics.r2.toFixed(3)} /{' '}
              {metrics.adjustedR2 !== null ? metrics.adjustedR2.toFixed(3) : 'N/A'}
            </p>
            <p className="text-[11px] text-slate-600">Adj R² penalizes extra p</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
        Notice how adding a single big error (40 miss → 1,600 squared!) makes <strong>RMSE ({metrics.rmse.toFixed(2)})</strong> jump way above <strong>MAE ({metrics.mae.toFixed(2)})</strong>!
      </p>
    </div>
  );
};
