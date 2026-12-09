import React, { useState } from 'react';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const SAMPLE_PTS = [
  { x: 1, y: 3 },
  { x: 2, y: 5 },
  { x: 3, y: 7 },
  { x: 4, y: 9 },
];

export const KeyElementsPipelineSimulator: React.FC<Props> = ({ onInteract }) => {
  const [rep, setRep] = useState<'constant' | 'linear'>('linear');
  const [slope, setSlope] = useState(0.5);
  const [lr, setLr] = useState(0.05);
  const [history, setHistory] = useState<number[]>([]);

  const computeLoss = (w: number) => {
    const preds = SAMPLE_PTS.map((p) => (rep === 'constant' ? w : 1 + w * p.x));
    const mse =
      SAMPLE_PTS.reduce((acc, p, i) => acc + (p.y - preds[i]) ** 2, 0) /
      SAMPLE_PTS.length;
    return mse;
  };

  const currentLoss = computeLoss(slope);

  const stepGradientDescent = () => {
    const n = SAMPLE_PTS.length;
    let grad = 0;
    for (const p of SAMPLE_PTS) {
      const pred = rep === 'constant' ? slope : 1 + slope * p.x;
      const dPredDw = rep === 'constant' ? 1 : p.x;
      grad += (2 / n) * (pred - p.y) * dPredDw;
    }
    const next = Math.max(-2, Math.min(6, slope - lr * grad));
    setHistory((h) => [...h.slice(-8), currentLoss]);
    setSlope(Number(next.toFixed(3)));
    onInteract();
  };

  // Error mountain curve SVG
  const wVals = Array.from({ length: 41 }, (_, i) => -1 + i * 0.15);
  const maxCurveLoss = Math.max(10, ...wVals.map(computeLoss));
  const svgPts = wVals
    .map((w) => {
      const xPx = ((w + 1) / 6) * 260 + 20;
      const yPx = 135 - (computeLoss(w) / maxCurveLoss) * 110;
      return `${xPx.toFixed(1)},${yPx.toFixed(1)}`;
    })
    .join(' ');
  const currX = ((slope + 1) / 6) * 260 + 20;
  const currY = 135 - (currentLoss / maxCurveLoss) * 110;

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-3 gap-3 items-stretch">
        {/* Stage 1: Representation */}
        <div className="p-4 rounded-xl border-2 border-blue-200 bg-blue-50/50 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-blue-700">
              1. Representation
            </span>
            <ArrowRight className="h-4 w-4 text-blue-400 hidden md:block" />
          </div>
          <p className="text-xs text-slate-600">
            Choose the Hypothesis Space (shape of answer):
          </p>
          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <button
              onClick={() => {
                setRep('constant');
                setSlope(2);
                setHistory([]);
                onInteract();
              }}
              className={`px-3 py-2 rounded-lg border text-left ${
                rep === 'constant'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Flat Constant: ŷ = θ (Too simple!)
            </button>
            <button
              onClick={() => {
                setRep('linear');
                setSlope(0.5);
                setHistory([]);
                onInteract();
              }}
              className={`px-3 py-2 rounded-lg border text-left ${
                rep === 'linear'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Straight Line: ŷ = 1 + θx (Fits y=1+2x!)
            </button>
          </div>
        </div>

        {/* Stage 2: Evaluation */}
        <div className="p-4 rounded-xl border-2 border-violet-200 bg-violet-50/50 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-violet-700">
              2. Evaluation (Scoreboard)
            </span>
            <ArrowRight className="h-4 w-4 text-violet-400 hidden md:block" />
          </div>
          <p className="text-xs text-slate-600">Mean Squared Error (MSE) Score:</p>
          <div className="text-3xl font-bold text-violet-800 math-formula">
            {currentLoss.toFixed(3)}
          </div>
          <p className="text-xs text-slate-600">
            {currentLoss < 0.05
              ? 'Valley reached! Error is near zero.'
              : rep === 'constant'
              ? 'Even the best flat constant cannot hit y=1+2x (lowest possible MSE is 5.0).'
              : 'Try stepping downhill to reach θ = 2.0 (MSE = 0)!'}
          </p>
        </div>

        {/* Stage 3: Optimization */}
        <div className="p-4 rounded-xl border-2 border-cyan-200 bg-cyan-50/50 space-y-3">
          <span className="text-[11px] font-bold uppercase text-cyan-700 block">
            3. Optimization (Gradient Descent)
          </span>
          <label className="block text-xs">
            <div className="flex justify-between font-semibold mb-1">
              <span>Parameter θ</span>
              <span className="math-formula text-cyan-900">{slope}</span>
            </div>
            <input
              type="range"
              min={-1}
              max={5}
              step={0.1}
              value={slope}
              onChange={(e) => {
                setSlope(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-cyan-600"
            />
          </label>
          <label className="block text-xs">
            <div className="flex justify-between font-semibold mb-1">
              <span>Step Size (Learning Rate α)</span>
              <span className="math-formula text-cyan-900">{lr}</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.2}
              step={0.01}
              value={lr}
              onChange={(e) => {
                setLr(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-cyan-600"
            />
          </label>
          <div className="flex gap-2">
            <button
              onClick={stepGradientDescent}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700"
            >
              <Play className="h-3.5 w-3.5" /> Step Downhill
            </button>
            <button
              onClick={() => {
                setSlope(0.5);
                setHistory([]);
                onInteract();
              }}
              className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              title="Reset"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Foggy Mountain Visual */}
      <div className="bg-slate-900 rounded-xl p-4 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 max-w-sm">
          <p className="text-xs font-bold uppercase text-cyan-400">
            The "Foggy Mountain" Error Surface
          </p>
          <p className="text-xs text-slate-300">
            Each click of <strong>Step Downhill</strong> feels the slope of the MSE curve and nudges θ toward the lowest valley.
            {history.length > 0 && (
              <span className="block mt-1 text-emerald-300 math-formula">
                Recent losses: {history.map((l) => l.toFixed(2)).join(' → ')}
              </span>
            )}
          </p>
        </div>
        <svg viewBox="0 0 300 155" className="w-full max-w-xs bg-slate-800 rounded-lg border border-slate-700">
          <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" points={svgPts} />
          <circle cx={currX} cy={currY} r="6" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
          <text x={currX + 8} y={Math.max(16, currY - 6)} fill="#fde68a" fontSize="10" fontWeight="bold">
            θ={slope}
          </text>
          <text x="16" y="149" fill="#94a3b8" fontSize="10">
            Parameter θ → (Valley = Lowest Error)
          </text>
        </svg>
      </div>
    </div>
  );
};
