import React, { useState } from 'react';
import {
  detectOutliersIQR,
  detectOutliersZScore,
  minMaxNormalize,
  standardize,
} from '../../../math/statsAndLinearAlgebra';
import { AlertCircle, Plus, RotateCcw } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const DEFAULT_PEOPLE = [
  { name: 'Person A', age: 25, salary: 300000 },
  { name: 'Person B', age: 30, salary: 500000 },
  { name: 'Person C', age: 45, salary: 900000 },
  { name: 'Person D', age: 60, salary: 2500000 },
];

export const DataPrepSimulator: React.FC<Props> = ({ onInteract }) => {
  const [scalingMode, setScalingMode] = useState<'raw' | 'minmax' | 'zscore'>('raw');
  const [salaryD, setSalaryD] = useState(2500000);

  // Outlier Playground state
  const [values, setValues] = useState<number[]>([22, 24, 26, 28, 30, 31, 33, 35, 38]);
  const [outlierMethod, setOutlierMethod] = useState<'iqr' | 'zscore'>('iqr');
  const [newVal, setNewVal] = useState(85);
  const [keepGenuine, setKeepGenuine] = useState(true);

  const people = DEFAULT_PEOPLE.map((p, i) =>
    i === 3 ? { ...p, salary: salaryD } : p
  );
  const ages = people.map((p) => p.age);
  const salaries = people.map((p) => p.salary);

  const ageMM = minMaxNormalize(ages).scaled;
  const salMM = minMaxNormalize(salaries).scaled;
  const ageZ = standardize(ages).scaled;
  const salZ = standardize(salaries).scaled;

  // Distance between Person A and Person B vs Person A and Person C
  const getCoords = (idx: number) => {
    if (scalingMode === 'minmax') return [ageMM[idx], salMM[idx]];
    if (scalingMode === 'zscore') return [ageZ[idx], salZ[idx]];
    return [ages[idx], salaries[idx]];
  };
  const [ax, ay] = getCoords(0);
  const [bx, by] = getCoords(1);
  const ageDiff = Math.abs(bx - ax);
  const salDiff = Math.abs(by - ay);
  const ratio = ageDiff > 1e-6 ? salDiff / ageDiff : 0;

  // Outlier computation
  const iqrRes = detectOutliersIQR(values);
  const zRes = detectOutliersZScore(values, 2.0); // 2.0 or 3.0 note
  const zResStrict = detectOutliersZScore(values, 3.0);
  const activeOutliers =
    outlierMethod === 'iqr' ? iqrRes.outlierIndices : zResStrict.outlierIndices;

  const minPlot = Math.min(0, ...values);
  const maxPlot = Math.max(100, ...values) + 10;
  const toPct = (v: number) => ((v - minPlot) / Math.max(1, maxPlot - minPlot)) * 100;

  return (
    <div className="space-y-6">
      {/* 1. Normalization Playground */}
      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              1. Feature Scaling Playground (Age vs Annual Salary)
            </h4>
            <p className="text-xs text-slate-500">
              Switch scaling modes to see why raw Salary bullies Age by thousands of times in distance formulas.
            </p>
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            {(['raw', 'minmax', 'zscore'] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setScalingMode(m);
                  onInteract();
                }}
                className={`px-3 py-1.5 rounded-lg ${
                  scalingMode === m
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                {m === 'raw' ? 'Raw Unscaled' : m === 'minmax' ? 'Min-Max [0, 1]' : 'Z-Score (μ=0, σ=1)'}
              </button>
            ))}
          </div>
        </div>

        <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
          <div className="flex justify-between font-semibold mb-1">
            <span>Adjust Person D’s Salary (Test Outlier Effect on Min-Max vs Z-Score)</span>
            <span className="math-formula text-blue-700">₹{salaryD.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={1000000}
            max={10000000}
            step={250000}
            value={salaryD}
            onChange={(e) => {
              setSalaryD(Number(e.target.value));
              onInteract();
            }}
            className="w-full accent-blue-600"
          />
        </label>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Sample</th>
                <th className="py-2 px-3">Age ({scalingMode})</th>
                <th className="py-2 px-3">Salary ({scalingMode})</th>
                <th className="py-2 pl-3">Visual Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 math-formula">
              {people.map((p, idx) => {
                const [cx, cy] = getCoords(idx);
                return (
                  <tr key={p.name}>
                    <td className="py-2 pr-3 font-sans font-semibold text-slate-800">
                      {p.name}
                    </td>
                    <td className="py-2 px-3 text-blue-700">
                      {scalingMode === 'raw' ? p.age : cx.toFixed(3)}
                    </td>
                    <td className="py-2 px-3 text-violet-700">
                      {scalingMode === 'raw' ? p.salary.toLocaleString() : cy.toFixed(3)}
                    </td>
                    <td className="py-2 pl-3 font-sans text-xs text-slate-600">
                      {scalingMode === 'minmax' && idx < 3 && salaryD > 5000000
                        ? 'Squeezed near 0 by huge Person D!'
                        : scalingMode === 'raw'
                        ? 'Salary completely dwarfs Age'
                        : 'Balanced scale'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>Distance Bias Check (Person A vs Person B): </strong>
          Age gap = <span className="math-formula font-bold">{ageDiff.toFixed(3)}</span>, Salary gap ={' '}
          <span className="math-formula font-bold">{salDiff.toFixed(3)}</span>.{' '}
          {scalingMode === 'raw'
            ? `Salary dominates Age by ${Math.round(ratio).toLocaleString()}× in raw Euclidean distance!`
            : `Both features now contribute on the same comparable scale (ratio ≈ ${ratio.toFixed(1)}×).`}
        </div>
      </div>

      {/* 2. Outlier Detection Playground */}
      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              2. Outlier Detection Playground (IQR vs Z-Score)
            </h4>
            <p className="text-xs text-slate-500">
              Add extreme values (e.g., typo Age = 250 or rare transaction) and compare detection fences.
            </p>
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              onClick={() => {
                setOutlierMethod('iqr');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                outlierMethod === 'iqr' ? 'bg-violet-600 text-white' : 'text-slate-600'
              }`}
            >
              IQR Method (1.5×IQR)
            </button>
            <button
              onClick={() => {
                setOutlierMethod('zscore');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                outlierMethod === 'zscore' ? 'bg-violet-600 text-white' : 'text-slate-600'
              }`}
            >
              Z-Score (|z| &gt; 3)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="number"
            value={newVal}
            onChange={(e) => setNewVal(Number(e.target.value))}
            className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 math-formula"
          />
          <button
            onClick={() => {
              setValues((prev) => [...prev, newVal]);
              onInteract();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Point
          </button>
          <button
            onClick={() => {
              setValues((prev) => [...prev, 250]);
              onInteract();
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold hover:bg-rose-100"
          >
            + Add Typo (250)
          </button>
          <button
            onClick={() => {
              setValues([22, 24, 26, 28, 30, 31, 33, 35, 38]);
              onInteract();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        {/* 1D Number Line + IQR / Z fences */}
        <div className="relative h-24 bg-slate-50 rounded-xl border border-slate-200 px-4 flex items-center">
          <div className="relative w-full h-1 bg-slate-300 rounded">
            {outlierMethod === 'iqr' && (
              <div
                className="absolute -top-3 h-7 bg-emerald-200/60 border-x-2 border-emerald-600"
                style={{
                  left: `${Math.max(0, toPct(iqrRes.lowerBound))}%`,
                  width: `${Math.max(
                    2,
                    Math.min(100, toPct(iqrRes.upperBound)) -
                      Math.max(0, toPct(iqrRes.lowerBound))
                  )}%`,
                }}
                title="Safe IQR Fence"
              />
            )}
            {values.map((v, idx) => {
              const isOut = activeOutliers.includes(idx);
              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (values.length > 4) {
                      setValues((prev) => prev.filter((_, i) => i !== idx));
                      onInteract();
                    }
                  }}
                  title={`Value ${v} (click to remove)`}
                  style={{ left: `${toPct(v)}%` }}
                  className={`absolute -top-2 -translate-x-1/2 h-5 w-5 rounded-full border-2 text-[10px] font-bold flex items-center justify-center transition-transform hover:scale-125 ${
                    isOut
                      ? 'bg-rose-600 border-white text-white shadow'
                      : 'bg-blue-600 border-white text-white'
                  }`}
                >
                  ×
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 math-formula space-y-1">
            {outlierMethod === 'iqr' ? (
              <>
                <div>Q1 = {iqrRes.q1.toFixed(1)}, Q3 = {iqrRes.q3.toFixed(1)}, IQR = {iqrRes.iqr.toFixed(1)}</div>
                <div>Safe Fence: [{iqrRes.lowerBound.toFixed(1)}, {iqrRes.upperBound.toFixed(1)}]</div>
              </>
            ) : (
              <>
                <div>Mean μ = {zRes.mean.toFixed(1)}, Std σ = {zRes.std.toFixed(1)}</div>
                <div>Max |z| = {Math.max(...zRes.zScores.map(Math.abs)).toFixed(2)} (threshold |z| &gt; 3.0)</div>
              </>
            )}
            <div className="font-sans font-bold text-rose-700">
              Flagged Outliers ({activeOutliers.length}):{' '}
              {activeOutliers.length > 0
                ? activeOutliers.map((i) => values[i]).join(', ')
                : 'None'}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-violet-50 border border-violet-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-violet-900 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> What Should You Do?
              </span>
              <button
                onClick={() => {
                  setKeepGenuine((k) => !k);
                  onInteract();
                }}
                className="px-2 py-0.5 rounded bg-white border border-violet-300 text-[11px] font-semibold text-violet-800"
              >
                Scenario: {keepGenuine ? 'Fraud Event' : 'Typo Error'}
              </button>
            </div>
            <p className="text-slate-700">
              {keepGenuine
                ? 'If this spike is a genuine rare event (like credit-card fraud), KEEP it—deleting it hides the exact thing you want to detect!'
                : 'If this spike is a data-entry typo (like Age = 250), FIX or REMOVE it so it does not distort averages and Min-Max scaling.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
