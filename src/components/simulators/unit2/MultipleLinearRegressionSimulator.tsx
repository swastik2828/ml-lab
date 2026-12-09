import React, { useState } from 'react';
import { normalEquationWeights } from '../../../math/statsAndLinearAlgebra';

interface Props {
  onInteract: () => void;
}

export const MultipleLinearRegressionSimulator: React.FC<Props> = ({ onInteract }) => {
  const [area, setArea] = useState(1600);
  const [bedrooms, setBedrooms] = useState(3);
  const [age, setAge] = useState(8);
  const [transitKm, setTransitKm] = useState(1.5);
  const [addRedundantSqM, setAddRedundantSqM] = useState(false);

  // Price model (in Lakhs): 20 + 0.04*Area + 8*Beds - 0.7*Age - 3*Transit
  const price = 20 + 0.04 * area + 8 * bedrooms - 0.7 * age - 3 * transitKm;

  // Deterministic Multicollinearity demo
  const baseRows = [
    [1, 1.0, 2],
    [1, 1.5, 3],
    [1, 2.0, 3],
    [1, 2.5, 4],
    [1, 3.0, 5],
  ];
  const yDemo = [65, 88, 108, 134, 158];

  const cleanWeights = normalEquationWeights(baseRows, yDemo);
  // Add almost-identical column (sq.m. = sq.ft * 0.0929 + tiny 0.001 noise)
  const collinearRows = baseRows.map((r, i) => [
    r[0],
    r[1],
    r[2],
    Number((r[1] * 92.9 + (i % 2 === 0 ? 0.01 : -0.01)).toFixed(3)),
  ]);
  const collinearWeights = normalEquationWeights(collinearRows, yDemo);

  return (
    <div className="space-y-5">
      {/* House Price Simulator */}
      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              1. House Price Multiple Regression Simulator
            </h4>
            <p className="text-xs text-slate-500">
              Move one slider while holding all others constant to isolate that feature’s partial effect βⱼ.
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-blue-600 text-white text-right">
            <p className="text-[10px] uppercase font-bold text-blue-100">Predicted Price</p>
            <p className="text-xl font-bold math-formula">₹{price.toFixed(1)} Lakhs</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>Area (sq. ft.)</span>
              <span className="math-formula text-blue-700">{area}</span>
            </div>
            <input
              type="range"
              min={600}
              max={4000}
              step={100}
              value={area}
              onChange={(e) => {
                setArea(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
            <span className="text-[11px] text-emerald-700">+₹0.04L per sq.ft.</span>
          </label>

          <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>Bedrooms</span>
              <span className="math-formula text-violet-700">{bedrooms}</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={bedrooms}
              onChange={(e) => {
                setBedrooms(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-violet-600"
            />
            <span className="text-[11px] text-emerald-700">+₹8.0L per bedroom</span>
          </label>

          <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>Age (years)</span>
              <span className="math-formula text-amber-700">{age}</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={age}
              onChange={(e) => {
                setAge(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-amber-600"
            />
            <span className="text-[11px] text-rose-700">−₹0.7L per year</span>
          </label>

          <label className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>Transit Dist (km)</span>
              <span className="math-formula text-cyan-700">{transitKm}</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={10}
              step={0.2}
              value={transitKm}
              onChange={(e) => {
                setTransitKm(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-cyan-600"
            />
            <span className="text-[11px] text-rose-700">−₹3.0L per km</span>
          </label>
        </div>
      </div>

      {/* Multicollinearity Demo */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              2. Key Pitfall: Multicollinearity Instability Demo
            </h4>
            <p className="text-xs text-slate-600">
              Toggle adding a duplicate feature ("Area in sq. meters" alongside "Area in 1000 sq.ft.") and watch OLS weights go wild!
            </p>
          </div>
          <button
            onClick={() => {
              setAddRedundantSqM((v) => !v);
              onInteract();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
              addRedundantSqM
                ? 'bg-rose-600 text-white'
                : 'bg-white border border-amber-300 text-amber-900'
            }`}
          >
            {addRedundantSqM ? 'Redundant sq.m. Added (Click to Drop)' : '+ Add Redundant Area (sq.m.)'}
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 text-cyan-300 math-formula text-xs space-y-1">
          {!addRedundantSqM && cleanWeights ? (
            <>
              <div className="text-emerald-300 font-bold">
                Clean Weights: β₀={cleanWeights[0].toFixed(2)}, β(Area_sqft)={cleanWeights[1].toFixed(2)}, β(Beds)={cleanWeights[2].toFixed(2)}
              </div>
              <div className="font-sans text-slate-300">
                Stable, intuitive weights because features tell distinct stories!
              </div>
            </>
          ) : collinearWeights ? (
            <>
              <div className="text-rose-300 font-bold">
                Unstable Weights: β(Area_sqft)={collinearWeights[1].toFixed(1)}, β(Area_sqm)={collinearWeights[3].toFixed(2)}!
              </div>
              <div className="font-sans text-amber-200">
                Look! Adding near-identical Area(sq.m.) caused β(Area_sqft) to swing violently because the model cannot decide how to split credit between twin columns!
              </div>
            </>
          ) : (
            <div className="text-rose-300">Matrix became singular (exact duplicate)!</div>
          )}
        </div>
      </div>
    </div>
  );
};
