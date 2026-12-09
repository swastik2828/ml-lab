import React, { useState } from 'react';
import {
  buildDecisionTree,
  DecisionTreeNode,
  TreeSample,
} from '../../../math/classification';

interface Props {
  onInteract: () => void;
}

const LOAN_DATA: TreeSample[] = [
  { features: { CreditScore: 760, IncomeK: 85 }, label: 'Approve' },
  { features: { CreditScore: 740, IncomeK: 65 }, label: 'Approve' },
  { features: { CreditScore: 710, IncomeK: 90 }, label: 'Approve' },
  { features: { CreditScore: 690, IncomeK: 75 }, label: 'Approve' },
  { features: { CreditScore: 680, IncomeK: 40 }, label: 'Reject' },
  { features: { CreditScore: 640, IncomeK: 95 }, label: 'Approve' },
  { features: { CreditScore: 620, IncomeK: 45 }, label: 'Reject' },
  { features: { CreditScore: 590, IncomeK: 55 }, label: 'Reject' },
  { features: { CreditScore: 560, IncomeK: 35 }, label: 'Reject' },
  { features: { CreditScore: 540, IncomeK: 50 }, label: 'Reject' },
];

const TreeNodeBox: React.FC<{ node: DecisionTreeNode }> = ({ node }) => {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`px-3 py-2 rounded-xl border text-center text-[11px] shadow-sm min-w-[130px] ${
          node.isLeaf
            ? node.predictedClass === 'Approve'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
              : 'bg-rose-50 border-rose-400 text-rose-900'
            : 'bg-white border-blue-400 text-slate-900'
        }`}
      >
        <div className="font-bold">
          {node.isLeaf
            ? `Leaf: ${node.predictedClass}`
            : `${node.splitFeature} ≤ ${node.splitThreshold?.toFixed(0)}?`}
        </div>
        <div className="text-[10px] text-slate-500 math-formula">
          n={node.samples} | imp={node.impurity.toFixed(2)}
        </div>
        <div className="text-[10px] text-slate-600">
          {Object.entries(node.classCounts)
            .map(([k, v]) => `${k}:${v}`)
            .join(', ')}
        </div>
      </div>

      {!node.isLeaf && node.left && node.right && (
        <div className="flex gap-4 mt-3 pt-3 border-t border-slate-300 relative">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold text-emerald-700 mb-1">True (≤)</span>
            <TreeNodeBox node={node.left} />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold text-rose-700 mb-1">False (&gt;)</span>
            <TreeNodeBox node={node.right} />
          </div>
        </div>
      )}
    </div>
  );
};

export const DecisionTreeSimulator: React.FC<Props> = ({ onInteract }) => {
  const [criterion, setCriterion] = useState<'gini' | 'entropy'>('gini');
  const [maxDepth, setMaxDepth] = useState(2);
  const [minSamplesSplit, setMinSamplesSplit] = useState(2);

  const tree = buildDecisionTree(
    LOAN_DATA,
    ['CreditScore', 'IncomeK'],
    criterion,
    maxDepth,
    minSamplesSplit
  );

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
          <span className="font-bold text-slate-700 mb-1.5">Impurity Scoreboard</span>
          <div className="flex gap-1.5 font-semibold">
            <button
              onClick={() => {
                setCriterion('gini');
                onInteract();
              }}
              className={`flex-1 py-1.5 rounded-lg ${
                criterion === 'gini' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200'
              }`}
            >
              Gini (CART)
            </button>
            <button
              onClick={() => {
                setCriterion('entropy');
                onInteract();
              }}
              className={`flex-1 py-1.5 rounded-lg ${
                criterion === 'entropy' ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200'
              }`}
            >
              Entropy (ID3)
            </button>
          </div>
        </div>

        <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex justify-between font-bold mb-1">
            <span>Pre-Pruning: max_depth</span>
            <span className="math-formula text-blue-700">{maxDepth}</span>
          </div>
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={maxDepth}
            onChange={(e) => {
              setMaxDepth(Number(e.target.value));
              onInteract();
            }}
            className="w-full accent-blue-600"
          />
        </label>

        <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex justify-between font-bold mb-1">
            <span>min_samples_split</span>
            <span className="math-formula text-violet-700">{minSamplesSplit}</span>
          </div>
          <input
            type="range"
            min={2}
            max={8}
            step={1}
            value={minSamplesSplit}
            onChange={(e) => {
              setMinSamplesSplit(Number(e.target.value));
              onInteract();
            }}
            className="w-full accent-violet-600"
          />
        </label>
      </div>

      {/* Tree Visualization */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 overflow-x-auto flex justify-center">
        <TreeNodeBox node={tree} />
      </div>

      {/* Candidate Split Inspector */}
      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
          <p className="font-bold text-slate-800">
            Why Did the Root Pick "{tree.splitFeature} ≤ {tree.splitThreshold?.toFixed(0)}"?
          </p>
          {tree.candidates && tree.candidates.length > 0 ? (
            <div className="space-y-1 math-formula">
              {tree.candidates.slice(0, 4).map((c, idx) => (
                <div
                  key={idx}
                  className={`flex justify-between p-1.5 rounded ${
                    idx === 0
                      ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-200'
                      : 'bg-slate-50 text-slate-600'
                  }`}
                >
                  <span>
                    {c.feature} ≤ {c.threshold.toFixed(0)}
                  </span>
                  <span>Gain = {c.gain.toFixed(3)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">Node stopped splitting due to pruning limits.</p>
          )}
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <p className="font-bold text-slate-800 mb-2">Sample Loan Dataset (10 rows)</p>
          <div className="grid grid-cols-2 gap-1.5 math-formula text-[11px]">
            {LOAN_DATA.map((r, i) => (
              <div
                key={i}
                className="flex justify-between px-2 py-1 rounded bg-slate-50 border border-slate-100"
              >
                <span>
                  CS:{r.features.CreditScore}, ₹{r.features.IncomeK}k
                </span>
                <span
                  className={
                    r.label === 'Approve' ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'
                  }
                >
                  {r.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
