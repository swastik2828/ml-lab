import React, { useEffect, useState } from 'react';
import {
  computeSSE,
  Point2D,
  simpleLinearRegressionGDStep,
  simpleLinearRegressionOLS,
} from '../../../math/regressionAndLda';
import { Pause, Play, RotateCcw, Sparkles, StepForward } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const INITIAL_PTS: Point2D[] = [
  { x: 1, y: 46 },
  { x: 2, y: 51 },
  { x: 3, y: 58 },
  { x: 4, y: 65 },
  { x: 5, y: 69 },
  { x: 6, y: 77 },
];

export const SimpleLinearRegressionSimulator: React.FC<Props> = ({ onInteract }) => {
  const [points, setPoints] = useState<Point2D[]>(INITIAL_PTS);
  const [beta0, setBeta0] = useState(30);
  const [beta1, setBeta1] = useState(3);
  const [lr, setLr] = useState(0.03);
  const [lossHistory, setLossHistory] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [showResiduals, setShowResiduals] = useState(true);

  const stats = computeSSE(points, beta0, beta1);
  const ols = simpleLinearRegressionOLS(points);

  const runGDStep = () => {
    const res = simpleLinearRegressionGDStep(points, beta0, beta1, lr);
    setBeta0(Number(res.beta0.toFixed(3)));
    setBeta1(Number(res.beta1.toFixed(3)));
    setLossHistory((h) => [...h.slice(-24), res.mse]);
    onInteract();
  };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const res = simpleLinearRegressionGDStep(points, beta0, beta1, lr);
      setBeta0(Number(res.beta0.toFixed(3)));
      setBeta1(Number(res.beta1.toFixed(3)));
      setLossHistory((h) => [...h.slice(-24), res.mse]);
    }, 180);
    return () => window.clearInterval(id);
  }, [playing, points, lr, beta0, beta1]);

  const toSvgX = (x: number) => 35 + (x / 10) * 280;
  const toSvgY = (y: number) => 195 - ((y - 20) / 80) * 170;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 340;
    const sy = ((e.clientY - rect.top) / rect.height) * 220;
    const x = Math.max(0.2, Math.min(9.8, ((sx - 35) / 280) * 10));
    const y = Math.max(22, Math.min(98, 20 + ((195 - sy) / 170) * 80));
    setPoints((prev) => [...prev, { x: Number(x.toFixed(2)), y: Number(y.toFixed(1)) }]);
    onInteract();
  };

  const maxLoss = Math.max(20, ...lossHistory, stats.mse);

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-3 gap-4 items-start">
        {/* Scatter Plot */}
        <div className="lg:col-span-2 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-600">
              Click empty area to add points • Click any blue dot to delete it
            </span>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showResiduals}
                onChange={(e) => {
                  setShowResiduals(e.target.checked);
                  onInteract();
                }}
              />
              Show Residuals (eᵢ)
            </label>
          </div>

          <svg
            viewBox="0 0 340 220"
            onClick={handleSvgClick}
            className="w-full bg-slate-50 rounded-xl border border-slate-200 cursor-crosshair select-none"
          >
            {/* Axes */}
            <line x1="35" y1="195" x2="320" y2="195" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="35" y1="20" x2="35" y2="195" stroke="#cbd5e1" strokeWidth="1.5" />

            {/* Optimal OLS ghost line */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(ols.beta0)}
              x2={toSvgX(10)}
              y2={toSvgY(ols.beta0 + ols.beta1 * 10)}
              stroke="#94a3b8"
              strokeDasharray="4 4"
              strokeWidth="1.5"
            />

            {/* Residual vertical lines */}
            {showResiduals &&
              points.map((p, i) => (
                <line
                  key={`res-${i}`}
                  x1={toSvgX(p.x)}
                  y1={toSvgY(p.y)}
                  x2={toSvgX(p.x)}
                  y2={toSvgY(beta0 + beta1 * p.x)}
                  stroke="#f43f5e"
                  strokeWidth="1.5"
                  opacity="0.7"
                />
              ))}

            {/* Current line */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(beta0)}
              x2={toSvgX(10)}
              y2={toSvgY(beta0 + beta1 * 10)}
              stroke="#2563eb"
              strokeWidth="2.5"
            />

            {/* Points */}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={toSvgX(p.x)}
                cy={toSvgY(p.y)}
                r="5.5"
                fill="#2563eb"
                stroke="#fff"
                strokeWidth="1.5"
                className="cursor-pointer hover:fill-rose-600"
                onClick={(e) => {
                  e.stopPropagation();
                  if (points.length > 2) {
                    setPoints((prev) => prev.filter((_, idx) => idx !== i));
                    onInteract();
                  }
                }}
              />
            ))}

            <text x="130" y="213" fontSize="9.5" fill="#64748b">
              Hours Studied (x) →
            </text>
            <text x="8" y="15" fontSize="9.5" fill="#64748b">
              Score (y)
            </text>
          </svg>
        </div>

        {/* Controls & Live Metrics */}
        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-900 text-cyan-300 math-formula space-y-1">
            <div className="text-[11px] font-sans uppercase text-slate-400">
              Current Line &amp; Loss
            </div>
            <div className="text-sm font-bold text-white">
              ŷ = {beta0.toFixed(1)} + {beta1.toFixed(2)}x
            </div>
            <div>SSE = {stats.sse.toFixed(1)} | MSE = {stats.mse.toFixed(2)}</div>
            <div className="text-emerald-300">
              OLS Best: ŷ = {ols.beta0.toFixed(1)} + {ols.beta1.toFixed(2)}x (MSE={ols.mse.toFixed(2)})
            </div>
          </div>

          <label className="block p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>Intercept β₀</span>
              <span className="math-formula text-blue-700">{beta0.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={10}
              max={70}
              step={0.5}
              value={beta0}
              onChange={(e) => {
                setPlaying(false);
                setBeta0(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>Slope β₁</span>
              <span className="math-formula text-violet-700">{beta1.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={12}
              step={0.1}
              value={beta1}
              onChange={(e) => {
                setPlaying(false);
                setBeta1(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-violet-600"
            />
          </label>

          <label className="block p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>GD Learning Rate α</span>
              <span className="math-formula text-cyan-700">{lr}</span>
            </div>
            <input
              type="range"
              min={0.005}
              max={0.05}
              step={0.005}
              value={lr}
              onChange={(e) => {
                setLr(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-cyan-600"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={runGDStep}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-cyan-600 text-white font-semibold hover:bg-cyan-700"
            >
              <StepForward className="h-3.5 w-3.5" /> GD Step
            </button>
            <button
              onClick={() => {
                setPlaying((p) => !p);
                onInteract();
              }}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Play GD'}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setBeta0(Number(ols.beta0.toFixed(2)));
                setBeta1(Number(ols.beta1.toFixed(2)));
                onInteract();
              }}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
            >
              <Sparkles className="h-3.5 w-3.5" /> Snap OLS
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setPoints(INITIAL_PTS);
                setBeta0(30);
                setBeta1(3);
                setLossHistory([]);
                onInteract();
              }}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* GD Loss Curve */}
      {lossHistory.length > 1 && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
          <div className="text-xs">
            <span className="font-bold text-slate-800">Gradient Descent MSE History: </span>
            <span className="math-formula text-blue-700">
              {lossHistory[0].toFixed(1)} → {lossHistory[lossHistory.length - 1].toFixed(2)}
            </span>
          </div>
          <svg viewBox="0 0 200 40" className="w-48 h-10 bg-white rounded border border-slate-200">
            <polyline
              fill="none"
              stroke="#0891b2"
              strokeWidth="2"
              points={lossHistory
                .map((l, i) => {
                  const x = (i / Math.max(1, lossHistory.length - 1)) * 190 + 5;
                  const y = 35 - (l / maxLoss) * 30;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
          </svg>
        </div>
      )}
    </div>
  );
};
