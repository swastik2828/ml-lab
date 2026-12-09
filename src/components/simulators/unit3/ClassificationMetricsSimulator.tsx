import React, { useState } from 'react';
import {
  computeClassificationMetrics,
  computeROCAndAUC,
} from '../../../math/classification';

interface Props {
  onInteract: () => void;
}

// Deterministic probabilistic scores for 16 patients (5 sick=1, 11 healthy=0)
const PATIENT_PROBS: { prob: number; actual: 0 | 1 }[] = [
  { prob: 0.94, actual: 1 },
  { prob: 0.86, actual: 1 },
  { prob: 0.72, actual: 1 },
  { prob: 0.64, actual: 0 },
  { prob: 0.58, actual: 1 },
  { prob: 0.48, actual: 0 },
  { prob: 0.41, actual: 1 },
  { prob: 0.35, actual: 0 },
  { prob: 0.28, actual: 0 },
  { prob: 0.22, actual: 0 },
  { prob: 0.19, actual: 0 },
  { prob: 0.15, actual: 0 },
  { prob: 0.12, actual: 0 },
  { prob: 0.09, actual: 0 },
  { prob: 0.05, actual: 0 },
  { prob: 0.02, actual: 0 },
];

export const ClassificationMetricsSimulator: React.FC<Props> = ({ onInteract }) => {
  const [tp, setTp] = useState(40);
  const [fp, setFp] = useState(10);
  const [fn, setFn] = useState(5);
  const [tn, setTn] = useState(145);

  const [threshold, setThreshold] = useState(0.5);

  const cm = computeClassificationMetrics(tp, fp, fn, tn);
  const roc = computeROCAndAUC(PATIENT_PROBS);

  // Compute TPR/FPR at current threshold
  let tTp = 0,
    tFp = 0,
    tFn = 0,
    tTn = 0;
  for (const s of PATIENT_PROBS) {
    const pred = s.prob >= threshold ? 1 : 0;
    if (pred === 1 && s.actual === 1) tTp++;
    else if (pred === 1 && s.actual === 0) tFp++;
    else if (pred === 0 && s.actual === 1) tFn++;
    else tTn++;
  }
  const threshTpr = tTp / (tTp + tFn);
  const threshFpr = tFp / (tFp + tTn);

  return (
    <div className="space-y-6">
      {/* 1. Interactive Confusion Matrix */}
      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              1. Interactive Confusion Matrix &amp; Imbalanced Accuracy Trap
            </h4>
            <p className="text-xs text-slate-500">
              Click the "1% Rare Disease Trap" preset to see why 99% Accuracy can still catch 0 sick patients!
            </p>
          </div>
          <div className="flex gap-2 text-xs font-semibold">
            <button
              onClick={() => {
                setTp(0);
                setFp(0);
                setFn(10);
                setTn(990);
                onInteract();
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700"
            >
              1% Rare Disease Accuracy Trap
            </button>
            <button
              onClick={() => {
                setTp(40);
                setFp(10);
                setFn(5);
                setTn(145);
                onInteract();
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              Reset Balanced
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 items-center">
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
              <div className="flex justify-between font-bold text-emerald-900">
                <span>True Positive (TP)</span>
                <span className="math-formula">{tp}</span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                value={tp}
                onChange={(e) => {
                  setTp(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-emerald-600 mt-1"
              />
            </label>
            <label className="p-3 rounded-xl bg-rose-50 border border-rose-300">
              <div className="flex justify-between font-bold text-rose-900">
                <span>False Negative (FN — Type II)</span>
                <span className="math-formula">{fn}</span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                value={fn}
                onChange={(e) => {
                  setFn(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-rose-600 mt-1"
              />
            </label>
            <label className="p-3 rounded-xl bg-amber-50 border border-amber-300">
              <div className="flex justify-between font-bold text-amber-900">
                <span>False Positive (FP — Type I)</span>
                <span className="math-formula">{fp}</span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                value={fp}
                onChange={(e) => {
                  setFp(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-amber-600 mt-1"
              />
            </label>
            <label className="p-3 rounded-xl bg-blue-50 border border-blue-300">
              <div className="flex justify-between font-bold text-blue-900">
                <span>True Negative (TN)</span>
                <span className="math-formula">{tn}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={5}
                value={tn}
                onChange={(e) => {
                  setTn(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-blue-600 mt-1"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-900 text-white">
              <p className="text-slate-400">Accuracy</p>
              <p className="text-xl font-bold math-formula text-cyan-300">
                {(cm.accuracy * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 text-white">
              <p className="text-slate-400">F1-Score (Harmonic)</p>
              <p className="text-xl font-bold math-formula text-violet-300">
                {(cm.f1 * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-slate-500 font-semibold">Precision TP/(TP+FP)</p>
              <p className="text-lg font-bold math-formula text-blue-700">
                {(cm.precision * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-slate-500 font-semibold">Recall / TPR TP/(TP+FN)</p>
              <p className="text-lg font-bold math-formula text-emerald-700">
                {(cm.recall * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Threshold & ROC Curve */}
      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900">
            2. Probability Threshold &amp; ROC / AUC Visualizer
          </h4>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-50 text-violet-800 border border-violet-200 math-formula">
            AUC = {roc.auc.toFixed(3)} (1.0 = Perfect, 0.5 = Coin Flip)
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4 items-center">
          <svg viewBox="0 0 220 180" className="w-full max-w-[260px] mx-auto bg-slate-50 rounded-xl border border-slate-200">
            <line x1="25" y1="155" x2="195" y2="155" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="25" y1="15" x2="25" y2="155" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Random diagonal */}
            <line x1="25" y1="155" x2="195" y2="15" stroke="#94a3b8" strokeDasharray="4 4" />
            {/* ROC curve */}
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              points={roc.curve
                .map((p) => `${25 + p.fpr * 170},${155 - p.tpr * 140}`)
                .join(' ')}
            />
            {/* Current threshold operating dot */}
            <circle
              cx={25 + threshFpr * 170}
              cy={155 - threshTpr * 140}
              r="5.5"
              fill="#e11d48"
              stroke="#fff"
              strokeWidth="1.5"
            />
            <text x="65" y="172" fontSize="9" fill="#64748b">
              False Positive Rate (FPR) →
            </text>
            <text x="5" y="12" fontSize="9" fill="#64748b">
              TPR
            </text>
          </svg>

          <div className="space-y-3 text-xs">
            <label className="block p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-bold mb-1">
                <span>Move Decision Threshold</span>
                <span className="math-formula text-rose-700">{threshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={threshold}
                onChange={(e) => {
                  setThreshold(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-rose-600"
              />
            </label>
            <div className="p-3 rounded-xl bg-slate-900 text-cyan-300 math-formula space-y-1">
              <div>At Threshold = {threshold.toFixed(2)}:</div>
              <div>True Positive Rate (Recall) = {(threshTpr * 100).toFixed(0)}%</div>
              <div>False Positive Rate = {(threshFpr * 100).toFixed(0)}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
