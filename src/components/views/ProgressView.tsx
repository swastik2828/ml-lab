import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { SYLLABUS_TOPICS, UNITS } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';
import { MasteryState, NavSection, UnitId } from '../../types/syllabus';

interface Props {
  onNavigate: (section: NavSection, topicId?: string) => void;
}

export const ProgressView: React.FC<Props> = ({ onNavigate }) => {
  const { state, setTopicMastery, resetAllProgress } = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const unitToNav: Record<UnitId, NavSection> = {
    unit1: 'unit1',
    unit2: 'unit2',
    unit3: 'unit3',
    unit4: 'unit4',
  };

  const counts = {
    mastered: 0,
    learning: 0,
    needs_revision: 0,
    not_started: 0,
  };
  for (const t of SYLLABUS_TOPICS) {
    const m = state.topics[t.id]?.mastery ?? 'not_started';
    counts[m]++;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Learning Progress</h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Stored locally in your browser (<code className="font-mono">localStorage</code>) so all progress persists across refreshes.
          </p>
        </div>

        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset All Progress
          </button>
        ) : (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-rose-700">Confirm reset?</span>
            <button
              onClick={() => {
                resetAllProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold"
            >
              Yes, Reset
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
          <p className="text-2xl font-bold text-emerald-700">{counts.mastered}</p>
          <p className="text-xs font-semibold text-emerald-900">Mastered</p>
        </div>
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
          <p className="text-2xl font-bold text-blue-700">{counts.learning}</p>
          <p className="text-xs font-semibold text-blue-900">Learning</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
          <p className="text-2xl font-bold text-amber-700">{counts.needs_revision}</p>
          <p className="text-xs font-semibold text-amber-900">Needs Revision</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200">
          <p className="text-2xl font-bold text-slate-700">{counts.not_started}</p>
          <p className="text-xs font-semibold text-slate-600">Not Started</p>
        </div>
      </div>

      {UNITS.map((u) => {
        const topics = SYLLABUS_TOPICS.filter((t) => t.unitId === u.id);
        return (
          <div
            key={u.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900">
              {u.code}: {u.title}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3">Topic</th>
                    <th className="py-2 px-3">Lab Explored</th>
                    <th className="py-2 px-3">Best Quiz</th>
                    <th className="py-2 pl-3">Mastery State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topics.map((t) => {
                    const p = state.topics[t.id];
                    return (
                      <tr key={t.id}>
                        <td className="py-2.5 pr-3">
                          <button
                            onClick={() => onNavigate(unitToNav[u.id], t.id)}
                            className="font-semibold text-blue-700 hover:underline text-left"
                          >
                            {t.code} {t.title}
                          </button>
                        </td>
                        <td className="py-2.5 px-3">
                          {p?.interactedSimulator ? '✓ Yes' : 'Not yet'}
                        </td>
                        <td className="py-2.5 px-3 math-formula">
                          {p?.quizBestScore !== null ? `${p.quizBestScore}%` : '—'}
                        </td>
                        <td className="py-2.5 pl-3">
                          <select
                            value={p?.mastery ?? 'not_started'}
                            onChange={(e) =>
                              setTopicMastery(t.id, e.target.value as MasteryState)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                          >
                            <option value="not_started">Not Started</option>
                            <option value="learning">Learning</option>
                            <option value="needs_revision">Needs Revision</option>
                            <option value="mastered">Mastered</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};
