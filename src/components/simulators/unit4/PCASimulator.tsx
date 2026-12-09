import React, { useMemo, useState } from 'react';
import { computePCA2D } from '../../../math/unsupervised';

interface Props {
  onInteract: () => void;
}

const PCA_PRESETS: Record<'correlated' | 'wide' | 'circular', { x: number; y: number }[]> = {
  correlated: [
    { x: 1, y: 1.5 },
    { x: 2, y: 2.3 },
    { x: 3, y: 2.9 },
    { x: 4, y: 4.2 },
    { x: 5, y: 4.8 },
    { x: 6, y: 6.1 },
    { x: 7, y: 6.7 },
    { x: 8, y: 8.1 },
  ],
  wide: [
    { x: 1, y: 3.2 },
    { x: 2, y: 4.5 },
    { x: 3, y: 2.8 },
    { x: 4, y: 5.5 },
    { x: 5, y: 4.1 },
    { x: 6, y: 6.8 },
    { x: 7, y: 5.2 },
    { x: 8, y: 7.4 },
  ],
  circular: [
    { x: 3, y: 5 },
    { x: 5, y: 7 },
    { x: 7, y: 5 },
    { x: 5, y: 3 },
    { x: 3.6, y: 6.4 },
    { x: 6.4, y: 6.4 },
    { x: 3.6, y: 3.6 },
    { x: 6.4, y: 3.6 },
  ],
};

export const PCASimulator: React.FC<Props> = ({ onInteract }) => {
  const [preset, setPreset] = useState<'correlated' | 'wide' | 'circular'>('correlated');
  const [points, setPoints] = useState(PCA_PRESETS.correlated);
  const [keepComponents, setKeepComponents] = useState<1 | 2>(1);

  const pca = useMemo(() => computePCA2D(points), [points]);

  const toSvgX = (zx: number) => 140 + zx * 45;
  const toSvgY = (zy: number) => 120 - zy * 45;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 280;
    const sy = ((e.clientY - rect.top) / rect.height) * 240;
    const x = 4.5 + ((sx - 140) / 45) * 2.2;
    const y = 4.5 + ((120 - sy) / 45) * 2.2;
    setPoints((prev) => [...prev, { x, y }]);
    onInteract();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5 font-semibold">
          {(
            [
              ['correlated', 'Strong Diagonal (High Compression)'],
              ['wide', 'Moderate Spread'],
              ['circular', 'Circular (Low Compression)'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => {
                setPreset(k);
                setPoints(PCA_PRESETS[k]);
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                preset === k ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1 font-semibold">
          <button
            onClick={() => {
              setKeepComponents(1);
              onInteract();
            }}
            className={`px-3 py-1 rounded-lg ${
              keepComponents === 1 ? 'bg-violet-600 text-white' : 'text-slate-600'
            }`}
          >
            Compress to k = 1 (PC1 only)
          </button>
          <button
            onClick={() => {
              setKeepComponents(2);
              onInteract();
            }}
            className={`px-3 py-1 rounded-lg ${
              keepComponents === 2 ? 'bg-violet-600 text-white' : 'text-slate-600'
            }`}
          >
            Keep k = 2 (Original 2D)
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        {/* Standardized PCA Scatter + Eigenvectors + Projections */}
        <div className="space-y-1.5">
          <svg
            viewBox="0 0 280 240"
            onClick={handleSvgClick}
            className="w-full bg-slate-900 rounded-xl border border-slate-700 cursor-crosshair"
          >
            <line x1="140" y1="10" x2="140" y2="230" stroke="#334155" />
            <line x1="10" y1="120" x2="270" y2="120" stroke="#334155" />

            {/* PC1 axis line */}
            <line
              x1={toSvgX(-pca.pc1[0] * 3)}
              y1={toSvgY(-pca.pc1[1] * 3)}
              x2={toSvgX(pca.pc1[0] * 3)}
              y2={toSvgY(pca.pc1[1] * 3)}
              stroke="#22d3ee"
              strokeWidth="2.5"
            />
            {/* PC2 perpendicular axis */}
            <line
              x1={toSvgX(-pca.pc2[0] * 2.2)}
              y1={toSvgY(-pca.pc2[1] * 2.2)}
              x2={toSvgX(pca.pc2[0] * 2.2)}
              y2={toSvgY(pca.pc2[1] * 2.2)}
              stroke="#a78bfa"
              strokeDasharray="4 4"
              strokeWidth="1.8"
            />

            {/* Standardized points & projection drop lines when k=1 */}
            {pca.standardized.map(([zx, zy], i) => {
              const [rx, ry] = pca.reconstructed2DFromPC1[i];
              return (
                <g key={i}>
                  {keepComponents === 1 && (
                    <>
                      <line
                        x1={toSvgX(zx)}
                        y1={toSvgY(zy)}
                        x2={toSvgX(rx)}
                        y2={toSvgY(ry)}
                        stroke="#f43f5e"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                      <circle cx={toSvgX(rx)} cy={toSvgY(ry)} r="4" fill="#22d3ee" />
                    </>
                  )}
                  <circle
                    cx={toSvgX(zx)}
                    cy={toSvgY(zy)}
                    r="4.5"
                    fill={keepComponents === 2 ? '#34d399' : '#f8fafc'}
                    opacity={keepComponents === 1 ? 0.55 : 1}
                  />
                </g>
              );
            })}

            <text x="12" y="18" fontSize="9.5" fill="#22d3ee" fontWeight="bold">
              Cyan = PC1 (Max Variance) | Violet = PC2 (Perpendicular)
            </text>
          </svg>
          <p className="text-[11px] text-slate-500">
            White dots = standardized data. Cyan dots = compressed 1D projections onto PC1. Red dashed = tiny information lost!
          </p>
        </div>

        {/* 5-Step Mechanics Inspector */}
        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 math-formula space-y-1.5">
            <p className="font-sans font-bold text-slate-800">
              Step 2 &amp; 3: Covariance Matrix &amp; Unit I Eigenvalues
            </p>
            <div>
              Cov = [[{pca.covMatrix[0][0].toFixed(2)}, {pca.covMatrix[0][1].toFixed(2)}], [{pca.covMatrix[1][0].toFixed(2)}, {pca.covMatrix[1][1].toFixed(2)}]]
            </div>
            <div className="text-cyan-700 font-bold">
              PC1: v₁=[{pca.pc1[0].toFixed(2)}, {pca.pc1[1].toFixed(2)}], λ₁={pca.eigenvalues[0].toFixed(2)}
            </div>
            <div className="text-violet-700 font-bold">
              PC2: v₂=[{pca.pc2[0].toFixed(2)}, {pca.pc2[1].toFixed(2)}], λ₂={pca.eigenvalues[1].toFixed(2)}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
            <p className="font-bold text-slate-800">
              Step 4: Explained Variance Ratio (λᵢ / Σλ)
            </p>
            <div>
              <div className="flex justify-between mb-1">
                <span>PC1 Variance Preserved</span>
                <span className="math-formula font-bold text-cyan-700">
                  {(pca.explainedVarianceRatio[0] * 100).toFixed(1)}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-cyan-500"
                  style={{ width: `${pca.explainedVarianceRatio[0] * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>PC2 Remaining Variance</span>
                <span className="math-formula font-bold text-violet-700">
                  {(pca.explainedVarianceRatio[1] * 100).toFixed(1)}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-violet-500"
                  style={{ width: `${pca.explainedVarianceRatio[1] * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 text-emerald-300 math-formula">
            {keepComponents === 1
              ? `Compressed 2D → 1D! Preserved ${(pca.explainedVarianceRatio[0] * 100).toFixed(1)}% variance (Reconstruction MSE = ${pca.reconstructionMSE.toFixed(3)}).`
              : 'Keeping k=2 preserves 100.0% of variance (0 compression loss).'}
          </div>
        </div>
      </div>
    </div>
  );
};
