import React, { useMemo, useState } from 'react';
import { runApriori } from '../../../math/unsupervised';
import { Plus, RotateCcw } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

const DEFAULT_BASKETS: string[][] = [
  ['Bread', 'Butter', 'Milk'],
  ['Bread', 'Milk'],
  ['Bread', 'Milk', 'Eggs'],
  ['Bread', 'Butter'],
  ['Milk', 'Eggs'],
  ['Bread', 'Butter', 'Milk'],
  ['Bread', 'Milk'],
  ['Eggs', 'Milk'],
  ['Bread', 'Truffle Oil'],
  ['Milk', 'Eggs'],
];

const SHOP_ITEMS = ['Bread', 'Butter', 'Milk', 'Eggs', 'Truffle Oil'];

export const AprioriSimulator: React.FC<Props> = ({ onInteract }) => {
  const [baskets, setBaskets] = useState<string[][]>(DEFAULT_BASKETS);
  const [minSupport, setMinSupport] = useState(0.3);
  const [minConfidence, setMinConfidence] = useState(0.6);
  const [newBasket, setNewBasket] = useState<string[]>(['Bread', 'Milk']);
  const [activeLevel, setActiveLevel] = useState(0);

  const result = useMemo(
    () => runApriori(baskets, minSupport, minConfidence),
    [baskets, minSupport, minConfidence]
  );

  const clampedLevel = Math.min(activeLevel, Math.max(0, result.levels.length - 1));
  const currentLvl = result.levels[clampedLevel];

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex justify-between font-bold mb-1">
            <span>Minimum Support Threshold</span>
            <span className="math-formula text-blue-700">
              {(minSupport * 100).toFixed(0)}% ({Math.ceil(minSupport * baskets.length)}/{baskets.length} baskets)
            </span>
          </div>
          <input
            type="range"
            min={0.1}
            max={0.8}
            step={0.05}
            value={minSupport}
            onChange={(e) => {
              setMinSupport(Number(e.target.value));
              onInteract();
            }}
            className="w-full accent-blue-600"
          />
        </label>

        <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex justify-between font-bold mb-1">
            <span>Minimum Confidence Threshold</span>
            <span className="math-formula text-violet-700">
              {(minConfidence * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            min={0.2}
            max={0.95}
            step={0.05}
            value={minConfidence}
            onChange={(e) => {
              setMinConfidence(Number(e.target.value));
              onInteract();
            }}
            className="w-full accent-violet-600"
          />
        </label>
      </div>

      {/* Add Transaction Builder */}
      <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-700 mr-1">New Receipt:</span>
          {SHOP_ITEMS.map((item) => {
            const on = newBasket.includes(item);
            return (
              <button
                key={item}
                onClick={() => {
                  setNewBasket((prev) =>
                    prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                  );
                }}
                className={`px-2.5 py-1 rounded-lg border font-medium ${
                  on
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <button
            disabled={newBasket.length === 0}
            onClick={() => {
              setBaskets((prev) => [...prev, newBasket]);
              onInteract();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add Receipt ({baskets.length})
          </button>
          <button
            onClick={() => {
              setBaskets(DEFAULT_BASKETS);
              setMinSupport(0.3);
              setMinConfidence(0.6);
              onInteract();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        {/* Step-by-Step Apriori Pruning */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800">
              Apriori Step-by-Step Candidate Pruning
            </span>
            <div className="flex gap-1">
              {result.levels.map((lvl, idx) => (
                <button
                  key={lvl.k}
                  onClick={() => {
                    setActiveLevel(idx);
                    onInteract();
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold ${
                    clampedLevel === idx
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {lvl.k}-Itemsets
                </button>
              ))}
            </div>
          </div>

          {currentLvl && (
            <div className="space-y-1.5">
              {currentLvl.candidates.map((cand, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-2 rounded-lg border math-formula ${
                    cand.pruned
                      ? 'bg-rose-50 border-rose-200 text-rose-800 line-through opacity-80'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                  }`}
                >
                  <span>{'{' + cand.items.join(', ') + '}'}</span>
                  <span>
                    sup={cand.count}/{baskets.length} ({(cand.support * 100).toFixed(0)}%){' '}
                    {cand.pruned ? 'PRUNED' : 'KEPT'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Discovered Rules with Support, Confidence & Lift */}
        <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3 text-xs">
          <p className="font-bold text-cyan-300 uppercase tracking-wider text-[11px]">
            Strong Association Rules ({result.rules.length} found)
          </p>
          {result.rules.length === 0 ? (
            <p className="text-slate-400">
              No rules pass both Support ≥ {(minSupport * 100).toFixed(0)}% and Confidence ≥{' '}
              {(minConfidence * 100).toFixed(0)}%. Lower a threshold!
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {result.rules.map((r, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-lg bg-slate-800 border border-slate-700 space-y-1"
                >
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-white">
                      {'{' + r.antecedent.join(', ') + '}'} → {'{' + r.consequent.join(', ') + '}'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] math-formula ${
                        r.lift > 1.05
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : r.lift < 0.95
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-slate-600 text-slate-200'
                      }`}
                    >
                      Lift = {r.lift.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 math-formula">
                    Sup: {(r.support * 100).toFixed(0)}% | Conf: {(r.confidence * 100).toFixed(1)}% |{' '}
                    {r.lift > 1.05
                      ? 'Positive Link (>1)'
                      : r.lift < 0.95
                      ? 'Negative (<1)'
                      : 'Independent (=1)'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
