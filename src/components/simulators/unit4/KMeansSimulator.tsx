import React, { useEffect, useMemo, useState } from 'react';
import {
  assignKMeansClusters,
  ClusterPoint2D,
  computeSilhouetteScore,
  initKMeansCentroids,
  mulberry32,
  updateKMeansCentroids,
} from '../../../math/unsupervised';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

interface KMeansSnapshot {
  iteration: number;
  phase: 'init' | 'assign' | 'update' | 'converged';
  centroids: [number, number][];
  centroidHistory: [number, number][][];
  assignments: number[];
  wcss: number;
  silhouette: number;
  message: string;
}

const CLUSTER_COLORS = ['#2563eb', '#e11d48', '#059669', '#7c3aed', '#d97706', '#0891b2'];

function generatePresetPoints(preset: '3blobs' | '4blobs' | 'scatter', seed = 17): ClusterPoint2D[] {
  const rng = mulberry32(seed);
  const pts: ClusterPoint2D[] = [];
  if (preset === 'scatter') {
    for (let i = 0; i < 24; i++) {
      pts.push({ id: `s-${i}`, x: 1 + rng() * 8, y: 1 + rng() * 8 });
    }
    return pts;
  }
  const centers =
    preset === '3blobs'
      ? [
          [2.5, 2.5],
          [7.5, 3.0],
          [5.0, 7.8],
        ]
      : [
          [2.5, 2.5],
          [7.5, 2.5],
          [2.5, 7.5],
          [7.5, 7.5],
        ];
  let idx = 0;
  for (const [cx, cy] of centers) {
    for (let i = 0; i < 8; i++) {
      pts.push({
        id: `p-${idx++}`,
        x: Math.max(0.5, Math.min(9.5, cx + (rng() - 0.5) * 2.1)),
        y: Math.max(0.5, Math.min(9.5, cy + (rng() - 0.5) * 2.1)),
      });
    }
  }
  return pts;
}

export const KMeansSimulator: React.FC<Props> = ({ onInteract }) => {
  const [preset, setPreset] = useState<'3blobs' | '4blobs' | 'scatter'>('3blobs');
  const [points, setPoints] = useState<ClusterPoint2D[]>(() => generatePresetPoints('3blobs'));
  const [k, setK] = useState(3);
  const [initMethod, setInitMethod] = useState<'kmeans++' | 'random'>('kmeans++');
  const [seed, setSeed] = useState(42);
  const [playing, setPlaying] = useState(false);

  const buildInitialSnapshot = (
    pts: ClusterPoint2D[],
    kVal: number,
    method: 'kmeans++' | 'random',
    s: number
  ): KMeansSnapshot => {
    const centroids = initKMeansCentroids(pts, kVal, method, s);
    return {
      iteration: 0,
      phase: 'init',
      centroids,
      centroidHistory: [centroids],
      assignments: pts.map(() => -1),
      wcss: 0,
      silhouette: 0,
      message: `Initialized ${kVal} centroids using ${
        method === 'kmeans++' ? 'K-Means++ (spread apart)' : 'Random picks'
      }. Press Step Forward to Assign points!`,
    };
  };

  const [snapshots, setSnapshots] = useState<KMeansSnapshot[]>(() => [
    buildInitialSnapshot(generatePresetPoints('3blobs'), 3, 'kmeans++', 42),
  ]);
  const [cursor, setCursor] = useState(0);

  const current = snapshots[cursor];

  const resetSimulation = (
    nextPts = points,
    nextK = k,
    nextMethod = initMethod,
    nextSeed = seed
  ) => {
    setPlaying(false);
    const snap0 = buildInitialSnapshot(nextPts, nextK, nextMethod, nextSeed);
    setSnapshots([snap0]);
    setCursor(0);
  };

  const stepForward = () => {
    if (cursor < snapshots.length - 1) {
      setCursor((c) => c + 1);
      onInteract();
      return;
    }
    const last = snapshots[snapshots.length - 1];
    if (last.phase === 'converged') {
      setPlaying(false);
      return;
    }

    if (last.phase === 'init' || last.phase === 'update') {
      const { assignments, wcss } = assignKMeansClusters(points, last.centroids);
      const sil = computeSilhouetteScore(points, assignments, k);
      const next: KMeansSnapshot = {
        iteration: last.iteration + (last.phase === 'init' ? 1 : 0),
        phase: 'assign',
        centroids: last.centroids,
        centroidHistory: last.centroidHistory,
        assignments,
        wcss,
        silhouette: sil,
        message: `Iteration ${
          last.iteration + (last.phase === 'init' ? 1 : 0)
        } (Assign): Each point colored by nearest centroid. WCSS = ${wcss.toFixed(1)}.`,
      };
      setSnapshots((prev) => [...prev, next]);
      setCursor((c) => c + 1);
    } else if (last.phase === 'assign') {
      const { centroids: updated, maxShift } = updateKMeansCentroids(
        points,
        last.assignments,
        last.centroids
      );
      const converged = maxShift < 1e-4;
      const { wcss } = assignKMeansClusters(points, updated);
      const sil = computeSilhouetteScore(points, last.assignments, k);
      const next: KMeansSnapshot = {
        iteration: converged ? last.iteration : last.iteration + 1,
        phase: converged ? 'converged' : 'update',
        centroids: updated,
        centroidHistory: [...last.centroidHistory, updated],
        assignments: last.assignments,
        wcss: converged ? wcss : last.wcss,
        silhouette: sil,
        message: converged
          ? `Converged! Centroids stopped moving (max shift = ${maxShift.toFixed(4)}). Final WCSS = ${wcss.toFixed(1)}, Silhouette = ${sil.toFixed(2)}.`
          : `Iteration ${last.iteration} (Update): Moved each centroid to exact mean of its assigned points (max shift = ${maxShift.toFixed(2)}). Next: re-assign!`,
      };
      setSnapshots((prev) => [...prev, next]);
      setCursor((c) => c + 1);
      if (converged) setPlaying(false);
    }
    onInteract();
  };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      stepForward();
    }, 900);
    return () => window.clearInterval(id);
  });

  // Elbow curve for K=1..6 on current points
  const elbowData = useMemo(() => {
    return [1, 2, 3, 4, 5, 6].map((kTest) => {
      let cents = initKMeansCentroids(points, kTest, 'kmeans++', 42);
      let assigns = points.map(() => 0);
      let wcssVal = 0;
      for (let it = 0; it < 12; it++) {
        const res = assignKMeansClusters(points, cents);
        assigns = res.assignments;
        wcssVal = res.wcss;
        const upd = updateKMeansCentroids(points, assigns, cents);
        cents = upd.centroids;
        if (upd.maxShift < 1e-4) break;
      }
      return { k: kTest, wcss: wcssVal };
    });
  }, [points]);

  const maxElbow = Math.max(10, ...elbowData.map((d) => d.wcss));
  const toSvgX = (x: number) => 20 + (x / 10) * 260;
  const toSvgY = (y: number) => 240 - (y / 10) * 220;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 300;
    const sy = ((e.clientY - rect.top) / rect.height) * 260;
    const x = Math.max(0.4, Math.min(9.6, ((sx - 20) / 260) * 10));
    const y = Math.max(0.4, Math.min(9.6, ((240 - sy) / 220) * 10));
    const nextPts = [...points, { id: `u-${Date.now()}`, x, y }];
    setPoints(nextPts);
    resetSimulation(nextPts, k, initMethod, seed);
    onInteract();
  };

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5 font-semibold">
          {(
            [
              ['3blobs', '3 Clusters'],
              ['4blobs', '4 Clusters'],
              ['scatter', 'Random Scatter'],
            ] as const
          ).map(([p, lbl]) => (
            <button
              key={p}
              onClick={() => {
                setPreset(p);
                const pts = generatePresetPoints(p, seed);
                setPoints(pts);
                resetSimulation(pts, k, initMethod, seed);
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                preset === p ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 font-semibold">
          <button
            onClick={() => {
              const nextM = initMethod === 'kmeans++' ? 'random' : 'kmeans++';
              setInitMethod(nextM);
              resetSimulation(points, k, nextM, seed);
              onInteract();
            }}
            className="px-3 py-1.5 rounded-lg bg-violet-50 text-violet-800 border border-violet-200"
          >
            Init: {initMethod === 'kmeans++' ? 'K-Means++' : 'Random'}
          </button>
          <button
            onClick={() => {
              const ns = seed + 7;
              setSeed(ns);
              resetSimulation(points, k, initMethod, ns);
              onInteract();
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            New Starts
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 items-start">
        {/* Main K-Means Plot */}
        <div className="lg:col-span-2 space-y-2">
          <svg
            viewBox="0 0 300 260"
            onClick={handleSvgClick}
            className="w-full bg-slate-50 rounded-xl border border-slate-200 cursor-crosshair"
          >
            <line x1="20" y1="240" x2="285" y2="240" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="20" y1="15" x2="20" y2="240" stroke="#cbd5e1" strokeWidth="1.5" />

            {/* Centroid movement trails */}
            {current.centroidHistory.length > 1 &&
              Array.from({ length: k }, (_, cIdx) => {
                const trail = current.centroidHistory
                  .map((h) => h[cIdx])
                  .filter(Boolean)
                  .map(([cx, cy]) => `${toSvgX(cx)},${toSvgY(cy)}`)
                  .join(' ');
                return (
                  <polyline
                    key={`trail-${cIdx}`}
                    fill="none"
                    stroke={CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length]}
                    strokeWidth="1.8"
                    strokeDasharray="3 3"
                    opacity="0.65"
                    points={trail}
                  />
                );
              })}

            {/* Data points */}
            {points.map((pt, i) => {
              const cIdx = current.assignments[i];
              const color =
                cIdx >= 0 ? CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length] : '#64748b';
              return (
                <circle
                  key={pt.id}
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r="4.5"
                  fill={color}
                  stroke="#fff"
                  strokeWidth="1.2"
                />
              );
            })}

            {/* Centroids (X markers / large ringed squares) */}
            {current.centroids.map(([cx, cy], cIdx) => {
              const color = CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length];
              return (
                <g key={`c-${cIdx}`}>
                  <circle
                    cx={toSvgX(cx)}
                    cy={toSvgY(cy)}
                    r="8"
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="2.5"
                  />
                  <text
                    x={toSvgX(cx)}
                    y={toSvgY(cy) + 3.2}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="bold"
                    fill="#fff"
                  >
                    {cIdx + 1}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-[11px] text-slate-500">
            Click anywhere on the canvas to place extra points. Numbered circles = Pizza Delivery Hubs (Centroids). Dashed lines = centroid movement trail.
          </p>
        </div>

        {/* Playback, K slider, WCSS, Elbow Plot */}
        <div className="space-y-3 text-xs">
          <label className="block p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-bold mb-1">
              <span>Number of Clusters (K)</span>
              <span className="math-formula text-blue-700">K = {k}</span>
            </div>
            <input
              type="range"
              min={2}
              max={6}
              step={1}
              value={k}
              onChange={(e) => {
                const nk = Number(e.target.value);
                setK(nk);
                resetSimulation(points, nk, initMethod, seed);
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
          </label>

          {/* Playback Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setPlaying(false);
                setCursor((c) => Math.max(0, c - 1));
                onInteract();
              }}
              disabled={cursor === 0}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 disabled:opacity-40"
              title="Step Backward"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setPlaying((p) => !p);
                onInteract();
              }}
              disabled={current.phase === 'converged' && cursor === snapshots.length - 1}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-40"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? 'Pause' : 'Auto Play'}
            </button>
            <button
              onClick={stepForward}
              disabled={current.phase === 'converged' && cursor === snapshots.length - 1}
              className="p-2 rounded-xl bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-40"
              title="Step Forward"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                resetSimulation();
                onInteract();
              }}
              className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
              title="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          {/* Live State Box */}
          <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1.5">
            <div className="flex justify-between items-center text-[11px] uppercase text-cyan-400 font-bold">
              <span>Phase: {current.phase}</span>
              <span>Iter {current.iteration}</span>
            </div>
            <p className="text-slate-200 leading-relaxed">{current.message}</p>
            {current.phase !== 'init' && (
              <div className="pt-1.5 border-t border-slate-700 flex justify-between math-formula text-emerald-300 font-bold">
                <span>WCSS: {current.wcss.toFixed(1)}</span>
                <span>Silhouette: {current.silhouette.toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Elbow Method Plot */}
          <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
            <p className="font-bold text-slate-800">Elbow Method (WCSS vs K=1..6)</p>
            <svg viewBox="0 0 210 95" className="w-full bg-slate-50 rounded border border-slate-100">
              <polyline
                fill="none"
                stroke="#7c3aed"
                strokeWidth="2"
                points={elbowData
                  .map((d) => `${20 + (d.k - 1) * 34},${78 - (d.wcss / maxElbow) * 62}`)
                  .join(' ')}
              />
              {elbowData.map((d) => (
                <g key={d.k}>
                  <circle
                    cx={20 + (d.k - 1) * 34}
                    cy={78 - (d.wcss / maxElbow) * 62}
                    r={d.k === k ? 5 : 3.2}
                    fill={d.k === k ? '#e11d48' : '#7c3aed'}
                  />
                  <text x={17 + (d.k - 1) * 34} y="90" fontSize="8" fill="#64748b">
                    {d.k}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
