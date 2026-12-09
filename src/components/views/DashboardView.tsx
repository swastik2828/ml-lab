import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  Play,
  RefreshCw,
  Target,
} from 'lucide-react';
import { SYLLABUS_TOPICS, UNITS } from '../../data/syllabus';
import { useProgress } from '../../store/progressStore';
import { NavSection, UnitId } from '../../types/syllabus';

interface Props {
  onNavigate: (section: NavSection, topicId?: string) => void;
}

export const DashboardView: React.FC<Props> = ({ onNavigate }) => {
  const { state } = useProgress();

  const totalTopics = SYLLABUS_TOPICS.length;
  const masteredTopics = SYLLABUS_TOPICS.filter(
    (t) => state.topics[t.id]?.mastery === 'mastered'
  );
  const needsRevisionTopics = SYLLABUS_TOPICS.filter(
    (t) => state.topics[t.id]?.mastery === 'needs_revision'
  );
  const weakConcepts = SYLLABUS_TOPICS.filter((t) => {
    const p = state.topics[t.id];
    return p?.mastery === 'needs_revision' || (p?.quizBestScore !== null && p.quizBestScore < 70);
  });

  const overallPct = Math.round((masteredTopics.length / totalTopics) * 100);
  const quizAccuracy =
    state.totalQuestionsAnswered > 0
      ? Math.round(
          (state.totalQuestionsCorrect / state.totalQuestionsAnswered) * 100
        )
      : null;

  const continueTopic =
    SYLLABUS_TOPICS.find((t) => t.id === state.lastVisitedTopicId) ??
    SYLLABUS_TOPICS[0];

  const unitToNav: Record<UnitId, NavSection> = {
    unit1: 'unit1',
    unit2: 'unit2',
    unit3: 'unit3',
    unit4: 'unit4',
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-600 p-6 sm:p-8 text-white shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              DSE 303 PE-V • Interactive Machine Learning Lab
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Understand ML Intuitively, Visualize It Live, Execute Every Step
            </h2>
            <p className="text-sm text-blue-50">
              Built directly from your 18-page <code className="font-mono">ML.pdf</code> syllabus across all 4 units and 29 topics—zero passive notes, every concept paired with a real simulator.
            </p>
          </div>

          <button
            onClick={() =>
              onNavigate(unitToNav[continueTopic.unitId], continueTopic.id)
            }
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 shadow-sm shrink-0"
          >
            <Play className="h-4 w-4 fill-current" />
            Continue: {continueTopic.code} {continueTopic.title}
          </button>
        </div>
      </div>

      {/* Key KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Overall Completion</span>
            <Target className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">{overallPct}%</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {masteredTopics.length} of {totalTopics} topics mastered
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Needs Revision</span>
            <RefreshCw className="h-4 w-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {needsRevisionTopics.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {state.mistakes.filter((m) => !m.resolved).length} open mistakes
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Quiz Performance</span>
            <Award className="h-4 w-4 text-violet-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {quizAccuracy !== null ? `${quizAccuracy}%` : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {state.totalQuestionsCorrect}/{state.totalQuestionsAnswered} questions correct
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Learning Streak</span>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {state.streakDays} {state.streakDays === 1 ? 'Day' : 'Days'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Saved automatically locally</p>
        </div>
      </div>

      {/* Unit-Wise Progress */}
      <div className="grid md:grid-cols-2 gap-4">
        {UNITS.map((u) => {
          const uTopics = SYLLABUS_TOPICS.filter((t) => t.unitId === u.id);
          const uMastered = uTopics.filter(
            (t) => state.topics[t.id]?.mastery === 'mastered'
          ).length;
          const uLearning = uTopics.filter(
            (t) => state.topics[t.id]?.mastery === 'learning'
          ).length;
          const uPct = Math.round((uMastered / uTopics.length) * 100);

          return (
            <div
              key={u.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    {u.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {uMastered}/{uTopics.length} Mastered • {uLearning} Learning
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{u.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {u.description}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all"
                    style={{ width: `${uPct}%` }}
                  />
                </div>
                <button
                  onClick={() => onNavigate(unitToNav[u.id])}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800"
                >
                  Open {u.code} Topics
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weak Concepts & Master Quick-Revision Cheat Sheet (PDF p. 18) */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Weak Concepts &amp; Suggested Focus
          </h3>
          {weakConcepts.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              No weak concepts flagged yet! Complete topic quizzes or visit Revision Center to sharpen retention.
            </div>
          ) : (
            <div className="space-y-2">
              {weakConcepts.slice(0, 5).map((t) => (
                <button
                  key={t.id}
                  onClick={() => onNavigate(unitToNav[t.unitId], t.id)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-left text-xs hover:bg-amber-100"
                >
                  <span className="font-semibold text-amber-950">
                    {t.code} {t.title}
                  </span>
                  <span className="font-bold text-amber-700">Review →</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 shadow-sm space-y-2.5 text-xs">
          <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Master Quick-Revision Cheat Sheet (ML.pdf p. 18)
          </h3>
          <ul className="space-y-2 text-slate-300 leading-relaxed">
            <li>
              <strong className="text-white">Before any model:</strong> Clean data → check outliers (IQR / Z-score) → normalize/standardize for distance, gradients, or margins (K-NN, SVM, PCA, K-Means, Regularized Regression).
            </li>
            <li>
              <strong className="text-white">Predicting a number?</strong> Linear/Multiple Regression → check Bias-Variance → Regularization (Ridge/Lasso) → grade with RMSE, MAE, Adjusted R².
            </li>
            <li>
              <strong className="text-white">Predicting a category?</strong> Logistic Regression, Naïve Bayes, K-NN, SVM/Kernel SVM, or Decision Tree → grade with Confusion Matrix, Precision, Recall, F1, ROC-AUC.
            </li>
            <li>
              <strong className="text-white">No labels?</strong> K-Means or Hierarchical (Dendrograms), compress with PCA, select columns with Filter/Wrapper/Embedded, or mine patterns with Apriori.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
