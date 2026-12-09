import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  ListOrdered,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import { FLASHCARDS } from '../../data/flashcards';
import { ALL_TOPICS_CONTENT } from '../../data/allTopics';
import { SYLLABUS_TOPICS, UNITS } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';
import { UnitId } from '../../types/syllabus';

type RevTab =
  | 'spaced'
  | 'flashcards'
  | 'mistakes'
  | 'formulas'
  | 'algo-recall'
  | 'teach-back';

export const RevisionCenterView: React.FC = () => {
  const {
    state,
    toggleFlashcardKnown,
    resolveMistake,
    completeSpacedRevision,
  } = useProgress();

  const [tab, setTab] = useState<RevTab>('flashcards');

  // Flashcards state
  const [fcUnit, setFcUnit] = useState<'all' | UnitId>('all');
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  // Mistake notebook retry state
  const [retrySelection, setRetrySelection] = useState<Record<string, number>>({});

  // Algorithm Recall (step-ordering) state
  const algoTopics = ALL_TOPICS_CONTENT.filter((t) => Boolean(t.algorithm));
  const [recallTopicId, setRecallTopicId] = useState(algoTopics[0]?.meta.id ?? '');
  const recallAlgo =
    algoTopics.find((t) => t.meta.id === recallTopicId)?.algorithm ??
    algoTopics[0].algorithm!;

  const [shuffledOrder, setShuffledOrder] = useState<number[]>(() => {
    const len = recallAlgo.steps.length;
    return Array.from({ length: len }, (_, i) => len - 1 - i);
  });
  const [recallChecked, setRecallChecked] = useState(false);

  // Teach-back state
  const [teachTopicId, setTeachTopicId] = useState(SYLLABUS_TOPICS[0].id);
  const [teachText, setTeachText] = useState('');
  const [teachRevealed, setTeachRevealed] = useState(false);
  const [teachChecks, setTeachChecks] = useState<Record<number, boolean>>({});

  const filteredCards = useMemo(
    () =>
      fcUnit === 'all'
        ? FLASHCARDS
        : FLASHCARDS.filter((c) => c.unitId === fcUnit),
    [fcUnit]
  );
  const currentCard = filteredCards[fcIdx % Math.max(1, filteredCards.length)];

  const openMistakes = state.mistakes.filter((m) => !m.resolved);
  const allQuestionsMap = useMemo(() => {
    const map = new Map(
      ALL_TOPICS_CONTENT.flatMap((t) => t.questions).map((q) => [q.id, q])
    );
    return map;
  }, []);

  const dueRevisionTopics = SYLLABUS_TOPICS.filter((t) => {
    const p = state.topics[t.id];
    if (!p) return false;
    if (p.mastery === 'needs_revision') return true;
    if (p.nextRevisionAt !== null && p.nextRevisionAt <= Date.now()) return true;
    return false;
  });

  const resetAlgoShuffle = (topicId: string) => {
    setRecallTopicId(topicId);
    const target = algoTopics.find((t) => t.meta.id === topicId)?.algorithm;
    const len = target?.steps.length ?? 4;
    // Deterministic reversed/interleaved shuffle so it's never already solved
    const arr = Array.from({ length: len }, (_, i) => i);
    for (let i = 0; i < Math.floor(len / 2); i++) {
      [arr[i], arr[len - 1 - i]] = [arr[len - 1 - i], arr[i]];
    }
    if (len >= 3) [arr[0], arr[1]] = [arr[1], arr[0]];
    setShuffledOrder(arr);
    setRecallChecked(false);
  };

  const moveStep = (pos: number, dir: -1 | 1) => {
    const nextPos = pos + dir;
    if (nextPos < 0 || nextPos >= shuffledOrder.length) return;
    setShuffledOrder((prev) => {
      const copy = [...prev];
      [copy[pos], copy[nextPos]] = [copy[nextPos], copy[pos]];
      return copy;
    });
    setRecallChecked(false);
  };

  const isAlgoOrderCorrect = shuffledOrder.every((stepIdx, pos) => stepIdx === pos);
  const teachTopic =
    ALL_TOPICS_CONTENT.find((t) => t.meta.id === teachTopicId) ??
    ALL_TOPICS_CONTENT[0];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Active Recall &amp; Revision Center</h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Strengthen long-term memory with Spaced Revision, Flashcards, Mistake Notebook, Formula Sheets, Algorithm Ordering, and Teach-Back Challenges.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {(
            [
              ['flashcards', `Flashcards (${state.flashcardsKnown.length}/${FLASHCARDS.length})`, Layers],
              ['spaced', `Spaced Revision (${dueRevisionTopics.length})`, Clock],
              ['mistakes', `Mistake Notebook (${openMistakes.length})`, BookOpen],
              ['formulas', 'Formula Sheet', FileText],
              ['algo-recall', 'Algorithm Step Recall', ListOrdered],
              ['teach-back', 'Teach-Back Challenge', MessageSquare],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl ${
                tab === id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Flashcards */}
      {tab === 'flashcards' && currentCard && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex gap-1.5 font-semibold">
              <button
                onClick={() => {
                  setFcUnit('all');
                  setFcIdx(0);
                  setFcFlipped(false);
                }}
                className={`px-3 py-1 rounded-lg ${
                  fcUnit === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                All Units
              </button>
              {UNITS.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    setFcUnit(u.id);
                    setFcIdx(0);
                    setFcFlipped(false);
                  }}
                  className={`px-3 py-1 rounded-lg ${
                    fcUnit === u.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {u.code}
                </button>
              ))}
            </div>
            <span className="text-slate-500 font-semibold">
              Card {(fcIdx % filteredCards.length) + 1} / {filteredCards.length}
            </span>
          </div>

          <button
            onClick={() => setFcFlipped((f) => !f)}
            className={`w-full min-h-[200px] rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-3 border-2 transition-all cursor-pointer ${
              fcFlipped
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-gradient-to-br from-blue-50 via-white to-violet-50 border-blue-200 text-slate-900'
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
              {currentCard.category} • {fcFlipped ? 'ANSWER' : 'CLICK TO FLIP'}
            </span>
            <p className="text-base sm:text-lg font-semibold max-w-xl leading-relaxed">
              {fcFlipped ? currentCard.back : currentCard.front}
            </p>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <button
              onClick={() => {
                setFcIdx(
                  (i) => (i - 1 + filteredCards.length) % filteredCards.length
                );
                setFcFlipped(false);
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700"
            >
              ← Previous
            </button>
            <button
              onClick={() => toggleFlashcardKnown(currentCard.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border ${
                state.flashcardsKnown.includes(currentCard.id)
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {state.flashcardsKnown.includes(currentCard.id)
                ? 'Marked Known'
                : 'Mark as Known'}
            </button>
            <button
              onClick={() => {
                setFcIdx((i) => (i + 1) % filteredCards.length);
                setFcFlipped(false);
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white"
            >
              Next Card →
            </button>
          </div>
        </div>
      )}

      {/* 2. Spaced Revision */}
      {tab === 'spaced' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            Spaced Revision Queue
          </h3>
          {dueRevisionTopics.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              All caught up! Topics become due automatically after quizzes or when marked "Needs Revision".
            </div>
          ) : (
            <div className="space-y-2.5">
              {dueRevisionTopics.map((t) => {
                const content = ALL_TOPICS_CONTENT.find((c) => c.meta.id === t.id);
                return (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {t.code} {t.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {content?.memory.oneSentenceSummary}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0 text-xs font-semibold">
                      <button
                        onClick={() => completeSpacedRevision(t.id, true)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white"
                      >
                        Recalled Easily
                      </button>
                      <button
                        onClick={() => completeSpacedRevision(t.id, false)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 text-white"
                      >
                        Review Again Soon
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Mistake Notebook */}
      {tab === 'mistakes' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            Mistake Notebook ({openMistakes.length} Open)
          </h3>
          {openMistakes.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              Your Mistake Notebook is clean! Any question answered incorrectly in Topic Quizzes or Practice Quizzes is saved here for retry.
            </div>
          ) : (
            <div className="space-y-4">
              {openMistakes.map((m) => {
                const q = allQuestionsMap.get(m.questionId);
                if (!q) return null;
                const retryChoice = retrySelection[q.id];
                const solved = retryChoice === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl bg-rose-50/40 border border-rose-200 space-y-2.5"
                  >
                    <p className="text-sm font-bold text-slate-900">{q.prompt}</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt, idx) => (
                        <button
                          key={idx}
                          onClick={() =>
                            setRetrySelection((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`text-left text-xs p-2.5 rounded-lg border ${
                            retryChoice === idx
                              ? idx === q.correctIndex
                                ? 'bg-emerald-100 border-emerald-500 font-bold'
                                : 'bg-rose-100 border-rose-500'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {retryChoice !== undefined && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className={solved ? 'text-emerald-800 font-semibold' : 'text-rose-800'}>
                          {solved ? q.explanationCorrect : q.explanationWrong}
                        </span>
                        {solved && (
                          <button
                            onClick={() => resolveMistake(q.id)}
                            className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                          >
                            Mark Resolved ✓
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. Formula Revision Sheet */}
      {tab === 'formulas' && (
        <div className="space-y-4">
          {UNITS.map((u) => {
            const unitFormulas = ALL_TOPICS_CONTENT.filter(
              (t) => t.meta.unitId === u.id
            ).flatMap((t) =>
              t.formulas.map((f) => ({ topicCode: t.meta.code, topicTitle: t.meta.title, f }))
            );
            return (
              <div
                key={u.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <h3 className="text-base font-bold text-blue-700">
                  {u.code}: {u.title}
                </h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {unitFormulas.map(({ topicCode, f }) => (
                    <div
                      key={f.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                    >
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-800">
                          {topicCode} — {f.title}
                        </span>
                        {f.isExtraKnowledge && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 font-bold">
                            EXTRA
                          </span>
                        )}
                      </div>
                      <div className="p-2 rounded-lg bg-slate-900 text-cyan-300 math-formula text-xs overflow-x-auto">
                        {f.formula}
                      </div>
                      <p className="text-[11px] text-slate-600">{f.whyItExists}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Algorithm Step Recall */}
      {tab === 'algo-recall' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Algorithm Step Recall (Arrange Steps in Order)
              </h3>
              <p className="text-xs text-slate-500">
                Use the Up/Down arrows to reconstruct the exact algorithm sequence.
              </p>
            </div>
            <select
              value={recallTopicId}
              onChange={(e) => resetAlgoShuffle(e.target.value)}
              className="text-xs font-semibold rounded-xl border border-slate-300 bg-white px-3 py-2"
            >
              {algoTopics.map((t) => (
                <option key={t.meta.id} value={t.meta.id}>
                  {t.meta.code} {t.algorithm!.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {shuffledOrder.map((origIdx, pos) => (
              <div
                key={origIdx}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs sm:text-sm ${
                  recallChecked
                    ? origIdx === pos
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : 'bg-rose-50 border-rose-300 text-rose-900'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <span>
                  <strong className="mr-2">Step {pos + 1}:</strong>
                  {recallAlgo.steps[origIdx]}
                </span>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => moveStep(pos, -1)}
                    disabled={pos === 0}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => moveStep(pos, 1)}
                    disabled={pos === shuffledOrder.length - 1}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => resetAlgoShuffle(recallTopicId)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reshuffle
            </button>
            <button
              onClick={() => setRecallChecked(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
            >
              Check Step Order
            </button>
          </div>

          {recallChecked && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold ${
                isAlgoOrderCorrect
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {isAlgoOrderCorrect
                ? 'Perfect! Every step is in the exact right execution order!'
                : 'Not quite yet—red steps are out of position. Keep adjusting!'}
            </div>
          )}
        </div>
      )}

      {/* 6. Teach-Back Challenge (No fake AI grading!) */}
      {tab === 'teach-back' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Brain className="h-5 w-5 text-violet-600" />
                Teach-Back Challenge (Feynman Technique)
              </h3>
              <p className="text-xs text-slate-500">
                Explain the concept in your own simple words below, then self-grade against the PDF syllabus checklist (honest local self-review—no AI grading).
              </p>
            </div>
            <select
              value={teachTopicId}
              onChange={(e) => {
                setTeachTopicId(e.target.value);
                setTeachText('');
                setTeachRevealed(false);
                setTeachChecks({});
              }}
              className="text-xs font-semibold rounded-xl border border-slate-300 bg-white px-3 py-2 max-w-xs"
            >
              {SYLLABUS_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code} {t.title}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={5}
            value={teachText}
            onChange={(e) => setTeachText(e.target.value)}
            placeholder={`Pretend you are teaching "${teachTopic.meta.title}" to a beginner friend. Write your explanation here before revealing the checklist...`}
            className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={() => setTeachRevealed((r) => !r)}
            className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700"
          >
            {teachRevealed ? 'Hide Self-Check Rubric' : 'Compare With Essential Points Checklist'}
          </button>

          {teachRevealed && (
            <div className="p-4 rounded-xl bg-violet-50 border border-violet-200 space-y-2.5">
              <p className="text-xs font-bold uppercase text-violet-900">
                Did your explanation cover these essential points? (Check each you explained)
              </p>
              {teachTopic.teachBackChecklist.map((pt, i) => (
                <label
                  key={i}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 cursor-pointer bg-white p-2.5 rounded-lg border border-violet-100"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(teachChecks[i])}
                    onChange={(e) =>
                      setTeachChecks((prev) => ({ ...prev, [i]: e.target.checked }))
                    }
                    className="mt-0.5 accent-violet-600"
                  />
                  <span>{pt}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
