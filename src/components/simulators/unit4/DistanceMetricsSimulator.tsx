import React, { useState } from 'react';
import {
  cosineDistance,
  euclideanDistance,
  manhattanDistance,
  minkowskiDistance,
} from '../../../math/unsupervised';

interface Props {
  onInteract: () => void;
}

export const DistanceMetricsSimulator: React.FC<Props> = ({ onInteract }) => {
  const [p, setP] = useState<[number, number]>([1, 2]);
  const [q, setQ] = useState<[number, number]>([5, 5]);
  const [r, setR] = useState(2);

  const euclid = euclideanDistance(p, q);
  const manh = manhattanDistance(p, q);
  const mink = minkowskiDistance(p, q, r);
  const cos = cosineDistance(p, q);

  const toSvgX = (x: number) => 25 + (x / 10) * 230;
  const toSvgY = (y: number) => 195 - (y / 10) * 170;

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4 items-center">
        <svg viewBox="0 0 280 220" className="w-full bg-slate-50 rounded-xl border border-slate-200">
          <line x1="25" y1="195" x2="265" y2="195" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="25" y1="15" x2="25" y2="195" stroke="#cbd5e1" strokeWidth="1.5" />

          {/* Vectors from origin (for Cosine angle intuition) */}
          <line x1={toSvgX(0)} y1={toSvgY(0)} x2={toSvgX(p[0])} y2={toSvgY(p[1])} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />
          <line x1={toSvgX(0)} y1={toSvgY(0)} x2={toSvgX(q[0])} y2={toSvgY(q[1])} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />

          {/* Manhattan taxi path */}
          <polyline
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.2"
            strokeDasharray="5 3"
            points={`${toSvgX(p[0])},${toSvgY(p[1])} ${toSvgX(q[0])},${toSvgY(p[1])} ${toSvgX(q[0])},${toSvgY(q[1])}`}
          />

          {/* Euclidean straight crow-flies path */}
          <line
            x1={toSvgX(p[0])}
            y1={toSvgY(p[1])}
            x2={toSvgX(q[0])}
            y2={toSvgY(q[1])}
            stroke="#2563eb"
            strokeWidth="2.5"
          />

          <circle cx={toSvgX(p[0])} cy={toSvgY(p[1])} r="6" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
          <text x={toSvgX(p[0]) + 8} y={toSvgY(p[1]) + 3} fontSize="10" fontWeight="bold" fill="#1d4ed8">
            p({p[0]}, {p[1]})
          </text>

          <circle cx={toSvgX(q[0])} cy={toSvgY(q[1])} r="6" fill="#e11d48" stroke="#fff" strokeWidth="1.5" />
          <text x={toSvgX(q[0]) + 8} y={toSvgY(q[1]) + 3} fontSize="10" fontWeight="bold" fill="#be123c">
            q({q[0]}, {q[1]})
          </text>

          <text x="20" y="212" fontSize="9" fill="#64748b">
            Blue = Euclidean (Crow) | Dashed Amber = Manhattan (Taxi) | Grey = Angle Vectors
          </text>
        </svg>

        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <label className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
              <span className="font-bold text-blue-900 block mb-1">
                Point p = ({p[0]}, {p[1]})
              </span>
              <input
                type="range"
                min={1}
                max={9}
                step={0.5}
                value={p[0]}
                onChange={(e) => {
                  setP([Number(e.target.value), p[1]]);
                  onInteract();
                }}
                className="w-full accent-blue-600"
              />
              <input
                type="range"
                min={1}
                max={9}
                step={0.5}
                value={p[1]}
                onChange={(e) => {
                  setP([p[0], Number(e.target.value)]);
                  onInteract();
                }}
                className="w-full accent-blue-600"
              />
            </label>

            <label className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
              <span className="font-bold text-rose-900 block mb-1">
                Point q = ({q[0]}, {q[1]})
              </span>
              <input
                type="range"
                min={1}
                max={9}
                step={0.5}
                value={q[0]}
                onChange={(e) => {
                  setQ([Number(e.target.value), q[1]]);
                  onInteract();
                }}
                className="w-full accent-rose-600"
              />
              <input
                type="range"
                min={1}
                max={9}
                step={0.5}
                value={q[1]}
                onChange={(e) => {
                  setQ([q[0], Number(e.target.value)]);
                  onInteract();
                }}
                className="w-full accent-rose-600"
              />
            </label>
          </div>

          <label className="block p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-bold mb-1">
              <span>Minkowski Order r (1=Manhattan, 2=Euclidean)</span>
              <span className="math-formula text-violet-700">r = {r}</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={r}
              onChange={(e) => {
                setR(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-violet-600"
            />
          </label>

          <div className="grid grid-cols-2 gap-2 math-formula">
            <div className="p-2.5 rounded-xl bg-blue-600 text-white">
              <span className="font-sans text-[10px] uppercase block opacity-80">Euclidean</span>
              <strong className="text-sm">{euclid.toFixed(3)}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500 text-white">
              <span className="font-sans text-[10px] uppercase block opacity-80">Manhattan</span>
              <strong className="text-sm">{manh.toFixed(3)}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-violet-600 text-white">
              <span className="font-sans text-[10px] uppercase block opacity-80">Minkowski (r={r})</span>
              <strong className="text-sm">{mink.toFixed(3)}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-600 text-white">
              <span className="font-sans text-[10px] uppercase block opacity-80">Cosine Dist (Sim)</span>
              <strong className="text-sm">
                {cos.distance.toFixed(3)} ({cos.similarity.toFixed(2)})
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
