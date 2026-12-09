import React, { useState } from 'react';
import { eigen2x2 } from '../../../math/statsAndLinearAlgebra';
import { Sparkles } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const EIGEN_PRESETS: { label: string; m: number[][] }[] = [
  { label: 'PDF Worked Example [[3,0],[0,2]]', m: [[3, 0], [0, 2]] },
  { label: 'Symmetric (Cov-like) [[2,1],[1,2]]', m: [[2, 1], [1, 2]] },
  { label: 'Shear [[1,1],[0,1]]', m: [[1, 1], [0, 1]] },
  { label: 'Pure 90° Rotation (No Real Eigen)', m: [[0, -1], [1, 0]] },
];

export const EigenSimulator: React.FC<Props> = ({ onInteract }) => {
  const [A, setA] = useState<number[][]>([
    [3, 0],
    [0, 2],
  ]);
  const [angleDeg, setAngleDeg] = useState(35);

  const rad = (angleDeg * Math.PI) / 180;
  const vx = Math.cos(rad);
  const vy = Math.sin(rad);

  const avx = A[0][0] * vx + A[0][1] * vy;
  const avy = A[1][0] * vx + A[1][1] * vy;

  const eig = eigen2x2(A);

  // Check if test vector aligns closely with any real eigenvector
  const alignedIdx = eig.hasRealEigenvalues
    ? eig.eigenvectors.findIndex((ev) => Math.abs(vx * ev[0] + vy * ev[1]) > 0.992)
    : -1;

  const setCell = (r: number, c: number, val: number) => {
    setA((prev) =>
      prev.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? val : v)))
    );
    onInteract();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {EIGEN_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => {
              setA(p.m.map((r) => [...r]));
              onInteract();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-violet-50 hover:text-violet-700 text-xs font-semibold text-slate-700"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5 items-start">
        {/* Left: SVG Vector Transformation Canvas */}
        <div className="space-y-3">
          <svg
            viewBox="-4 -4 8 8"
            className="w-full max-w-[340px] mx-auto bg-slate-900 rounded-2xl border border-slate-700"
          >
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#334155" strokeWidth="0.03" />
            <line x1="0" y1="-4" x2="0" y2="4" stroke="#334155" strokeWidth="0.03" />
            <circle cx="0" cy="0" r="1" fill="none" stroke="#475569" strokeDasharray="0.1 0.1" strokeWidth="0.03" />

            {/* Eigenvector reference lines */}
            {eig.hasRealEigenvalues &&
              eig.eigenvectors.map((ev, i) => (
                <line
                  key={i}
                  x1={-ev[0] * 4}
                  y1={ev[1] * 4}
                  x2={ev[0] * 4}
                  y2={-ev[1] * 4}
                  stroke={i === 0 ? '#22d3ee' : '#a78bfa'}
                  strokeDasharray="0.14 0.14"
                  strokeWidth="0.05"
                  opacity="0.7"
                />
              ))}

            {/* Original test vector v */}
            <line x1="0" y1="0" x2={vx} y2={-vy} stroke="#facc15" strokeWidth="0.11" />
            <circle cx={vx} cy={-vy} r="0.16" fill="#facc15" />

            {/* Transformed vector A*v */}
            <line x1="0" y1="0" x2={avx} y2={-avy} stroke="#f43f5e" strokeWidth="0.11" />
            <circle cx={avx} cy={-avy} r="0.16" fill="#f43f5e" />
          </svg>

          <div className="flex flex-wrap justify-center gap-3 text-[11px] font-semibold">
            <span className="text-amber-600">● Input vector v</span>
            <span className="text-rose-600">● Transformed A×v</span>
            <span className="text-cyan-600">--- Eigenvector axes</span>
          </div>

          <label className="block bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex justify-between font-semibold mb-1">
              <span>Rotate Test Vector v (Angle: {angleDeg}°)</span>
              <span className="math-formula text-blue-700">
                v = [{vx.toFixed(2)}, {vy.toFixed(2)}]
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={angleDeg}
              onChange={(e) => {
                setAngleDeg(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-amber-500"
            />
          </label>

          {eig.hasRealEigenvalues && (
            <div className="flex flex-wrap gap-2">
              {eig.eigenvectors.map((ev, i) => {
                const deg = Math.round(((Math.atan2(ev[1], ev[0]) * 180) / Math.PI + 360) % 360);
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setAngleDeg(deg);
                      onInteract();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold hover:bg-cyan-100"
                  >
                    Snap v to Eigenvector v{i + 1} (λ={eig.eigenvalues[i].toFixed(2)})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Matrix Editor + Alignment Feedback + Characteristic Calc */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase text-slate-500 mb-2">
              2×2 Transformation Matrix A
            </p>
            <div className="grid grid-cols-2 gap-2 max-w-[180px]">
              {A.map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`${r}-${c}`}
                    type="number"
                    step={0.5}
                    value={val}
                    onChange={(e) => setCell(r, c, Number(e.target.value) || 0)}
                    className="p-2 text-center rounded-lg border border-slate-300 bg-white font-bold math-formula text-sm"
                  />
                ))
              )}
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border text-xs sm:text-sm ${
              alignedIdx >= 0
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {alignedIdx >= 0 ? (
              <div className="flex items-start gap-2">
                <Sparkles className="h-5 w-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold">EIGENVECTOR ALIGNED! A × v = λ × v</p>
                  <p className="mt-1">
                    Notice yellow <strong>v</strong> and red <strong>A×v</strong> lie on the EXACT same line! Vector did not spin—it only scaled by{' '}
                    <strong className="math-formula">
                      λ = {eig.eigenvalues[alignedIdx].toFixed(2)}
                    </strong>.
                  </p>
                </div>
              </div>
            ) : (
              <p>
                At angle {angleDeg}°, <strong>A×v = [{avx.toFixed(2)}, {avy.toFixed(2)}]</strong> rotated off the direction of <strong>v</strong>. Rotate v onto a dashed cyan/violet line (or click Snap) to see direction freeze!
              </p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-slate-200 math-formula text-xs space-y-1.5">
            <p className="font-sans text-[11px] font-bold uppercase text-cyan-400">
              Step-by-Step Numerical Calculation
            </p>
            {eig.steps.map((s, i) => (
              <div key={i}>{s}</div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs text-violet-900">
            <strong>Connection to PCA (Unit IV): </strong>
            When Matrix A is a dataset’s symmetric Covariance Matrix, its eigenvectors point along the Principal Components (maximum data spread), and eigenvalues measure how much variance each direction holds!
          </div>
        </div>
      </div>
    </div>
  );
};
