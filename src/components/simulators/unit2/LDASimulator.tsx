import React, { useState } from 'react';
import { computeLDA2D, LDAPoint } from '../../../math/regressionAndLda';
import { RotateCcw } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const DEFAULT_LDA_PTS: LDAPoint[] = [
  { x: 2.0, y: 2.5, label: 0 },
  { x: 2.5, y: 1.8, label: 0 },
  { x: 3.0, y: 3.0, label: 0 },
  { x: 1.8, y: 3.2, label: 0 },
  { x: 2.8, y: 2.2, label: 0 },
  { x: 6.8, y: 6.2, label: 1 },
  { x: 7.4, y: 7.0, label: 1 },
  { x: 6.2, y: 7.4, label: 1 },
  { x: 7.8, y: 5.8, label: 1 },
  { x: 7.0, y: 6.6, label: 1 },
];

export const LDASimulator: React.FC<Props> = ({ onInteract }) => {
  const [points, setPoints] = useState<LDAPoint[]>(DEFAULT_LDA_PTS);
  const [activeClass, setActiveClass] = useState<0 | 1>(0);

  const lda = computeLDA2D(points);

  const toSvgX = (x: number) => 25 + (x / 10) * 250;
  const toSvgY = (y: number) => 225 - (y / 10) * 200;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 300;
    const sy = ((e.clientY - rect.top) / rect.height) * 250;
    const x = Math.max(0.5, Math.min(9.5, ((sx - 25) / 250) * 10));
    const y = Math.max(0.5, Math.min(9.5, ((225 - sy) / 200) * 10));
    setPoints((prev) => [...prev, { x, y, label: activeClass }]);
    onInteract();
  };

  // Projection line passing through overallMean along w
  const [ox, oy] = lda.overallMean;
  const p1x = ox - lda.w[0] * 6;
  const p1y = oy - lda.w[1] * 6;
  const p2x = ox + lda.w[0] * 6;
  const p2y = oy + lda.w[1] * 6;

  // 1D projected range
  const allProj = [...lda.projected0, ...lda.projected1];
  const minP = Math.min(...allProj, 0);
  const maxP = Math.max(...allProj, 10);
  const projPct = (v: number) => ((v - minP) / Math.max(0.1, maxP - minP)) * 90 + 5;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">Click plot to add:</span>
          <button
            onClick={() => setActiveClass(0)}
            className={`px-3 py-1.5 rounded-lg font-bold ${
              activeClass === 0
                ? 'bg-blue-600 text-white'
                : 'bg-blue-50 text-blue-700 border border-blue-200'
            }`}
          >
            Healthy (Class 0)
          </button>
          <button
            onClick={() => setActiveClass(1)}
            className={`px-3 py-1.5 rounded-lg font-bold ${
              activeClass === 1
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            Diseased (Class 1)
          </button>
        </div>

        <button
          onClick={() => {
            setPoints(DEFAULT_LDA_PTS);
            onInteract();
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        <svg
          viewBox="0 0 300 250"
          onClick={handleSvgClick}
          className="w-full bg-slate-50 rounded-xl border border-slate-200 cursor-crosshair"
        >
          {/* Projection axis */}
          <line
            x1={toSvgX(p1x)}
            y1={toSvgY(p1y)}
            x2={toSvgX(p2x)}
            y2={toSvgY(p2y)}
            stroke="#7c3aed"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Data points */}
          {points.map((pt, i) => (
            <circle
              key={i}
              cx={toSvgX(pt.x)}
              cy={toSvgY(pt.y)}
              r="5"
              fill={pt.label === 0 ? '#2563eb' : '#e11d48'}
              stroke="#fff"
              strokeWidth="1.5"
            />
          ))}

          {/* Class Means (stars / rings) */}
          <circle
            cx={toSvgX(lda.mean0[0])}
            cy={toSvgY(lda.mean0[1])}
            r="8"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="2.5"
          />
          <circle
            cx={toSvgX(lda.mean1[0])}
            cy={toSvgY(lda.mean1[1])}
            r="8"
            fill="none"
            stroke="#be123c"
            strokeWidth="2.5"
          />

          <text x="12" y="16" fontSize="9.5" fill="#6d28d9" fontWeight="bold">
            Dashed Violet = Optimal LDA Projection Line w = [{lda.w[0].toFixed(2)}, {lda.w[1].toFixed(2)}]
          </text>
        </svg>

        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula space-y-1">
            <div className="text-[11px] font-sans uppercase text-slate-400">
              Live Fisher’s Ratio Analysis
            </div>
            <div>Between-Class Var (Mean Gap²): {lda.betweenVar.toFixed(2)}</div>
            <div>Within-Class Scatter: {lda.withinVar.toFixed(2)}</div>
            <div className="text-emerald-300 font-bold text-sm">
              Fisher’s Ratio J(w) = {lda.fishersRatio.toFixed(2)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p className="font-bold text-slate-800">
              Projected 1D Line (Squashed from 2D → 1D = C − 1)
            </p>
            <div className="relative h-10 bg-white rounded-lg border border-slate-200 flex items-center">
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-800"
                style={{ left: `${projPct(lda.threshold1D)}%` }}
                title="Linear Classifier Threshold"
              />
              {lda.projected0.map((v, i) => (
                <div
                  key={`p0-${i}`}
                  className="absolute h-3.5 w-3.5 rounded-full bg-blue-600 border border-white -translate-x-1/2"
                  style={{ left: `${projPct(v)}%` }}
                />
              ))}
              {lda.projected1.map((v, i) => (
                <div
                  key={`p1-${i}`}
                  className="absolute h-3.5 w-3.5 rounded-full bg-rose-600 border border-white -translate-x-1/2"
                  style={{ left: `${projPct(v)}%` }}
                />
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              Black vertical bar = Bayes linear classifier threshold between projected means.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
