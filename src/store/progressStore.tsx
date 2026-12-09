import React, { createContext, useContext, useEffect, useState } from 'react';
import { SYLLABUS_TOPICS } from '../data/syllabus';
import {
  LearningProgressState,
  MasteryState,
  MistakeEntry,
  TopicProgress,
  UnitId,
} from '../types/syllabus';

const STORAGE_KEY = 'ml_learning_lab_progress_v1';

function createInitialTopicProgress(): Record<string, TopicProgress> {
  const map: Record<string, TopicProgress> = {};
  for (const t of SYLLABUS_TOPICS) {
    map[t.id] = {
      mastery: 'not_started',
      visitedSections: [],
      interactedSimulator: false,
      quizBestScore: null,
      quizAttempts: 0,
      lastStudiedAt: null,
      nextRevisionAt: null,
      revisionCount: 0,
    };
  }
  return map;
}

function getDefaultState(): LearningProgressState {
  return {
    topics: createInitialTopicProgress(),
    mistakes: [],
    flashcardsKnown: [],
    streakDays: 1,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    lastVisitedTopicId: SYLLABUS_TOPICS[0].id,
    totalQuestionsAnswered: 0,
    totalQuestionsCorrect: 0,
  };
}

function loadState(): LearningProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    const defaults = getDefaultState();
    const mergedTopics = { ...defaults.topics, ...(parsed.topics ?? {}) };
    return {
      ...defaults,
      ...parsed,
      topics: mergedTopics,
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      flashcardsKnown: Array.isArray(parsed.flashcardsKnown)
        ? parsed.flashcardsKnown
        : [],
    };
  } catch {
    return getDefaultState();
  }
}

interface ProgressContextValue {
  state: LearningProgressState;
  markSectionVisited: (topicId: string, sectionKey: string) => void;
  markSimulatorInteracted: (topicId: string) => void;
  setTopicMastery: (topicId: string, mastery: MasteryState) => void;
  recordQuizAttempt: (
    topicId: string,
    unitId: UnitId,
    correctCount: number,
    totalCount: number,
    wrongAnswers: { questionId: string; selectedOption: number }[]
  ) => void;
  resolveMistake: (questionId: string) => void;
  toggleFlashcardKnown: (cardId: string) => void;
  completeSpacedRevision: (topicId: string, confident: boolean) => void;
  setLastVisitedTopic: (topicId: string) => void;
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<LearningProgressState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const touchActivity = (prev: LearningProgressState): Partial<LearningProgressState> => {
    const today = new Date().toISOString().slice(0, 10);
    if (prev.lastActiveDate === today) return {};
    if (!prev.lastActiveDate) {
      return { streakDays: 1, lastActiveDate: today };
    }
    const prevTime = new Date(prev.lastActiveDate).getTime();
    const currTime = new Date(today).getTime();
    const diffDays = Math.round((currTime - prevTime) / (1000 * 60 * 60 * 24));
    return {
      streakDays: diffDays === 1 ? prev.streakDays + 1 : 1,
      lastActiveDate: today,
    };
  };

  const markSectionVisited = (topicId: string, sectionKey: string) => {
    setState((prev) => {
      const curr = prev.topics[topicId];
      if (!curr) return prev;
      const visited = curr.visitedSections.includes(sectionKey)
        ? curr.visitedSections
        : [...curr.visitedSections, sectionKey];
      const mastery: MasteryState =
        curr.mastery === 'not_started' ? 'learning' : curr.mastery;
      return {
        ...prev,
        ...touchActivity(prev),
        lastVisitedTopicId: topicId,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...curr,
            mastery,
            visitedSections: visited,
            lastStudiedAt: Date.now(),
          },
        },
      };
    });
  };

  const markSimulatorInteracted = (topicId: string) => {
    setState((prev) => {
      const curr = prev.topics[topicId];
      if (!curr || curr.interactedSimulator) return prev;
      const mastery: MasteryState =
        curr.mastery === 'not_started' ? 'learning' : curr.mastery;
      return {
        ...prev,
        ...touchActivity(prev),
        topics: {
          ...prev.topics,
          [topicId]: {
            ...curr,
            mastery,
            interactedSimulator: true,
            lastStudiedAt: Date.now(),
          },
        },
      };
    });
  };

  const setTopicMastery = (topicId: string, mastery: MasteryState) => {
    setState((prev) => {
      const curr = prev.topics[topicId];
      if (!curr) return prev;
      const now = Date.now();
      const nextRev =
        mastery === 'mastered'
          ? now + 3 * 24 * 60 * 60 * 1000
          : mastery === 'needs_revision'
          ? now + 12 * 60 * 60 * 1000
          : curr.nextRevisionAt;
      return {
        ...prev,
        ...touchActivity(prev),
        topics: {
          ...prev.topics,
          [topicId]: {
            ...curr,
            mastery,
            lastStudiedAt: now,
            nextRevisionAt: nextRev,
          },
        },
      };
    });
  };

  const recordQuizAttempt = (
    topicId: string,
    unitId: UnitId,
    correctCount: number,
    totalCount: number,
    wrongAnswers: { questionId: string; selectedOption: number }[]
  ) => {
    setState((prev) => {
      const curr = prev.topics[topicId];
      const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
      const now = Date.now();
      const newMistakes: MistakeEntry[] = [...prev.mistakes];

      for (const w of wrongAnswers) {
        const idx = newMistakes.findIndex((m) => m.questionId === w.questionId);
        const entry: MistakeEntry = {
          questionId: w.questionId,
          topicId,
          unitId,
          selectedOption: w.selectedOption,
          timestamp: now,
          resolved: false,
        };
        if (idx >= 0) newMistakes[idx] = entry;
        else newMistakes.push(entry);
      }

      let nextMastery: MasteryState = curr?.mastery ?? 'learning';
      if (pct >= 80 && curr?.interactedSimulator) {
        nextMastery = 'mastered';
      } else if (pct < 60) {
        nextMastery = 'needs_revision';
      } else if (nextMastery === 'not_started') {
        nextMastery = 'learning';
      }

      const intervalDays = pct >= 80 ? 3 : 1;

      return {
        ...prev,
        ...touchActivity(prev),
        totalQuestionsAnswered: prev.totalQuestionsAnswered + totalCount,
        totalQuestionsCorrect: prev.totalQuestionsCorrect + correctCount,
        mistakes: newMistakes,
        topics: curr
          ? {
              ...prev.topics,
              [topicId]: {
                ...curr,
                mastery: nextMastery,
                quizBestScore:
                  curr.quizBestScore === null
                    ? pct
                    : Math.max(curr.quizBestScore, pct),
                quizAttempts: curr.quizAttempts + 1,
                lastStudiedAt: now,
                nextRevisionAt: now + intervalDays * 24 * 60 * 60 * 1000,
              },
            }
          : prev.topics,
      };
    });
  };

  const resolveMistake = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) =>
        m.questionId === questionId ? { ...m, resolved: true } : m
      ),
    }));
  };

  const toggleFlashcardKnown = (cardId: string) => {
    setState((prev) => {
      const exists = prev.flashcardsKnown.includes(cardId);
      return {
        ...prev,
        ...touchActivity(prev),
        flashcardsKnown: exists
          ? prev.flashcardsKnown.filter((id) => id !== cardId)
          : [...prev.flashcardsKnown, cardId],
      };
    });
  };

  const completeSpacedRevision = (topicId: string, confident: boolean) => {
    setState((prev) => {
      const curr = prev.topics[topicId];
      if (!curr) return prev;
      const count = curr.revisionCount + 1;
      const days = confident ? Math.min(14, 2 ** count) : 1;
      return {
        ...prev,
        ...touchActivity(prev),
        topics: {
          ...prev.topics,
          [topicId]: {
            ...curr,
            mastery: confident ? 'mastered' : 'needs_revision',
            revisionCount: count,
            lastStudiedAt: Date.now(),
            nextRevisionAt: Date.now() + days * 24 * 60 * 60 * 1000,
          },
        },
      };
    });
  };

  const setLastVisitedTopic = (topicId: string) => {
    setState((prev) => ({ ...prev, lastVisitedTopicId: topicId }));
  };

  const resetAllProgress = () => {
    const fresh = getDefaultState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  return (
    <ProgressContext.Provider
      value={{
        state,
        markSectionVisited,
        markSimulatorInteracted,
        setTopicMastery,
        recordQuizAttempt,
        resolveMistake,
        toggleFlashcardKnown,
        completeSpacedRevision,
        setLastVisitedTopic,
        resetAllProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
