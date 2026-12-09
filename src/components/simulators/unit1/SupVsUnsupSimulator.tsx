import React, { useState } from 'react';

interface Props {
  onInteract: () => void;
}

const DATA_POINTS = [
  { x: 25, y: 30, label: 'Budget', price: 32 },
  { x: 32, y: 26, label: 'Budget', price: 35 },
  { x: 38, y: 38, label: 'Budget', price: 42 },
  { x: 75, y: 78, label: 'Premium', price: 85 },
  { x: 82, y: 86, label: 'Premium', price: 94 },
  { x: 88, y: 74, label: 'Premium', price: 89 },
];

export const SupVsUnsupSimulator: React.FC<Props> = ({ onInteract }) => {
  const [mode, setMode] = useState<'supervised-clf' | 'supervised-reg' | 'unsupervised'>(
    'supervised-clf'
  );
  const [rlReward, setRlReward] = useState(0);
  const [rlAction, setRlAction] = useState<string>('Waiting for action...');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            Switch Between Labeled (Supervised) &amp; Unlabeled (Unsupervised) Datasets
          </h4>
          <p className="text-xs text-slate-500">
            Watch how the exact same data points look and behave when target labels y are removed!
          </p>
        </div>
        <div className="flex flex-wrap rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          <button
            onClick={() => {
              setMode('supervised-clf');
              onInteract();
            }}
            className={`px-3 py-1.5 rounded-lg ${
              mode === 'supervised-clf' ? 'bg-blue-600 text-white' : 'text-slate-600'
            }`}
          >
            Supervised: Classification
          </button>
          <button
            onClick={() => {
              setMode('supervised-reg');
              onInteract();
            }}
            className={`px-3 py-1.5 rounded-lg ${
              mode === 'supervised-reg' ? 'bg-violet-600 text-white' : 'text-slate-600'
            }`}
          >
            Supervised: Regression
          </button>
          <button
            onClick={() => {
              setMode('unsupervised');
              onInteract();
            }}
            className={`px-3 py-1.5 rounded-lg ${
              mode === 'unsupervised' ? 'bg-cyan-600 text-white' : 'text-slate-600'
            }`}
          >
            Unsupervised: Unlabeled X
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-center">
        <svg viewBox="0 0 240 190" className="w-full bg-slate-50 rounded-xl border border-slate-200">
          <line x1="25" y1="165" x2="225" y2="165" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="25" y1="15" x2="25" y2="165" stroke="#cbd5e1" strokeWidth="1.5" />
          {mode === 'supervised-clf' && (
            <line
              x1="40"
              y1="155"
              x2="205"
              y2="25"
              stroke="#2563eb"
              strokeDasharray="4 4"
              strokeWidth="2"
            />
          )}
          {mode === 'supervised-reg' && (
            <line x1="30" y1="150" x2="215" y2="25" stroke="#7c3aed" strokeWidth="2.5" />
          )}
          {mode === 'unsupervised' && (
            <>
              <circle cx="78" cy="115" r="32" fill="rgba(8,145,178,0.08)" stroke="#0891b2" strokeDasharray="3 3" />
              <circle cx="176" cy="46" r="34" fill="rgba(8,145,178,0.08)" stroke="#0891b2" strokeDasharray="3 3" />
            </>
          )}
          {DATA_POINTS.map((p, i) => {
            const cx = 25 + p.x * 1.85;
            const cy = 165 - p.y * 1.4;
            const fill =
              mode === 'unsupervised'
                ? '#64748b'
                : p.label === 'Budget'
                ? '#2563eb'
                : '#e11d48';
            return (
              <g key={i}>
                <circle cx={cx} cy={cy} r="6" fill={fill} stroke="#fff" strokeWidth="1.5" />
                {mode === 'supervised-reg' && (
                  <text x={cx + 8} y={cy + 3} fontSize="9" fill="#4c1d95" fontWeight="bold">
                    ₹{p.price}L
                  </text>
                )}
                {mode === 'supervised-clf' && (
                  <text x={cx + 8} y={cy + 3} fontSize="9" fill="#1e293b">
                    {p.label}
                  </text>
                )}
              </g>
            );
          })}
          <text x="85" y="182" fontSize="9" fill="#64748b">
            Feature x₁ (e.g. Income / Area) →
          </text>
        </svg>

        <div className="space-y-3 text-xs sm:text-sm">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p className="font-bold text-slate-900">
              {mode === 'supervised-clf'
                ? 'Supervised Classification (Teacher gives category labels)'
                : mode === 'supervised-reg'
                ? 'Supervised Regression (Teacher gives exact numbers)'
                : 'Unsupervised Clustering (NO labels y at all!)'}
            </p>
            <p className="text-slate-600">
              {mode === 'supervised-clf'
                ? 'Every dot has a known class ("Budget" vs "Premium"). The algorithm learns a boundary line to classify future dots.'
                : mode === 'supervised-reg'
                ? 'Every dot has a continuous target (₹32L, ₹85L). The model fits a trend line predicting numbers.'
                : 'All dots look grey—zero labels! The model discovers on its own that dots naturally form two tight groups (dashed rings).'}
            </p>
          </div>

          {/* Bonus Reinforcement Learning context */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900">
                Bonus Context: Reinforcement Learning (Trial &amp; Error)
              </span>
              <span className="math-formula text-xs font-bold text-amber-800">
                Score: {rlReward}
              </span>
            </div>
            <p className="text-xs text-slate-700">{rlAction}</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setRlReward((r) => r + 10);
                  setRlAction('Robot stepped forward safely → +10 Reward!');
                  onInteract();
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
              >
                Good Move (+10)
              </button>
              <button
                onClick={() => {
                  setRlReward((r) => r - 5);
                  setRlAction('Robot bumped wall → −5 Penalty! Learns to avoid.');
                  onInteract();
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Hit Wall (−5)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
