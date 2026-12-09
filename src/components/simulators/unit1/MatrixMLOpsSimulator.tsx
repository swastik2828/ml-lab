import React, { useState } from 'react';
import {
  covarianceMatrix,
  normalEquationWeights,
} from '../../../math/statsAndLinearAlgebra';

interface Props {
  onInteract: () => void;
}

export const MatrixMLOpsSimulator: React.FC<Props> = ({ onInteract }) => {
  const [tab, setTab] = useState<'matmul' | 'cov' | 'normal'>('matmul');
  const [w1, setW1] = useState(50);
  const [w2, setW2] = useState(15);
  const [bias, setBias] = useState(20);
  const [corrSign, setCorrSign] = useState<'pos' | 'neg' | 'zero'>('pos');

  const houses = [
    { name: 'House 1', area: 1.2, beds: 2 },
    { name: 'House 2', area: 2.0, beds: 3 },
    { name: 'House 3', area: 3.1, beds: 4 },
  ];

  const covDatasets: Record<'pos' | 'neg' | 'zero', number[][]> = {
    pos: [
      [1, 2],
      [2, 4],
      [3, 6],
      [4, 8],
    ],
    neg: [
      [1, 8],
      [2, 6],
      [3, 4],
      [4, 2],
    ],
    zero: [
      [1, 5],
      [2, 2],
      [3, 8],
      [4, 5],
    ],
  };

  const cov = covarianceMatrix(covDatasets[corrSign], true);

  // Normal equation example: y = 2 + 3x
  const [y3, setY3] = useState(11);
  const Xnorm = [
    [1, 1],
    [1, 2],
    [1, 3],
  ];
  const yNorm = [5, 8, y3];
  const wSolved = normalEquationWeights(Xnorm, yNorm);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {[
          ['matmul', '1. Batch Multiply (ŷ = Xw + b)'],
          ['cov', '2. Covariance Matrix'],
          ['normal', '3. Normal Equation (XᵀX)⁻¹Xᵀy'],
        ].map(([k, lbl]) => (
          <button
            key={k}
            onClick={() => {
              setTab(k as 'matmul' | 'cov' | 'normal');
              onInteract();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
              tab === k
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {tab === 'matmul' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-semibold mb-1">
                <span>w₁ (per 1k sqft)</span>
                <span className="math-formula text-blue-700">{w1}</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                step={5}
                value={w1}
                onChange={(e) => {
                  setW1(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-blue-600"
              />
            </label>
            <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-semibold mb-1">
                <span>w₂ (per bedroom)</span>
                <span className="math-formula text-violet-700">{w2}</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={5}
                value={w2}
                onChange={(e) => {
                  setW2(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-violet-600"
              />
            </label>
            <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between font-semibold mb-1">
                <span>Bias b</span>
                <span className="math-formula text-cyan-700">{bias}</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={5}
                value={bias}
                onChange={(e) => {
                  setBias(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-cyan-600"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula text-xs sm:text-sm space-y-1.5">
            <p className="font-sans text-[11px] uppercase text-slate-400">
              Matrix X (3×2) × w (2×1) + b → Predictions (3×1)
            </p>
            {houses.map((h) => {
              const pred = h.area * w1 + h.beds * w2 + bias;
              return (
                <div key={h.name}>
                  {h.name}: [{h.area}, {h.beds}] · [{w1}, {w2}] + {bias} ={' '}
                  <span className="text-emerald-300 font-bold">₹{pred.toFixed(1)}L</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'cov' && (
        <div className="space-y-4">
          <div className="flex gap-2 text-xs font-semibold">
            {(
              [
                ['pos', 'Rise Together (+ Cov)'],
                ['neg', 'Move Opposite (− Cov)'],
                ['zero', 'Unrelated (0 Cov)'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => {
                  setCorrSign(k);
                  onInteract();
                }}
                className={`px-3 py-1.5 rounded-lg ${
                  corrSign === k
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula text-sm space-y-2">
              <p className="font-sans text-xs text-slate-400">2×2 Covariance Matrix:</p>
              <div>
                [ {cov[0][0].toFixed(2)} , <span className="text-amber-300">{cov[0][1].toFixed(2)}</span> ]
              </div>
              <div>
                [ <span className="text-amber-300">{cov[1][0].toFixed(2)}</span> , {cov[1][1].toFixed(2)} ]
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Diagonal entries ({cov[0][0].toFixed(2)} and {cov[1][1].toFixed(2)}) show each feature’s variance. Off-diagonal entries (
              <strong className="math-formula text-amber-700">{cov[0][1].toFixed(2)}</strong>) show whether features rise together (+), move opposite (−), or are unrelated (0).
            </p>
          </div>
        </div>
      )}

      {tab === 'normal' && (
        <div className="space-y-3">
          <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex justify-between font-semibold mb-1">
              <span>Points: (1, 5), (2, 8), (3, {y3}) — Move 3rd point’s y:</span>
              <span className="math-formula text-blue-700">y₃ = {y3}</span>
            </div>
            <input
              type="range"
              min={6}
              max={16}
              step={1}
              value={y3}
              onChange={(e) => {
                setY3(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
          </label>
          <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula text-xs sm:text-sm space-y-1">
            <div>One-shot Normal Equation: w = (XᵀX)⁻¹ Xᵀy</div>
            {wSolved && (
              <div className="text-emerald-300 font-bold">
                Exact Optimal Weights: Intercept β₀ = {wSolved[0].toFixed(2)}, Slope β₁ ={' '}
                {wSolved[1].toFixed(2)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
