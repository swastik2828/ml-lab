import { TopicContent } from '../types/syllabus';
import { SYLLABUS_TOPICS } from './syllabus';

const metaOf = (id: string) => {
  const m = SYLLABUS_TOPICS.find((t) => t.id === id);
  if (!m) throw new Error(`Missing topic meta: ${id}`);
  return m;
};

export const UNIT1_CONTENT: TopicContent[] = [
  {
    meta: metaOf('1.1-intro-ml'),
    concept: {
      analogyTitle: 'Flipping the Recipe Book',
      analogyText:
        'In traditional programming, you are the chef writing exact step-by-step rules (e.g., F = C × 1.8 + 32). In Machine Learning, you give the computer thousands of ingredients (Data) and finished dishes (Answers), and the computer figures out the recipe (Rules / Model) on its own!',
      realLifeExample:
        'Spam Filter (Tom Mitchell E-T-P): Task (T) = classify emails as Spam or Not Spam; Experience (E) = thousands of user-labeled emails; Performance (P) = % of new emails classified correctly.',
      simplePoints: [
        'Traditional Programming: Data + Rules → Answers. Machine Learning: Data + Answers → Rules (Model).',
        'History milestones: 1950s Birth (Turing Test 1950, Rosenblatt Perceptron 1957, Arthur Samuel checkers 1959); 1960s–70s First AI Winter; 1980s–90s Backpropagation, SVMs, Decision Trees & Deep Blue (1997); 2000s–2010s Big Data, GPUs, AlexNet (2012), AlphaGo (2016); 2020s & Future (Transformers, LLMs, Explainable AI, Edge/TinyML, AI Safety & Fairness, Autonomous Scientific Discovery).',
        'Dataset vocabulary: Rows = observations/samples, Columns = Features (X / inputs), Label/Target (y / output).',
        'Three-way data split: Training Set (70–80%) to learn, Validation Set (10–15%) to tune hyperparameters, and Test Set (10–15%) as the unseen final exam. Never train on the test set!',
      ],
    },
    formulas: [
      {
        id: 'etp-accuracy',
        title: 'Performance Measure P (Classification Accuracy)',
        formula: 'P = (Correctly Classified Emails / Total New Emails) × 100%',
        whyItExists:
          'Tom Mitchell’s definition requires a measurable scoreboard P so we can verify whether more experience E truly improves performance on task T.',
        symbols: [
          { symbol: 'T', meaning: 'Task — e.g., classifying incoming emails as Spam or Not Spam' },
          { symbol: 'E', meaning: 'Experience — labeled historical emails the model learns from' },
          { symbol: 'P', meaning: 'Performance measure — percentage of new emails classified correctly' },
        ],
        stepsDescription: [
          'Count how many unseen emails were labeled correctly.',
          'Divide by the total number of unseen emails tested.',
          'Multiply by 100 to read it as a percentage.',
        ],
        params: [
          { key: 'correct', label: 'Correct Emails', defaultValue: 92, min: 0, max: 100, step: 1 },
          { key: 'total', label: 'Total New Emails', defaultValue: 100, min: 1, max: 200, step: 1 },
        ],
        evaluate: (v) => {
          const correct = Math.min(v.correct, v.total);
          const pct = (correct / v.total) * 100;
          return {
            steps: [
              `Correct = ${correct}, Total = ${v.total}`,
              `P = (${correct} / ${v.total}) × 100% = ${pct.toFixed(1)}%`,
            ],
            resultLabel: 'Performance P',
            resultValue: `${pct.toFixed(1)}%`,
            interpretation:
              pct >= 90
                ? 'High performance on Task T — Experience E is effectively teaching the filter.'
                : 'Moderate performance — adding more diverse Experience E or better features may help.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q1-1-1',
        topicId: '1.1-intro-ml',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'How does Machine Learning differ from Traditional Programming?',
        options: [
          'Traditional programming takes Data + Answers to output Rules',
          'Machine Learning takes Data + Answers and learns the Rules automatically',
          'Machine Learning never uses data',
          'Traditional programming requires GPUs for every task',
        ],
        correctIndex: 1,
        explanationCorrect:
          'Correct! ML flips the script: you supply Data + Answers (examples), and the computer discovers the Rules (model).',
        explanationWrong:
          'In traditional programming, humans write explicit rules (Data + Rules → Answers). ML learns rules from Data + Answers.',
      },
      {
        id: 'q1-1-2',
        topicId: '1.1-intro-ml',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why must you NEVER train a model on the Test Set?',
        options: [
          'Because test sets do not have features',
          'It makes training slower on GPUs',
          'It is like memorizing the final exam answer key and gives a false illusion of real-world performance',
          'Test sets are only used in unsupervised learning',
        ],
        correctIndex: 2,
        explanationCorrect:
          'Exactly! The Test Set must stay unseen until final evaluation so it measures real generalization, not memorization.',
        explanationWrong:
          'Training on the test set leaks the answers—just like memorizing the answer key before an exam.',
      },
      {
        id: 'q1-1-3',
        topicId: '1.1-intro-ml',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'In Tom Mitchell’s spam filter example, what is Experience (E)?',
        options: [
          'Percentage of emails classified correctly',
          'Classifying new emails as Spam or Not Spam',
          'Thousands of emails previously marked as spam or safe by users',
          'The Python interpreter running the code',
        ],
        correctIndex: 2,
        explanationCorrect:
          'Right! Experience (E) is the historical labeled dataset of emails; Task (T) is classifying them; Performance (P) is accuracy.',
        explanationWrong:
          'Experience (E) refers to the training examples (past marked emails), not the task or metric.',
      },
      {
        id: 'q1-1-4',
        topicId: '1.1-intro-ml',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'If you have 1,000 labeled rows and use a 70% Train / 15% Validation / 15% Test split, how many rows are in the Validation set?',
        options: ['700 rows', '150 rows', '300 rows', '100 rows'],
        correctIndex: 1,
        explanationCorrect: '15% of 1,000 = 0.15 × 1000 = 150 rows for hyperparameter tuning.',
        explanationWrong: 'Calculate 15% × 1000 = 150 rows.',
      },
      {
        id: 'q1-1-5',
        topicId: '1.1-intro-ml',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'Which 2020s & Future ML direction focuses on understanding WHY a model made a particular decision?',
        options: [
          'Edge/TinyML',
          'Explainable AI (XAI)',
          'First AI Winter',
          'Traditional Rule Coding',
        ],
        correctIndex: 1,
        explanationCorrect: 'Explainable AI (XAI) focuses on transparency and explaining why a model predicted an outcome.',
        explanationWrong: 'TinyML runs models on small devices; Explainable AI (XAI) explains why decisions were made.',
      },
    ],
    memory: {
      oneSentenceSummary:
        'Machine Learning discovers patterns (rules) directly from Data + Answers so performance P on Task T improves with Experience E.',
      keyFormula: 'ML: Data + Answers → Model (Rules) | Split: 70–80% Train, 10–15% Val, 10–15% Test',
      algorithmFlow: ['Collect Dataset (X, y)', 'Split Train / Val / Test', 'Learn Rules from Train', 'Tune on Val', 'Evaluate once on Test'],
      importantKeywords: ['Experience (E)', 'Task (T)', 'Performance (P)', 'Features (X)', 'Target (y)', 'Validation Set', 'Test Set'],
      commonConfusion: 'Using the Test Set to tune hyperparameters (that is what the Validation Set is for!).',
      memoryTrick: 'PET: Performance improves with Experience on a Task.',
      quickRecallQuestion: 'In a dataset table, what do rows and columns represent?',
      quickRecallAnswer: 'Each row is one observation/sample; each column is a feature (or target label).',
    },
    teachBackChecklist: [
      'Contrast Traditional Programming (Data + Rules → Answers) with ML (Data + Answers → Rules).',
      'Explain Tom Mitchell’s E, T, P using a concrete example like Spam Filtering.',
      'Define Features (X) vs Label/Target (y).',
      'Explain why we separate Training, Validation, and Test sets.',
    ],
  },

  {
    meta: metaOf('1.2-data-prep'),
    concept: {
      analogyTitle: 'Comparing Apples to Skyscrapers',
      analogyText:
        'Imagine judging loan applicants by Age (20–70) and Annual Salary (200,000–5,000,000). Without scaling, a distance formula sees a 10-year age gap as tiny compared to a ₹100,000 salary gap—Salary bullies Age by 100,000×! Feature scaling puts every column on a fair playing field. Meanwhile, Outlier Analysis spots weird extremes (like Age = 250) before they skew averages.',
      realLifeExample:
        'Credit-card fraud detection: a ₹5,00,000 transaction when a user usually spends ₹500 is an outlier—NOT a typo to delete, but the exact rare event we want to detect!',
      simplePoints: [
        'Min-Max Normalization squashes numbers into [0, 1]. Great for bounded inputs, but a single huge outlier squeezes everyone else together.',
        'Standardization (Z-score) centers data at mean 0 and std 1. Preferred for PCA, SVM, Logistic Regression, and Gradient Descent.',
        'IQR Outlier Rule: Compute Q1 (25th), Q3 (75th), IQR = Q3 − Q1. Values < Q1 − 1.5×IQR or > Q3 + 1.5×IQR are outliers.',
        'Z-Score Outlier Rule: Values with |z| > 3 (more than 3 standard deviations from the mean) are flagged.',
        'Golden Rule: Never blindly delete outliers—ask if it is a data-entry typo (fix/remove) or a genuine rare event (keep!).',
      ],
    },
    formulas: [
      {
        id: 'minmax-norm',
        title: 'Min-Max Normalization',
        formula: 'x_scaled = (x − x_min) / (x_max − x_min)',
        whyItExists: 'Rescales every feature strictly into [0, 1] so large-magnitude columns cannot dominate distance calculations.',
        symbols: [
          { symbol: 'x', meaning: 'Original feature value' },
          { symbol: 'x_min', meaning: 'Minimum value of that feature column' },
          { symbol: 'x_max', meaning: 'Maximum value of that feature column' },
        ],
        stepsDescription: [
          'Subtract the column minimum from x.',
          'Compute the full range (x_max − x_min).',
          'Divide the shifted value by the range.',
        ],
        params: [
          { key: 'x', label: 'Value x', defaultValue: 35, min: 0, max: 100, step: 1 },
          { key: 'xmin', label: 'x_min', defaultValue: 20, min: 0, max: 50, step: 1 },
          { key: 'xmax', label: 'x_max', defaultValue: 70, min: 51, max: 120, step: 1 },
        ],
        evaluate: (v) => {
          const range = Math.max(1e-6, v.xmax - v.xmin);
          const scaled = (v.x - v.xmin) / range;
          return {
            steps: [
              `x − x_min = ${v.x} − ${v.xmin} = ${(v.x - v.xmin).toFixed(2)}`,
              `x_max − x_min = ${v.xmax} − ${v.xmin} = ${range.toFixed(2)}`,
              `x_scaled = ${(v.x - v.xmin).toFixed(2)} / ${range.toFixed(2)} = ${scaled.toFixed(3)}`,
            ],
            resultLabel: 'x_scaled',
            resultValue: scaled.toFixed(3),
            interpretation:
              scaled >= 0 && scaled <= 1
                ? 'Value sits cleanly inside [0, 1].'
                : 'Value lies outside [x_min, x_max], so scaled value falls outside [0, 1].',
          };
        },
      },
      {
        id: 'zscore-std',
        title: 'Standardization (Z-Score Scaling)',
        formula: 'z = (x − μ) / σ',
        whyItExists: 'Centers data at mean 0 with unit standard deviation 1—ideal for PCA, SVM, Logistic Regression, and Gradient Descent, and also flags outliers (|z| > 3).',
        symbols: [
          { symbol: 'x', meaning: 'Original value' },
          { symbol: 'μ', meaning: 'Feature mean' },
          { symbol: 'σ', meaning: 'Feature standard deviation' },
        ],
        stepsDescription: [
          'Subtract the mean μ to center around 0.',
          'Divide by standard deviation σ to measure distance in std units.',
        ],
        params: [
          { key: 'x', label: 'Value x', defaultValue: 85, min: 0, max: 200, step: 1 },
          { key: 'mu', label: 'Mean μ', defaultValue: 50, min: 0, max: 100, step: 1 },
          { key: 'sigma', label: 'Std Dev σ', defaultValue: 10, min: 1, max: 40, step: 1 },
        ],
        evaluate: (v) => {
          const z = (v.x - v.mu) / v.sigma;
          return {
            steps: [
              `x − μ = ${v.x} − ${v.mu} = ${v.x - v.mu}`,
              `z = ${v.x - v.mu} / ${v.sigma} = ${z.toFixed(3)}`,
            ],
            resultLabel: 'Z-Score',
            resultValue: z.toFixed(3),
            interpretation:
              Math.abs(z) > 3
                ? '|z| > 3! This point is more than 3 standard deviations away—likely an outlier.'
                : 'Within normal ±3σ range.',
          };
        },
      },
    ],
    algorithm: {
      id: 'data-prep-algo',
      name: 'Outlier Detection & Feature Scaling Pipeline',
      problemSolved: 'Prevents extreme typos from corrupting statistics and stops large-scale features from dominating distance/gradient models.',
      coreIntuition: 'First catch suspicious extremes using IQR fences or |z| > 3, decide whether to fix or keep them, then rescale all features onto a comparable range.',
      inputRequirements: ['Numerical feature column(s) with at least 4 samples for reliable quartiles.'],
      steps: [
        'Sort feature values and find Q1 (25th percentile) and Q3 (75th percentile).',
        'Compute IQR = Q3 − Q1 and flag points < Q1 − 1.5×IQR or > Q3 + 1.5×IQR.',
        'Inspect flagged points: fix/remove typos, keep genuine rare events.',
        'Compute column min/max (for Min-Max) or mean/std (for Standardization) on training data.',
        'Transform every value using the chosen scaling formula.',
      ],
      pseudocode: [
        'Q1, Q3 = percentile(X, 25), percentile(X, 75)',
        'IQR = Q3 - Q1',
        'outliers = [x for x in X if x < Q1 - 1.5*IQR or x > Q3 + 1.5*IQR]',
        'inspect_domain_meaning(outliers)',
        'X_scaled = (X - mean(X)) / std(X)  # or Min-Max',
      ],
      workedExample: [
        'Data: [20, 25, 30, 35, 250]. Q1 = 25, Q3 = 35, IQR = 10.',
        'Upper fence = 35 + 1.5 × 10 = 50. Since 250 > 50, Age = 250 is flagged as a typo outlier!',
      ],
      timeComplexity: 'O(n log n) for IQR (sorting); O(n) for Z-score and Min-Max',
      spaceComplexity: 'O(n)',
      advantages: ['Prevents 100,000× scale distortion', 'Speeds up Gradient Descent convergence'],
      limitations: ['Min-Max is sensitive to outliers', 'Z-score assumes roughly bell-shaped distribution for outlier detection'],
      commonMistakes: [
        'Blindly deleting every outlier without checking if it is fraud or a real rare event.',
        'Computing scaling parameters on the entire dataset (including test set) instead of fitting on training data only.',
      ],
      memoryTrick: 'IQR Fence = 1.5 steps outside the middle box (Q1 to Q3); Z-score = 3 sigmas from mean.',
    },
    questions: [
      {
        id: 'q1-2-1',
        topicId: '1.2-data-prep',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why does Salary (200k–5M) distort unscaled distance-based algorithms when paired with Age (20–70)?',
        options: [
          'Salary has negative values',
          'Euclidean distance squares the raw differences, making Salary appear ~100,000× more important purely due to its units',
          'Age cannot be stored in a matrix',
          'Distance algorithms ignore columns with small numbers',
        ],
        correctIndex: 1,
        explanationCorrect: 'Correct! Raw numerical scale dominates distance formulas unless features are normalized or standardized.',
        explanationWrong: 'Distance depends on raw numerical magnitude; without scaling, large-unit features drown out small-unit ones.',
      },
      {
        id: 'q1-2-2',
        topicId: '1.2-data-prep',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'For values [10, 20, 30, 40, 50], what is Min-Max normalized value of x = 30?',
        options: ['0.25', '0.50', '0.75', '3.00'],
        correctIndex: 1,
        explanationCorrect: '(30 − 10) / (50 − 10) = 20 / 40 = 0.50.',
        explanationWrong: 'Use (x − x_min)/(x_max − x_min) = (30 − 10)/(50 − 10) = 0.50.',
      },
      {
        id: 'q1-2-3',
        topicId: '1.2-data-prep',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'If Q1 = 20 and Q3 = 40, what is the upper IQR outlier fence?',
        options: ['50', '60', '70', '80'],
        correctIndex: 2,
        explanationCorrect: 'IQR = 40 − 20 = 20. Upper fence = Q3 + 1.5 × IQR = 40 + 30 = 70.',
        explanationWrong: 'IQR = Q3 − Q1 = 20, then Q3 + 1.5 × 20 = 70.',
      },
      {
        id: 'q1-2-4',
        topicId: '1.2-data-prep',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'Which scaling method is preferred for PCA, SVM, Logistic Regression, and Gradient Descent?',
        options: ['Standardization (Z-Score Scaling)', 'Min-Max only', 'IQR Deletion', 'Multiplying by 100'],
        correctIndex: 0,
        explanationCorrect: 'Standardization centers mean at 0 and std at 1, which PCA, SVM, Logistic Regression, and Gradient Descent rely on.',
        explanationWrong: 'Standardization (z = (x−μ)/σ) is the preferred choice for PCA, SVM, Logistic Regression, and Gradient Descent.',
      },
      {
        id: 'q1-2-5',
        topicId: '1.2-data-prep',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'When you detect an outlier in credit-card transaction data, why should you NOT automatically delete it?',
        options: [
          'Because deleting rows breaks Python',
          'Because it might be a genuine rare event—like credit-card fraud—that the model needs to learn to detect',
          'Because outliers always improve accuracy if ignored',
          'Because Z-scores are always wrong',
        ],
        correctIndex: 1,
        explanationCorrect: 'Exactly! Always distinguish data-entry errors (fix/drop) from genuine rare events (keep).',
        explanationWrong: 'Never blindly delete outliers—a genuine extreme event like fraud may be the exact target signal.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Clean outliers thoughtfully (error vs rare event) and rescale features with Min-Max or Standardization before feeding distance/gradient models.',
      keyFormula: 'Min-Max: (x − min)/(max − min) | Z-Score: (x − μ)/σ | IQR: [Q1 − 1.5·IQR, Q3 + 1.5·IQR]',
      algorithmFlow: ['Inspect Outliers (IQR / |z|>3)', 'Fix Typos / Keep Rare Events', 'Scale Features'],
      importantKeywords: ['Min-Max Normalization', 'Standardization', 'Z-Score', 'IQR', 'Outlier'],
      commonConfusion: 'Deleting valid rare events (like fraud) or choosing Min-Max when strong outliers remain.',
      memoryTrick: 'Min-Max maps to [0,1]; Z-score centers at 0 with std 1; 1.5×IQR catches outliers.',
      quickRecallQuestion: 'What Z-score threshold flags a likely outlier?',
      quickRecallAnswer: '|z| > 3 (more than 3 standard deviations from the mean).',
    },
    teachBackChecklist: [
      'Explain why unscaled features mislead distance-based algorithms using Age vs Salary.',
      'Write both Min-Max and Z-Score formulas and state when each is preferred.',
      'Show how IQR fences detect outliers.',
      'Explain why domain judgment is needed before deleting an outlier.',
    ],
  },

  {
    meta: metaOf('1.3-key-elements'),
    concept: {
      analogyTitle: 'Chef, Judge, and Foggy Mountain Hiker',
      analogyText:
        'Every ML algorithm—from Linear Regression to giant neural nets—is built from just three ingredients (Pedro Domingos): (1) Representation chooses the shape of the answer (like a straight line y = mx + b); (2) Evaluation is the judge/scoreboard grading how wrong the guess is; (3) Optimization is a hiker on a foggy mountain stepping downhill (Gradient Descent) until reaching the lowest error valley.',
      realLifeExample:
        'Predicting house prices: Representation = linear equation ŷ = w·area + b; Evaluation = Mean Squared Error (MSE); Optimization = Gradient Descent adjusting w and b to minimize MSE.',
      simplePoints: [
        'Representation (Model Family): Defines the hypothesis space—all patterns the model can express (lines, trees, probabilities, neural weights).',
        'Evaluation (Loss / Objective Function): Measures prediction error (MSE for regression, Cross-Entropy Loss for classification).',
        'Optimization (Search Strategy): Adjusts internal parameters to reach the lowest loss (e.g., Gradient Descent).',
      ],
    },
    formulas: [
      {
        id: 'gd-update',
        title: 'Gradient Descent Parameter Update',
        formula: 'θ_new = θ_old − α × (∂Loss / ∂θ)',
        whyItExists: 'Moves parameters downhill on the foggy error mountain in the opposite direction of the slope (gradient).',
        symbols: [
          { symbol: 'θ', meaning: 'Model parameter (weight or bias)' },
          { symbol: 'α', meaning: 'Learning rate (step size)' },
          { symbol: '∂Loss / ∂θ', meaning: 'Slope of the error surface at θ_old' },
        ],
        stepsDescription: [
          'Measure the slope (gradient) of the loss at your current parameter.',
          'Multiply the slope by the learning rate α.',
          'Subtract from θ_old to step downhill.',
        ],
        params: [
          { key: 'theta', label: 'Current θ', defaultValue: 5, min: -10, max: 10, step: 0.5 },
          { key: 'alpha', label: 'Learning Rate α', defaultValue: 0.2, min: 0.01, max: 1.0, step: 0.05 },
          { key: 'grad', label: 'Loss Slope (2θ)', defaultValue: 10, min: -20, max: 20, step: 1 },
        ],
        evaluate: (v) => {
          const next = v.theta - v.alpha * v.grad;
          return {
            steps: [
              `Step = α × gradient = ${v.alpha} × ${v.grad} = ${(v.alpha * v.grad).toFixed(3)}`,
              `θ_new = ${v.theta} − ${(v.alpha * v.grad).toFixed(3)} = ${next.toFixed(3)}`,
            ],
            resultLabel: 'Updated θ_new',
            resultValue: next.toFixed(3),
            interpretation:
              Math.abs(next) < Math.abs(v.theta)
                ? 'Parameter moved closer to the minimum valley!'
                : 'Step was too large (overshot) or gradient pushed away—check learning rate α.',
          };
        },
        isExtraKnowledge: true,
      },
    ],
    questions: [
      {
        id: 'q1-3-1',
        topicId: '1.3-key-elements',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What are Pedro Domingos’ three key elements of every Machine Learning algorithm?',
        options: [
          'Python, GPUs, and Cloud Storage',
          'Representation, Evaluation, and Optimization',
          'Training, Testing, and Deployment',
          'Scalars, Vectors, and Matrices',
        ],
        correctIndex: 1,
        explanationCorrect: 'Yes! Representation, Evaluation, and Optimization form the core trio of every ML algorithm.',
        explanationWrong: 'ML.pdf section 1.2 highlights Pedro Domingos’ three elements: Representation, Evaluation, and Optimization.',
      },
      {
        id: 'q1-3-2',
        topicId: '1.3-key-elements',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What does choosing a Representation (like a straight line vs a decision tree) define?',
        options: [
          'The Hypothesis Space—the set of patterns the model is capable of learning',
          'The percentage of rows in the test set',
          'The number of outliers in the dataset',
          'The CPU clock speed',
        ],
        correctIndex: 0,
        explanationCorrect: 'Correct! The Representation defines the Hypothesis Space.',
        explanationWrong: 'Choosing a model family defines the hypothesis space of learnable patterns.',
      },
      {
        id: 'q1-3-3',
        topicId: '1.3-key-elements',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why is an Evaluation (Loss) function mandatory during learning?',
        options: [
          'Without a scoreboard, the model has no way to know whether parameter tweaks make predictions better or worse',
          'It converts images into RGB tensors',
          'It deletes duplicate rows',
          'It replaces the training dataset',
        ],
        correctIndex: 0,
        explanationCorrect: 'Exactly! Evaluation grades how wrong predictions are so Optimization can improve them.',
        explanationWrong: 'The loss function acts as the scoreboard guiding optimization.',
      },
      {
        id: 'q1-3-4',
        topicId: '1.3-key-elements',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'If θ_old = 4.0, learning rate α = 0.1, and gradient = 6.0, what is θ_new after one Gradient Descent step?',
        options: ['4.6', '3.4', '2.4', '0.6'],
        correctIndex: 1,
        explanationCorrect: 'θ_new = 4.0 − (0.1 × 6.0) = 4.0 − 0.6 = 3.4.',
        explanationWrong: 'Apply θ_new = θ_old − α × gradient = 4.0 − 0.6 = 3.4.',
      },
      {
        id: 'q1-3-5',
        topicId: '1.3-key-elements',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'Which pair correctly matches task type to Loss Function in ML.pdf?',
        options: [
          'Mean Squared Error for House Prices; Cross-Entropy Loss for Classification',
          'Cross-Entropy for House Prices; Cosine Distance for Spam',
          'Determinant for Regression; Rank for Classification',
          'IQR for Classification; Z-score for Optimization',
        ],
        correctIndex: 0,
        explanationCorrect: 'MSE grades numerical predictions like house prices; Cross-Entropy grades classification probabilities.',
        explanationWrong: 'Regression uses MSE; classification uses Cross-Entropy Loss.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Representation chooses the model shape, Evaluation scores its errors, and Optimization tweaks parameters to get the lowest error.',
      keyFormula: 'ML = Representation (Hypothesis Space) + Evaluation (Loss) + Optimization (Search)',
      algorithmFlow: ['Pick Representation', 'Predict & Compute Loss', 'Optimize Parameters Downhill', 'Repeat'],
      importantKeywords: ['Representation', 'Hypothesis Space', 'Evaluation', 'Loss Function', 'Optimization', 'Gradient Descent'],
      commonConfusion: 'Mixing up Evaluation (the loss formula) with Optimization (the search algorithm like Gradient Descent).',
      memoryTrick: 'REO: Represent the shape, Evaluate the score, Optimize the parameters.',
      quickRecallQuestion: 'In the foggy mountain analogy, what represents the mountain height and what represents walking downhill?',
      quickRecallAnswer: 'Mountain height = Loss/Error; walking downhill = Gradient Descent Optimization.',
    },
    teachBackChecklist: [
      'Name and define Representation, Evaluation, and Optimization.',
      'Explain Hypothesis Space in beginner terms.',
      'Use the foggy mountain analogy to describe Gradient Descent.',
    ],
  },

  {
    meta: metaOf('1.4-supervised-unsupervised'),
    concept: {
      analogyTitle: 'Studying With vs. Without an Answer Key',
      analogyText:
        'Supervised Learning is like studying flashcards that have the answers printed on the back ("Learning with a Teacher"). Unsupervised Learning is like walking into a library with thousands of unlabeled books and sorting them into genres by noticing which topics look similar ("Learning by Yourself").',
      realLifeExample:
        'Supervised: Email Spam filter (labeled Spam/Not Spam) or House Price predictor. Unsupervised: Grouping retail shoppers into loyalty segments or discovering that Bread + Butter buyers also buy Milk.',
      simplePoints: [
        'Supervised Learning uses labeled data (X + target y): Regression predicts continuous numbers; Classification predicts discrete categories.',
        'Unsupervised Learning uses unlabeled data (X only): Clustering groups similar items, Dimensionality Reduction (PCA) compresses features, Association Rules find co-occurrences.',
        'Bonus paradigm: Reinforcement Learning learns by trial and error via rewards/penalties in an environment (like walking robots or chess AI).',
      ],
    },
    formulas: [
      {
        id: 'sup-mapping',
        title: 'Supervised Mapping vs Unsupervised Structure',
        formula: 'Supervised: f(X) → y   |   Unsupervised: Structure(X)',
        whyItExists: 'Distinguishes predictive mapping with ground-truth labels y from pattern discovery on raw inputs X alone.',
        symbols: [
          { symbol: 'X', meaning: 'Input feature matrix (measurements)' },
          { symbol: 'y', meaning: 'Ground-truth target label (present ONLY in Supervised Learning)' },
          { symbol: 'f(X)', meaning: 'Learned function predicting y from X' },
        ],
        stepsDescription: [
          'Check whether your dataset includes a target column y.',
          'If yes → Supervised (Regression if y is a number, Classification if y is a category).',
          'If no → Unsupervised (Clustering, PCA, or Association Rules).',
        ],
        params: [
          { key: 'hasLabels', label: 'Has Target y? (1=Yes, 0=No)', defaultValue: 1, min: 0, max: 1, step: 1 },
          { key: 'isContinuous', label: 'Target Type (1=Number, 0=Category)', defaultValue: 0, min: 0, max: 1, step: 1 },
        ],
        evaluate: (v) => {
          const paradigm =
            v.hasLabels === 1
              ? v.isContinuous === 1
                ? 'Supervised → Regression (e.g., Linear Regression)'
                : 'Supervised → Classification (e.g., Logistic Regression, SVM, KNN)'
              : 'Unsupervised → Clustering / PCA / Association Rules';
          return {
            steps: [
              `Labels present: ${v.hasLabels === 1 ? 'Yes (X + y)' : 'No (X only)'}`,
              v.hasLabels === 1
                ? `Output type: ${v.isContinuous === 1 ? 'Continuous Number' : 'Discrete Category'}`
                : 'Goal: Discover hidden structure, groups, or compressed axes',
            ],
            resultLabel: 'Recommended Paradigm',
            resultValue: paradigm,
            interpretation:
              v.hasLabels === 1
                ? 'Direct feedback is available by comparing predictions ŷ against true y.'
                : 'No ground-truth answer key exists; evaluate by cluster tightness or variance preserved.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q1-4-1',
        topicId: '1.4-supervised-unsupervised',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What is the fundamental difference in input data between Supervised and Unsupervised Learning?',
        options: [
          'Supervised uses only numbers; Unsupervised uses only images',
          'Supervised uses labeled data (X + y); Unsupervised uses unlabeled data (X only)',
          'Unsupervised always requires a teacher',
          'Supervised has no goal',
        ],
        correctIndex: 1,
        explanationCorrect: 'Spot on! Supervised learning has target labels y; Unsupervised learning receives only raw features X.',
        explanationWrong: 'The defining difference is whether ground-truth target labels y are provided.',
      },
      {
        id: 'q1-4-2',
        topicId: '1.4-supervised-unsupervised',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'Predicting tomorrow’s exact temperature in °C from weather measurements is an example of:',
        options: ['Clustering', 'Classification', 'Regression', 'Association Rules'],
        correctIndex: 2,
        explanationCorrect: 'Temperature is a continuous numerical quantity, making it a Supervised Regression problem.',
        explanationWrong: 'Predicting a continuous number is Regression (while predicting categories is Classification).',
      },
      {
        id: 'q1-4-3',
        topicId: '1.4-supervised-unsupervised',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'Which algorithm belongs to Unsupervised Learning?',
        options: ['K-Means Clustering', 'Support Vector Machine', 'Logistic Regression', 'Naïve Bayes'],
        correctIndex: 0,
        explanationCorrect: 'K-Means, Hierarchical Clustering, PCA, and Apriori are all Unsupervised algorithms.',
        explanationWrong: 'SVM, Logistic Regression, and Naïve Bayes all require labeled targets y.',
      },
      {
        id: 'q1-4-4',
        topicId: '1.4-supervised-unsupervised',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why is there "no ground-truth answer key" feedback in Unsupervised Learning?',
        options: [
          'Because the computer deletes the labels automatically',
          'Because the dataset only contains features X without any pre-labeled correct output y to compare against',
          'Because unsupervised models only run once',
          'Because it uses Reinforcement Learning rewards',
        ],
        correctIndex: 1,
        explanationCorrect: 'Without y labels, there is no true answer to compute prediction error against—you explore structure instead.',
        explanationWrong: 'Unsupervised datasets contain features X only, so no ground-truth label y exists.',
      },
      {
        id: 'q1-4-5',
        topicId: '1.4-supervised-unsupervised',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'A supermarket finds "{Bread, Butter} → {Milk}" across 50,000 unlabeled receipts. Which unsupervised task is this?',
        options: ['Dimensionality Reduction', 'Association Rules Learning', 'Regression', 'Reinforcement Learning'],
        correctIndex: 1,
        explanationCorrect: 'Discovering co-occurring shopping items in unlabeled baskets is Association Rules Learning.',
        explanationWrong: 'Co-occurring item patterns belong to Association Rules Learning (e.g., Apriori).',
      },
    ],
    memory: {
      oneSentenceSummary: 'Supervised Learning learns f(X) → y from labeled examples, while Unsupervised Learning discovers hidden groupings, compressed axes, or rules from X alone.',
      keyFormula: 'Supervised = (X, y) [Regression / Classification] | Unsupervised = (X) [Clustering / PCA / Apriori]',
      algorithmFlow: ['Inspect Data for Labels y', 'Choose Supervised or Unsupervised', 'Select Specific Task'],
      importantKeywords: ['Supervised', 'Unsupervised', 'Regression', 'Classification', 'Clustering', 'Dimensionality Reduction', 'Association Rules', 'Reinforcement Learning'],
      commonConfusion: 'Confusing Classification (predicting known class labels) with Clustering (discovering unknown groups).',
      memoryTrick: 'Supervised = Study with Answer Key; Unsupervised = Sort Books Without Labels.',
      quickRecallQuestion: 'Name the three main tasks of Unsupervised Learning listed in ML.pdf.',
      quickRecallAnswer: 'Clustering, Dimensionality Reduction (e.g., PCA), and Association Rules.',
    },
    teachBackChecklist: [
      'Compare Supervised and Unsupervised Learning across Input Data, Goal, and Feedback.',
      'Give examples of Regression vs Classification.',
      'Give examples of Clustering, Dimensionality Reduction, and Association Rules.',
      'Briefly distinguish Reinforcement Learning (rewards/penalties).',
    ],
  },

  {
    meta: metaOf('1.5-linear-algebra-tensors'),
    concept: {
      analogyTitle: 'Number Containers: Point, Line, Grid, Stack, Movie',
      analogyText:
        'Computers don’t see "a photo of a dog" or "a student profile"—they only see grids of numbers. Think of tensors like nested boxes: a Scalar (0D) is one marble; a Vector (1D) is a row of marbles; a Matrix (2D) is an egg carton grid; a 3D Tensor is a stack of 3 colored grids (Red, Green, Blue); 4D is a batch of color photos; 5D is a batch of videos!',
      realLifeExample:
        'A single 1080×1920 color photo is a 3D tensor (1080 × 1920 × 3). A batch of 32 ten-frame color videos is a 5D tensor (32 × 10 × 1080 × 1920 × 3).',
      simplePoints: [
        'Scalar (0D Tensor): Single number (temperature = 32°C, learning rate = 0.01).',
        'Vector (1D Tensor): Ordered list of numbers, e.g., student marks [85, 90, 78].',
        'Matrix (2D Tensor): Rectangular grid (rows × columns), e.g., classroom table or grayscale image.',
        '3D Tensor: Color RGB image → (Height × Width × 3).',
        '4D Tensor: Batch of color images → (Batch × Height × Width × 3).',
        '5D Tensor: Batch of videos → (Batch × Frames × Height × Width × 3).',
      ],
    },
    formulas: [
      {
        id: 'tensor-elements',
        title: 'Total Elements in an N-D Tensor',
        formula: 'Total Elements = d₁ × d₂ × ... × d_N',
        whyItExists: 'Calculates memory footprint and checks shape compatibility before feeding batches into ML models.',
        symbols: [
          { symbol: 'N', meaning: 'Tensor rank / number of dimensions (0D, 1D, 2D, 3D, 4D, 5D)' },
          { symbol: 'dᵢ', meaning: 'Size along axis i' },
        ],
        stepsDescription: [
          'List each axis size (e.g., Batch × Height × Width × Channels).',
          'Multiply all axis sizes together to get total numbers stored.',
        ],
        params: [
          { key: 'batch', label: 'Batch Size', defaultValue: 16, min: 1, max: 64, step: 1 },
          { key: 'height', label: 'Height (px)', defaultValue: 28, min: 4, max: 128, step: 4 },
          { key: 'width', label: 'Width (px)', defaultValue: 28, min: 4, max: 128, step: 4 },
          { key: 'channels', label: 'Channels (1=Gray, 3=RGB)', defaultValue: 3, min: 1, max: 3, step: 2 },
        ],
        evaluate: (v) => {
          const total = v.batch * v.height * v.width * v.channels;
          return {
            steps: [
              `Shape: (${v.batch} × ${v.height} × ${v.width} × ${v.channels})`,
              `Total numbers = ${v.batch} × ${v.height} × ${v.width} × ${v.channels} = ${total.toLocaleString()}`,
            ],
            resultLabel: 'Total Scalar Numbers',
            resultValue: total.toLocaleString(),
            interpretation: `This 4D tensor stores ${total.toLocaleString()} individual brightness numbers.`,
          };
        },
      },
    ],
    questions: [
      {
        id: 'q1-5-1',
        topicId: '1.5-linear-algebra-tensors',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What tensor rank (dimensions) represents a single RGB color image?',
        options: ['1D Vector', '2D Matrix', '3D Tensor (Height × Width × 3)', '5D Tensor'],
        correctIndex: 2,
        explanationCorrect: 'A color RGB image has Height, Width, and 3 color channels → a 3D Tensor.',
        explanationWrong: 'Grayscale images are 2D (Height × Width); adding 3 RGB channels makes it a 3D Tensor.',
      },
      {
        id: 'q1-5-2',
        topicId: '1.5-linear-algebra-tensors',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why does Machine Learning rely so heavily on Linear Algebra (vectors, matrices, tensors)?',
        options: [
          'Computers only understand grids of numbers and linear algebra transforms millions of data points simultaneously at high speed',
          'Because text cannot be typed without matrices',
          'To replace validation datasets',
          'Because scalars cannot be multiplied',
        ],
        correctIndex: 0,
        explanationCorrect: 'Correct! Representing data as tensors allows simultaneous, lightning-fast batch transformations.',
        explanationWrong: 'Linear algebra turns images, text, and tables into numerical grids that CPUs/GPUs can process in parallel.',
      },
      {
        id: 'q1-5-3',
        topicId: '1.5-linear-algebra-tensors',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'How many total numbers are in a 3D RGB image tensor of shape (10 × 10 × 3)?',
        options: ['23', '100', '300', '1000'],
        correctIndex: 2,
        explanationCorrect: '10 × 10 × 3 = 300 numbers.',
        explanationWrong: 'Multiply the dimensions: 10 × 10 × 3 = 300.',
      },
      {
        id: 'q1-5-4',
        topicId: '1.5-linear-algebra-tensors',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'Which tensor shape represents a batch of color videos?',
        options: [
          '2D: (Frames × Pixels)',
          '3D: (Height × Width × 3)',
          '4D: (Batch × Height × Width × 3)',
          '5D: (Batch × Frames × Height × Width × 3)',
        ],
        correctIndex: 3,
        explanationCorrect: 'A batch of videos adds both Batch Size and Frames onto (Height × Width × 3) → 5D!',
        explanationWrong: 'Videos add a Frames dimension to a 4D batch of RGB images, creating a 5D tensor.',
      },
      {
        id: 'q1-5-5',
        topicId: '1.5-linear-algebra-tensors',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'In a classroom dataset matrix of 30 students and 5 subjects, what is the shape (rows × columns)?',
        options: ['5 × 30', '30 × 5', '30 × 5 × 3', '35 × 1'],
        correctIndex: 1,
        explanationCorrect: 'Rows = observations (30 students), Columns = features (5 subjects) → 30 × 5.',
        explanationWrong: 'Standard ML tables put samples in rows and features in columns: 30 × 5.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Tensors organize ML data into nested numerical grids from 0D scalars up to 5D video batches so hardware can process them simultaneously.',
      keyFormula: '0D Scalar → 1D Vector → 2D Matrix → 3D RGB → 4D Image Batch → 5D Video Batch',
      algorithmFlow: ['Identify Data Type', 'Choose Tensor Rank', 'Verify Shape (Batch × ... × Features)'],
      importantKeywords: ['Scalar', 'Vector', 'Matrix', 'Tensor', 'RGB 3D', '4D Batch', '5D Video'],
      commonConfusion: 'Forgetting that a single RGB image is 3D (because of the 3 color channels), not 2D.',
      memoryTrick: '0=dot, 1=line, 2=page, 3=color photo, 4=photo album, 5=movie album.',
      quickRecallQuestion: 'What are the 5 axes of a 5D video tensor?',
      quickRecallAnswer: '(Batch Size × Frames × Height × Width × 3 color channels).',
    },
    teachBackChecklist: [
      'Give one real ML example each for 0D Scalar, 1D Vector, and 2D Matrix.',
      'Explain why a color image is 3D instead of 2D.',
      'List the axes of a 4D image batch and 5D video batch.',
    ],
  },

  {
    meta: metaOf('1.6-tensor-operations'),
    concept: {
      analogyTitle: 'Synchronized Gymnastics for Number Grids',
      analogyText:
        'Once data sits inside tensors, ML models manipulate it with 5 core moves: Element-wise operations pair matching seats; Scalar multiplication stretches every seat equally; Broadcasting virtually stretches a small vector across every row without copying memory; Dot Product checks how strongly two vectors point in the same direction; Reshape & Transpose rearrange the seating chart without changing the people!',
      realLifeExample:
        'Flattening a 28×28 handwritten digit image into a 784-length vector (Reshape), then adding a bias vector [b₁, b₂] to all 100 rows of predictions at once (Broadcasting).',
      simplePoints: [
        'Element-wise: Exact same shapes, position-by-position ([1, 2] + [3, 4] = [4, 6]).',
        'Scalar multiplication: Multiply every entry by one number (2 × [1, 3] = [2, 6]).',
        'Broadcasting: Automatically stretches a smaller tensor (e.g., bias [10, 20]) across every row of a 100×2 matrix without memory copying.',
        'Dot Product: a · b = Σ aᵢbᵢ. Measures alignment/similarity: large positive = aligned, 0 = perpendicular/unrelated.',
        'Reshape changes dimensions keeping total elements fixed; Transpose (Aᵀ) flips rows and columns.',
      ],
    },
    formulas: [
      {
        id: 'dot-product',
        title: 'Dot Product (Inner Product)',
        formula: 'a · b = a₁b₁ + a₂b₂ + ... + aₙbₙ',
        whyItExists: 'Measures how much two equal-length vectors point in the same direction—the fundamental building block of linear models, neural networks, and cosine similarity.',
        symbols: [
          { symbol: 'a, b', meaning: 'Two equal-length 1D vectors' },
          { symbol: 'aᵢbᵢ', meaning: 'Product of matching i-th elements' },
        ],
        stepsDescription: [
          'Multiply matching positions: a₁×b₁ and a₂×b₂.',
          'Add all products together into one single scalar.',
        ],
        params: [
          { key: 'a1', label: 'a₁', defaultValue: 2, min: -10, max: 10, step: 1 },
          { key: 'a2', label: 'a₂', defaultValue: 3, min: -10, max: 10, step: 1 },
          { key: 'b1', label: 'b₁', defaultValue: 4, min: -10, max: 10, step: 1 },
          { key: 'b2', label: 'b₂', defaultValue: -1, min: -10, max: 10, step: 1 },
        ],
        evaluate: (v) => {
          const p1 = v.a1 * v.b1;
          const p2 = v.a2 * v.b2;
          const res = p1 + p2;
          return {
            steps: [
              `a₁b₁ = (${v.a1})(${v.b1}) = ${p1}`,
              `a₂b₂ = (${v.a2})(${v.b2}) = ${p2}`,
              `a · b = ${p1} + (${p2}) = ${res}`,
            ],
            resultLabel: 'Dot Product',
            resultValue: `${res}`,
            interpretation:
              res === 0
                ? 'Dot product is 0 → Vectors are perpendicular (orthogonal / unrelated)!'
                : res > 0
                ? 'Positive dot product → Vectors point in a similar direction.'
                : 'Negative dot product → Vectors point in opposing directions.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q1-6-1',
        topicId: '1.6-tensor-operations',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'What is the dot product of a = [2, 3] and b = [4, −2]?',
        options: ['14', '2', '8', '0'],
        correctIndex: 1,
        explanationCorrect: '(2 × 4) + (3 × −2) = 8 − 6 = 2.',
        explanationWrong: 'Multiply matching entries and sum: 2×4 + 3×(−2) = 8 − 6 = 2.',
      },
      {
        id: 'q1-6-2',
        topicId: '1.6-tensor-operations',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'If the dot product of two non-zero vectors is 0, what does it mean geometrically?',
        options: [
          'They are identical',
          'They are perpendicular (orthogonal / unrelated)',
          'One vector has length 0',
          'They point in the exact same direction',
        ],
        correctIndex: 1,
        explanationCorrect: 'Dot product = 0 means 90° perpendicular (orthogonal), i.e., unrelated directions.',
        explanationWrong: 'Large positive means aligned; zero means perpendicular (orthogonal).',
      },
      {
        id: 'q1-6-3',
        topicId: '1.6-tensor-operations',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What happens during Broadcasting when you add a bias vector [10, 20] to a 100 × 2 matrix?',
        options: [
          'An error is thrown because shapes differ',
          'Only the first row gets [10, 20]',
          'The [10, 20] vector is virtually stretched across all 100 rows without copying memory',
          'The matrix shrinks to 1 × 2',
        ],
        correctIndex: 2,
        explanationCorrect: 'Broadcasting matches trailing dimensions and applies the vector across every row with zero memory duplication.',
        explanationWrong: 'Broadcasting automatically stretches compatible smaller tensors without copying memory.',
      },
      {
        id: 'q1-6-4',
        topicId: '1.6-tensor-operations',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'When you flatten (reshape) a 28 × 28 handwritten digit image into a 1D vector, what is its length?',
        options: ['56', '280', '784', '1024'],
        correctIndex: 2,
        explanationCorrect: '28 × 28 = 784 elements—reshaping preserves total element count.',
        explanationWrong: 'Reshape keeps total elements identical: 28 × 28 = 784.',
      },
      {
        id: 'q1-6-5',
        topicId: '1.6-tensor-operations',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'What is the difference between Reshape and Transpose (Aᵀ) on a 2 × 3 matrix?',
        options: [
          'Transpose flips rows into columns (row i becomes column i), whereas Reshape can change dimensions arbitrarily as long as total count stays 6',
          'They are identical',
          'Transpose deletes the diagonal',
          'Reshape multiplies entries by −1',
        ],
        correctIndex: 0,
        explanationCorrect: 'Correct! Transpose swaps axes systematically (Aᵀ[j][i] = A[i][j]); Reshape re-groups the flat stream of numbers.',
        explanationWrong: 'Transpose specifically flips row i to column i; Reshape re-partitions total elements.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Tensor operations combine, scale, broadcast, measure alignment (dot product), and reorganize (reshape/transpose) data grids efficiently.',
      keyFormula: 'a · b = Σ aᵢbᵢ  |  (Aᵀ)ᵢⱼ = Aⱼᵢ',
      algorithmFlow: ['Check Shape Compatibility', 'Apply Element-wise / Broadcast / Dot', 'Reshape or Transpose as Needed'],
      importantKeywords: ['Element-wise', 'Scalar Multiplication', 'Broadcasting', 'Dot Product', 'Orthogonal', 'Reshape', 'Transpose'],
      commonConfusion: 'Confusing Dot Product (returns a single scalar) with Element-wise multiplication (returns a vector).',
      memoryTrick: 'Dot Product = "Dot" (a single scalar number measuring alignment).',
      quickRecallQuestion: 'If a = [1, 0] and b = [0, 5], what is a · b and what does it tell you?',
      quickRecallAnswer: 'a · b = 0, meaning they are perpendicular (orthogonal).',
    },
    teachBackChecklist: [
      'Contrast Element-wise multiplication with Dot Product.',
      'Explain Broadcasting with the 100×2 matrix + [10, 20] bias example.',
      'Explain what positive vs zero dot product tells us about two vectors.',
      'Distinguish Reshape from Transpose.',
    ],
  },

  {
    meta: metaOf('1.7-matrix-properties'),
    concept: {
      analogyTitle: 'Matrices as Space-Transforming Machines',
      analogyText:
        'Don’t think of a matrix as a boring spreadsheet—think of it as a machine that stretches, rotates, shears, or squashes space! An Identity matrix leaves space untouched (like multiplying by 1); a Diagonal matrix purely stretches axes; an Orthogonal matrix rigidly spins or flips space without bending angles; and a Determinant measures how much area/volume gets scaled.',
      realLifeExample:
        'In Linear Regression’s Normal Equation w = (XᵀX)⁻¹Xᵀy, we need the Matrix Inverse to "undo" XᵀX. If two features are exact duplicates, det(XᵀX) = 0 (singular, low Rank) and the inverse fails!',
      simplePoints: [
        'Square (n×n), Identity I (1s on diagonal, A×I = A), Diagonal (non-zero only on main diagonal).',
        'Symmetric (A = Aᵀ): Covariance matrices are always symmetric, guaranteeing perpendicular eigenvectors.',
        'Orthogonal (QᵀQ = I): Columns are perpendicular unit vectors; inverse equals transpose (Q⁻¹ = Qᵀ); pure rotation/reflection.',
        'Determinant det(A): Area/volume scaling factor. If det(A) = 0, space is squashed into lower dimension → Singular (no inverse!).',
        'Matrix Inverse (A⁻¹): Undo button (A × A⁻¹ = I). Exists only for square matrices with det(A) ≠ 0.',
        'Rank: Number of truly independent rows/columns. Redundant columns lower rank.',
      ],
    },
    formulas: [
      {
        id: 'det-inv-2x2',
        title: '2×2 Determinant & Matrix Inverse',
        formula: 'det(A) = ad − bc   |   A⁻¹ = (1 / det(A)) × [[d, −b], [−c, a]]',
        whyItExists: 'Tells whether a transformation squashes area to 0 (singular) and provides the exact undo transformation when det(A) ≠ 0.',
        symbols: [
          { symbol: 'a, b, c, d', meaning: 'Entries of 2×2 matrix [[a, b], [c, d]]' },
          { symbol: 'det(A)', meaning: 'Area scaling factor' },
          { symbol: 'A⁻¹', meaning: 'Inverse matrix satisfying A × A⁻¹ = I' },
        ],
        stepsDescription: [
          'Multiply main diagonal (a×d) and subtract off-diagonal (b×c).',
          'If det = 0, stop: matrix is singular and has no inverse.',
          'Otherwise swap a & d, negate b & c, and divide by det.',
        ],
        params: [
          { key: 'a', label: 'a (row1,col1)', defaultValue: 3, min: -5, max: 5, step: 1 },
          { key: 'b', label: 'b (row1,col2)', defaultValue: 1, min: -5, max: 5, step: 1 },
          { key: 'c', label: 'c (row2,col1)', defaultValue: 0, min: -5, max: 5, step: 1 },
          { key: 'd', label: 'd (row2,col2)', defaultValue: 2, min: -5, max: 5, step: 1 },
        ],
        evaluate: (v) => {
          const det = v.a * v.d - v.b * v.c;
          if (Math.abs(det) < 1e-9) {
            return {
              steps: [
                `det(A) = (${v.a})(${v.d}) − (${v.b})(${v.c}) = 0`,
                'Because det(A) = 0, space is squashed onto a line/point.',
              ],
              resultLabel: 'Singular Matrix',
              resultValue: 'No Inverse (det = 0)',
              interpretation: 'Columns are linearly dependent (rank < 2); cannot undo this transformation.',
            };
          }
          return {
            steps: [
              `det(A) = (${v.a})(${v.d}) − (${v.b})(${v.c}) = ${det}`,
              `A⁻¹ = (1/${det}) × [[${v.d}, ${-v.b}], [${-v.c}, ${v.a}]]`,
              `A⁻¹ = [[${(v.d / det).toFixed(2)}, ${(-v.b / det).toFixed(2)}], [${(-v.c / det).toFixed(2)}, ${(v.a / det).toFixed(2)}]]`,
            ],
            resultLabel: 'det(A)',
            resultValue: `${det}`,
            interpretation: `Transformation scales 2D areas by |${det}|× and has a clean inverse.`,
          };
        },
      },
    ],
    questions: [
      {
        id: 'q1-7-1',
        topicId: '1.7-matrix-properties',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why does a matrix with det(A) = 0 have NO inverse?',
        options: [
          'Because it has too many 1s',
          'Because it squashes space into a lower dimension (like flattening 3D into 2D), losing information that cannot be undone',
          'Because its rows and columns are swapped',
          'Because it is symmetric',
        ],
        correctIndex: 1,
        explanationCorrect: 'Right! Once det(A) = 0 squashes 2D area to 0 (a line), you cannot uniquely recover the lost dimension.',
        explanationWrong: 'A zero determinant means space collapsed into a lower dimension (singular), so no undo button exists.',
      },
      {
        id: 'q1-7-2',
        topicId: '1.7-matrix-properties',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What special property makes an Orthogonal Matrix Q so fast to invert?',
        options: ['Q⁻¹ = −Q', 'Q⁻¹ = Qᵀ (its inverse is simply its transpose!)', 'Q⁻¹ = 2Q', 'Orthogonal matrices have det = 0'],
        correctIndex: 1,
        explanationCorrect: 'Because QᵀQ = I, the inverse of an orthogonal matrix is just its transpose Qᵀ.',
        explanationWrong: 'For orthogonal matrices, QᵀQ = I, which means Q⁻¹ = Qᵀ.',
      },
      {
        id: 'q1-7-3',
        topicId: '1.7-matrix-properties',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'What is the Rank of [[1, 2], [2, 4]]?',
        options: ['0', '1', '2', '4'],
        correctIndex: 1,
        explanationCorrect: 'Row 2 is just 2 × Row 1, adding zero new information—so there is only 1 independent row (Rank = 1).',
        explanationWrong: 'Since [2, 4] = 2 × [1, 2], the second row is redundant, giving Rank = 1.',
      },
      {
        id: 'q1-7-4',
        topicId: '1.7-matrix-properties',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'Why are Covariance matrices in ML always Symmetric (A = Aᵀ)?',
        options: [
          'Because Covariance(X, Y) equals Covariance(Y, X), which guarantees clean perpendicular eigenvectors',
          'Because all features have mean 1',
          'Because determinants are always 1',
          'Because they only have 0s on the diagonal',
        ],
        correctIndex: 0,
        explanationCorrect: 'Yes! Symmetric matrices (A = Aᵀ) guarantee real, clean, perpendicular eigenvectors—crucial for PCA.',
        explanationWrong: 'A = Aᵀ defines a symmetric matrix, guaranteeing perpendicular eigenvectors for PCA.',
      },
      {
        id: 'q1-7-5',
        topicId: '1.7-matrix-properties',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'What is det(A) for the diagonal matrix [[4, 0], [0, 3]]?',
        options: ['7', '12', '1', '0'],
        correctIndex: 1,
        explanationCorrect: 'det = 4×3 − 0×0 = 12 (stretches area by 12×).',
        explanationWrong: 'Compute ad − bc = 4×3 − 0×0 = 12.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Matrices act as geometric space transformers whose type, determinant, inverse, and rank reveal whether information is preserved, rotated, or squashed.',
      keyFormula: 'A × I = A  |  QᵀQ = I  |  A × A⁻¹ = I (iff det(A) ≠ 0)',
      algorithmFlow: ['Check if Square', 'Check Symmetry / Diagonal / Orthogonal', 'Compute det(A) & Rank', 'Compute A⁻¹ if det ≠ 0'],
      importantKeywords: ['Identity', 'Diagonal', 'Symmetric', 'Orthogonal', 'Determinant', 'Singular', 'Inverse', 'Rank'],
      commonConfusion: 'Assuming every square matrix has an inverse—only non-singular ones (det ≠ 0) do!',
      memoryTrick: 'Singular = Squashed = Zero Determinant = Zero Inverse.',
      quickRecallQuestion: 'If Column 2 = 3 × Column 1 in a 2×2 matrix, what happens to its Rank and Determinant?',
      quickRecallAnswer: 'Rank drops to 1 and Determinant becomes 0 (singular).',
    },
    teachBackChecklist: [
      'Explain geometrically what Identity, Diagonal, and Orthogonal matrices do to space.',
      'Define Determinant and explain why det(A) = 0 means singular (no inverse).',
      'Explain Matrix Rank using redundant columns.',
    ],
  },

  {
    meta: metaOf('1.8-eigenvectors-eigenvalues'),
    concept: {
      analogyTitle: 'Axes That Don’t Spin (Spinning Globe)',
      analogyText:
        'Imagine spinning a globe. Almost every point on Earth swings around in circles—EXCEPT the North–South axis, which stays pointing in the exact same direction! When a matrix A transforms space, almost every vector gets knocked off its direction. The rare special directions that refuse to spin and only get stretched, shrunk, or flipped are Eigenvectors (v), and the stretch factor is their Eigenvalue (λ).',
      realLifeExample:
        'In Principal Component Analysis (PCA, Unit IV), the eigenvectors of the data’s covariance matrix point along the directions of maximum data spread, and the eigenvalues tell you how much variance each direction holds!',
      simplePoints: [
        'Fundamental Equation: A × v = λ × v.',
        'Left side (A × v): Matrix A transforms vector v.',
        'Right side (λ × v): Scalar λ simply stretches/shrinks/flips v along the exact same line.',
        'Worked PDF example: A = [[3, 0], [0, 2]], v = [1, 0] → A×v = [3, 0] = 3×[1, 0], so λ = 3.',
      ],
    },
    formulas: [
      {
        id: 'eigen-eq',
        title: 'The Fundamental Eigenvalue Equation',
        formula: 'A × v = λ × v',
        whyItExists: 'Finds the invariant directions (axes) of a linear transformation and measures how strongly each axis is scaled—the mathematical heart of PCA.',
        symbols: [
          { symbol: 'A', meaning: 'Square transformation matrix (n × n)' },
          { symbol: 'v', meaning: 'Non-zero Eigenvector (special unchanged direction)' },
          { symbol: 'λ', meaning: 'Eigenvalue (scalar stretch/shrink factor)' },
        ],
        stepsDescription: [
          'Multiply matrix A by candidate vector v.',
          'Check if the output vector points on the exact same line as v.',
          'If A×v equals λ×v, then v is an eigenvector with eigenvalue λ.',
        ],
        params: [
          { key: 'a11', label: 'A[0,0] (x-stretch)', defaultValue: 3, min: -4, max: 5, step: 0.5 },
          { key: 'a22', label: 'A[1,1] (y-stretch)', defaultValue: 2, min: -4, max: 5, step: 0.5 },
          { key: 'vx', label: 'v_x', defaultValue: 1, min: -3, max: 3, step: 0.5 },
          { key: 'vy', label: 'v_y', defaultValue: 0, min: -3, max: 3, step: 0.5 },
        ],
        evaluate: (v) => {
          const rx = v.a11 * v.vx;
          const ry = v.a22 * v.vy;
          const isXAxis = Math.abs(v.vy) < 1e-6 && Math.abs(v.vx) > 1e-6;
          const isYAxis = Math.abs(v.vx) < 1e-6 && Math.abs(v.vy) > 1e-6;
          const sameScale = Math.abs(v.a11 - v.a22) < 1e-6;
          const isEigen = isXAxis || isYAxis || sameScale;
          return {
            steps: [
              `A = [[${v.a11}, 0], [0, ${v.a22}]], v = [${v.vx}, ${v.vy}]`,
              `A × v = [${rx.toFixed(2)}, ${ry.toFixed(2)}]`,
            ],
            resultLabel: isEigen ? 'Eigenvector Found!' : 'Rotated Direction',
            resultValue: `[${rx.toFixed(2)}, ${ry.toFixed(2)}]`,
            interpretation: isEigen
              ? `Output stays on the exact same line as v! Scaling factor λ = ${
                  isXAxis ? v.a11 : v.a22
                }.`
              : 'Since A[0,0] ≠ A[1,1] and v is tilted, A×v rotated to a new angle—try [1, 0] or [0, 1]!',
          };
        },
      },
    ],
    algorithm: {
      id: 'eigen-2x2-algo',
      name: '2×2 Eigenvalue & Eigenvector Solver',
      problemSolved: 'Finds invariant axis directions v and scaling factors λ for a 2×2 matrix A.',
      coreIntuition: 'Rewrite A v = λ v as (A − λI)v = 0. For a non-zero vector v to exist, A − λI must squash space (det(A − λI) = 0).',
      inputRequirements: ['A square 2×2 matrix A = [[a, b], [c, d]].'],
      steps: [
        'Compute Trace T = a + d and Determinant D = ad − bc.',
        'Solve characteristic quadratic λ² − Tλ + D = 0 using discriminant Δ = T² − 4D.',
        'If Δ ≥ 0, find λ₁ = (T + √Δ)/2 and λ₂ = (T − √Δ)/2.',
        'For each λ, solve (A − λI)v = 0 and normalize v to unit length.',
      ],
      pseudocode: [
        'T = A[0][0] + A[1][1]',
        'D = A[0][0]*A[1][1] - A[0][1]*A[1][0]',
        'lambda_1, lambda_2 = (T ± sqrt(T^2 - 4*D)) / 2',
        'for lam in (lambda_1, lambda_2): solve (A - lam*I) * v = 0',
      ],
      workedExample: [
        'A = [[3, 0], [0, 2]] → T = 5, D = 6 → λ² − 5λ + 6 = 0 → λ₁ = 3, λ₂ = 2.',
        'For λ₁ = 3: v₁ = [1, 0]; for λ₂ = 2: v₂ = [0, 1].',
      ],
      timeComplexity: 'O(1) for 2×2; O(n³) general QR algorithm',
      spaceComplexity: 'O(n²)',
      advantages: ['Reveals principal axes of variance in PCA', 'Simplifies repeated matrix powers Aᵏ'],
      limitations: ['Pure rotation matrices have complex eigenvalues (no real fixed line in 2D)'],
      commonMistakes: [
        'Allowing v = [0, 0] as an eigenvector (eigenvectors must be non-zero!).',
        'Forgetting that any scalar multiple c·v of an eigenvector is still the same eigen-direction.',
      ],
      memoryTrick: 'A v = λ v → "Matrix times Vector equals Lambda times Vector (direction stays locked!)."',
    },
    questions: [
      {
        id: 'q1-8-1',
        topicId: '1.8-eigenvectors-eigenvalues',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What makes an Eigenvector v special when transformed by matrix A?',
        options: [
          'It always becomes [0, 0]',
          'It does not change direction—it only gets scaled (stretched, shrunk, or flipped) by λ',
          'It rotates by 90 degrees',
          'It always doubles in length',
        ],
        correctIndex: 1,
        explanationCorrect: 'Yes! Eigenvectors are "axes that don’t spin"—only scaled by λ.',
        explanationWrong: 'By A × v = λ × v, v keeps its direction line and is only scaled by λ.',
      },
      {
        id: 'q1-8-2',
        topicId: '1.8-eigenvectors-eigenvalues',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'Given A = [[3, 0], [0, 2]] and v = [0, 1], what is its eigenvalue λ?',
        options: ['3', '2', '5', '0'],
        correctIndex: 1,
        explanationCorrect: 'A × [0, 1] = [0, 2] = 2 × [0, 1], so λ = 2.',
        explanationWrong: 'Multiply [[3,0],[0,2]] by [0,1] to get [0,2] = 2×[0,1], hence λ = 2.',
      },
      {
        id: 'q1-8-3',
        topicId: '1.8-eigenvectors-eigenvalues',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why does Machine Learning (specifically PCA) care about Eigenvectors & Eigenvalues?',
        options: [
          'Eigenvectors of the covariance matrix show the directions of maximum data spread, and eigenvalues tell how much variance each holds',
          'They convert categorical strings into integers',
          'They count missing values in CSV files',
          'They compute IQR outlier thresholds',
        ],
        correctIndex: 0,
        explanationCorrect: 'Exactly! PCA uses covariance eigenvectors for Principal Component directions and eigenvalues for variance.',
        explanationWrong: 'In PCA, covariance eigenvectors = principal directions; eigenvalues = variance along those directions.',
      },
      {
        id: 'q1-8-4',
        topicId: '1.8-eigenvectors-eigenvalues',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'If A × v = [-4, 0] for v = [1, 0], what is the eigenvalue λ?',
        options: ['4', '-4', '0', '1'],
        correctIndex: 1,
        explanationCorrect: '[-4, 0] = (-4) × [1, 0], so λ = -4 (flipped and stretched 4×).',
        explanationWrong: 'A negative eigenvalue means the vector stays on the same line but flips direction.',
      },
      {
        id: 'q1-8-5',
        topicId: '1.8-eigenvectors-eigenvalues',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'In the spinning globe analogy, what represents the eigenvector of the 3D rotation?',
        options: ['The Equator', 'The North–South axis', 'Every city on Earth', 'Ocean currents'],
        correctIndex: 1,
        explanationCorrect: 'The North–South axis stays pointing in the exact same direction while the globe spins.',
        explanationWrong: 'Points off the axis spin in circles; only the North–South axis stays fixed.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Eigenvectors are the special non-zero directions that do not rotate under a matrix transformation A, only scaling by their eigenvalue λ.',
      keyFormula: 'A × v = λ × v',
      algorithmFlow: ['Solve det(A − λI) = 0 for λ', 'Solve (A − λI)v = 0 for v', 'Normalize v'],
      importantKeywords: ['Eigenvector', 'Eigenvalue', 'A×v = λ×v', 'Invariant Direction', 'PCA Variance'],
      commonConfusion: 'Thinking eigenvalues cannot be negative or zero—λ < 0 flips direction, λ = 0 squashes that axis to zero!',
      memoryTrick: '"Eigen" means "own/characteristic" — a matrix’s own non-spinning axes.',
      quickRecallQuestion: 'In PCA, what do the eigenvector and eigenvalue of the covariance matrix represent?',
      quickRecallAnswer: 'Eigenvector = direction of spread (PC); Eigenvalue = amount of variance along it.',
    },
    teachBackChecklist: [
      'State the equation A × v = λ × v and explain both sides.',
      'Use the spinning globe analogy to explain why eigenvectors do not change direction.',
      'Walk through A = [[3,0],[0,2]] with [1,0] and [0,1].',
      'Connect eigenvectors/eigenvalues directly to PCA.',
    ],
  },

  {
    meta: metaOf('1.9-matrix-ops-ml'),
    concept: {
      analogyTitle: 'Four Factory Power Tools for ML',
      analogyText:
        'How do matrices actually run ML models? (1) Matrix Multiplication predicts 10,000 houses in a single step (ŷ = Xw + b). (2) Covariance Matrix is a relationship table showing which features rise together or opposite. (3) Normal Equation solves Linear Regression in one shot. (4) SVD / Eigendecomposition factors a giant matrix into simple pieces—like factoring 12 = 2 × 2 × 3—for PCA and Netflix recommendations!',
      realLifeExample:
        'Predicting prices for 10,000 houses (10,000 × 5 matrix X) with 5 learned weights (5 × 1 vector w) via one vectorized multiplication X × w + b.',
      simplePoints: [
        'Matrix Multiplication (m×k) × (k×n) → (m×n). Inner dimensions k must match!',
        'Covariance Matrix: Diagonal = feature variances; off-diagonal = pairwise co-variation (+, −, or 0).',
        'Normal Equation: w = (XᵀX)⁻¹ Xᵀy solves optimal linear regression weights directly.',
        'Matrix Decomposition (SVD / Eigendecomposition): Factoring big matrices for PCA, recommender systems, and denoising.',
      ],
    },
    formulas: [
      {
        id: 'batch-pred',
        title: 'Vectorized Batch Prediction',
        formula: 'ŷ = X × w + b',
        whyItExists: 'Computes predictions for thousands of rows simultaneously using a single matrix multiplication.',
        symbols: [
          { symbol: 'X', meaning: 'Feature matrix of shape (m samples × k features)' },
          { symbol: 'w', meaning: 'Weight vector of shape (k × 1)' },
          { symbol: 'b', meaning: 'Bias / intercept scalar (broadcast to m × 1)' },
        ],
        stepsDescription: [
          'Verify columns of X equal rows of w (k = k).',
          'Take dot product of each sample row in X with weight vector w.',
          'Add bias b to every result.',
        ],
        params: [
          { key: 'area', label: 'Area (1000 sqft)', defaultValue: 2, min: 0.5, max: 5, step: 0.5 },
          { key: 'beds', label: 'Bedrooms', defaultValue: 3, min: 1, max: 6, step: 1 },
          { key: 'w1', label: 'Weight w₁ (per 1k sqft)', defaultValue: 50, min: 10, max: 100, step: 5 },
          { key: 'w2', label: 'Weight w₂ (per bed)', defaultValue: 15, min: 0, max: 40, step: 5 },
          { key: 'b', label: 'Bias b', defaultValue: 20, min: 0, max: 50, step: 5 },
        ],
        evaluate: (v) => {
          const yhat = v.area * v.w1 + v.beds * v.w2 + v.b;
          return {
            steps: [
              `x = [${v.area}, ${v.beds}], w = [${v.w1}, ${v.w2}]`,
              `x · w = (${v.area}×${v.w1}) + (${v.beds}×${v.w2}) = ${(v.area * v.w1 + v.beds * v.w2).toFixed(1)}`,
              `ŷ = ${(v.area * v.w1 + v.beds * v.w2).toFixed(1)} + ${v.b} = ${yhat.toFixed(1)}`,
            ],
            resultLabel: 'Predicted ŷ',
            resultValue: `${yhat.toFixed(1)}`,
            interpretation: 'Each row of X performs this exact dot product + bias in parallel.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q1-9-1',
        topicId: '1.9-matrix-ops-ml',
        unitId: 'unit1',
        kind: 'numerical',
        prompt: 'If X has shape (10,000 × 8) and w has shape (8 × 1), what is the shape of X × w?',
        options: ['(8 × 8)', '(10,000 × 1)', '(10,000 × 8)', 'Cannot multiply'],
        correctIndex: 1,
        explanationCorrect: '(m × k) times (k × n) produces (m × n) → (10,000 × 1).',
        explanationWrong: 'Inner 8s match and cancel, leaving outer dimensions (10,000 × 1).',
      },
      {
        id: 'q1-9-2',
        topicId: '1.9-matrix-ops-ml',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What sits on the main diagonal of a Covariance Matrix?',
        options: ['Always 0s', 'Each feature’s own variance', 'Determinants', 'Class labels'],
        correctIndex: 1,
        explanationCorrect: 'Diagonal entry (i, i) is Cov(xᵢ, xᵢ) = Variance(xᵢ); off-diagonal entries show pairwise co-variation.',
        explanationWrong: 'Diagonal entries represent each feature’s variance; off-diagonals show how pairs vary together.',
      },
      {
        id: 'q1-9-3',
        topicId: '1.9-matrix-ops-ml',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What does the Normal Equation w = (XᵀX)⁻¹ Xᵀy compute?',
        options: [
          'Exact optimal weights for Linear Regression in one shot',
          'K-Means cluster centroids',
          'Gini impurity of a tree node',
          'Support and confidence in Apriori',
        ],
        correctIndex: 0,
        explanationCorrect: 'The Normal Equation solves the exact OLS Linear Regression weights directly via matrix operations.',
        explanationWrong: 'w = (XᵀX)⁻¹Xᵀy is the closed-form Normal Equation for Linear Regression.',
      },
      {
        id: 'q1-9-4',
        topicId: '1.9-matrix-ops-ml',
        unitId: 'unit1',
        kind: 'conceptual',
        prompt: 'What is Matrix Decomposition (like SVD / Eigendecomposition) analogous to?',
        options: [
          'Adding 1 to every number',
          'Factoring a big number into simpler pieces (like 12 = 2 × 2 × 3) for PCA, recommendations & denoising',
          'Deleting outliers',
          'Sorting rows alphabetically',
        ],
        correctIndex: 1,
        explanationCorrect: 'Just like prime factoring 12 = 2×2×3, SVD/Eigendecomposition splits matrices into interpretable factors.',
        explanationWrong: 'Decomposition factors a matrix into simpler matrices used in PCA and recommender systems.',
      },
      {
        id: 'q1-9-5',
        topicId: '1.9-matrix-ops-ml',
        unitId: 'unit1',
        kind: 'why',
        prompt: 'Why is an off-diagonal covariance entry negative between "Car Age" and "Resale Price"?',
        options: [
          'Because one rises while the other falls (inverse co-variation)',
          'Because variances are negative',
          'Because the matrix is singular',
          'Because of Laplace smoothing',
        ],
        correctIndex: 0,
        explanationCorrect: 'Negative covariance means as one feature increases, the other tends to decrease.',
        explanationWrong: 'Positive = rise together; Negative = move opposite; Zero = unrelated.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Matrix multiplication, Covariance matrices, the Normal Equation, and SVD/Eigendecomposition form the computational engine of ML.',
      keyFormula: 'ŷ = Xw + b  |  Normal Eq: w = (XᵀX)⁻¹ Xᵀy',
      algorithmFlow: ['Batch Predict (Xw+b)', 'Check Feature Relationships (Cov)', 'Solve Weights (Normal Eq)', 'Factorize (SVD/Eigen)'],
      importantKeywords: ['Matrix Multiplication', 'Covariance Matrix', 'Normal Equation', 'SVD', 'Eigendecomposition'],
      commonConfusion: 'Trying to multiply (m × k) by (n × p) when k ≠ n—inner dimensions MUST match!',
      memoryTrick: '(m × k) · (k × n) = (m × n) — inner ks shake hands and disappear.',
      quickRecallQuestion: 'What do positive, negative, and zero off-diagonal entries in a Covariance Matrix indicate?',
      quickRecallAnswer: 'Positive = features rise together; Negative = move opposite; Zero = linearly unrelated.',
    },
    teachBackChecklist: [
      'State the dimension rule for Matrix Multiplication and give the ŷ = Xw + b ML example.',
      'Explain diagonal vs off-diagonal entries of a Covariance Matrix.',
      'Explain what the Normal Equation solves and what SVD/Eigendecomposition is used for.',
    ],
  },
];
