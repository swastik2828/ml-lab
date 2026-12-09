import React, { useState } from 'react';
import { fitPolynomialRegression, Point2D } from '../../../math/regressionAndLda';

interface Props {
  onInteract: () => void;
}

const CURVE_POINTS: Point2D[] = [
  { x: 0.5, y: 1.8 },
  { x: 1.2, y: 2.9 },
  { x: 2.0, y: 5.5 },
  { x: 2.8, y: 6.2 },
  { x: 3.5, y: 7.4 },
  { x: 4.3, y: 6.1 },
  { x: 5.1, y: 4.8 },
  { x: 6.0, y: 3.2 },
  { x: 6.8, y: 2.5 },
  { x: 7.6, y: 3.7 },
  { x: 8.4, y: 5.9 },
  { x: 9.2, y: 8.1 },
];

export const PolynomialRegressionSimulator: React.FC<Props> = ({ onInteract }) => {
  const [degree, setDegree] = useState(3);

  const model = fitPolynomialRegression(CURVE_POINTS, degree);

  // Compute training MSE across degrees 1..15 for the complexity curve
  const degCurve = Array.from({ length: 15 }, (_, i) => {
    const d = i + 1;
    const m = fitPolynomialRegression(CURVE_POINTS, d);
    return { d, mse: m.trainMSE };
  });

  const toSvgX = (x: number) => 30 + (x / 10) * 290;
  const toSvgY = (y: number) => 190 - (y / 11) * 165;

  const curveSamples: string[] = [];
  for (let x = 0.4; x <= 9.3; x += 0.1) {
    const y = Math.max(-1, Math.min(12, model.predict(x)));
    curveSamples.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
  }

  const maxDegMse = Math.max(2, ...degCurve.map((c) => c.mse));

  return (
    <div className="space-y-4">
      <label className="block p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-2 font-bold mb-1.5">
          <span>Polynomial Degree (d): {degree}</span>
          <span
            className={`px-2.5 py-0.5 rounded-full ${
              degree === 1
                ? 'bg-amber-100 text-amber-800'
                : degree >= 9
                ? 'bg-rose-100 text-rose-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {degree === 1
              ? 'Degree 1 = Straight Line (Underfitting!)'
              : degree >= 9
              ? 'High Degree = Wild Wiggles (Overfitting!)'
              : 'Smooth Curve Fit'}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={15}
          step={1}
          value={degree}
          onChange={(e) => {
            setDegree(Number(e.target.value));
            onInteract();
          }}
          className="w-full accent-violet-600"
        />
      </label>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        <svg viewBox="0 0 340 210" className="w-full bg-slate-50 rounded-xl border border-slate-200">
          <line x1="30" y1="190" x2="325" y2="190" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="30" y1="15" x2="30" y2="190" stroke="#cbd5e1" strokeWidth="1.5" />
          <polyline
            fill="none"
            stroke="#7c3aed"
            strokeWidth="2.5"
            points={curveSamples.join(' ')}
          />
          {CURVE_POINTS.map((p, i) => (
            <circle
              key={i}
              cx={toSvgX(p.x)}
              cy={toSvgY(p.y)}
              r="4.5"
              fill="#2563eb"
              stroke="#fff"
              strokeWidth="1.5"
            />
          ))}
          <text x="120" y="205" fontSize="9.5" fill="#64748b">
            Degree {degree} Polynomial Fit
          </text>
        </svg>

        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-white border border-slate-200">
            <p className="text-xs font-bold text-slate-700 mb-2">
              Training Error (MSE) vs Polynomial Degree (1 → 15)
            </p>
            <svg viewBox="0 0 260 120" className="w-full bg-slate-50 rounded-lg border border-slate-200">
              <polyline
                fill="none"
                stroke="#0891b2"
                strokeWidth="2"
                points={degCurve
                  .map((c) => {
                    const x = 20 + ((c.d - 1) / 14) * 225;
                    const y = 100 - (c.mse / maxDegMse) * 80;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
              <circle
                cx={20 + ((degree - 1) / 14) * 225}
                cy={100 - (model.trainMSE / maxDegMse) * 80}
                r="5"
                fill="#e11d48"
              />
              <text x="85" y="114" fontSize="9" fill="#64748b">
                Degree 1 → 15 (Train MSE = {model.trainMSE.toFixed(3)})
              </text>
            </svg>
          </div>
          <p className="text-xs text-slate-600">
            Notice training MSE keeps shrinking toward 0 as degree approaches 11–15, even though the curve oscillates wildly between dots—classic <strong>overfitting</strong>!
          </p>
        </div>
      </div>
    </div>
  );
};
