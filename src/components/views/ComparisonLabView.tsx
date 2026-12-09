import React, { useState } from 'react';
import { ComparisonSpec, MANDATORY_COMPARISONS } from '../../data/comparisons';
import { sigmoid } from '../../math/classification';
import { minMaxNormalize, standardize } from '../../math/statsAndLinearAlgebra';

const InteractiveMiniComparison: React.FC<{ spec: ComparisonSpec }> = ({ spec }) => {
  const [sliderVal, setSliderVal] = useState(50);
  const [toggleFlag, setToggleFlag] = useState(false);

  switch (spec.interactiveDemoType) {
    case 'norm-vs-std': {
      const vals = [10, 20, 30, sliderVal];
      const mm = minMaxNormalize(vals).scaled;
      const zs = standardize(vals).scaled;
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between font-bold">
            <span>Add/Grow an Outlier in [10, 20, 30, X] → X = {sliderVal}</span>
          </div>
          <input
            type="range"
            min={40}
            max={500}
            step={10}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="grid sm:grid-cols-2 gap-2 math-formula">
            <div className="p-2.5 bg-white rounded-lg border">
              Min-Max: [{mm.map((v) => v.toFixed(2)).join(', ')}]
              <p className="font-sans text-[11px] text-rose-700 mt-1">
                Notice how a huge X squeezes [10, 20, 30] tightly near 0!
              </p>
            </div>
            <div className="p-2.5 bg-white rounded-lg border">
              Z-Score: [{zs.map((v) => v.toFixed(2)).join(', ')}]
              <p className="font-sans text-[11px] text-emerald-700 mt-1">
                Centered around mean 0; keeps relative spread clear.
              </p>
            </div>
          </div>
        </div>
      );
    }

    case 'ridge-vs-lasso': {
      const lam = sliderVal / 25; // 0..4
      const ridgeW = 2.0 / (1 + lam);
      const lassoW = Math.max(0, 2.0 - lam * 0.9);
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between font-bold">
            <span>Penalty Strength λ = {lam.toFixed(2)} on a Weak Feature (Original w = 2.0)</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full accent-violet-600"
          />
          <div className="grid sm:grid-cols-2 gap-2 math-formula">
            <div className="p-2.5 bg-white rounded-lg border">
              Ridge (L2) weight = {ridgeW.toFixed(3)} (Shrinks smoothly, never 0)
            </div>
            <div className="p-2.5 bg-white rounded-lg border font-bold text-violet-800">
              Lasso (L1) weight = {lassoW.toFixed(3)}{' '}
              {lassoW === 0 ? '→ EXACT ZERO (Feature Eliminated!)' : ''}
            </div>
          </div>
        </div>
      );
    }

    case 'mae-mse-rmse': {
      const errors = [2, 2, 2, sliderVal / 5]; // 4th error up to 20
      const mae = errors.reduce((a, b) => a + b, 0) / 4;
      const mse = errors.reduce((a, b) => a + b * b, 0) / 4;
      const rmse = Math.sqrt(mse);
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between font-bold">
            <span>Errors = [2, 2, 2, {(sliderVal / 5).toFixed(1)}] — Grow the 4th Outlier Miss:</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full accent-rose-600"
          />
          <div className="grid grid-cols-3 gap-2 math-formula text-center">
            <div className="p-2 bg-blue-50 rounded-lg border border-blue-200">
              MAE: {mae.toFixed(2)}
            </div>
            <div className="p-2 bg-amber-50 rounded-lg border border-amber-200">
              MSE: {mse.toFixed(1)}
            </div>
            <div className="p-2 bg-rose-50 rounded-lg border border-rose-200 font-bold">
              RMSE: {rmse.toFixed(2)}
            </div>
          </div>
        </div>
      );
    }

    case 'lin-vs-log': {
      const x = (sliderVal - 50) / 10; // -5..+5
      const linOut = 0.5 + 0.35 * x;
      const logOut = sigmoid(x);
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between font-bold">
            <span>Input Score x = {x.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
          <div className="grid sm:grid-cols-2 gap-2 math-formula">
            <div className="p-2.5 bg-white rounded-lg border">
              Linear Output: {linOut.toFixed(2)}{' '}
              {linOut < 0 || linOut > 1 ? '← Invalid probability!' : ''}
            </div>
            <div className="p-2.5 bg-white rounded-lg border text-emerald-700 font-bold">
              Logistic σ(x): {(logOut * 100).toFixed(1)}% (Always in 0–100%!)
            </div>
          </div>
        </div>
      );
    }

    case 'gini-vs-entropy': {
      const p1 = sliderVal / 100;
      const p0 = 1 - p1;
      const gini = 1 - (p1 * p1 + p0 * p0);
      const ent =
        (p1 > 0 ? -p1 * Math.log2(p1) : 0) + (p0 > 0 ? -p0 * Math.log2(p0) : 0);
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between font-bold">
            <span>Class Split: {sliderVal}% Positive / {100 - sliderVal}% Negative</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="grid grid-cols-2 gap-2 math-formula">
            <div className="p-2.5 bg-white rounded-lg border">
              Gini Impurity: {gini.toFixed(3)} (max 0.500)
            </div>
            <div className="p-2.5 bg-white rounded-lg border">
              Entropy H: {ent.toFixed(3)} (max 1.000)
            </div>
          </div>
        </div>
      );
    }

    case 'sup-conf-lift': {
      const both = Math.round((sliderVal / 100) * 30); // out of 30 Bread
      const sup = both / 100;
      const conf = both / 30;
      const lift = conf / 0.4; // assuming Milk = 40/100
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <div className="flex justify-between font-bold">
            <span>Out of 100 Receipts (30 Bread, 40 Milk) → Both = {both}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
          <div className="grid grid-cols-3 gap-2 math-formula text-center">
            <div className="p-2 bg-white rounded-lg border">Sup: {(sup * 100).toFixed(0)}%</div>
            <div className="p-2 bg-white rounded-lg border">Conf: {(conf * 100).toFixed(0)}%</div>
            <div
              className={`p-2 rounded-lg border font-bold ${
                lift > 1.05
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : lift < 0.95
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-slate-100'
              }`}
            >
              Lift: {lift.toFixed(2)}
            </div>
          </div>
        </div>
      );
    }

    default:
      return (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-slate-800">
              Scenario Switcher: {toggleFlag ? spec.rightTitle : spec.leftTitle}
            </p>
            <p className="text-slate-600 mt-0.5">
              {toggleFlag ? spec.whenToUseRight : spec.whenToUseLeft}
            </p>
          </div>
          <button
            onClick={() => setToggleFlag((f) => !f)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
          >
            Switch to {toggleFlag ? spec.leftTitle : spec.rightTitle}
          </button>
        </div>
      );
  }
};

export const ComparisonLabView: React.FC = () => {
  const [selectedId, setSelectedId] = useState(MANDATORY_COMPARISONS[0].id);
  const spec =
    MANDATORY_COMPARISONS.find((c) => c.id === selectedId) ?? MANDATORY_COMPARISONS[0];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Comparison Lab (All 15 Side-by-Side Comparisons)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Master commonly confused Machine Learning pairs with visual tables, interactive mini-simulators, and "When to Use" rules.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MANDATORY_COMPARISONS.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                c.id === spec.id
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
              {spec.unitHint}
            </span>
            <h3 className="text-xl font-bold text-slate-900">{spec.title}</h3>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-200 text-sm text-slate-800 font-medium">
          <strong>Key Difference: </strong>
          {spec.coreDifference}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50">
                <th className="py-2.5 px-3 font-bold text-slate-600">Aspect</th>
                <th className="py-2.5 px-3 font-bold text-blue-700">{spec.leftTitle}</th>
                {spec.middleTitle && (
                  <th className="py-2.5 px-3 font-bold text-cyan-700">
                    {spec.middleTitle}
                  </th>
                )}
                <th className="py-2.5 px-3 font-bold text-violet-700">{spec.rightTitle}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {spec.rows.map((r) => (
                <tr key={r.aspect}>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{r.aspect}</td>
                  <td className="py-2.5 px-3 text-slate-700">{r.left}</td>
                  {spec.middleTitle && (
                    <td className="py-2.5 px-3 text-slate-700">{r.middle}</td>
                  )}
                  <td className="py-2.5 px-3 text-slate-700">{r.right}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <InteractiveMiniComparison spec={spec} />

        <div className={`grid ${spec.middleTitle ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-3 text-xs`}>
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
            <p className="font-bold text-blue-900 mb-1">When to use {spec.leftTitle}</p>
            <p className="text-slate-700">{spec.whenToUseLeft}</p>
          </div>
          {spec.middleTitle && spec.whenToUseMiddle && (
            <div className="p-3.5 rounded-xl bg-cyan-50 border border-cyan-200">
              <p className="font-bold text-cyan-900 mb-1">
                When to use {spec.middleTitle}
              </p>
              <p className="text-slate-700">{spec.whenToUseMiddle}</p>
            </div>
          )}
          <div className="p-3.5 rounded-xl bg-violet-50 border border-violet-200">
            <p className="font-bold text-violet-900 mb-1">When to use {spec.rightTitle}</p>
            <p className="text-slate-700">{spec.whenToUseRight}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
