import React, { useMemo, useState } from 'react';
import {
  cutDendrogram,
  DendrogramNode,
  LinkageType,
  runAgglomerativeClustering,
} from '../../../math/unsupervised';

interface Props {
  onInteract: () => void;
}

const HC_POINTS = [
  { label: 'A', x: 1.2, y: 1.5 },
  { label: 'B', x: 1.8, y: 1.2 },
  { label: 'C', x: 2.3, y: 2.1 },
  { label: 'D', x: 5.5, y: 5.2 },
  { label: 'E', x: 6.1, y: 5.9 },
  { label: 'F', x: 8.2, y: 2.0 },
  { label: 'G', x: 8.7, y: 2.6 },
];

const COLORS = ['#2563eb', '#e11d48', '#059669', '#7c3aed', '#d97706', '#0891b2', '#db2777'];

export const HierarchicalSimulator: React.FC<Props> = ({ onInteract }) => {
  const [linkage, setLinkage] = useState<LinkageType>('ward');
  const [cutHeight, setCutHeight] = useState(2.5);

  const hc = useMemo(
    () => runAgglomerativeClustering(HC_POINTS, linkage),
    [linkage]
  );

  const maxH = Math.max(2, hc.root?.height ?? 5);
  const clampedCut = Math.min(maxH + 0.5, cutHeight);
  const clusters = useMemo(
    () => cutDendrogram(hc.root, clampedCut),
    [hc.root, clampedCut]
  );

  const pointClusterMap = new Map<number, number>();
  clusters.forEach((grp, cIdx) => grp.forEach((pIdx) => pointClusterMap.set(pIdx, cIdx)));

  const toDendroX = (order: number) => 25 + (order / (HC_POINTS.length - 1)) * 230;
  const toDendroY = (h: number) => 170 - (h / (maxH * 1.1)) * 145;

  const renderDendroSegments = (node: DendrogramNode): React.ReactNode => {
    if (!node.left || !node.right) return null;
    const lx = toDendroX(node.left.xOrder);
    const ly = toDendroY(node.left.height);
    const rx = toDendroX(node.right.xOrder);
    const ry = toDendroY(node.right.height);
    const py = toDendroY(node.height);

    return (
      <g key={node.id}>
        <line x1={lx} y1={ly} x2={lx} y2={py} stroke="#334155" strokeWidth="2" />
        <line x1={rx} y1={ry} x2={rx} y2={py} stroke="#334155" strokeWidth="2" />
        <line x1={lx} y1={py} x2={rx} y2={py} stroke="#2563eb" strokeWidth="2.2" />
        {renderDendroSegments(node.left)}
        {renderDendroSegments(node.right)}
      </g>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap rounded-xl bg-slate-100 p-1 font-semibold">
          {(
            [
              ['single', 'Single Linkage'],
              ['complete', 'Complete Linkage'],
              ['average', 'Average Linkage'],
              ['ward', "Ward's Method"],
            ] as [LinkageType, string][]
          ).map(([l, lbl]) => (
            <button
              key={l}
              onClick={() => {
                setLinkage(l);
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                linkage === l ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold">
          Clusters Formed at Cut: {clusters.length}
        </span>
      </div>

      <label className="block p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div className="flex justify-between font-bold mb-1">
          <span>Drag Horizontal Dendrogram Cut Height</span>
          <span className="math-formula text-rose-700">Height = {clampedCut.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.2}
          max={Number((maxH + 0.5).toFixed(1))}
          step={0.1}
          value={clampedCut}
          onChange={(e) => {
            setCutHeight(Number(e.target.value));
            onInteract();
          }}
          className="w-full accent-rose-600"
        />
      </label>

      <div className="grid lg:grid-cols-2 gap-4 items-center">
        {/* Dendrogram SVG */}
        <div className="space-y-1">
          <svg viewBox="0 0 280 195" className="w-full bg-slate-50 rounded-xl border border-slate-200">
            {hc.root && renderDendroSegments(hc.root)}
            {/* Cut line */}
            <line
              x1="10"
              y1={toDendroY(clampedCut)}
              x2="270"
              y2={toDendroY(clampedCut)}
              stroke="#e11d48"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            {hc.leavesOrder.map((leaf) => {
              const pIdx = leaf.pointIndices[0];
              const cIdx = pointClusterMap.get(pIdx) ?? 0;
              return (
                <text
                  key={leaf.id}
                  x={toDendroX(leaf.xOrder)}
                  y="186"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fill={COLORS[cIdx % COLORS.length]}
                >
                  {leaf.label}
                </text>
              );
            })}
          </svg>
          <p className="text-[11px] text-slate-500 text-center">
            Count how many vertical lines the red dashed cut intersects → {clusters.length} clusters!
          </p>
        </div>

        {/* 2D Scatter colored by Dendrogram Cut */}
        <div className="space-y-2">
          <svg viewBox="0 0 240 190" className="w-full bg-slate-50 rounded-xl border border-slate-200">
            {HC_POINTS.map((p, idx) => {
              const cIdx = pointClusterMap.get(idx) ?? 0;
              const cx = 20 + (p.x / 10) * 200;
              const cy = 170 - (p.y / 8) * 150;
              return (
                <g key={p.label}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="8"
                    fill={COLORS[cIdx % COLORS.length]}
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={cx}
                    y={cy + 3.5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="bold"
                    fill="#fff"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 max-h-24 overflow-y-auto math-formula">
            {hc.merges.map((m) => (
              <div key={m.step}>
                Merge {m.step}: distance = {m.distance.toFixed(2)} → {m.clusterCountAfter} clusters left
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
