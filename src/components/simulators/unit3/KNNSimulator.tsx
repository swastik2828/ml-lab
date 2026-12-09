import React, { useState } from 'react';
import { classifyKNN, LabeledPoint2D } from '../../../math/classification';
import { RotateCcw } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const DEFAULT_KNN_PTS: LabeledPoint2D[] = [
  { id: '1', x: 2, y: 20, label: 0 },
  { id: '2', x: 2.5, y: 35, label: 0 },
  { id: '3', x: 3.2, y: 28, label: 0 },
  { id: '4', x: 4.0, y: 40, label: 0 },
  { id: '5', x: 6.5, y: 72, label: 1 },
  { id: '6', x: 7.2, y: 80, label: 1 },
  { id: '7', x: 8.0, y: 65, label: 1 },
  { id: '8', x: 7.8, y: 88, label: 1 },
];

export const KNNSimulator: React.FC<Props> = ({ onInteract }) => {
  const [points, setPoints] = useState<LabeledPoint2D[]>(DEFAULT_KNN_PTS);
  const [query, setQuery] = useState<{ x: number; y: number }>({ x: 5.0, y: 50 });
  const [k, setK] = useState(3);
  const [clickMode, setClickMode] = useState<'query' | 'add0' | 'add1'>('query');
  const [useScaling, setUseScaling] = useState(true);

  const res = classifyKNN(points, query, k, useScaling);

  const toSvgX = (x: number) => 25 + (x / 10) * 265;
  const toSvgY = (y: number) => 205 - (y / 100) * 180;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 310;
    const sy = ((e.clientY - rect.top) / rect.height) * 230;
    const x = Math.max(0.3, Math.min(9.7, ((sx - 25) / 265) * 10));
    const y = Math.max(3, Math.min(97, ((205 - sy) / 180) * 100));

    if (clickMode === 'query') {
      setQuery({ x: Number(x.toFixed(2)), y: Number(y.toFixed(1)) });
    } else {
      setPoints((prev) => [
        ...prev,
        { id: String(Date.now()), x, y, label: clickMode === 'add0' ? 0 : 1 },
      ]);
    }
    onInteract();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5 font-semibold">
          <button
            onClick={() => setClickMode('query')}
            className={`px-3 py-1.5 rounded-lg ${
              clickMode === 'query' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Move Query Star ★
          </button>
          <button
            onClick={() => setClickMode('add0')}
            className={`px-3 py-1.5 rounded-lg ${
              clickMode === 'add0' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
            }`}
          >
            + Add Cat (Blue)
          </button>
          <button
            onClick={() => setClickMode('add1')}
            className={`px-3 py-1.5 rounded-lg ${
              clickMode === 'add1' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'
            }`}
          >
            + Add Dog (Red)
          </button>
        </div>

        <button
          onClick={() => {
            setPoints(DEFAULT_KNN_PTS);
            setQuery({ x: 5.0, y: 50 });
            setK(3);
            onInteract();
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <svg
          viewBox="0 0 310 230"
          onClick={handleSvgClick}
          className="w-full bg-slate-50 rounded-xl border border-slate-200 cursor-crosshair"
        >
          <line x1="25" y1="205" x2="295" y2="205" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="25" y1="20" x2="25" y2="205" stroke="#cbd5e1" strokeWidth="1.5" />

          {/* Lines to K nearest neighbors */}
          {res.neighbors.map((n) => (
            <line
              key={`link-${n.point.id}`}
              x1={toSvgX(query.x)}
              y1={toSvgY(query.y)}
              x2={toSvgX(n.point.x)}
              y2={toSvgY(n.point.y)}
              stroke="#f59e0b"
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
          ))}

          {/* Training points */}
          {points.map((pt) => {
            const isNeighbor = res.neighbors.some((n) => n.point.id === pt.id);
            return (
              <circle
                key={pt.id}
                cx={toSvgX(pt.x)}
                cy={toSvgY(pt.y)}
                r={isNeighbor ? 6.5 : 5}
                fill={pt.label === 0 ? '#2563eb' : '#e11d48'}
                stroke={isNeighbor ? '#f59e0b' : '#fff'}
                strokeWidth={isNeighbor ? 2.5 : 1.5}
              />
            );
          })}

          {/* Query Point */}
          <circle
            cx={toSvgX(query.x)}
            cy={toSvgY(query.y)}
            r="8"
            fill={res.predictedLabel === 0 ? '#2563eb' : '#e11d48'}
            stroke="#facc15"
            strokeWidth="3"
          />
          <text x="85" y="223" fontSize="9" fill="#64748b">
            Feature 1 (0–10) vs Feature 2 (0–100)
          </text>
        </svg>

        <div className="space-y-3 text-xs">
          <label className="block p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-bold mb-1">
              <span>Number of Neighbors (K) — Tip: Use Odd K!</span>
              <span className="math-formula text-blue-700">K = {k}</span>
            </div>
            <input
              type="range"
              min={1}
              max={Math.min(9, points.length)}
              step={1}
              value={k}
              onChange={(e) => {
                setK(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-violet-50 border border-violet-200 cursor-pointer font-semibold text-violet-900">
            <span>Mandatory Feature Scaling (Standardize)</span>
            <input
              type="checkbox"
              checked={useScaling}
              onChange={(e) => {
                setUseScaling(e.target.checked);
                onInteract();
              }}
              className="h-4 w-4 accent-violet-600"
            />
          </label>

          <div className="p-3.5 rounded-xl bg-slate-900 text-white space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 uppercase text-[11px] font-bold">
                Majority Vote Result
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold ${
                  res.predictedLabel === 0 ? 'bg-blue-600' : 'bg-rose-600'
                }`}
              >
                Predicted: {res.predictedLabel === 0 ? 'Cat (Blue)' : 'Dog (Red)'}
              </span>
            </div>
            <div className="flex gap-2 math-formula">
              <span className="text-blue-300">Cat Votes: {res.votes0}</span>
              <span>|</span>
              <span className="text-rose-300">Dog Votes: {res.votes1}</span>
            </div>
            <div className="space-y-1 max-h-28 overflow-y-auto pt-1 border-t border-slate-700 math-formula text-[11px]">
              {res.neighbors.map((n, idx) => (
                <div key={n.point.id} className="flex justify-between text-slate-300">
                  <span>
                    #{idx + 1} ({n.point.label === 0 ? 'Cat' : 'Dog'})
                  </span>
                  <span>dist = {n.distance.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
