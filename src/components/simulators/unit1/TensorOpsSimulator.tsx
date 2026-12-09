import React, { useState } from 'react';
import { dot } from '../../../math/statsAndLinearAlgebra';

interface Props {
  onInteract: () => void;
}

type OpMode = 'elementwise' | 'scalar' | 'broadcast' | 'dot' | 'reshape';

export const TensorOpsSimulator: React.FC<Props> = ({ onInteract }) => {
  const [op, setOp] = useState<OpMode>('dot');
  const [a, setA] = useState<[number, number]>([2, 3]);
  const [b, setB] = useState<[number, number]>([3, -1]);
  const [scalar, setScalar] = useState(2);
  const [reshapedCols, setReshapedCols] = useState<2 | 3 | 6>(3);

  const dotVal = dot(a, b);
  const baseArr = [1, 2, 3, 4, 5, 6];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['elementwise', 'Element-Wise'],
            ['scalar', 'Scalar Multiply'],
            ['broadcast', 'Broadcasting'],
            ['dot', 'Dot Product'],
            ['reshape', 'Reshape & Transpose'],
          ] as [OpMode, string][]
        ).map(([k, lbl]) => (
          <button
            key={k}
            onClick={() => {
              setOp(k);
              onInteract();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
              op === k
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {(op === 'elementwise' || op === 'scalar' || op === 'dot' || op === 'broadcast') && (
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p className="font-bold text-slate-800">
              Vector a = [{a[0]}, {a[1]}]
            </p>
            <input
              type="range"
              min={-5}
              max={5}
              value={a[0]}
              onChange={(e) => {
                setA([Number(e.target.value), a[1]]);
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
            <input
              type="range"
              min={-5}
              max={5}
              value={a[1]}
              onChange={(e) => {
                setA([a[0], Number(e.target.value)]);
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
          </div>

          {op === 'scalar' ? (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="font-bold text-slate-800">Scalar k = {scalar}</p>
              <input
                type="range"
                min={-3}
                max={5}
                value={scalar}
                onChange={(e) => {
                  setScalar(Number(e.target.value));
                  onInteract();
                }}
                className="w-full accent-violet-600"
              />
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="font-bold text-slate-800">
                {op === 'broadcast' ? 'Bias Vector' : 'Vector b'} = [{b[0]}, {b[1]}]
              </p>
              <input
                type="range"
                min={-5}
                max={5}
                value={b[0]}
                onChange={(e) => {
                  setB([Number(e.target.value), b[1]]);
                  onInteract();
                }}
                className="w-full accent-violet-600"
              />
              <input
                type="range"
                min={-5}
                max={5}
                value={b[1]}
                onChange={(e) => {
                  setB([b[0], Number(e.target.value)]);
                  onInteract();
                }}
                className="w-full accent-violet-600"
              />
            </div>
          )}
        </div>
      )}

      {op === 'elementwise' && (
        <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula text-sm space-y-1.5">
          <div>Addition: [{a[0]}, {a[1]}] + [{b[0]}, {b[1]}] = [{a[0] + b[0]}, {a[1] + b[1]}]</div>
          <div>Multiply: [{a[0]}, {a[1]}] ⊙ [{b[0]}, {b[1]}] = [{a[0] * b[0]}, {a[1] * b[1]}]</div>
        </div>
      )}

      {op === 'scalar' && (
        <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula text-sm">
          {scalar} × [{a[0]}, {a[1]}] = [{scalar * a[0]}, {scalar * a[1]}]
        </div>
      )}

      {op === 'broadcast' && (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs sm:text-sm math-formula">
          <p className="font-sans text-xs font-bold text-slate-700">
            Adding 1×2 Bias [{b[0]}, {b[1]}] to every row of a 3×2 matrix (no memory copy!):
          </p>
          {[
            [a[0], a[1]],
            [a[0] + 1, a[1] + 2],
            [a[0] - 1, a[1] + 4],
          ].map((row, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <span className="bg-white px-2 py-1 rounded border">[{row[0]}, {row[1]}]</span>
              <span>+</span>
              <span className="bg-violet-50 text-violet-700 px-2 py-1 rounded border border-violet-200">
                [{b[0]}, {b[1]}]
              </span>
              <span>=</span>
              <span className="bg-blue-600 text-white px-2 py-1 rounded">
                [{row[0] + b[0]}, {row[1] + b[1]}]
              </span>
            </div>
          ))}
        </div>
      )}

      {op === 'dot' && (
        <div className="grid sm:grid-cols-2 gap-4 items-center">
          <svg viewBox="-6 -6 12 12" className="w-full max-w-[240px] mx-auto bg-slate-50 rounded-xl border border-slate-200">
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#cbd5e1" strokeWidth="0.08" />
            <line x1="0" y1="-6" x2="0" y2="6" stroke="#cbd5e1" strokeWidth="0.08" />
            <line x1="0" y1="0" x2={a[0]} y2={-a[1]} stroke="#2563eb" strokeWidth="0.22" />
            <circle cx={a[0]} cy={-a[1]} r="0.3" fill="#2563eb" />
            <line x1="0" y1="0" x2={b[0]} y2={-b[1]} stroke="#7c3aed" strokeWidth="0.22" />
            <circle cx={b[0]} cy={-b[1]} r="0.3" fill="#7c3aed" />
          </svg>
          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2 text-xs sm:text-sm">
            <p className="math-formula text-cyan-300">
              a · b = ({a[0]})({b[0]}) + ({a[1]})({b[1]}) = {dotVal}
            </p>
            <p className="text-slate-300">
              {dotVal === 0
                ? 'Zero Dot Product → Vectors are perpendicular (orthogonal / unrelated)!'
                : dotVal > 0
                ? 'Positive Dot Product → Vectors align in a similar direction.'
                : 'Negative Dot Product → Vectors point in opposing directions.'}
            </p>
          </div>
        </div>
      )}

      {op === 'reshape' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span>Reshape 6 elements into:</span>
            {([2, 3, 6] as const).map((cols) => (
              <button
                key={cols}
                onClick={() => {
                  setReshapedCols(cols);
                  onInteract();
                }}
                className={`px-3 py-1 rounded-lg ${
                  reshapedCols === cols
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {6 / cols} × {cols}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-700 mb-2">
                Original Shape ({6 / reshapedCols} × {reshapedCols})
              </p>
              <div
                className="grid gap-1.5 math-formula font-bold"
                style={{ gridTemplateColumns: `repeat(${reshapedCols}, minmax(0, 1fr))` }}
              >
                {baseArr.map((v) => (
                  <div key={v} className="h-9 bg-blue-600 text-white rounded flex items-center justify-center">
                    {v}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-700 mb-2">
                Transpose Aᵀ ({reshapedCols} × {6 / reshapedCols}) — row i becomes col i
              </p>
              <div
                className="grid gap-1.5 math-formula font-bold"
                style={{ gridTemplateColumns: `repeat(${6 / reshapedCols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: reshapedCols }, (_, r) =>
                  Array.from({ length: 6 / reshapedCols }, (_, c) => baseArr[c * reshapedCols + r])
                )
                  .flat()
                  .map((v, i) => (
                    <div key={i} className="h-9 bg-violet-600 text-white rounded flex items-center justify-center">
                      {v}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
