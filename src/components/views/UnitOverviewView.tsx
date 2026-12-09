import React from 'react';
import { ArrowRight, CheckCircle2, Cpu, PlayCircle, Sparkles } from 'lucide-react';
import { SYLLABUS_TOPICS, UNITS } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';
import { MasteryState, UnitId } from '../../types/syllabus';

interface Props {
  unitId: UnitId;
  onSelectTopic: (topicId: string) => void;
}

const MASTERY_STYLES: Record<MasteryState, { label: string; cls: string }> = {
  not_started: { label: 'Not Started', cls: 'bg-slate-100 text-slate-600' },
  learning: { label: 'Learning', cls: 'bg-blue-100 text-blue-700' },
  needs_revision: { label: 'Needs Revision', cls: 'bg-amber-100 text-amber-800' },
  mastered: { label: 'Mastered', cls: 'bg-emerald-100 text-emerald-700' },
};

export const UnitOverviewView: React.FC<Props> = ({ unitId, onSelectTopic }) => {
  const { state } = useProgress();
  const unit = UNITS.find((u) => u.id === unitId)!;
  const topics = SYLLABUS_TOPICS.filter((t) => t.unitId === unitId);

  const mastered = topics.filter(
    (t) => state.topics[t.id]?.mastery === 'mastered'
  ).length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            {unit.code}
          </span>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {mastered} / {topics.length} Mastered
          </span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{unit.title}</h2>
        <p className="text-sm text-slate-600 max-w-3xl">{unit.description}</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {topics.map((topic) => {
          const p = state.topics[topic.id];
          const badge = MASTERY_STYLES[p?.mastery ?? 'not_started'];
          return (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic.id)}
              className="text-left bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-blue-400 hover:shadow transition-all flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg">
                    {topic.code} • {topic.pdfPages}
                  </span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700">
                  {topic.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {topic.shortDesc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                    Simulator
                  </span>
                  {topic.hasAlgorithm && (
                    <span className="inline-flex items-center gap-1">
                      <Cpu className="h-3.5 w-3.5 text-violet-600" />
                      Algo
                    </span>
                  )}
                  {p?.quizBestScore !== null && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {p.quizBestScore}%
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-blue-600">
                  <PlayCircle className="h-4 w-4" />
                  Launch
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
