import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ALL_TOPICS_CONTENT } from '../../data/allTopics';
import { UNITS } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';
import { UnitId } from '../../types/syllabus';

export const PracticeQuizzesView: React.FC = () => {
  const { recordQuizAttempt } = useProgress();
  const [unitFilter, setUnitFilter] = useState<'all' | UnitId>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const unitTopics = useMemo(
    () =>
      unitFilter === 'all'
        ? ALL_TOPICS_CONTENT
        : ALL_TOPICS_CONTENT.filter((t) => t.meta.unitId === unitFilter),
    [unitFilter]
  );

  const questions = useMemo(() => {
    const filteredTopics =
      topicFilter === 'all'
        ? unitTopics
        : unitTopics.filter((t) => t.meta.id === topicFilter);
    return filteredTopics.flatMap((t) => t.questions);
  }, [unitTopics, topicFilter]);

  const activeQuestions = questions.slice(0, 10);

  const handleSubmit = () => {
    setSubmitted(true);
    // Group results by topic so topic mastery & Mistake Notebook update accurately
    const byTopic = new Map<
      string,
      {
        unitId: UnitId;
        correct: number;
        total: number;
        wrong: { questionId: string; selectedOption: number }[];
      }
    >();
    for (const q of activeQuestions) {
      const entry = byTopic.get(q.topicId) ?? {
        unitId: q.unitId,
        correct: 0,
        total: 0,
        wrong: [],
      };
      entry.total++;
      if (answers[q.id] === q.correctIndex) entry.correct++;
      else if (answers[q.id] !== undefined) {
        entry.wrong.push({ questionId: q.id, selectedOption: answers[q.id] });
      }
      byTopic.set(q.topicId, entry);
    }
    byTopic.forEach((val, tid) => {
      recordQuizAttempt(tid, val.unitId, val.correct, val.total, val.wrong);
    });
  };

  const correctTotal = activeQuestions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Practice &amp; Quizzes</h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Filter by Unit or specific Topic. Answers stay hidden until you submit—mistakes automatically go to your Mistake Notebook!
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <select
            value={unitFilter}
            onChange={(e) => {
              setUnitFilter(e.target.value as 'all' | UnitId);
              setTopicFilter('all');
              setAnswers({});
              setSubmitted(false);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
          >
            <option value="all">All 4 Units</option>
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.code}: {u.shortTitle}
              </option>
            ))}
          </select>

          <select
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value);
              setAnswers({});
              setSubmitted(false);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold max-w-xs"
          >
            <option value="all">All Topics in Selection (Up to 10 Qs)</option>
            {unitTopics.map((t) => (
              <option key={t.meta.id} value={t.meta.id}>
                {t.meta.code} {t.meta.title}
              </option>
            ))}
          </select>

          {submitted && (
            <button
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Quiz
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {activeQuestions.map((q, idx) => {
          const chosen = answers[q.id];
          const isCorrect = chosen === q.correctIndex;
          return (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  {idx + 1}. {q.prompt}
                </p>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0">
                  {q.kind}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const sel = chosen === optIdx;
                  let cls = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400';
                  if (!submitted && sel) {
                    cls = 'bg-blue-50 border-blue-600 text-blue-900 font-semibold';
                  } else if (submitted) {
                    if (optIdx === q.correctIndex) {
                      cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                    } else if (sel) {
                      cls = 'bg-rose-50 border-rose-500 text-rose-900';
                    }
                  }
                  return (
                    <button
                      key={optIdx}
                      disabled={submitted}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`text-left text-xs sm:text-sm p-3 rounded-xl border ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`p-3 rounded-xl text-xs sm:text-sm flex items-start gap-2 ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'bg-rose-50 text-rose-900'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>
                    {isCorrect ? q.explanationCorrect : q.explanationWrong}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-600">
          {submitted
            ? `Final Score: ${correctTotal} / ${activeQuestions.length} (${Math.round(
                (correctTotal / Math.max(1, activeQuestions.length)) * 100
              )}%)`
            : `Answered ${Object.keys(answers).filter((k) => activeQuestions.some((q) => q.id === k)).length} / ${activeQuestions.length}`}
        </span>
        {!submitted && (
          <button
            onClick={handleSubmit}
            disabled={activeQuestions.some((q) => answers[q.id] === undefined)}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-40"
          >
            Submit Quiz
          </button>
        )}
      </div>
    </div>
  );
};
