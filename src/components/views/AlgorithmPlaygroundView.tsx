import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { ALL_TOPICS_CONTENT } from '../../data/allTopics';
import { renderTopicSimulator } from '../simulators/SimulatorHost';
import { useProgress } from '../../store/progressStore';

export const AlgorithmPlaygroundView: React.FC = () => {
  const { markSimulatorInteracted } = useProgress();
  const algoTopics = ALL_TOPICS_CONTENT.filter((t) => Boolean(t.algorithm));
  const [selectedId, setSelectedId] = useState(algoTopics[0]?.meta.id ?? '');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const current = algoTopics.find((t) => t.meta.id === selectedId) ?? algoTopics[0];
  const algo = current.algorithm!;

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [selectedId]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((s) => {
        if (s >= algo.steps.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1200);
    return () => window.clearInterval(id);
  }, [playing, algo.steps.length]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Algorithm Playground</h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Select any major algorithm from the PDF syllabus to execute it step by step alongside its live visual simulator, pseudocode, internal state, and complexity.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {algoTopics.map((t) => (
            <button
              key={t.meta.id}
              onClick={() => setSelectedId(t.meta.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                t.meta.id === current.meta.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.meta.code} {t.meta.title}
            </button>
          ))}
        </div>
      </div>

      {/* Live Visual Simulator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">{algo.name}</h3>
            <p className="text-xs text-slate-500">{algo.problemSolved}</p>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 math-formula">
              Time: <strong>{algo.timeComplexity}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 math-formula">
              Space: <strong>{algo.spaceComplexity}</strong>
            </span>
          </div>
        </div>

        {renderTopicSimulator(current.meta.simulatorId, () =>
          markSimulatorInteracted(current.meta.id)
        )}
      </div>

      {/* Step-by-Step Pseudocode & State */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Pseudocode &amp; Execution Step {stepIdx + 1} / {algo.steps.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
              disabled={stepIdx === 0}
              className="p-2 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => Math.min(algo.steps.length - 1, s + 1));
              }}
              disabled={stepIdx >= algo.steps.length - 1}
              className="p-2 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              className="p-2 rounded-lg border border-slate-200"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            {algo.steps.map((st, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(idx);
                }}
                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                  idx === stepIdx
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <span className="font-bold">{idx + 1}.</span>
                <span>{st}</span>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-slate-900 text-slate-200 math-formula text-xs space-y-1">
              {algo.pseudocode.map((line, i) => (
                <div
                  key={i}
                  className={`px-2 py-0.5 rounded ${
                    i === Math.min(stepIdx, algo.pseudocode.length - 1)
                      ? 'bg-cyan-500/20 text-cyan-200 border-l-2 border-cyan-400'
                      : ''
                  }`}
                >
                  {line}
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs">
              <p className="font-bold text-rose-900 flex items-center gap-1 mb-1">
                <AlertTriangle className="h-3.5 w-3.5" /> Common Mistakes
              </p>
              <ul className="list-disc list-inside text-slate-700 space-y-1">
                {algo.commonMistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
