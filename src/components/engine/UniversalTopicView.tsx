import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Eye,
  EyeOff,
  HelpCircle,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { FormulaSpec, MasteryState, TopicContent } from '../../types/syllabus';
import { useProgress } from '../../store/progressStore';

interface UniversalTopicViewProps {
  topic: TopicContent;
  onBackToUnit: () => void;
  onSelectTopic: (topicId: string) => void;
  prevTopicId?: string;
  nextTopicId?: string;
  renderSimulator: (simulatorId: string, onInteract: () => void) => React.ReactNode;
}

type EngineTab = 'concept' | 'visualize' | 'math' | 'algorithm' | 'quiz' | 'memory';

const MASTERY_BADGE: Record<MasteryState, { label: string; cls: string }> = {
  not_started: { label: 'Not Started', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  learning: { label: 'Learning', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  needs_revision: { label: 'Needs Revision', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  mastered: { label: 'Mastered', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

const FormulaCard: React.FC<{ formula: FormulaSpec }> = ({ formula }) => {
  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const p of formula.params) init[p.key] = p.defaultValue;
    return init;
  });

  const evaluation = formula.evaluate(values);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-base font-bold text-slate-900">{formula.title}</h4>
        <span
          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
            formula.isExtraKnowledge
              ? 'bg-violet-50 text-violet-700 border-violet-200'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}
        >
          {formula.isExtraKnowledge ? 'EXTRA KNOWLEDGE' : 'PDF SYLLABUS'}
        </span>
      </div>

      <div className="p-4 rounded-xl bg-slate-900 text-cyan-300 math-formula text-sm sm:text-base overflow-x-auto">
        {formula.formula}
      </div>

      <p className="text-sm text-slate-700 leading-relaxed">
        <span className="font-semibold text-slate-900">Why this formula exists: </span>
        {formula.whyItExists}
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Symbol Guide
          </p>
          <ul className="space-y-1.5 text-sm">
            {formula.symbols.map((s) => (
              <li key={s.symbol} className="flex gap-2">
                <span className="math-formula font-bold text-blue-700 shrink-0">
                  {s.symbol}
                </span>
                <span className="text-slate-600">— {s.meaning}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Calculation Steps
          </p>
          <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700">
            {formula.stepsDescription.map((st, idx) => (
              <li key={idx}>{st}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Interactive Live Calculator */}
      <div className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-800 flex items-center gap-1.5">
            <Calculator className="h-4 w-4" />
            Interactive Numerical Example (Try changing inputs)
          </span>
          <button
            onClick={() => {
              const reset: Record<string, number> = {};
              for (const p of formula.params) reset[p.key] = p.defaultValue;
              setValues(reset);
            }}
            className="text-xs font-medium text-cyan-700 hover:text-cyan-900 underline"
          >
            Reset Inputs
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {formula.params.map((p) => (
            <label key={p.key} className="block bg-white rounded-lg p-2.5 border border-slate-200">
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>{p.label}</span>
                <span className="math-formula font-bold text-blue-700">
                  {values[p.key]}
                </span>
              </div>
              <input
                type="range"
                min={p.min}
                max={p.max}
                step={p.step}
                value={values[p.key]}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [p.key]: Number(e.target.value) }))
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </label>
          ))}
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-cyan-200 space-y-2">
          <div className="space-y-1 text-xs sm:text-sm math-formula text-slate-700">
            {evaluation.steps.map((line, i) => (
              <div key={i}>
                <span className="text-slate-400 mr-2">Step {i + 1}:</span>
                {line}
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-500">
                {evaluation.resultLabel}:{' '}
              </span>
              <span className="text-base font-bold text-blue-700 math-formula">
                {evaluation.resultValue}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 font-medium">
              {evaluation.interpretation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const UniversalTopicView: React.FC<UniversalTopicViewProps> = ({
  topic,
  onBackToUnit,
  onSelectTopic,
  prevTopicId,
  nextTopicId,
  renderSimulator,
}) => {
  const {
    state,
    markSectionVisited,
    markSimulatorInteracted,
    recordQuizAttempt,
    setTopicMastery,
  } = useProgress();

  const [activeTab, setActiveTab] = useState<EngineTab>('concept');
  const [algoStep, setAlgoStep] = useState(0);
  const [algoPlaying, setAlgoPlaying] = useState(false);

  // Quiz local state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Memory recall toggle
  const [recallRevealed, setRecallRevealed] = useState(false);

  const progress = state.topics[topic.meta.id];
  const badge = MASTERY_BADGE[progress?.mastery ?? 'not_started'];

  // Reset ephemeral UI state when topic changes
  useEffect(() => {
    setActiveTab('concept');
    setAlgoStep(0);
    setAlgoPlaying(false);
    setAnswers({});
    setQuizSubmitted(false);
    setRecallRevealed(false);
    markSectionVisited(topic.meta.id, 'concept');
  }, [topic.meta.id]);

  // Algorithm step playback timer
  useEffect(() => {
    if (!algoPlaying || !topic.algorithm) return;
    const maxStep = topic.algorithm.steps.length - 1;
    const timer = window.setInterval(() => {
      setAlgoStep((prev) => {
        if (prev >= maxStep) {
          setAlgoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1300);
    return () => window.clearInterval(timer);
  }, [algoPlaying, topic.algorithm]);

  const handleTabChange = (tab: EngineTab) => {
    setActiveTab(tab);
    markSectionVisited(topic.meta.id, tab);
  };

  const handleQuizSubmit = () => {
    let correct = 0;
    const wrong: { questionId: string; selectedOption: number }[] = [];
    for (const q of topic.questions) {
      const chosen = answers[q.id];
      if (chosen === q.correctIndex) correct++;
      else if (chosen !== undefined) {
        wrong.push({ questionId: q.id, selectedOption: chosen });
      }
    }
    setQuizSubmitted(true);
    recordQuizAttempt(
      topic.meta.id,
      topic.meta.unitId,
      correct,
      topic.questions.length,
      wrong
    );
  };

  const allQuestionsAnswered = topic.questions.every(
    (q) => answers[q.id] !== undefined
  );

  const tabs: { id: EngineTab; label: string; icon: React.FC<{ className?: string }>; hidden?: boolean }[] = [
    { id: 'concept', label: 'A. Intuition', icon: Lightbulb },
    { id: 'visualize', label: 'B. Interactive Lab', icon: Sparkles },
    { id: 'math', label: 'C. Math Breakdown', icon: Calculator },
    { id: 'algorithm', label: 'D. Algorithm', icon: Cpu, hidden: !topic.algorithm },
    { id: 'quiz', label: 'E. Test Me', icon: HelpCircle },
    { id: 'memory', label: 'F. Memory Builder', icon: Brain },
  ];

  const visibleTabs = tabs.filter((t) => !t.hidden);

  return (
    <div className="space-y-6">
      {/* Top breadcrumb & mastery header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBackToUnit}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Unit Overview
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              ML.pdf {topic.meta.pdfPages}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badge.cls}`}>
              {badge.label}
            </span>
            {progress?.quizBestScore !== null && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                Best Quiz: {progress.quizBestScore}%
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Topic {topic.meta.code}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
              {topic.meta.title}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{topic.meta.shortDesc}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={progress?.mastery ?? 'not_started'}
              onChange={(e) =>
                setTopicMastery(topic.meta.id, e.target.value as MasteryState)
              }
              aria-label="Topic mastery status"
              className="text-xs font-semibold rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="not_started">Mark: Not Started</option>
              <option value="learning">Mark: Learning</option>
              <option value="needs_revision">Mark: Needs Revision</option>
              <option value="mastered">Mark: Mastered</option>
            </select>
          </div>
        </div>

        {/* Universal Learning Sequence Tabs */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const visited = progress?.visitedSections.includes(tab.id);
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {visited && !isActive && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section A: Understand the Concept */}
      {activeTab === 'concept' && (
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-blue-50 via-white to-violet-50 rounded-2xl border border-blue-200 p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-blue-700 text-xs font-bold uppercase tracking-wider">
              <Lightbulb className="h-4 w-4" />
              Everyday Analogy — Intuition First
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {topic.concept.analogyTitle}
            </h3>
            <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
              {topic.concept.analogyText}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h4 className="text-sm font-bold uppercase tracking-wider text-violet-700 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                Real-Life / PDF Worked Example
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed">
                {topic.concept.realLifeExample}
              </p>
              {topic.concept.extraKnowledgeNote && (
                <div className="mt-3 p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs text-violet-800">
                  <span className="font-bold">EXTRA KNOWLEDGE: </span>
                  {topic.concept.extraKnowledgeNote}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h4 className="text-sm font-bold uppercase tracking-wider text-cyan-700">
                Core Takeaways (Short & Clear)
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {topic.concept.simplePoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="h-5 w-5 rounded-full bg-cyan-100 text-cyan-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => handleTabChange('visualize')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm"
            >
              Experience It in the Interactive Lab
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Section B: Interactive Visualization */}
      {activeTab === 'visualize' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
            {renderSimulator(topic.meta.simulatorId, () =>
              markSimulatorInteracted(topic.meta.id)
            )}
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => handleTabChange('math')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm"
            >
              Inspect the Math Behind It
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Section C: Mathematical Breakdown */}
      {activeTab === 'math' && (
        <div className="space-y-5">
          {topic.formulas.map((f) => (
            <FormulaCard key={f.id} formula={f} />
          ))}
          <div className="flex justify-end">
            <button
              onClick={() =>
                handleTabChange(topic.algorithm ? 'algorithm' : 'quiz')
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm"
            >
              {topic.algorithm ? 'Execute the Algorithm Step-by-Step' : 'Test My Understanding'}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Section D: Algorithm Execution */}
      {activeTab === 'algorithm' && topic.algorithm && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
                  Algorithm Walkthrough
                </span>
                <h3 className="text-xl font-bold text-slate-900">
                  {topic.algorithm.name}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-medium text-slate-700">
                  Time: <strong className="math-formula">{topic.algorithm.timeComplexity}</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-medium text-slate-700">
                  Space: <strong className="math-formula">{topic.algorithm.spaceComplexity}</strong>
                </span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
                <p className="font-bold text-blue-900 mb-1">Problem It Solves</p>
                <p className="text-slate-700">{topic.algorithm.problemSolved}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-violet-50/70 border border-violet-100">
                <p className="font-bold text-violet-900 mb-1">Core Intuition</p>
                <p className="text-slate-700">{topic.algorithm.coreIntuition}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm">
              <p className="font-bold text-slate-800 mb-1">Input Requirements</p>
              <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                {topic.algorithm.inputRequirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>

            {/* Interactive Stepper */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Interactive Step Execution ({algoStep + 1} / {topic.algorithm.steps.length})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setAlgoPlaying(false);
                      setAlgoStep((s) => Math.max(0, s - 1));
                    }}
                    disabled={algoStep === 0}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    title="Step Backward"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setAlgoPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    {algoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {algoPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    onClick={() => {
                      setAlgoPlaying(false);
                      setAlgoStep((s) =>
                        Math.min(topic.algorithm!.steps.length - 1, s + 1)
                      );
                    }}
                    disabled={algoStep >= topic.algorithm.steps.length - 1}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    title="Step Forward"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setAlgoPlaying(false);
                      setAlgoStep(0);
                    }}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                    title="Reset"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  {topic.algorithm.steps.map((st, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setAlgoPlaying(false);
                        setAlgoStep(idx);
                      }}
                      className={`w-full text-left p-3 rounded-xl border text-sm transition-all flex items-start gap-2.5 ${
                        idx === algoStep
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : idx < algoStep
                          ? 'bg-emerald-50 border-emerald-200 text-slate-800'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          idx === algoStep
                            ? 'bg-white text-blue-700'
                            : idx < algoStep
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{st}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="bg-slate-900 rounded-xl p-4 text-xs sm:text-sm math-formula text-slate-200 space-y-1 overflow-x-auto">
                    <p className="text-[11px] font-sans uppercase tracking-wider text-cyan-400 mb-2">
                      Pseudocode
                    </p>
                    {topic.algorithm.pseudocode.map((line, i) => (
                      <div
                        key={i}
                        className={`px-2 py-0.5 rounded ${
                          i === Math.min(algoStep, topic.algorithm!.pseudocode.length - 1)
                            ? 'bg-cyan-500/20 text-cyan-200 border-l-2 border-cyan-400'
                            : ''
                        }`}
                      >
                        {line}
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-xl p-3.5 border border-slate-200 text-xs sm:text-sm space-y-1">
                    <p className="font-bold text-slate-800">Small Worked Example</p>
                    {topic.algorithm.workedExample.map((ex, i) => (
                      <p key={i} className="text-slate-600">
                        {ex}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <p className="font-bold text-emerald-900 mb-1.5">Advantages</p>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-xs sm:text-sm">
                  {topic.algorithm.advantages.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                <p className="font-bold text-amber-900 mb-1.5">Limitations</p>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-xs sm:text-sm">
                  {topic.algorithm.limitations.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
                <p className="font-bold text-rose-900 mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  Common Mistakes
                </p>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-xs sm:text-sm">
                  {topic.algorithm.commonMistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-sm text-indigo-900">
              <span className="font-bold">Memory Trick: </span>
              {topic.algorithm.memoryTrick}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => handleTabChange('quiz')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm"
            >
              Test My Understanding
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Section E: Test My Understanding */}
      {activeTab === 'quiz' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Test My Understanding (5 Questions)
              </h3>
              <p className="text-xs text-slate-500">
                Answers stay hidden until you submit. Wrong answers are saved to your Mistake Notebook automatically.
              </p>
            </div>
            {quizSubmitted && (
              <button
                onClick={() => {
                  setAnswers({});
                  setQuizSubmitted(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry Quiz
              </button>
            )}
          </div>

          <div className="space-y-4">
            {topic.questions.map((q, qIdx) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-500 shrink-0">
                      {q.kind}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const chosen = selected === optIdx;
                      let cls = 'bg-white border-slate-200 text-slate-700 hover:border-blue-400';
                      if (!quizSubmitted && chosen) {
                        cls = 'bg-blue-50 border-blue-600 text-blue-900 font-semibold';
                      } else if (quizSubmitted) {
                        if (optIdx === q.correctIndex) {
                          cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                        } else if (chosen) {
                          cls = 'bg-rose-50 border-rose-500 text-rose-900';
                        }
                      }
                      return (
                        <button
                          key={optIdx}
                          disabled={quizSubmitted}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`text-left text-xs sm:text-sm p-3 rounded-xl border transition-all ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div
                      className={`p-3 rounded-lg text-xs sm:text-sm flex items-start gap-2 ${
                        isCorrect
                          ? 'bg-emerald-100/70 text-emerald-900'
                          : 'bg-rose-100/70 text-rose-900'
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

          {!quizSubmitted ? (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Answered {Object.keys(answers).length} / {topic.questions.length}
              </span>
              <button
                onClick={handleQuizSubmit}
                disabled={!allQuestionsAnswered}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-40"
              >
                Submit & Grade Answers
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Award className="h-6 w-6 text-blue-600" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Score:{' '}
                    {
                      topic.questions.filter((q) => answers[q.id] === q.correctIndex)
                        .length
                    }{' '}
                    / {topic.questions.length}
                  </p>
                  <p className="text-xs text-slate-600">
                    {progress?.interactedSimulator
                      ? 'Great job! Score ≥ 80% + Interactive Lab automatically marks this topic Mastered.'
                      : 'Tip: Try the Interactive Lab (Section B) as well to complete full topic mastery!'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleTabChange('memory')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700"
              >
                Go to Memory Builder
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Section F: Memory Builder */}
      {activeTab === 'memory' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-100">
              One-Sentence Summary
            </p>
            <p className="text-base sm:text-lg font-semibold mt-1">
              {topic.memory.oneSentenceSummary}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-slate-900 text-cyan-300">
              <p className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Key Formula / Rule
              </p>
              <p className="math-formula">{topic.memory.keyFormula}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Flow / Sequence
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {topic.memory.algorithmFlow.map((step, i) => (
                  <React.Fragment key={i}>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      {step}
                    </span>
                    {i < topic.memory.algorithmFlow.length - 1 && (
                      <span className="text-slate-400 font-bold">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Important Keywords
            </p>
            <div className="flex flex-wrap gap-2">
              {topic.memory.importantKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <p className="font-bold text-amber-900 mb-1">Common Confusion</p>
              <p className="text-slate-700">{topic.memory.commonConfusion}</p>
            </div>
            <div className="p-4 rounded-xl bg-violet-50 border border-violet-200">
              <p className="font-bold text-violet-900 mb-1">Memory Trick</p>
              <p className="text-slate-700">{topic.memory.memoryTrick}</p>
            </div>
          </div>

          {/* Quick Recall Challenge */}
          <div className="p-4 rounded-xl border border-cyan-200 bg-cyan-50/50 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                Quick Recall Challenge
              </span>
              <button
                onClick={() => setRecallRevealed((r) => !r)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-800 hover:underline"
              >
                {recallRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {recallRevealed ? 'Hide Answer' : 'Reveal Answer'}
              </button>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {topic.memory.quickRecallQuestion}
            </p>
            {recallRevealed && (
              <p className="text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                {topic.memory.quickRecallAnswer}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Prev / Next Topic Navigation */}
      <div className="flex items-center justify-between pt-2">
        {prevTopicId ? (
          <button
            onClick={() => onSelectTopic(prevTopicId)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous Topic
          </button>
        ) : (
          <div />
        )}
        {nextTopicId && (
          <button
            onClick={() => onSelectTopic(nextTopicId)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            Next Topic
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
