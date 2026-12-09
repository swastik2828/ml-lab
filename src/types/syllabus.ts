export type UnitId = 'unit1' | 'unit2' | 'unit3' | 'unit4';

export type MasteryState = 'not_started' | 'learning' | 'needs_revision' | 'mastered';

export type NavSection =
  | 'dashboard'
  | 'unit1'
  | 'unit2'
  | 'unit3'
  | 'unit4'
  | 'playground'
  | 'comparisons'
  | 'quizzes'
  | 'revision'
  | 'progress';

export interface FormulaSymbol {
  symbol: string;
  meaning: string;
}

export interface FormulaInputParam {
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
}

export interface FormulaSpec {
  id: string;
  title: string;
  formula: string;
  whyItExists: string;
  symbols: FormulaSymbol[];
  stepsDescription: string[];
  /** Interactive mini calculator inputs & evaluator */
  params: FormulaInputParam[];
  evaluate: (values: Record<string, number>) => {
    steps: string[];
    resultLabel: string;
    resultValue: string;
    interpretation: string;
  };
  isExtraKnowledge?: boolean;
}

export interface AlgorithmDetail {
  id: string;
  name: string;
  problemSolved: string;
  coreIntuition: string;
  inputRequirements: string[];
  steps: string[];
  pseudocode: string[];
  workedExample: string[];
  timeComplexity: string;
  spaceComplexity: string;
  advantages: string[];
  limitations: string[];
  commonMistakes: string[];
  memoryTrick: string;
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  unitId: UnitId;
  kind: 'conceptual' | 'numerical' | 'why';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationCorrect: string;
  explanationWrong: string;
}

export interface MemoryBuilderSpec {
  oneSentenceSummary: string;
  keyFormula: string;
  algorithmFlow: string[];
  importantKeywords: string[];
  commonConfusion: string;
  memoryTrick: string;
  quickRecallQuestion: string;
  quickRecallAnswer: string;
}

export interface TopicConceptSection {
  analogyTitle: string;
  analogyText: string;
  realLifeExample: string;
  simplePoints: string[];
  extraKnowledgeNote?: string;
}

export interface TopicMeta {
  id: string;
  unitId: UnitId;
  code: string;
  title: string;
  pdfPages: string;
  shortDesc: string;
  hasAlgorithm: boolean;
  simulatorId: string;
}

export interface TopicContent {
  meta: TopicMeta;
  concept: TopicConceptSection;
  formulas: FormulaSpec[];
  algorithm?: AlgorithmDetail;
  questions: QuizQuestion[];
  memory: MemoryBuilderSpec;
  teachBackChecklist: string[];
}

export interface MistakeEntry {
  questionId: string;
  topicId: string;
  unitId: UnitId;
  selectedOption: number;
  timestamp: number;
  resolved: boolean;
}

export interface TopicProgress {
  mastery: MasteryState;
  visitedSections: string[];
  interactedSimulator: boolean;
  quizBestScore: number | null;
  quizAttempts: number;
  lastStudiedAt: number | null;
  nextRevisionAt: number | null;
  revisionCount: number;
}

export interface LearningProgressState {
  topics: Record<string, TopicProgress>;
  mistakes: MistakeEntry[];
  flashcardsKnown: string[];
  streakDays: number;
  lastActiveDate: string | null;
  lastVisitedTopicId: string | null;
  totalQuestionsAnswered: number;
  totalQuestionsCorrect: number;
}
