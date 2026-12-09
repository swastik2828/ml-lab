import React, { useState } from 'react';
import { binaryCrossEntropy, sigmoid } from '../../../math/classification';

interface Props {
  onInteract: () => void;
}

export const LogisticRegressionSimulator: React.FC<Props> = ({ onInteract }) => {
  const [w, setW] = useState(1.5);
  const [b, setB] = useState(-3.0);
  const [xInput, setXInput] = useState(2.5);
  const [threshold, setThreshold] = useState(0.5);
  const [trueY, setTrueY] = useState<0 | 1>(1);

  const z = w * xInput + b;
  const prob = sigmoid(z);
  const predClass = prob >= threshold ? 1 : 0;
  const logLoss = binaryCrossEntropy(trueY, prob);
  const logOdds = Math.log(prob / Math.max(1e-9, 1 - prob));

  const toSvgX = (x: number) => 25 + (x / 6) * 260;
  const toSvgY = (p: number) => 155 - p * 130;

  const curvePts: string[] = [];
  for (let x = 0; x <= 6; x += 0.1) {
    const p = sigmoid(w * x + b);
    curvePts.push(`${toSvgX(x).toFixed(1)},${toSvgY(p).toFixed(1)}`);
  }

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4 items-center">
        <svg viewBox="0 0 310 180" className="w-full bg-slate-50 rounded-xl border border-slate-200">
          <line x1="25" y1="155" x2="290" y2="155" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="25" y1="20" x2="25" y2="155" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Threshold dashed line */}
          <line
            x1="25"
            y1={toSvgY(threshold)}
            x2="290"
            y2={toSvgY(threshold)}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />
          <text x="235" y={toSvgY(threshold) - 4} fontSize="8.5" fill="#b45309" fontWeight="bold">
            Thresh={threshold.toFixed(2)}
          </text>

          {/* Sigmoid curve */}
          <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={curvePts.join(' ')} />

          {/* Current input point */}
          <circle cx={toSvgX(xInput)} cy={toSvgY(prob)} r="6" fill={predClass === 1 ? '#e11d48' : '#059669'} stroke="#fff" strokeWidth="2" />
          <text x="12" y="28" fontSize="8.5" fill="#64748b">p=1.0</text>
          <text x="12" y="155" fontSize="8.5" fill="#64748b">p=0.0</text>
          <text x="125" y="172" fontSize="9" fill="#64748b">Input Feature x →</text>
        </svg>

        <div className="space-y-2.5 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-900 text-cyan-300 math-formula space-y-1">
            <div>Linear score z = {w.toFixed(1)}({xInput.toFixed(1)}) + ({b.toFixed(1)}) = {z.toFixed(2)}</div>
            <div className="text-white font-bold text-sm">
              Probability p = σ(z) = {(prob * 100).toFixed(1)}%
            </div>
            <div>Log-Odds ln(p/(1−p)) = {logOdds.toFixed(2)}</div>
            <div className={predClass === 1 ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
              Decision (p ≥ {threshold.toFixed(2)}): Class {predClass} ({predClass === 1 ? 'Spam / Positive' : 'Safe / Negative'})
            </div>
            <div className="text-amber-300">
              Binary Cross-Entropy (if true y={trueY}): {logLoss.toFixed(3)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-semibold">
                <span>Weight w</span>
                <span className="math-formula">{w.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={4}
                step={0.1}
                value={w}
                onChange={(e) => {
                  setW(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-blue-600"
              />
            </label>
            <label className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-semibold">
                <span>Bias b</span>
                <span className="math-formula">{b.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-6}
                max={2}
                step={0.2}
                value={b}
                onChange={(e) => {
                  setB(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-violet-600"
              />
            </label>
            <label className="p-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-semibold">
                <span>Input x</span>
                <span className="math-formula">{xInput.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.1}
                value={xInput}
                onChange={(e) => {
                  setXInput(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-cyan-600"
              />
            </label>
            <label className="p-2 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex justify-between font-semibold text-amber-900">
                <span>Threshold</span>
                <span className="math-formula">{threshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.05}
                value={threshold}
                onChange={(e) => {
                  setThreshold(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-amber-600"
              />
            </label>
          </div>

          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <span className="font-semibold">True Label y for Log-Loss:</span>
            <div className="flex gap-1.5">
              {([0, 1] as const).map((y) => (
                <button
                  key={y}
                  onClick={() => {
                    setTrueY(y);
                    onInteract();
                  }}
                  className={`px-3 py-1 rounded font-bold ${
                    trueY === y ? 'bg-slate-900 text-white' : 'bg-white border border-slate-300'
                  }`}
                >
                  y = {y}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
