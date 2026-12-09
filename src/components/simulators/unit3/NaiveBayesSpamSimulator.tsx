import React, { useState } from 'react';
import { evaluateMultinomialNaiveBayes } from '../../../math/classification';

interface Props {
  onInteract: () => void;
}

const SPAM_COUNTS: Record<string, number> = {
  free: 12,
  money: 10,
  win: 8,
  urgent: 6,
  meeting: 1,
  report: 1,
  cryptocurrency: 2,
};

const HAM_COUNTS: Record<string, number> = {
  free: 1,
  money: 1,
  win: 1,
  urgent: 2,
  meeting: 14,
  report: 12,
  cryptocurrency: 0, // Zero in Not Spam -> demonstrates Laplace Smoothing!
};

const AVAILABLE_WORDS = Object.keys(SPAM_COUNTS);

export const NaiveBayesSpamSimulator: React.FC<Props> = ({ onInteract }) => {
  const [selectedWords, setSelectedWords] = useState<string[]>(['free', 'money']);
  const [laplaceOn, setLaplaceOn] = useState(true);

  const toggleWord = (w: string) => {
    setSelectedWords((prev) =>
      prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w]
    );
    onInteract();
  };

  const result = evaluateMultinomialNaiveBayes(
    selectedWords,
    SPAM_COUNTS,
    HAM_COUNTS,
    20,
    80,
    laplaceOn ? 1 : 0
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs">
          <p className="font-bold text-slate-800">Click words to add/remove them from the incoming email:</p>
          <p className="text-slate-500">
            Notice "cryptocurrency" appeared 0 times in Not-Spam training emails!
          </p>
        </div>

        <button
          onClick={() => {
            setLaplaceOn((v) => !v);
            onInteract();
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            laplaceOn
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          Laplace Smoothing (+1): {laplaceOn ? 'ON' : 'OFF (Zero-Danger!)'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {AVAILABLE_WORDS.map((w) => {
          const active = selectedWords.includes(w);
          return (
            <button
              key={w}
              onClick={() => toggleWord(w)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {active ? '✓ ' : '+ '}
              {w}
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
          <p className="font-bold text-slate-800">
            Step-by-Step Probability Breakdown (Prior: 20% Spam, 80% Not Spam)
          </p>
          {result.wordStats.length === 0 ? (
            <p className="text-slate-500">Select at least one word above to see likelihoods.</p>
          ) : (
            <div className="space-y-1.5 math-formula">
              {result.wordStats.map((ws) => (
                <div
                  key={ws.word}
                  className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200"
                >
                  <span className="font-sans font-bold text-slate-800">"{ws.word}"</span>
                  <span className="text-rose-700">
                    P(|Spam)={ws.pGivenSpam.toFixed(3)}
                  </span>
                  <span
                    className={
                      ws.pGivenHam === 0 ? 'text-amber-700 font-bold' : 'text-emerald-700'
                    }
                  >
                    P(|Safe)={ws.pGivenHam.toFixed(3)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
          <div className="text-xs text-slate-400 uppercase font-bold">
            Posterior Prediction
          </div>
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-rose-300">P(Spam | Words)</span>
                <span className="math-formula">{(result.posteriorSpam * 100).toFixed(1)}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all"
                  style={{ width: `${result.posteriorSpam * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-emerald-300">P(Not Spam | Words)</span>
                <span className="math-formula">{(result.posteriorHam * 100).toFixed(1)}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${result.posteriorHam * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-700 text-sm font-bold text-cyan-300">
            Verdict: {result.prediction}
          </div>
          {!laplaceOn && selectedWords.includes('cryptocurrency') && (
            <p className="text-xs text-amber-300">
              Zero-Probability Trap! With Laplace OFF, P("cryptocurrency" | Safe) = 0 wiped out the entire Not-Spam product to 0!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
