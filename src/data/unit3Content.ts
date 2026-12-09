import { TopicContent } from '../types/syllabus';
import { SYLLABUS_TOPICS } from './syllabus';

const metaOf = (id: string) => {
  const m = SYLLABUS_TOPICS.find((t) => t.id === id);
  if (!m) throw new Error(`Missing topic meta: ${id}`);
  return m;
};

export const UNIT3_CONTENT: TopicContent[] = [
  {
    meta: metaOf('3.1-logistic-regression'),
    concept: {
      analogyTitle: 'Squashing Any Number Into a Clean 0-to-1 Probability',
      analogyText:
        'Suppose you want to predict Spam (1) vs Not Spam (0). A straight line from Linear Regression can shoot out -0.4 or +1.8—nonsense as probabilities! Worse, one extreme outlier drags the whole line and wrecks your cutoff. Logistic Regression passes the linear score z through an S-shaped Sigmoid curve that smoothly traps every prediction strictly between 0 and 1!',
      realLifeExample:
        'Email Spam uses threshold 0.50 (p ≥ 0.5 → Spam). Cancer screening lowers the threshold to 0.30 so we stay extra cautious and don’t miss sick patients!',
      simplePoints: [
        'Linear score: z = β₀ + β₁x₁ + ... + βₚxₚ.',
        'Sigmoid function: p = σ(z) = 1 / (1 + e^(−z)), always in (0, 1).',
        'Decision Rule: Predict Class 1 if p ≥ threshold (default 0.5, corresponding to z ≥ 0).',
        'Log-Odds Intuition: ln(p / (1 − p)) = β₀ + β₁x — fits a straight line to log-odds.',
        'Training Loss (Binary Cross-Entropy / Log-Loss): −[y log(p) + (1 − y) log(1 − p)]. Confidently guessing 0.01 when true y = 1 explodes the penalty toward infinity!',
        'Note: Despite "Regression" in its name, Logistic Regression is a Classification algorithm!',
      ],
    },
    formulas: [
      {
        id: 'sigmoid-logloss',
        title: 'Sigmoid Probability & Binary Cross-Entropy Loss',
        formula: 'p = σ(z) = 1 / (1 + e^(−z))   |   Loss = −[y log(p) + (1 − y) log(1 − p)]',
        whyItExists: 'Maps unbounded linear scores into valid probabilities (0, 1) and strongly penalizes confident wrong predictions.',
        symbols: [
          { symbol: 'z', meaning: 'Linear score β₀ + β₁x₁ + ...' },
          { symbol: 'p', meaning: 'Predicted probability of Class 1' },
          { symbol: 'y', meaning: 'True binary label (0 or 1)' },
        ],
        stepsDescription: [
          'Compute z = β₀ + β₁x.',
          'Apply sigmoid σ(z) = 1 / (1 + e^(−z)) to squash into (0, 1).',
          'Compare p against decision threshold and compute Log-Loss.',
        ],
        params: [
          { key: 'z', label: 'Linear Score z', defaultValue: 1.2, min: -6, max: 6, step: 0.2 },
          { key: 'thresh', label: 'Threshold', defaultValue: 0.5, min: 0.1, max: 0.9, step: 0.05 },
          { key: 'yTrue', label: 'True Label y (0 or 1)', defaultValue: 1, min: 0, max: 1, step: 1 },
        ],
        evaluate: (v) => {
          const p = 1 / (1 + Math.exp(-v.z));
          const eps = 1e-9;
          const pSafe = Math.min(1 - eps, Math.max(eps, p));
          const loss = -(v.yTrue * Math.log(pSafe) + (1 - v.yTrue) * Math.log(1 - pSafe));
          const predClass = p >= v.thresh ? 1 : 0;
          return {
            steps: [
              `σ(${v.z.toFixed(1)}) = 1 / (1 + e^(${(-v.z).toFixed(1)})) = ${p.toFixed(4)}`,
              `Threshold = ${v.thresh.toFixed(2)} → Predicted Class = ${predClass}`,
              `Log-Loss (y=${v.yTrue}) = ${loss.toFixed(4)}`,
            ],
            resultLabel: 'Probability & Class',
            resultValue: `p=${(p * 100).toFixed(1)}% (Class ${predClass})`,
            interpretation:
              predClass === v.yTrue
                ? `Correct prediction! Log-Loss is ${loss.toFixed(3)}.`
                : `Misclassified! Notice how Log-Loss rises sharply (${loss.toFixed(3)}) when confidence opposes truth.`,
          };
        },
      },
    ],
    algorithm: {
      id: 'logreg-algo',
      name: 'Logistic Regression via Gradient Descent',
      problemSolved: 'Learns linear decision boundary weights producing calibrated binary class probabilities.',
      coreIntuition: 'Computes linear score z, squashes through Sigmoid to get probability p, and nudges weights downhill on Binary Cross-Entropy loss.',
      inputRequirements: ['Standardized features X (recommended for faster convergence), binary labels y ∈ {0, 1}.'],
      steps: [
        'Initialize weights β = 0.',
        'Compute linear score z = Xβ and probability p = σ(z).',
        'Compute Binary Cross-Entropy loss −(1/n)Σ[y log(p) + (1−y) log(1−p)].',
        'Compute gradient (1/n) Xᵀ(p − y) and update β ← β − α·gradient.',
        'Repeat until convergence, then classify using chosen threshold.',
      ],
      pseudocode: [
        'beta = zeros(p + 1)',
        'for step in range(epochs):',
        '  p = 1 / (1 + exp(-(X @ beta)))',
        '  grad = (1/n) * X.T @ (p - y)',
        '  beta -= lr * grad',
      ],
      workedExample: [
        'If z = 0, σ(0) = 1 / (1 + 1) = 0.50 (exact boundary!).',
        'If z = +2.2, σ(2.2) ≈ 0.90 → 90% probability of Class 1.',
      ],
      timeComplexity: 'O(epochs × n × p)',
      spaceComplexity: 'O(n × p)',
      advantages: ['Fast, interpretable probabilities, resistant to extreme probability blowup'],
      limitations: ['Struggles with complex non-linear patterns unless features are engineered', 'Needs feature scaling'],
      commonMistakes: [
        'Calling Logistic Regression a Regression algorithm (it is Classification!).',
        'Using MSE instead of Binary Cross-Entropy (makes the loss surface non-convex with flat plateaus).',
      ],
      memoryTrick: 'S-curve Sigmoid Squashes scores into (0, 1); Log-Loss slams confident blunders!',
    },
    questions: [
      {
        id: 'q3-1-1',
        topicId: '3.1-logistic-regression',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'Why is Linear Regression unsuitable for binary classification?',
        options: [
          'It can output nonsense probabilities like −0.4 or 1.8, and a single extreme outlier shifts the line and ruins the threshold',
          'It requires GPUs',
          'It only works with 3 or more classes',
          'It always gives p = 0.5',
        ],
        correctIndex: 0,
        explanationCorrect: 'Correct! Straight lines are unbounded and easily dragged by extreme points.',
        explanationWrong: 'Linear regression outputs can go below 0 or above 1, and outliers pull the line.',
      },
      {
        id: 'q3-1-2',
        topicId: '3.1-logistic-regression',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'What is σ(z) when linear score z = 0?',
        options: ['0', '0.5', '1', 'e'],
        correctIndex: 1,
        explanationCorrect: '1 / (1 + e⁰) = 1 / (1 + 1) = 0.5.',
        explanationWrong: 'Since e⁰ = 1, σ(0) = 1 / 2 = 0.5.',
      },
      {
        id: 'q3-1-3',
        topicId: '3.1-logistic-regression',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'Why might a doctor lower the Logistic Regression classification threshold from 0.5 to 0.3 for cancer screening?',
        options: [
          'To be extra cautious and catch more sick patients (higher Recall) rather than missing them',
          'To speed up matrix multiplication',
          'To turn it into K-Means',
          'To ignore probabilities',
        ],
        correctIndex: 0,
        explanationCorrect: 'Lowering the threshold flags more borderline cases so fewer positive cancer cases are missed!',
        explanationWrong: 'Lowering the threshold to 0.3 makes the classifier more cautious for positive detection.',
      },
      {
        id: 'q3-1-4',
        topicId: '3.1-logistic-regression',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'Which training loss is used in Logistic Regression instead of MSE?',
        options: ['Hinge Loss', 'Binary Cross-Entropy / Log-Loss', 'Euclidean Distance', 'Gini Impurity'],
        correctIndex: 1,
        explanationCorrect: 'Binary Cross-Entropy −[y log(p) + (1−y) log(1−p)] severely penalizes confident wrong predictions.',
        explanationWrong: 'Logistic Regression trains using Binary Cross-Entropy (Log-Loss).',
      },
      {
        id: 'q3-1-5',
        topicId: '3.1-logistic-regression',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What does rearranging p = σ(z) into ln(p / (1 − p)) = β₀ + β₁x reveal?',
        options: [
          'Logistic Regression fits a straight line to the log-odds of the positive class',
          'Logistic Regression has no intercept',
          'Log-odds are always negative',
          'It only predicts continuous numbers',
        ],
        correctIndex: 0,
        explanationCorrect: 'Exactly! The log-odds (logit) is linear in the features.',
        explanationWrong: 'ln(p/(1−p)) is the log-odds, which equals β₀ + β₁x.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Logistic Regression classifies by passing a linear score z through the Sigmoid curve to output valid probabilities trained with Binary Cross-Entropy.',
      keyFormula: 'p = 1/(1 + e^(−z))  |  ln(p/(1−p)) = β₀ + β₁x  |  LogLoss = −[y log p + (1−y) log(1−p)]',
      algorithmFlow: ['Compute Score z = Xβ', 'Squash via Sigmoid p = σ(z)', 'Minimize Log-Loss', 'Apply Threshold'],
      importantKeywords: ['Sigmoid', 'Probability', 'Decision Threshold', 'Log-Odds', 'Binary Cross-Entropy'],
      commonConfusion: 'Assuming Logistic Regression is a regression task—it is strictly a Classification algorithm!',
      memoryTrick: 'Sigmoid = S-shaped probability Squasher between 0 and 1.',
      quickRecallQuestion: 'What happens to Log-Loss if true y = 1 and the model confidently predicts p = 0.01?',
      quickRecallAnswer: '−log(0.01) blows up sharply toward infinity as p approaches 0!',
    },
    teachBackChecklist: [
      'Explain why Linear Regression fails for classification.',
      'Write the Sigmoid formula and show what happens at z = 0, large +z, and large −z.',
      'Explain Log-Odds and adjustable Decision Thresholds (0.5 vs 0.3).',
      'Explain Binary Cross-Entropy loss.',
    ],
  },

  {
    meta: metaOf('3.2-naive-bayes'),
    concept: {
      analogyTitle: 'Updating Your Detective Belief Clue by Clue',
      analogyText:
        'Imagine checking if an email is Spam. Before reading it, you know 20% of emails are spam (Prior). Then you spot the words "Free" and "Money" (Likelihood clues). Instead of computing the impossible joint probability of 10,000 words appearing together, Naïve Bayes makes a bold ("naïve") shortcut: treat every word clue as independent given the class, multiply them together, and update your belief (Posterior)!',
      realLifeExample:
        'Spam filter sees a new word "cryptocurrency" that never appeared in Not-Spam training emails. Without Laplace Smoothing (+1), P("cryptocurrency" | Not Spam) = 0 would wipe out the entire product to 0! Laplace Smoothing adds +1 to every count so zero never destroys the math.',
      simplePoints: [
        'Bayes’ Theorem: P(Class | Features) = [ P(Features | Class) × P(Class) ] / P(Features).',
        'Prior P(Class): base rate before seeing clues; Likelihood P(Features | Class): clue probability given class; Posterior P(Class | Features): updated probability.',
        'Why "Naïve"? Assumes conditional independence of features given the class—rarely 100% true, yet blazing fast and shockingly effective for text!',
        'Laplace Smoothing: Adds +1 to word counts so unseen words never multiply probability to absolute zero.',
        'Three variants: Gaussian (continuous numbers, bell curves), Multinomial (word counts / spam), Bernoulli (binary present/absent).',
      ],
    },
    formulas: [
      {
        id: 'bayes-theorem',
        title: "Bayes' Theorem + Laplace Smoothing",
        formula: 'P(C|F) = [P(F|C) × P(C)] / P(F)   |   P(w|C) = (count(w,C) + 1) / (totalWords(C) + V)',
        whyItExists: 'Reverses conditional probabilities cleanly and prevents unseen words from zeroing out the entire classification product.',
        symbols: [
          { symbol: 'P(C)', meaning: 'Prior probability of Class C' },
          { symbol: 'P(F|C)', meaning: 'Likelihood of seeing features F in Class C' },
          { symbol: 'P(C|F)', meaning: 'Posterior probability after seeing features' },
          { symbol: 'V', meaning: 'Vocabulary size (unique words)' },
        ],
        stepsDescription: [
          'Compute Prior P(Spam) and P(Ham).',
          'For each word, compute smoothed Likelihood (count + α) / (total + α·V).',
          'Multiply Prior × all Likelihoods for each class and normalize.',
        ],
        params: [
          { key: 'priorSpam', label: 'Prior P(Spam)', defaultValue: 0.3, min: 0.1, max: 0.9, step: 0.05 },
          { key: 'pWordSpam', label: 'P(word | Spam)', defaultValue: 0.25, min: 0.01, max: 0.8, step: 0.05 },
          { key: 'pWordHam', label: 'P(word | Not Spam)', defaultValue: 0.02, min: 0.01, max: 0.8, step: 0.01 },
        ],
        evaluate: (v) => {
          const numSpam = v.priorSpam * v.pWordSpam;
          const numHam = (1 - v.priorSpam) * v.pWordHam;
          const postSpam = numSpam / (numSpam + numHam);
          return {
            steps: [
              `Unnormalized Spam score = ${v.priorSpam.toFixed(2)} × ${v.pWordSpam.toFixed(2)} = ${numSpam.toFixed(4)}`,
              `Unnormalized Ham score = ${(1 - v.priorSpam).toFixed(2)} × ${v.pWordHam.toFixed(2)} = ${numHam.toFixed(4)}`,
              `Posterior P(Spam | word) = ${numSpam.toFixed(4)} / ${(numSpam + numHam).toFixed(4)} = ${postSpam.toFixed(4)}`,
            ],
            resultLabel: 'Posterior P(Spam)',
            resultValue: `${(postSpam * 100).toFixed(1)}%`,
            interpretation:
              postSpam >= 0.5
                ? 'Predicted: SPAM (Likelihood × Prior favors Spam).'
                : 'Predicted: NOT SPAM.',
          };
        },
      },
    ],
    algorithm: {
      id: 'nb-algo',
      name: 'Multinomial Naïve Bayes Classifier',
      problemSolved: 'Fast probabilistic text and multi-class classification using Bayes’ Theorem.',
      coreIntuition: 'Counts word frequencies per class during training (just one pass!) and multiplies smoothed word likelihoods at prediction time.',
      inputRequirements: ['Tokenized word counts per document (Multinomial), continuous features (Gaussian), or binary indicators (Bernoulli).'],
      steps: [
        'Compute Prior P(C) = count(docs in C) / total_docs for each class.',
        'Count every word occurrence per class and vocabulary size V.',
        'For a test email, compute P(w|C) = (count(w,C) + 1) / (totalWords(C) + V).',
        'Multiply P(C) × Π P(wᵢ|C) for each class (using logs in practice to avoid underflow).',
        'Pick the class with highest Posterior probability.',
      ],
      pseudocode: [
        'for c in classes: prior[c] = count(c) / N',
        'score[c] = log(prior[c])',
        'for word in email:',
        '  score[c] += log((count(word, c) + 1) / (total_words[c] + V))',
        'return argmax(score)',
      ],
      workedExample: [
        'Prior P(Spam)=0.2, P(Ham)=0.8. Seeing "free" with P("free"|Spam)=0.20, P("free"|Ham)=0.01:',
        'Spam score = 0.2×0.20 = 0.040; Ham score = 0.8×0.01 = 0.008 → Posterior Spam = 0.040/0.048 = 83.3%!',
      ],
      timeComplexity: 'Training: O(N_tokens); Prediction: O(document_length × classes)',
      spaceComplexity: 'O(V × classes)',
      advantages: ['Blazing fast, needs NO feature scaling, shines on text/spam'],
      limitations: ['Conditional independence assumption is rarely 100% true in real language'],
      commonMistakes: [
        'Forgetting Laplace Smoothing (+1), causing a single unseen word to multiply the whole class probability to 0.',
        'Using Gaussian NB on word count data instead of Multinomial NB.',
      ],
      memoryTrick: 'Naïve = Independent clues; Laplace +1 = Zero-Killer shield; G-M-B = Gaussian (numbers), Multinomial (counts), Bernoulli (yes/no).',
    },
    questions: [
      {
        id: 'q3-2-1',
        topicId: '3.2-naive-bayes',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'Why is the Naïve Bayes classifier called "Naïve"?',
        options: [
          'Because it cannot classify text',
          'Because it assumes all features are conditionally independent given the class',
          'Because it uses no probability',
          'Because it requires K-Means first',
        ],
        correctIndex: 1,
        explanationCorrect: 'Yes! Treating words like "Free" and "Money" as independent clues given Spam is a bold "naïve" shortcut.',
        explanationWrong: 'It assumes conditional independence among features given the class label.',
      },
      {
        id: 'q3-2-2',
        topicId: '3.2-naive-bayes',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'Why is Laplace Smoothing (+1) essential in text classification?',
        options: [
          'Without it, a single unseen word has probability 0 and wipes out the entire multiplied product to 0',
          'It scales features between 0 and 1',
          'It removes stop words',
          'It converts Gaussian NB to SVM',
        ],
        correctIndex: 0,
        explanationCorrect: 'Zero times anything equals zero! Adding +1 prevents unseen words from destroying the posterior.',
        explanationWrong: 'Laplace smoothing adds +1 to counts so no probability is ever absolute zero.',
      },
      {
        id: 'q3-2-3',
        topicId: '3.2-naive-bayes',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'Which Naïve Bayes variant should you pick for continuous numerical features (like height and weight)?',
        options: ['Multinomial Naïve Bayes', 'Bernoulli Naïve Bayes', 'Gaussian Naïve Bayes', 'Apriori Bayes'],
        correctIndex: 2,
        explanationCorrect: 'Gaussian NB models continuous numerical features with bell-curve distributions.',
        explanationWrong: 'Gaussian = continuous; Multinomial = word counts; Bernoulli = binary present/absent.',
      },
      {
        id: 'q3-2-4',
        topicId: '3.2-naive-bayes',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'If unnormalized Spam score = 0.06 and Ham score = 0.02, what is Posterior P(Spam | Email)?',
        options: ['25%', '50%', '75%', '80%'],
        correctIndex: 2,
        explanationCorrect: '0.06 / (0.06 + 0.02) = 0.06 / 0.08 = 0.75 (75%).',
        explanationWrong: 'Normalize by dividing Spam score by total: 0.06 / (0.06 + 0.02) = 75%.',
      },
      {
        id: 'q3-2-5',
        topicId: '3.2-naive-bayes',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'In Bayes’ Theorem P(Class | Features) = [P(Features | Class) × P(Class)] / P(Features), what is P(Class) called?',
        options: ['Posterior', 'Likelihood', 'Prior', 'Margin'],
        correctIndex: 2,
        explanationCorrect: 'P(Class) is the Prior (how common the class is overall before seeing clues).',
        explanationWrong: 'P(Class) = Prior; P(Features|Class) = Likelihood; P(Class|Features) = Posterior.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Naïve Bayes uses Bayes’ Theorem with conditional independence and Laplace Smoothing to classify rapidly—especially excelling on spam and text.',
      keyFormula: 'P(C|F) = [P(F|C) × P(C)] / P(F)  |  Laplace: (count + 1)/(total + V)',
      algorithmFlow: ['Compute Priors P(C)', 'Compute Smoothed Likelihoods P(w|C)', 'Multiply & Normalize to Posterior'],
      importantKeywords: ['Prior', 'Likelihood', 'Posterior', 'Conditional Independence', 'Laplace Smoothing', 'Gaussian/Multinomial/Bernoulli'],
      commonConfusion: 'Mixing up Likelihood P(Words | Spam) with Posterior P(Spam | Words).',
      memoryTrick: 'Posterior = Prior × Likelihood (normalized); +1 Laplace stops Zero-Multiplication wipeouts!',
      quickRecallQuestion: 'Does Naïve Bayes require feature scaling?',
      quickRecallAnswer: 'No! (See Quick Comparison table on ML.pdf p. 14.)',
    },
    teachBackChecklist: [
      'Define Prior, Likelihood, and Posterior using the Spam Filter example.',
      'Explain why the algorithm is called "Naïve".',
      'Explain what problem Laplace Smoothing solves.',
      'Distinguish Gaussian, Multinomial, and Bernoulli Naïve Bayes.',
    ],
  },

  {
    meta: metaOf('3.3-knn'),
    concept: {
      analogyTitle: '"Tell Me Who Your Friends Are"',
      analogyText:
        'Imagine moving to a new neighborhood and guessing your interests by looking at your K closest neighbors: if 4 out of 5 nearest houses love gardening and 1 loves surfing, majority vote predicts "Gardening"! K-NN does zero studying ahead of time (Lazy Learner)—it just memorizes the map and measures distances whenever a new point arrives.',
      realLifeExample:
        'K = 5: 4 nearest neighbors are "Dog" and 1 is "Cat" → predict "Dog". Pick an odd K for binary classification so votes never tie!',
      simplePoints: [
        'Lazy Learner (Instance-Based): Zero upfront training; all distance work happens at prediction time (slow on massive datasets).',
        'Non-Parametric: Makes no assumptions about data shape; naturally learns curvy boundaries.',
        'Effect of K: Very small K (e.g., K=1) is hyper-sensitive to noise → Overfitting (high variance). Very large K (e.g., K=100) ignores local neighborhoods → Underfitting (high bias).',
        'MANDATORY Step: Always normalize/standardize features before K-NN, otherwise large-scale features completely dominate distances!',
        'Curse of Dimensionality: In very high dimensions, all points look far apart, degrading nearest-neighbor accuracy.',
      ],
    },
    formulas: [
      {
        id: 'knn-euclid',
        title: 'Euclidean Distance & Majority Vote',
        formula: 'd(p, q) = √((p₁ − q₁)² + (p₂ − q₂)²)',
        whyItExists: 'Finds which K training points sit physically closest to the query point so their labels can vote.',
        symbols: [
          { symbol: 'p, q', meaning: 'Query point and training point coordinates' },
          { symbol: 'K', meaning: 'Number of nearest neighbors included in the vote' },
        ],
        stepsDescription: [
          'Ensure features are scaled so both axes count fairly.',
          'Compute distance from query q to every training point.',
          'Pick the K smallest distances and output majority class.',
        ],
        params: [
          { key: 'px', label: 'Query x', defaultValue: 3, min: 0, max: 10, step: 0.5 },
          { key: 'py', label: 'Query y', defaultValue: 4, min: 0, max: 10, step: 0.5 },
          { key: 'qx', label: 'Neighbor x', defaultValue: 0, min: 0, max: 10, step: 0.5 },
          { key: 'qy', label: 'Neighbor y', defaultValue: 0, min: 0, max: 10, step: 0.5 },
        ],
        evaluate: (v) => {
          const d = Math.hypot(v.px - v.qx, v.py - v.qy);
          return {
            steps: [
              `Δx = ${v.px} − ${v.qx} = ${(v.px - v.qx).toFixed(1)}, Δy = ${v.py} − ${v.qy} = ${(v.py - v.qy).toFixed(1)}`,
              `d = √(${(v.px - v.qx).toFixed(1)}² + ${(v.py - v.qy).toFixed(1)}²) = ${d.toFixed(3)}`,
            ],
            resultLabel: 'Euclidean Distance',
            resultValue: d.toFixed(3),
            interpretation: 'Smaller distance means a closer neighbor with a vote in the K-NN decision.',
          };
        },
      },
    ],
    algorithm: {
      id: 'knn-algo',
      name: 'K-Nearest Neighbour (K-NN) Classification',
      problemSolved: 'Non-parametric classification using local neighborhood majority voting.',
      coreIntuition: 'Memorize scaled training points; when a query arrives, compute distances to all points, pick K closest, and take a majority vote.',
      inputRequirements: ['Scaled/standardized feature vectors, odd K (for binary classes) ≥ 1.'],
      steps: [
        'Normalize/standardize all features.',
        'Store training dataset (no parametric model built!).',
        'Given query x_q, compute distance to every training sample.',
        'Sort distances and select the K nearest neighbors.',
        'Return the majority class label among those K neighbors.',
      ],
      pseudocode: [
        'X_train = standardize(X_train)',
        'dists = [distance(x_q, x_i) for x_i in X_train]',
        'top_k = argsort(dists)[:K]',
        'return majority_vote(y_train[top_k])',
      ],
      workedExample: [
        'Query (2, 2) with K=3 sees 2 Blue points at d=0.5, 0.8 and 1 Red point at d=1.1 → Vote: 2 Blue vs 1 Red → Predict Blue!',
      ],
      timeComplexity: 'Training: O(1) (lazy!); Prediction: O(n × d) per query',
      spaceComplexity: 'O(n × d) (must keep whole dataset)',
      advantages: ['Zero training time', 'Naturally handles weird curvy boundaries', 'Simple to understand'],
      limitations: ['Slow prediction on big data', 'Mandatory feature scaling', 'Suffers from Curse of Dimensionality'],
      commonMistakes: [
        'Running K-NN on unscaled Salary (millions) vs Age (tens).',
        'Choosing an even K for binary classification, risking 50/50 tie votes.',
      ],
      memoryTrick: 'K=1 Overfits (1 noisy friend); K=N Underfits (crowd drowns neighborhood); Always Scale First!',
    },
    questions: [
      {
        id: 'q3-3-1',
        topicId: '3.3-knn',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'Why is K-NN called a "Lazy Learner"?',
        options: [
          'Because it has low accuracy',
          'Because it does zero training up front—just memorizing the dataset and doing all distance computation at prediction time',
          'Because it skips feature scaling',
          'Because it uses only 1 point',
        ],
        correctIndex: 1,
        explanationCorrect: 'Right! K-NN does no upfront model fitting; all computation waits until a query arrives.',
        explanationWrong: 'Lazy learners memorize data during training and compute distances only during prediction.',
      },
      {
        id: 'q3-3-2',
        topicId: '3.3-knn',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What happens when you pick K = 1 vs K = 100 on a noisy 200-point dataset?',
        options: [
          'K = 1 underfits; K = 100 overfits',
          'K = 1 overfits (hyper-sensitive to single noisy points); K = 100 underfits (ignores local structure)',
          'Both give identical boundaries',
          'K = 1 is always best',
        ],
        correctIndex: 1,
        explanationCorrect: 'Small K → High Variance (Overfitting); Large K → High Bias (Underfitting)!',
        explanationWrong: 'K=1 follows every noisy dot (overfitting); K=100 averages too broadly (underfitting).',
      },
      {
        id: 'q3-3-3',
        topicId: '3.3-knn',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'Why is Feature Scaling (normalization/standardization) CRITICAL before running K-NN?',
        options: [
          'Because K-NN refuses strings',
          'Otherwise large-scale features completely dominate Euclidean distance calculations',
          'To reduce K to 1',
          'To eliminate the Curse of Dimensionality',
        ],
        correctIndex: 1,
        explanationCorrect: 'Without scaling, whichever column has larger raw numbers hijacks every distance calculation!',
        explanationWrong: 'K-NN relies on distance; unscaled large-magnitude features dominate the distance metric.',
      },
      {
        id: 'q3-3-4',
        topicId: '3.3-knn',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'With K = 5, nearest neighbor labels are [Cat, Dog, Dog, Cat, Dog]. What does K-NN predict?',
        options: ['Cat', 'Dog', 'Tie', 'Unknown'],
        correctIndex: 1,
        explanationCorrect: '3 Dogs vs 2 Cats → majority vote predicts Dog.',
        explanationWrong: 'Count votes: Dog = 3, Cat = 2 → Dog wins.',
      },
      {
        id: 'q3-3-5',
        topicId: '3.3-knn',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'Why is picking an ODD K (like 3, 5, 7) recommended for binary K-NN classification?',
        options: [
          'Odd numbers are faster to compute',
          'To avoid exact 50/50 tie votes between the two classes',
          'Even K ignores the nearest neighbor',
          'Odd K removes outliers automatically',
        ],
        correctIndex: 1,
        explanationCorrect: 'An odd K guarantees a strict majority winner in binary voting!',
        explanationWrong: 'Odd K prevents tie votes in binary classification.',
      },
    ],
    memory: {
      oneSentenceSummary: 'K-NN is a non-parametric lazy learner that classifies a query point by majority vote of its K nearest scaled neighbors.',
      keyFormula: 'd(p, q) = √(Σ(pᵢ − qᵢ)²)  |  Predict = MajorityVote(K nearest)',
      algorithmFlow: ['Scale Features (Mandatory!)', 'Compute Distances to Query', 'Pick K Nearest', 'Majority Vote'],
      importantKeywords: ['Lazy Learner', 'Non-Parametric', 'Majority Vote', 'Feature Scaling', 'Overfitting (small K)', 'Curse of Dimensionality'],
      commonConfusion: 'Forgetting to scale features or thinking K-NN trains a fast formula up front (prediction is the slow part!).',
      memoryTrick: 'Tell me your K closest scaled friends, and I’ll vote you into their group.',
      quickRecallQuestion: 'Which direction of K causes Overfitting vs Underfitting?',
      quickRecallAnswer: 'Tiny K (e.g., K=1) → Overfitting; Huge K → Underfitting.',
    },
    teachBackChecklist: [
      'Explain why K-NN is called a Lazy Learner and Non-Parametric.',
      'Explain how K=1 vs very large K affects Bias and Variance.',
      'Explain why feature scaling is mandatory for K-NN.',
      'Mention why odd K avoids ties and what the Curse of Dimensionality does.',
    ],
  },

  {
    meta: metaOf('3.4-svm'),
    concept: {
      analogyTitle: '"Build the Widest Possible Road"',
      analogyText:
        'Imagine red dots and blue dots on a table. Infinite straight lines can separate them—some dangerously close to red dots, some dangerously close to blue dots. Which dividing line is safest when brand-new dots arrive? SVM builds the widest possible empty road (margin) between the two classes! Only the few edge dots touching the curbs—the Support Vectors—keep the road in place.',
      realLifeExample:
        'If you delete or move dots far behind the curb, the SVM boundary does NOT budge at all! Only moving a Support Vector right on the margin edge shifts the street.',
      simplePoints: [
        'Hyperplane: Dividing boundary (line in 2D, flat plane in 3D).',
        'Margin & Maximum Margin Hyperplane: Widest empty buffer street between classes.',
        'Support Vectors: The few critical data points sitting right on the margin edge—only they support the boundary!',
        'Hard Margin vs Soft Margin (C parameter): Real data overlaps, so Soft-Margin SVM allows a few margin violations controlled by C.',
        'Large C = strict penalty for mistakes → narrow margin, tries to classify every point (risks overfitting). Small C = relaxed penalty → wider margin, better generalization.',
      ],
    },
    formulas: [
      {
        id: 'svm-margin',
        title: 'Hyperplane Equation & Margin Width',
        formula: 'w · x + b = 0   |   Margin Width = 2 / ||w||',
        whyItExists: 'Maximizing the margin 2 / ||w|| is equivalent to keeping ||w|| as small as possible while classifying points outside ±1 gutters.',
        symbols: [
          { symbol: 'w', meaning: 'Normal weight vector perpendicular to the hyperplane' },
          { symbol: 'b', meaning: 'Bias / offset shifting the line' },
          { symbol: '||w||', meaning: 'Euclidean length √(w₁² + w₂²)' },
        ],
        stepsDescription: [
          'Compute ||w|| = √(w₁² + w₂²).',
          'Calculate total street width = 2 / ||w||.',
          'Check signed score w·x + b: ≥ +1 or ≤ −1 sits safely outside the street.',
        ],
        params: [
          { key: 'w1', label: 'Weight w₁', defaultValue: 0.8, min: -3, max: 3, step: 0.2 },
          { key: 'w2', label: 'Weight w₂', defaultValue: 0.6, min: -3, max: 3, step: 0.2 },
          { key: 'b', label: 'Bias b', defaultValue: 0, min: -3, max: 3, step: 0.5 },
        ],
        evaluate: (v) => {
          const norm = Math.hypot(v.w1, v.w2);
          const width = norm > 1e-6 ? 2 / norm : 0;
          return {
            steps: [
              `||w|| = √(${v.w1}² + ${v.w2}²) = ${norm.toFixed(3)}`,
              `Margin Street Width = 2 / ${norm.toFixed(3)} = ${width.toFixed(3)}`,
            ],
            resultLabel: 'Margin Width',
            resultValue: width.toFixed(3),
            interpretation:
              norm > 0
                ? `Smaller ||w|| produces a wider, safer margin street (currently ${width.toFixed(2)} units wide).`
                : 'Weight vector cannot be [0, 0].',
          };
        },
      },
    ],
    algorithm: {
      id: 'svm-algo',
      name: 'Soft-Margin Linear SVM (Dual SMO-style)',
      problemSolved: 'Finds the maximum-margin linear separating hyperplane tolerating controlled noise via C.',
      coreIntuition: 'Assigns a dual weight αᵢ to every point; non-support vectors get αᵢ = 0, while Support Vectors get 0 < αᵢ ≤ C and define w = Σ αᵢyᵢxᵢ.',
      inputRequirements: ['Standardized features X (CRITICAL for SVM!), binary labels y ∈ {−1, +1}, penalty C > 0.'],
      steps: [
        'Standardize features so both axes contribute fairly to margin width.',
        'Initialize dual multipliers αᵢ = 0 and bias b = 0.',
        'Iteratively optimize pairs (αᵢ, αⱼ) clipped to [0, C] to maximize dual margin objective.',
        'Recover weights w = Σ αᵢ yᵢ xᵢ.',
        'Points with αᵢ > 0 are the Support Vectors defining the margin!',
      ],
      pseudocode: [
        'X = standardize(X)',
        'alpha = zeros(n); b = 0',
        'while not converged: update pair (alpha[i], alpha[j]) within [0, C]',
        'w = sum(alpha[i] * y[i] * X[i] for i in range(n))',
        'support_vectors = [i for i in range(n) if alpha[i] > 0]',
      ],
      workedExample: [
        'Points (−1, 0) [Class 0] and (+1, 0) [Class 1] yield boundary x = 0, w = [1, 0], margin width = 2 / 1 = 2.0!',
      ],
      timeComplexity: 'O(n² to n³) in training; O(n_sv × d) at prediction',
      spaceComplexity: 'O(n)',
      advantages: ['Maximum-margin generalization', 'Boundary depends ONLY on Support Vectors'],
      limitations: ['Requires critical feature scaling', 'Slow on very large datasets', 'Linear boundary only unless paired with Kernels'],
      commonMistakes: [
        'Thinking Large C creates a wider margin (opposite: Large C = strict penalty = NARROW margin, overfitting!).',
        'Forgetting to scale features before running SVM.',
      ],
      memoryTrick: 'Big C = Cop is Strict (Narrow margin, zero tolerance); Small C = Chill Cop (Wide margin).',
    },
    questions: [
      {
        id: 'q3-4-1',
        topicId: '3.4-svm',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What are "Support Vectors" in an SVM?',
        options: [
          'Every single point in the dataset',
          'The few critical points sitting right on or inside the margin edges that determine the hyperplane',
          'Only the class means',
          'Points deleted during data cleaning',
        ],
        correctIndex: 1,
        explanationCorrect: 'Only the edge points (Support Vectors) hold up the margin street—moving far-away points changes nothing!',
        explanationWrong: 'Support Vectors are the critical boundary/margin points that uniquely support the hyperplane.',
      },
      {
        id: 'q3-4-2',
        topicId: '3.4-svm',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What happens when you choose a VERY LARGE C parameter in Soft-Margin SVM?',
        options: [
          'Wider margin, tolerating many misclassifications',
          'Strict penalty for mistakes → narrow margin, classifying nearly every training point (risks overfitting)',
          'It turns into Naive Bayes',
          'All support vectors disappear',
        ],
        correctIndex: 1,
        explanationCorrect: 'Large C strictly punishes margin violations, shrinking the margin and risking overfitting.',
        explanationWrong: 'Large C = strict penalty = narrow margin (overfitting risk); Small C = wide margin.',
      },
      {
        id: 'q3-4-3',
        topicId: '3.4-svm',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'Why is a Maximum Margin Hyperplane safer than any arbitrary separating line?',
        options: [
          'Leaving the widest empty buffer between classes maximizes room for new unseen test points to land on the right side',
          'Because it eliminates the need for labels',
          'Because it uses Manhattan distance',
          'Because margin width is always 100',
        ],
        correctIndex: 0,
        explanationCorrect: 'Widest buffer = lowest sensitivity to slight noise in future unseen points!',
        explanationWrong: 'The widest margin maximizes safety against unseen test-point noise.',
      },
      {
        id: 'q3-4-4',
        topicId: '3.4-svm',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'If an SVM learns w = [3, 4], what is the margin width 2 / ||w||?',
        options: ['2 / 7', '2 / 5 (0.4)', '10', '5'],
        correctIndex: 1,
        explanationCorrect: '||w|| = √(3² + 4²) = 5, so margin width = 2 / 5 = 0.4.',
        explanationWrong: 'Compute ||w|| = √(9 + 16) = 5, then 2 / 5 = 0.4.',
      },
      {
        id: 'q3-4-5',
        topicId: '3.4-svm',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'According to ML.pdf, does Linear SVM need feature scaling?',
        options: ['No', 'Yes (Critical)', 'Only for text', 'Only when C = 0'],
        correctIndex: 1,
        explanationCorrect: 'Feature scaling is Critical for SVM because margin distances depend directly on coordinate scales!',
        explanationWrong: 'ML.pdf p. 14 marks Scaling as "Yes (Critical)" for SVM / Kernel SVM.',
      },
    ],
    memory: {
      oneSentenceSummary: 'SVM finds the maximum-margin hyperplane ("widest road") anchored solely by Support Vectors, trading off margin width vs mistakes via C.',
      keyFormula: 'w · x + b = 0  |  Margin = 2 / ||w||',
      algorithmFlow: ['Scale Features', 'Maximize Margin Subject to C', 'Identify Support Vectors', 'Classify by Sign(w·x + b)'],
      importantKeywords: ['Hyperplane', 'Maximum Margin', 'Support Vectors', 'Hard vs Soft Margin', 'C Parameter'],
      commonConfusion: 'Mixing up C direction: Large C shrinks margin (overfit); Small C widens margin (better generalization).',
      memoryTrick: 'Widest Road + Curbside Support Vectors; Big C = Strict Cop (Narrow Road).',
      quickRecallQuestion: 'What happens to the SVM boundary if you move a training point far away behind the margin?',
      quickRecallAnswer: 'Nothing! Only Support Vectors affect the boundary.',
    },
    teachBackChecklist: [
      'Explain the "widest possible road" intuition and what Support Vectors are.',
      'Contrast Hard Margin vs Soft Margin SVM.',
      'Explain how Small C vs Large C changes the margin and overfitting risk.',
    ],
  },

  {
    meta: metaOf('3.5-kernel-svm'),
    concept: {
      analogyTitle: '"Lift It Into Higher Dimensions" — Without Actually Going There',
      analogyText:
        'Suppose blue dots form a bullseye circle in the center and red dots form an outer ring. NO straight line in 2D can ever slice them apart! Now imagine popping the center blue dots upward into 3D using height z = x² + y². Suddenly, a flat horizontal sheet of paper cleanly slices blue above from red below! Even better: the Kernel Trick computes the dot product in that high/infinite-D space WITHOUT ever calculating coordinates there!',
      realLifeExample:
        'RBF (Gaussian) Kernel projects points into infinite dimensions to draw smooth island-like boundaries around circular or nonlinear clusters.',
      simplePoints: [
        'Linear Kernel: K(x, y) = x · y — best when linearly separable or huge feature counts (like text).',
        'Polynomial Kernel: K(x, y) = (x · y + c)^d — curved polynomial boundaries of degree d.',
        'RBF (Gaussian) Kernel: K(x, y) = exp(−γ ||x − y||²) — go-to default for smooth island boundaries.',
        'Gamma (γ) parameter in RBF: High γ = tiny influence radius (tight, wiggly islands → overfitting); Low γ = broad, smooth influence (risks underfitting).',
      ],
    },
    formulas: [
      {
        id: 'rbf-kernel',
        title: 'RBF (Radial Basis Function / Gaussian) Kernel',
        formula: 'K(x, y) = exp(−γ ||x − y||²)',
        whyItExists: 'Measures similarity between two points in infinite-dimensional space instantaneously based only on their squared distance and bandwidth γ.',
        symbols: [
          { symbol: '||x − y||²', meaning: 'Squared Euclidean distance between points x and y' },
          { symbol: 'γ (gamma)', meaning: 'Controls how quickly similarity decays with distance' },
        ],
        stepsDescription: [
          'Compute squared distance ||x − y||².',
          'Multiply by −γ.',
          'Exponentiate e^(−γ d²): 1.0 when identical, decaying toward 0 as distance grows.',
        ],
        params: [
          { key: 'dist', label: 'Distance ||x − y||', defaultValue: 1.0, min: 0, max: 4, step: 0.25 },
          { key: 'gamma', label: 'Gamma (γ)', defaultValue: 1.0, min: 0.1, max: 5, step: 0.2 },
        ],
        evaluate: (v) => {
          const d2 = v.dist ** 2;
          const k = Math.exp(-v.gamma * d2);
          return {
            steps: [
              `||x − y||² = ${v.dist}² = ${d2.toFixed(2)}`,
              `K(x, y) = exp(−${v.gamma} × ${d2.toFixed(2)}) = ${k.toFixed(4)}`,
            ],
            resultLabel: 'RBF Similarity K(x, y)',
            resultValue: k.toFixed(4),
            interpretation:
              v.gamma >= 3
                ? 'High γ makes similarity drop sharply—each point only influences a tiny island around itself!'
                : 'Low γ spreads influence broadly across the space, creating smooth boundaries.',
          };
        },
      },
    ],
    algorithm: {
      id: 'ksvm-algo',
      name: 'Kernel SVM (Dual Kernel Trick)',
      problemSolved: 'Learns nonlinear curved or island-shaped decision boundaries without explicitly computing high-dimensional coordinates.',
      coreIntuition: 'Replaces every dot product xᵢ·xⱼ in dual SVM with K(xᵢ, xⱼ), allowing linear separation in an implicit lifted space.',
      inputRequirements: ['Scaled features X, kernel choice (Linear / Poly / RBF), C, and γ (for RBF).'],
      steps: [
        'Precompute Kernel similarity matrix Kᵢⱼ = K(xᵢ, xⱼ).',
        'Solve dual multipliers αᵢ ∈ [0, C] and bias b just like Linear SVM.',
        'Classify any new query x using Σ αᵢ yᵢ K(xᵢ, x) + b.',
      ],
      pseudocode: [
        'K_mat[i, j] = kernel(X[i], X[j])',
        'alpha, b = solve_dual_svm(K_mat, y, C)',
        'score(x) = sum(alpha[i]*y[i]*kernel(X[i], x) for i in SVs) + b',
      ],
      workedExample: [
        'Center circle (r < 1) vs outer ring (r > 1.5): Linear kernel fails (~50% accuracy), while RBF kernel with γ = 1 wraps a tight circular boundary separating them at ~100%!',
      ],
      timeComplexity: 'Training: O(n² to n³); Prediction: O(n_sv × d)',
      spaceComplexity: 'O(n²) for kernel matrix',
      advantages: ['Separates complex circular/nonlinear shapes effortlessly', 'Avoids explicit high-D feature explosion'],
      limitations: ['Slow on very large datasets', 'Requires tuning both C and γ carefully'],
      commonMistakes: [
        'Setting γ way too high, creating tight disconnected islands around individual training points (severe overfitting).',
        'Using RBF blindly on giant sparse text data where Linear Kernel is much faster and works great.',
      ],
      memoryTrick: 'Kernel Trick = Secret shortcut to higher-D dot products; High γ = tiny tight islands (Overfit)!',
    },
    questions: [
      {
        id: 'q3-5-1',
        topicId: '3.5-kernel-svm',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What does the "Kernel Trick" actually do?',
        options: [
          'It physically creates 1,000,000 new columns in RAM',
          'It computes the exact dot product of two points AS IF they were lifted into high-dimensional space—without ever transforming them',
          'It deletes outliers using IQR',
          'It runs K-Means before classification',
        ],
        correctIndex: 1,
        explanationCorrect: 'Bingo! K(xᵢ, xⱼ) gives the high-D dot product directly in 2D/low-D math.',
        explanationWrong: 'The Kernel Trick computes the high-dimensional dot product via K(xᵢ, xⱼ) without computing high-D coordinates.',
      },
      {
        id: 'q3-5-2',
        topicId: '3.5-kernel-svm',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What happens in an RBF Kernel SVM when Gamma (γ) is set very HIGH?',
        options: [
          'Each point’s influence is broad and smooth (underfitting)',
          'Each point’s influence becomes tiny, forming tight wiggly islands around training points (overfitting)',
          'It turns into a straight line',
          'All support vectors vanish',
        ],
        correctIndex: 1,
        explanationCorrect: 'High γ shrinks each point’s radius of influence, causing tight overfitting islands!',
        explanationWrong: 'High γ → tiny local influence → tight wiggly islands (overfitting); low γ → broad smooth boundary.',
      },
      {
        id: 'q3-5-3',
        topicId: '3.5-kernel-svm',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'Why can lifting 2D circular rings with z = x² + y² separate them with a flat plane?',
        options: [
          'Center points (small x²+y²) stay low while outer ring points (large x²+y²) lift high, letting a horizontal plane slice between them',
          'Because z deletes the y-axis',
          'Because outer points become negative',
          'It cannot separate circular rings',
        ],
        correctIndex: 0,
        explanationCorrect: 'Radius squared separates inner points (low z) from outer ring points (high z) along the new height axis!',
        explanationWrong: 'z = x² + y² equals squared radius from origin, lifting the outer ring above the inner circle.',
      },
      {
        id: 'q3-5-4',
        topicId: '3.5-kernel-svm',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'For RBF kernel K(x, y) = exp(−γ ||x − y||²), if x = y (distance = 0), what is K(x, y)?',
        options: ['0', '0.5', '1', 'γ'],
        correctIndex: 2,
        explanationCorrect: 'exp(−γ × 0) = exp(0) = 1 (maximum similarity!).',
        explanationWrong: 'e⁰ = 1 regardless of γ.',
      },
      {
        id: 'q3-5-5',
        topicId: '3.5-kernel-svm',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'When is the Linear Kernel K(x, y) = x · y usually preferred over RBF?',
        options: [
          'For concentric circles',
          'When data is already linearly separable or has huge numbers of features (like text)',
          'When γ = 100',
          'Never',
        ],
        correctIndex: 1,
        explanationCorrect: 'Text data with thousands of dimensions is often already linearly separable, making Linear Kernel fast and accurate.',
        explanationWrong: 'ML.pdf recommends Linear Kernel when data is linearly separable or high-dimensional like text.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Kernel SVM separates tangled nonlinear patterns by computing implicit higher-dimensional dot products via kernels (Linear, Poly, RBF) tuned by C and γ.',
      keyFormula: 'Linear: x·y  |  Poly: (x·y + c)^d  |  RBF: exp(−γ||x−y||²)',
      algorithmFlow: ['Pick Kernel (Linear/Poly/RBF)', 'Compute Kernel Matrix', 'Solve Dual Weights α', 'Classify via Support Vector Kernel Sum'],
      importantKeywords: ['Kernel Trick', 'Higher-D Lifting', 'Linear Kernel', 'Polynomial Kernel', 'RBF Kernel', 'Gamma (γ)'],
      commonConfusion: 'Thinking High γ means smoother boundaries—High γ actually means tighter, wigglier islands (overfitting)!',
      memoryTrick: 'RBF = Reach-Based Field; High γ = tiny Reach (wiggly islands).',
      quickRecallQuestion: 'Which kernel is the go-to default in SVM that projects into infinite dimensions?',
      quickRecallAnswer: 'The RBF (Radial Basis Function / Gaussian) Kernel.',
    },
    teachBackChecklist: [
      'Explain the 2D circle → 3D lift (z = x²+y²) intuition.',
      'Define the Kernel Trick without needing inaccessible dimension math.',
      'Compare Linear, Polynomial, and RBF kernels.',
      'Explain how Low γ vs High γ changes the RBF decision boundary.',
    ],
  },

  {
    meta: metaOf('3.6-decision-tree'),
    concept: {
      analogyTitle: 'Playing "20 Questions" as a Flowchart',
      analogyText:
        'A Decision Tree classifies an item by asking a series of simple yes/no questions—just like a doctor’s triage flowchart or the game 20 Questions! It puts the single most informative question at the Root Node, follows Branches to Internal Nodes, and stops at Leaf Nodes with a final prediction.',
      realLifeExample:
        'Loan approval flowchart: Root asks "Credit Score > 700?" → Yes goes to "Income > ₹50k?" → Leaf: Approve! No feature scaling needed, and any manager can read the rules.',
      simplePoints: [
        'Anatomy: Root Node (top question), Internal Nodes, Branches (outcomes), Leaf Nodes (final class).',
        'Gini Impurity (used by CART): Gini = 1 − Σ pᵢ² (0 = 100% pure; 0.5 = max 50/50 chaos for 2 classes).',
        'Entropy & Information Gain (used by ID3/C4.5): Entropy H = −Σ pᵢ log₂(pᵢ) (0 = pure, 1 = 50/50 chaos); IG = Entropy(Parent) − WeightedAvgEntropy(Children).',
        'Strengths: Super interpretable, NO feature scaling needed, handles numerical & categorical features.',
        'Weakness & Fix: Unchecked trees split down to 1 point per leaf (massive overfitting!). Fix via Pruning: max_depth, min_samples_split (pre-pruning), or post-pruning.',
      ],
    },
    formulas: [
      {
        id: 'gini-entropy',
        title: 'Gini Impurity & Entropy',
        formula: 'Gini = 1 − Σ pᵢ²   |   Entropy H = −Σ pᵢ log₂(pᵢ)',
        whyItExists: 'Scores how mixed ("impure") a group is so the tree picks whichever split produces the purest child groups.',
        symbols: [
          { symbol: 'pᵢ', meaning: 'Fraction of samples in class i' },
          { symbol: 'Gini = 0 / H = 0', meaning: '100% pure node (all samples belong to one class)' },
        ],
        stepsDescription: [
          'Compute class proportions p₀ and p₁ = 1 − p₀.',
          'Gini = 1 − (p₀² + p₁²).',
          'Entropy = −(p₀ log₂ p₀ + p₁ log₂ p₁).',
        ],
        params: [
          { key: 'c1', label: 'Class Yes Count', defaultValue: 5, min: 0, max: 20, step: 1 },
          { key: 'c0', label: 'Class No Count', defaultValue: 5, min: 0, max: 20, step: 1 },
        ],
        evaluate: (v) => {
          const tot = v.c1 + v.c0;
          if (tot === 0) {
            return {
              steps: ['Empty node (0 samples)'],
              resultLabel: 'Impurity',
              resultValue: '0',
              interpretation: 'Add at least 1 sample.',
            };
          }
          const p1 = v.c1 / tot;
          const p0 = v.c0 / tot;
          const gini = 1 - (p1 * p1 + p0 * p0);
          const ent =
            (p1 > 0 ? -p1 * Math.log2(p1) : 0) + (p0 > 0 ? -p0 * Math.log2(p0) : 0);
          return {
            steps: [
              `Total = ${tot} → p(Yes) = ${p1.toFixed(2)}, p(No) = ${p0.toFixed(2)}`,
              `Gini = 1 − (${p1.toFixed(2)}² + ${p0.toFixed(2)}²) = ${gini.toFixed(4)}`,
              `Entropy H = ${ent.toFixed(4)}`,
            ],
            resultLabel: 'Gini | Entropy',
            resultValue: `${gini.toFixed(3)} | ${ent.toFixed(3)}`,
            interpretation:
              gini === 0
                ? '100% PURE node! Gini = 0 and Entropy = 0 — no more splitting needed.'
                : Math.abs(p1 - 0.5) < 0.01
                ? 'Maximum chaos (50/50 split)! Gini = 0.500 and Entropy = 1.000.'
                : 'Partially mixed node — a good split can reduce this impurity.',
          };
        },
      },
    ],
    algorithm: {
      id: 'dt-algo',
      name: 'CART / ID3 Recursive Decision Tree Builder',
      problemSolved: 'Builds a human-readable flowchart of axis-aligned splits maximizing child purity.',
      coreIntuition: 'At each node, test every feature & threshold, pick the split maximizing purity gain (lowest weighted Gini or highest Information Gain), and stop when pure or pruned.',
      inputRequirements: ['Tabular features (no scaling needed!), labels, max_depth, min_samples_split.'],
      steps: [
        'Check stopping criteria: node is pure, depth == max_depth, or samples < min_samples_split → make Leaf.',
        'For every feature and candidate threshold, split data into Left and Right children.',
        'Compute weighted child Gini (CART) or Information Gain (ID3/C4.5).',
        'Pick the split with highest gain and create child branches.',
        'Recurse on Left and Right subsets.',
      ],
      pseudocode: [
        'def build_tree(data, depth):',
        '  if is_pure(data) or depth >= max_depth or len(data) < min_samples_split:',
        '    return Leaf(majority_class(data))',
        '  best_split = argmax(gain(f, t) for f, t in candidates)',
        '  return Node(best_split, build_tree(left, depth+1), build_tree(right, depth+1))',
      ],
      workedExample: [
        'Parent has [6 Yes, 4 No] (Entropy 0.971). Splitting on Age ≤ 30 gives pure [5 Yes] (H=0) and [1 Yes, 4 No] (H=0.722) → Weighted H = 0.361 → IG = 0.610!',
      ],
      timeComplexity: 'O(n × p × log n) typical',
      spaceComplexity: 'O(nodes)',
      advantages: ['Easy to explain visually', 'NO feature scaling needed', 'Handles numerical & categorical data'],
      limitations: ['Unchecked trees severely overfit training data', 'Sensitive to small data changes'],
      commonMistakes: [
        'Growing an unpruned tree down to max_depth = unlimited (every point gets its own leaf → 100% train, terrible test).',
        'Thinking Gini = 1.0 is max chaos for 2 classes (for 2 classes, max Gini is 0.5, while max Entropy is 1.0!).',
      ],
      memoryTrick: 'Pure = 0 (both Gini & Entropy); 50/50 Chaos = 0.5 Gini, 1.0 Entropy; Prune to prevent memorization!',
    },
    questions: [
      {
        id: 'q3-6-1',
        topicId: '3.6-decision-tree',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'For a 2-class node with 50% Class A and 50% Class B (maximum chaos), what are Gini Impurity and Entropy?',
        options: ['Gini = 1.0, Entropy = 0.5', 'Gini = 0.5, Entropy = 1.0', 'Gini = 0, Entropy = 0', 'Gini = 0.25, Entropy = 0.5'],
        correctIndex: 1,
        explanationCorrect: 'Gini = 1 − (0.5² + 0.5²) = 0.5; Entropy = −(0.5 log₂0.5 + 0.5 log₂0.5) = 1.0.',
        explanationWrong: 'For a 50/50 binary split, Gini = 0.5 and Entropy = 1.0.',
      },
      {
        id: 'q3-6-2',
        topicId: '3.6-decision-tree',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'Which algorithms use Gini Impurity vs Entropy / Information Gain?',
        options: [
          'CART uses Gini; ID3/C4.5 use Entropy & Information Gain',
          'CART uses Entropy; ID3 uses K-Means',
          'Both use Hinge Loss',
          'Neither uses impurity',
        ],
        correctIndex: 0,
        explanationCorrect: 'CART uses Gini Impurity; ID3 and C4.5 use Entropy & Information Gain.',
        explanationWrong: 'CART → Gini; ID3/C4.5 → Entropy & Information Gain.',
      },
      {
        id: 'q3-6-3',
        topicId: '3.6-decision-tree',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'Why do Decision Trees require NO feature scaling (unlike KNN or SVM)?',
        options: [
          'Because they split one feature at a time using threshold comparisons (e.g., Salary ≤ 500,000), never mixing units in distances',
          'Because they convert all numbers to 0',
          'Because they use Sigmoid',
          'Because they ignore numerical features',
        ],
        correctIndex: 0,
        explanationCorrect: 'Splitting thresholds on a single column are completely invariant to multiplying that column by 1000!',
        explanationWrong: 'Trees test single-feature thresholds, so feature scales never compete against each other.',
      },
      {
        id: 'q3-6-4',
        topicId: '3.6-decision-tree',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What happens if you let a Decision Tree grow unchecked with no pruning?',
        options: [
          'Underfitting',
          'Massive overfitting—every single training point can end up in its own leaf',
          'All leaves become 50/50',
          'Training accuracy drops to 50%',
        ],
        correctIndex: 1,
        explanationCorrect: 'Unchecked trees memorize every single training dot! Limiting max_depth or min_samples_split prevents this.',
        explanationWrong: 'Without pruning, trees split until leaves isolate individual noisy training points (overfitting).',
      },
      {
        id: 'q3-6-5',
        topicId: '3.6-decision-tree',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'If Parent Entropy = 0.90 and Weighted Average Child Entropy = 0.30, what is the Information Gain?',
        options: ['1.20', '0.60', '0.30', '0.27'],
        correctIndex: 1,
        explanationCorrect: 'Information Gain = Entropy(Parent) − WeightedAvgEntropy(Children) = 0.90 − 0.30 = 0.60.',
        explanationWrong: 'Subtract child weighted entropy from parent entropy: 0.90 − 0.30 = 0.60.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Decision Trees build interpretable if-else flowcharts by greedily picking splits that maximize purity (Gini or Information Gain) and rely on pruning to avoid overfitting.',
      keyFormula: 'Gini = 1 − Σpᵢ²  |  H = −Σpᵢ log₂(pᵢ)  |  IG = H(Parent) − WeightedH(Children)',
      algorithmFlow: ['Evaluate All Feature Splits', 'Pick Highest Purity Gain', 'Recurse Until Pure or Pruned (max_depth)'],
      importantKeywords: ['Root Node', 'Leaf Node', 'Gini Impurity', 'Entropy', 'Information Gain', 'CART', 'ID3/C4.5', 'Pruning'],
      commonConfusion: 'Forgetting that unpruned trees overfit heavily, or thinking trees need feature scaling.',
      memoryTrick: '20 Questions Flowchart: 0 Impurity = Pure Leaf; Prune depth so it doesn’t memorize!',
      quickRecallQuestion: 'Name two pre-pruning hyperparameters mentioned in ML.pdf.',
      quickRecallAnswer: 'max_depth and min_samples_split.',
    },
    teachBackChecklist: [
      'Identify Root, Internal, Branch, and Leaf nodes.',
      'Explain Gini Impurity vs Entropy and Information Gain.',
      'Explain why trees need no feature scaling and why unchecked trees overfit.',
      'Contrast pre-pruning (max_depth, min_samples_split) vs post-pruning.',
    ],
  },

  {
    meta: metaOf('3.7-classification-metrics'),
    concept: {
      analogyTitle: 'Why 99% Accuracy Can Still Be a Complete Disaster',
      analogyText:
        'Suppose a rare disease affects 1% of people. A lazy dummy model that blindly yells "Healthy!" for everyone gets 99% accuracy—yet catches ZERO sick patients! That’s why we inspect the Confusion Matrix (TP, TN, FP, FN) and pick Precision, Recall, F1, or ROC-AUC depending on which mistake hurts more!',
      realLifeExample:
        'Spam Filter prioritizes PRECISION (you hate important job-offer emails landing in Spam = False Positive). Cancer Screening prioritizes RECALL (missing a sick patient = False Negative is fatal!).',
      simplePoints: [
        'Confusion Matrix: TP (caught!), TN (cleared!), FP (False Alarm / Type I Error), FN (Missed! / Type II Error).',
        'Accuracy = (TP + TN) / Total — only trustworthy when classes are balanced.',
        'Precision = TP / (TP + FP) — "Of all I flagged Positive, how many actually were?"',
        'Recall (TPR / Sensitivity) = TP / (TP + FN) — "Of all actual Positives, how many did I catch?"',
        'F1-Score = 2 × (Precision × Recall) / (Precision + Recall) — harmonic mean ideal for imbalanced data.',
        'ROC Curve plots TPR vs FPR = FP / (FP + TN) across thresholds 0→1; AUC = 1.0 (perfect) vs 0.5 (coin flip).',
      ],
    },
    formulas: [
      {
        id: 'clf-metrics-f1',
        title: 'Precision, Recall, and F1-Score',
        formula: 'Prec = TP/(TP+FP)  |  Rec = TP/(TP+FN)  |  F1 = 2·Prec·Rec / (Prec+Rec)',
        whyItExists: 'Accuracy lies on imbalanced data; Precision, Recall, and F1 separately grade false alarms (FP) vs missed detections (FN).',
        symbols: [
          { symbol: 'TP', meaning: 'True Positive (correctly caught positive)' },
          { symbol: 'FP', meaning: 'False Positive (Type I false alarm)' },
          { symbol: 'FN', meaning: 'False Negative (Type II missed positive)' },
          { symbol: 'TN', meaning: 'True Negative (correctly cleared negative)' },
        ],
        stepsDescription: [
          'Compute Precision = TP / (TP + FP).',
          'Compute Recall = TP / (TP + FN).',
          'Compute F1 as harmonic mean 2 × P × R / (P + R).',
        ],
        params: [
          { key: 'tp', label: 'TP (Caught)', defaultValue: 40, min: 0, max: 100, step: 1 },
          { key: 'fp', label: 'FP (False Alarm)', defaultValue: 10, min: 0, max: 100, step: 1 },
          { key: 'fn', label: 'FN (Missed)', defaultValue: 5, min: 0, max: 100, step: 1 },
          { key: 'tn', label: 'TN (Cleared)', defaultValue: 945, min: 0, max: 1000, step: 5 },
        ],
        evaluate: (v) => {
          const tot = v.tp + v.fp + v.fn + v.tn;
          const acc = tot > 0 ? (v.tp + v.tn) / tot : 0;
          const prec = v.tp + v.fp > 0 ? v.tp / (v.tp + v.fp) : 0;
          const rec = v.tp + v.fn > 0 ? v.tp / (v.tp + v.fn) : 0;
          const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;
          return {
            steps: [
              `Accuracy = (${v.tp} + ${v.tn}) / ${tot} = ${(acc * 100).toFixed(1)}%`,
              `Precision = ${v.tp} / (${v.tp} + ${v.fp}) = ${(prec * 100).toFixed(1)}%`,
              `Recall = ${v.tp} / (${v.tp} + ${v.fn}) = ${(rec * 100).toFixed(1)}%`,
              `F1-Score = ${(f1 * 100).toFixed(1)}%`,
            ],
            resultLabel: 'F1-Score (Prec / Rec)',
            resultValue: `${(f1 * 100).toFixed(1)}% (${(prec * 100).toFixed(0)}% / ${(rec * 100).toFixed(0)}%)`,
            interpretation:
              v.tp === 0
                ? 'Look! Even if Accuracy looks high (due to TN), Precision/Recall/F1 are 0% because 0 Positives were caught!'
                : 'Compare Precision vs Recall depending on whether FP or FN is costlier.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q3-7-1',
        topicId: '3.7-classification-metrics',
        unitId: 'unit3',
        kind: 'why',
        prompt: 'In cancer screening, why should you prioritize RECALL over Accuracy or Precision?',
        options: [
          'Because False Negatives (missing a sick patient) are far more dangerous than a False Positive follow-up test',
          'Because Recall ignores True Positives',
          'Because Accuracy is always 0%',
          'Because Type I error means missing cancer',
        ],
        correctIndex: 0,
        explanationCorrect: 'Right! High Recall minimizes False Negatives (missed patients).',
        explanationWrong: 'Missing a sick patient is a False Negative (Type II Error), which Recall specifically minimizes.',
      },
      {
        id: 'q3-7-2',
        topicId: '3.7-classification-metrics',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'In a spam filter where you hate important job-offer emails landing in Spam, which metric should you prioritize?',
        options: ['Recall', 'Precision', 'False Positive Rate', 'AUC = 0.5'],
        correctIndex: 1,
        explanationCorrect: 'Prioritizing Precision minimizes False Positives (good emails falsely flagged as spam).',
        explanationWrong: 'Precision = TP/(TP+FP) checks how many flagged items were truly spam—keeping FP low!',
      },
      {
        id: 'q3-7-3',
        topicId: '3.7-classification-metrics',
        unitId: 'unit3',
        kind: 'numerical',
        prompt: 'Given TP = 80, FP = 20, FN = 20, TN = 80, what are Precision and Recall?',
        options: ['Precision = 0.80, Recall = 0.80', 'Precision = 0.50, Recall = 0.80', 'Precision = 0.80, Recall = 0.50', 'Both 1.00'],
        correctIndex: 0,
        explanationCorrect: 'Precision = 80/(80+20) = 0.80; Recall = 80/(80+20) = 0.80.',
        explanationWrong: 'Precision = TP/(TP+FP) = 80/100 = 0.80; Recall = TP/(TP+FN) = 80/100 = 0.80.',
      },
      {
        id: 'q3-7-4',
        topicId: '3.7-classification-metrics',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'What does an ROC AUC of 0.5 signify?',
        options: ['A perfect classifier', 'Random coin-flip guessing', '100% Recall', 'Zero False Positives'],
        correctIndex: 1,
        explanationCorrect: 'AUC = 1.0 is perfect; AUC = 0.5 is no better than flipping a coin.',
        explanationWrong: 'AUC = 0.5 corresponds to the diagonal random-guess baseline.',
      },
      {
        id: 'q3-7-5',
        topicId: '3.7-classification-metrics',
        unitId: 'unit3',
        kind: 'conceptual',
        prompt: 'Which cell of the Confusion Matrix is a Type I Error vs a Type II Error?',
        options: [
          'Type I = False Positive (False Alarm); Type II = False Negative (Missed!)',
          'Type I = True Positive; Type II = True Negative',
          'Type I = False Negative; Type II = False Positive',
          'Both are True Positives',
        ],
        correctIndex: 0,
        explanationCorrect: 'FP = Type I Error (false alarm); FN = Type II Error (missed actual positive).',
        explanationWrong: 'ML.pdf p. 13 table: False Positive = Type I Error; False Negative = Type II Error.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Never trust Accuracy alone on imbalanced data—use the Confusion Matrix, Precision, Recall, F1-Score, and ROC-AUC aligned with the real-world cost of FP vs FN.',
      keyFormula: 'Prec=TP/(TP+FP) | Rec=TP/(TP+FN) | F1=2PR/(P+R) | FPR=FP/(FP+TN)',
      algorithmFlow: ['Build Confusion Matrix', 'Check Class Balance', 'Pick Precision (FP costly) or Recall (FN costly) or F1', 'Inspect ROC-AUC'],
      importantKeywords: ['TP / TN / FP / FN', 'Type I / Type II Error', 'Accuracy Trap', 'Precision', 'Recall', 'F1-Score', 'ROC / AUC'],
      commonConfusion: 'Mixing up denominators: Precision divides by Predicted Positives (TP+FP); Recall divides by Actual Positives (TP+FN).',
      memoryTrick: 'PRecision = Predicted positive denominator; REcAll = Actual positive denominator; Harmonic F1 punishes if either is 0.',
      quickRecallQuestion: 'Why is F1 the harmonic mean rather than a simple average of Precision and Recall?',
      quickRecallAnswer: 'Harmonic mean forces BOTH Precision and Recall to be high (e.g., 100% Recall + 0% Precision gives F1 = 0, not 50%!).',
    },
    teachBackChecklist: [
      'Explain the 1% rare disease Accuracy Trap.',
      'Draw and label TP, TN, FP (Type I), FN (Type II) in a Confusion Matrix.',
      'Give real examples of when to prioritize Precision vs Recall vs F1.',
      'Explain what the ROC curve plots and what AUC = 1.0 vs 0.5 means.',
    ],
  },
];
