import { TopicContent } from '../types/syllabus';
import { SYLLABUS_TOPICS } from './syllabus';

const metaOf = (id: string) => {
  const m = SYLLABUS_TOPICS.find((t) => t.id === id);
  if (!m) throw new Error(`Missing topic meta: ${id}`);
  return m;
};

export const UNIT2_CONTENT: TopicContent[] = [
  {
    meta: metaOf('2.1-simple-linear-regression'),
    concept: {
      analogyTitle: 'Drawing the Fairest Trend Line Through a Scatter Cloud',
      analogyText:
        'Suppose you track how many hours students study (x) and their exam scores (y). Dots scatter upward—more hours usually mean higher scores. Simple Linear Regression draws the single straight line that stays as close as possible to every dot simultaneously.',
      realLifeExample:
        'Worked PDF Example: Score = 40 + 6 × (Hours Studied). Study 0 hours → predicted score = 40 (baseline β₀). Study 5 hours → 40 + 6(5) = 70. Every extra hour adds 6 points (slope β₁).',
      simplePoints: [
        'Equation: ŷ = β₀ + β₁x (ŷ = predicted value, β₀ = intercept when x=0, β₁ = slope).',
        'Residual (error): eᵢ = yᵢ − ŷᵢ (the vertical gap between real dot and line).',
        'Why square residuals? If we just summed them, + errors and − errors would cancel out! Ordinary Least Squares (OLS) minimizes SSE = Σ(yᵢ − ŷᵢ)².',
        'Two ways to find β₀ and β₁: (a) Closed-form OLS formula for small datasets; (b) Gradient Descent taking downhill steps for millions of rows.',
      ],
    },
    formulas: [
      {
        id: 'slr-line',
        title: 'Simple Linear Regression Prediction & Residual',
        formula: 'ŷ = β₀ + β₁x   |   eᵢ = yᵢ − ŷᵢ   |   SSE = Σ(yᵢ − ŷᵢ)²',
        whyItExists: 'Turns a cloud of points into an interpretable baseline + rate-of-change rule, and scores every line using squared vertical gaps.',
        symbols: [
          { symbol: 'ŷ', meaning: 'Predicted output value' },
          { symbol: 'β₀', meaning: 'Intercept (baseline prediction when x = 0)' },
          { symbol: 'β₁', meaning: 'Slope (change in y per +1 unit of x)' },
          { symbol: 'eᵢ', meaning: 'Residual = actual yᵢ minus predicted ŷᵢ' },
        ],
        stepsDescription: [
          'Multiply input x by slope β₁.',
          'Add baseline intercept β₀ to obtain prediction ŷ.',
          'Compare against true y to get residual e = y − ŷ and squared error e².',
        ],
        params: [
          { key: 'b0', label: 'Intercept β₀', defaultValue: 40, min: 0, max: 60, step: 2 },
          { key: 'b1', label: 'Slope β₁', defaultValue: 6, min: 0, max: 15, step: 0.5 },
          { key: 'x', label: 'Hours Studied (x)', defaultValue: 5, min: 0, max: 12, step: 0.5 },
          { key: 'yActual', label: 'Actual Score (y)', defaultValue: 74, min: 0, max: 100, step: 1 },
        ],
        evaluate: (v) => {
          const yhat = v.b0 + v.b1 * v.x;
          const res = v.yActual - yhat;
          return {
            steps: [
              `ŷ = ${v.b0} + ${v.b1} × ${v.x} = ${yhat.toFixed(2)}`,
              `Residual e = y − ŷ = ${v.yActual} − ${yhat.toFixed(2)} = ${res.toFixed(2)}`,
              `Squared Error e² = ${(res * res).toFixed(2)}`,
            ],
            resultLabel: 'Predicted ŷ (Error²)',
            resultValue: `${yhat.toFixed(1)} (e²=${(res * res).toFixed(1)})`,
            interpretation:
              Math.abs(res) < 2
                ? 'Line hits very close to the actual score!'
                : res > 0
                ? 'Actual score is above the line (positive residual).'
                : 'Actual score is below the line (negative residual).',
          };
        },
      },
    ],
    algorithm: {
      id: 'slr-gd-algo',
      name: 'Ordinary Least Squares & Gradient Descent for Linear Regression',
      problemSolved: 'Finds optimal intercept β₀ and slope β₁ minimizing Sum of Squared Errors.',
      coreIntuition: 'Closed-form OLS jumps straight to the bottom of the bowl; Gradient Descent starts with a guess and nudges β₀, β₁ downhill step-by-step.',
      inputRequirements: ['Paired numerical points (xᵢ, yᵢ).'],
      steps: [
        'Initialize β₀ and β₁ (e.g., 0, 0).',
        'Compute predictions ŷᵢ = β₀ + β₁xᵢ and residuals (ŷᵢ − yᵢ).',
        'Compute gradients: ∂MSE/∂β₀ = (2/n)Σ(ŷᵢ − yᵢ), ∂MSE/∂β₁ = (2/n)Σ(ŷᵢ − yᵢ)xᵢ.',
        'Update β₀ ← β₀ − α·∂MSE/∂β₀ and β₁ ← β₁ − α·∂MSE/∂β₁.',
        'Repeat until MSE stops decreasing.',
      ],
      pseudocode: [
        'beta0, beta1 = 0, 0',
        'for step in range(epochs):',
        '  err = (beta0 + beta1 * x) - y',
        '  grad0 = (2/n) * sum(err)',
        '  grad1 = (2/n) * sum(err * x)',
        '  beta0 -= lr * grad0; beta1 -= lr * grad1',
      ],
      workedExample: [
        'PDF Example: Score = 40 + 6 × Hours → at 0 hrs: 40; at 5 hrs: 70.',
        'If a student studying 5 hrs scored 74, residual e = 74 − 70 = +4, squared error = 16.',
      ],
      timeComplexity: 'Closed-form OLS: O(n) for 1D; Gradient Descent: O(epochs × n)',
      spaceComplexity: 'O(n)',
      advantages: ['Simple, fast, completely interpretable coefficients'],
      limitations: ['Only captures straight-line relationships', 'Sensitive to extreme outliers'],
      commonMistakes: [
        'Summing raw residuals without squaring them (positives and negatives cancel out).',
        'Setting Gradient Descent learning rate too large, causing the loss to explode instead of converge.',
      ],
      memoryTrick: 'OLS = Square the Vertical Gaps so + and − never cancel out.',
    },
    questions: [
      {
        id: 'q2-1-1',
        topicId: '2.1-simple-linear-regression',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'Why does Ordinary Least Squares minimize Σ(yᵢ − ŷᵢ)² instead of Σ(yᵢ − ŷᵢ)?',
        options: [
          'Because squaring turns numbers into percentages',
          'Because without squaring, positive and negative residuals would cancel each other out',
          'Because computers cannot subtract negative numbers',
          'Because slope β₁ would always be 0',
        ],
        correctIndex: 1,
        explanationCorrect: 'Right! A terrible line with +100 and -100 errors sums to 0 unless you square (or take absolute values).',
        explanationWrong: 'Positive and negative residuals cancel out when summed directly, so OLS squares each residual.',
      },
      {
        id: 'q2-1-2',
        topicId: '2.1-simple-linear-regression',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'Using Score = 40 + 6 × (Hours Studied), what is the predicted score for 3 hours?',
        options: ['46', '52', '58', '70'],
        correctIndex: 2,
        explanationCorrect: '40 + 6 × 3 = 40 + 18 = 58.',
        explanationWrong: 'Plug x = 3 into 40 + 6x: 40 + 18 = 58.',
      },
      {
        id: 'q2-1-3',
        topicId: '2.1-simple-linear-regression',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If actual y = 75 and predicted ŷ = 70, what is the residual eᵢ and squared error?',
        options: ['e = −5, e² = −25', 'e = +5, e² = 25', 'e = 145, e² = 25', 'e = +5, e² = 10'],
        correctIndex: 1,
        explanationCorrect: 'Residual e = y − ŷ = 75 − 70 = +5, and e² = 25.',
        explanationWrong: 'Residual is yᵢ − ŷᵢ = 75 − 70 = 5, squared = 25.',
      },
      {
        id: 'q2-1-4',
        topicId: '2.1-simple-linear-regression',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'When is Gradient Descent preferred over the closed-form OLS formula?',
        options: [
          'When you have only 3 data points',
          'When scaling to millions of rows / massive feature matrices where matrix inversion is expensive',
          'When you want zero intercept',
          'Never—Gradient Descent is always worse',
        ],
        correctIndex: 1,
        explanationCorrect: 'Gradient Descent scales smoothly to millions of rows where (XᵀX)⁻¹ becomes slow.',
        explanationWrong: 'Closed-form is great for small data; Gradient Descent scales to massive datasets.',
      },
      {
        id: 'q2-1-5',
        topicId: '2.1-simple-linear-regression',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'What does β₀ represent in ŷ = β₀ + β₁x?',
        options: [
          'The average residual',
          'The predicted baseline value when x = 0',
          'The rate of change per unit x',
          'The correlation coefficient',
        ],
        correctIndex: 1,
        explanationCorrect: 'β₀ is the y-intercept—the predicted value when input x = 0.',
        explanationWrong: 'β₀ is the intercept (baseline at x=0); β₁ is the slope.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Simple Linear Regression fits ŷ = β₀ + β₁x by minimizing the Sum of Squared vertical residuals via OLS or Gradient Descent.',
      keyFormula: 'ŷ = β₀ + β₁x  |  SSE = Σ(yᵢ − ŷᵢ)²',
      algorithmFlow: ['Plot (x, y)', 'Guess or Solve (β₀, β₁)', 'Compute Residuals y − ŷ', 'Minimize SSE'],
      importantKeywords: ['Intercept β₀', 'Slope β₁', 'Residual', 'SSE', 'OLS', 'Gradient Descent'],
      commonConfusion: 'Confusing residual sign: residual is (actual − predicted), not (predicted − actual).',
      memoryTrick: 'β₀ = Base (at x=0), β₁ = Boost (per +1 in x).',
      quickRecallQuestion: 'Why does OLS have two solving methods (closed-form vs Gradient Descent)?',
      quickRecallAnswer: 'Closed-form solves small datasets directly; Gradient Descent steps downhill for massive datasets.',
    },
    teachBackChecklist: [
      'Define β₀ and β₁ in plain English using the Study Hours → Score example.',
      'Explain what a residual is and why OLS squares residuals.',
      'Contrast Closed-Form OLS vs Gradient Descent.',
    ],
  },

  {
    meta: metaOf('2.2-multiple-linear-regression'),
    concept: {
      analogyTitle: 'Turning a Line Into a Flat Plane With Multiple Clues',
      analogyText:
        'Real-world house prices do not depend on square footage alone—bedrooms, age, and distance to transit all matter. Multiple Linear Regression extends a 2D line into a flat 3D plane (or higher-dimensional hyperplane), giving each clue its own weight βⱼ.',
      realLifeExample:
        'House Price = β₀ + β₁(Area) + β₂(Bedrooms) − β₃(Age). Each weight tells you the impact of changing ONE feature while holding all other features constant!',
      simplePoints: [
        'Equation: ŷ = β₀ + β₁x₁ + β₂x₂ + ... + βₚxₚ.',
        'Holding other features constant: β₁ measures the price boost per extra sqft assuming bedrooms and age stay the same.',
        'Key Pitfall — Multicollinearity: If two features tell the exact same story (e.g., Area in sq. ft. AND Area in sq. meters), the model gets confused splitting credit between them, making weights wildly unstable!',
        'Fix for Multicollinearity: Drop redundant features or apply Regularization (Ridge/Lasso).',
      ],
    },
    formulas: [
      {
        id: 'mlr-eq',
        title: 'Multiple Linear Regression Equation',
        formula: 'ŷ = β₀ + β₁x₁ + β₂x₂ + ... + βₚxₚ',
        whyItExists: 'Combines multiple explanatory features into a single additive continuous prediction.',
        symbols: [
          { symbol: 'β₀', meaning: 'Baseline intercept' },
          { symbol: 'βⱼ', meaning: 'Effect of feature xⱼ holding all other features constant' },
          { symbol: 'p', meaning: 'Number of input features' },
        ],
        stepsDescription: [
          'Multiply each feature xⱼ by its learned weight βⱼ.',
          'Sum all weighted contributions and add baseline β₀.',
        ],
        params: [
          { key: 'area', label: 'Area (1000 sqft)', defaultValue: 1.8, min: 0.5, max: 5, step: 0.1 },
          { key: 'beds', label: 'Bedrooms', defaultValue: 3, min: 1, max: 6, step: 1 },
          { key: 'age', label: 'House Age (yrs)', defaultValue: 10, min: 0, max: 50, step: 2 },
        ],
        evaluate: (v) => {
          const price = 25 + 45 * v.area + 12 * v.beds - 0.8 * v.age;
          return {
            steps: [
              `Model: Price (₹ Lakhs) = 25 + 45(Area) + 12(Beds) − 0.8(Age)`,
              `= 25 + ${(45 * v.area).toFixed(1)} + ${12 * v.beds} − ${(0.8 * v.age).toFixed(1)}`,
            ],
            resultLabel: 'Predicted Price',
            resultValue: `₹${price.toFixed(1)} Lakhs`,
            interpretation: 'Notice Age has a negative weight (−0.8): older houses reduce the predicted price while Area and Beds increase it.',
          };
        },
      },
    ],
    algorithm: {
      id: 'mlr-normal-algo',
      name: 'Multiple Linear Regression via Normal Equation',
      problemSolved: 'Finds all weights [β₀, β₁, ..., βₚ] simultaneously from matrix X and target vector y.',
      coreIntuition: 'Stacks a column of 1s onto X for the intercept, then solves (XᵀX)w = Xᵀy.',
      inputRequirements: ['Matrix X (n × p) with non-redundant columns, target vector y (n × 1).'],
      steps: [
        'Prepend a bias column of 1s to feature matrix X.',
        'Compute XᵀX and Xᵀy.',
        'Check for multicollinearity (if XᵀX is near-singular, drop redundant features or add Ridge λI).',
        'Solve w = (XᵀX)⁻¹ Xᵀy.',
      ],
      pseudocode: [
        'X_b = concat(ones(n, 1), X)',
        'w = inverse(X_b.T @ X_b) @ X_b.T @ y',
      ],
      workedExample: [
        'With 1,500 sqft, 3 beds, 5 yrs old and w = [25, 45, 12, -0.8]: 25 + 45(1.5) + 12(3) - 0.8(5) = 124.5 Lakhs.',
      ],
      timeComplexity: 'O(p²n + p³) for Normal Equation',
      spaceComplexity: 'O(p² + np)',
      advantages: ['Handles multiple causes simultaneously', 'Direct interpretation of partial feature weights'],
      limitations: ['Suffers from unstable weights under Multicollinearity', 'Assumes linear additive effects'],
      commonMistakes: [
        'Including perfectly correlated duplicate features (sq. ft. and sq. meters), breaking (XᵀX)⁻¹.',
        'Forgetting to add the column of 1s for the intercept β₀.',
      ],
      memoryTrick: 'Multiple Regression = Flat Plane; Multicollinearity = Twin Clues Fighting Over Credit.',
    },
    questions: [
      {
        id: 'q2-2-1',
        topicId: '2.2-multiple-linear-regression',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'What does weight β₂ represent in ŷ = β₀ + β₁x₁ + β₂x₂?',
        options: [
          'The total house price',
          'The effect of feature x₂ while holding all other features constant',
          'The average value of x₂',
          'The squared error',
        ],
        correctIndex: 1,
        explanationCorrect: 'Each βⱼ isolates the effect of xⱼ assuming all other features remain fixed.',
        explanationWrong: 'In multiple regression, βⱼ measures the partial effect of xⱼ holding other variables constant.',
      },
      {
        id: 'q2-2-2',
        topicId: '2.2-multiple-linear-regression',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'Why does Multicollinearity (e.g., having both Area in sq.ft. and Area in sq.m.) harm Multiple Linear Regression?',
        options: [
          'The model gets confused about how to split credit between the redundant features, making weights unstable',
          'It turns regression into clustering',
          'It forces all predictions to 0',
          'It creates missing labels',
        ],
        correctIndex: 0,
        explanationCorrect: 'Spot on! Redundant features fight over credit, inflating/flipping weights wildly.',
        explanationWrong: 'Multicollinearity makes (XᵀX) nearly singular and weights unstable because two features carry the same signal.',
      },
      {
        id: 'q2-2-3',
        topicId: '2.2-multiple-linear-regression',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'How do you fix Multicollinearity according to ML.pdf?',
        options: [
          'Increase K in KNN',
          'Drop redundant features or use Regularization',
          'Remove the intercept β₀',
          'Use Cosine Distance',
        ],
        correctIndex: 1,
        explanationCorrect: 'Dropping redundant columns or adding Regularization stabilizes the weights.',
        explanationWrong: 'ML.pdf explicitly prescribes dropping redundant features or using Regularization.',
      },
      {
        id: 'q2-2-4',
        topicId: '2.2-multiple-linear-regression',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If ŷ = 20 + 50·Area + 10·Bedrooms − 1·Age, what is ŷ for Area=2, Bedrooms=3, Age=5?',
        options: ['145', '155', '125', '150'],
        correctIndex: 0,
        explanationCorrect: '20 + 50(2) + 10(3) − 1(5) = 20 + 100 + 30 − 5 = 145.',
        explanationWrong: 'Compute 20 + 100 + 30 − 5 = 145.',
      },
      {
        id: 'q2-2-5',
        topicId: '2.2-multiple-linear-regression',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'Geometrically, Multiple Linear Regression with 2 input features fits what shape in 3D space?',
        options: ['A single point', 'A flat plane', 'A jagged decision tree', 'A circle'],
        correctIndex: 1,
        explanationCorrect: '1 feature → line in 2D; 2 features → flat plane in 3D; p features → hyperplane.',
        explanationWrong: 'Two input features plus one output live in 3D, where linear regression fits a flat plane.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Multiple Linear Regression fits a hyperplane across multiple features, where each weight isolates one feature’s effect—unless Multicollinearity creates twin-feature confusion.',
      keyFormula: 'ŷ = β₀ + β₁x₁ + ... + βₚxₚ',
      algorithmFlow: ['Check Multicollinearity', 'Build Design Matrix X', 'Solve Weights via OLS / GD'],
      importantKeywords: ['Multiple Features', 'Hyperplane', 'Holding Constant', 'Multicollinearity'],
      commonConfusion: 'Interpreting weights blindly when two features are strongly correlated (multicollinear).',
      memoryTrick: 'Two identical rulers (sq.ft & sq.m) confuse the model → drop one or regularize!',
      quickRecallQuestion: 'What geometric shape does Multiple Linear Regression fit in 3D and higher dimensions?',
      quickRecallAnswer: 'A flat plane in 3D, and a hyperplane in higher dimensions.',
    },
    teachBackChecklist: [
      'Explain how Multiple Regression extends Simple Regression geometrically.',
      'Explain what "holding all other features constant" means for βⱼ.',
      'Define Multicollinearity with an example and state two ways to fix it.',
    ],
  },

  {
    meta: metaOf('2.3-polynomial-regression'),
    concept: {
      analogyTitle: 'Bending a Line Without Leaving Linear Regression',
      analogyText:
        'A thrown ball arcs through the air; bacteria multiply in curves. A straight ruler will badly miss curved data! Polynomial Regression manufactures curved columns like x², x³, ... and feeds them to standard Multiple Linear Regression. Think of it like buying curved building blocks and assembling them with a linear recipe!',
      realLifeExample:
        'Fitting a degree-2 parabola to projectile height vs time captures the arc cleanly, whereas forcing a degree-15 curve through 20 noisy dots zig-zags wildly through every random bump (overfitting!).',
      simplePoints: [
        'Equation: ŷ = β₀ + β₁x + β₂x² + β₃x³ + ... + β_d x^d.',
        'Crucial Insight: Polynomial Regression is STILL a linear model! Because it is linear in the unknown weights (β₀, β₁, β₂...).',
        'High degree warning: Degree 15 on 20 points hits training dots almost perfectly (tiny training error) but oscillates wildly between points (severe overfitting!).',
      ],
    },
    formulas: [
      {
        id: 'poly-eq',
        title: 'Polynomial Regression Equation (Degree d)',
        formula: 'ŷ = β₀ + β₁x + β₂x² + ... + β_d x^d',
        whyItExists: 'Captures nonlinear curved patterns in x while keeping optimization identical to linear regression in the weights β.',
        symbols: [
          { symbol: 'd', meaning: 'Polynomial degree (controls flexibility/complexity)' },
          { symbol: 'x², x³, ...', meaning: 'Engineered polynomial features from original x' },
          { symbol: 'βⱼ', meaning: 'Linear weights learned by OLS' },
        ],
        stepsDescription: [
          'Generate power features x¹, x², ..., x^d.',
          'Multiply each power by its weight βⱼ and sum with β₀.',
        ],
        params: [
          { key: 'x', label: 'Input x', defaultValue: 2, min: -4, max: 4, step: 0.5 },
          { key: 'b0', label: 'β₀', defaultValue: 1, min: -5, max: 5, step: 0.5 },
          { key: 'b1', label: 'β₁ (linear)', defaultValue: 0, min: -5, max: 5, step: 0.5 },
          { key: 'b2', label: 'β₂ (quadratic)', defaultValue: 1.5, min: -3, max: 3, step: 0.25 },
        ],
        evaluate: (v) => {
          const yhat = v.b0 + v.b1 * v.x + v.b2 * v.x * v.x;
          return {
            steps: [
              `Features created from x = ${v.x}: [1, x=${v.x}, x²=${(v.x ** 2).toFixed(2)}]`,
              `ŷ = ${v.b0} + (${v.b1})(${v.x}) + (${v.b2})(${(v.x ** 2).toFixed(2)}) = ${yhat.toFixed(2)}`,
            ],
            resultLabel: 'Curved Prediction ŷ',
            resultValue: yhat.toFixed(2),
            interpretation:
              v.b2 === 0
                ? 'With β₂ = 0, this collapses back to a straight line!'
                : 'Non-zero β₂ bends the prediction into a smooth parabola.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q2-3-1',
        topicId: '2.3-polynomial-regression',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'Why is Polynomial Regression STILL considered a "linear model"?',
        options: [
          'Because its graph is always a straight line',
          'Because it is linear in the unknown weights (β₀, β₁, β₂...) even though the curve in x bends',
          'Because it only works with degree 1',
          'Because it ignores x²',
        ],
        correctIndex: 1,
        explanationCorrect: 'Exactly! Linearity in ML refers to the unknown parameters β, not the shape of x.',
        explanationWrong: 'Polynomial Regression is linear in its weights β, so standard Multiple Linear Regression solves it.',
      },
      {
        id: 'q2-3-2',
        topicId: '2.3-polynomial-regression',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'What happens when you fit a degree-15 polynomial to just 20 noisy data points?',
        options: [
          'Underfitting (straight line)',
          'Classic Overfitting: the curve wiggles wildly to hit nearly every dot and fails on new data',
          'Bias increases dramatically',
          'All weights become zero',
        ],
        correctIndex: 1,
        explanationCorrect: 'High degree on few points chases random noise—classic overfitting!',
        explanationWrong: 'Degree 15 on 20 points creates extreme wiggles to memorize every dot (overfitting).',
      },
      {
        id: 'q2-3-3',
        topicId: '2.3-polynomial-regression',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'For ŷ = 2 + 3x − x², what is ŷ when x = 4?',
        options: ['-2', '2', '30', '-6'],
        correctIndex: 0,
        explanationCorrect: '2 + 3(4) − 4² = 2 + 12 − 16 = −2.',
        explanationWrong: 'Substitute x = 4: 2 + 12 − 16 = −2.',
      },
      {
        id: 'q2-3-4',
        topicId: '2.3-polynomial-regression',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'How do you convert a 1-feature dataset [x] for Degree-3 Polynomial Regression?',
        options: [
          'Drop x completely',
          'Create new feature columns [x, x², x³] and pass them to Multiple Linear Regression',
          'Divide x by 3',
          'Apply Apriori pruning',
        ],
        correctIndex: 1,
        explanationCorrect: 'You engineer [x, x², x³] columns and feed them to standard Multiple Linear Regression.',
        explanationWrong: 'Polynomial Regression simply adds powers of x as new columns.',
      },
      {
        id: 'q2-3-5',
        topicId: '2.3-polynomial-regression',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'Why does training error keep dropping as polynomial degree rises from 1 to 15?',
        options: [
          'Because the dataset shrinks',
          'Because higher degrees give the curve more bends to memorize training points—including noise',
          'Because OLS stops working',
          'Because test error also always drops to 0',
        ],
        correctIndex: 1,
        explanationCorrect: 'More degrees of freedom let the curve snake through every training dot, driving training error down even while test error explodes!',
        explanationWrong: 'Higher complexity always reduces training error, even when it is memorizing noise.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Polynomial Regression bends predictions to fit curved data by adding powers of x as features—remaining linear in weights β, yet risking wild overfitting if degree d is too high.',
      keyFormula: 'ŷ = β₀ + β₁x + β₂x² + ... + β_d x^d',
      algorithmFlow: ['Pick Degree d', 'Create [x, x², ..., x^d]', 'Fit Multiple Linear Regression', 'Check Validation Error'],
      importantKeywords: ['Polynomial Features', 'Degree d', 'Linear in Weights', 'Overfitting'],
      commonConfusion: 'Thinking Polynomial Regression is a non-linear optimization problem—it is linear in β!',
      memoryTrick: 'Curve in X, Linear in β — watch degree d so it doesn’t wiggle wild!',
      quickRecallQuestion: 'Why is degree 15 on 20 points dangerous?',
      quickRecallAnswer: 'It overfits by wiggling wildly to hit every noisy training point.',
    },
    teachBackChecklist: [
      'Explain why a straight line fails on curved relationships.',
      'Explain why Polynomial Regression is still a linear model.',
      'Describe what happens as degree increases from 1 to 15.',
    ],
  },

  {
    meta: metaOf('2.4-bias-variance'),
    concept: {
      analogyTitle: 'Exam Cramming & The Dartboard Analogy',
      analogyText:
        'Exam Analogy: Underfitting (High Bias) is a student who barely studies and uses one oversimplified rule—failing both practice and real exams. Overfitting (High Variance) is a student who memorizes exact practice answers—100% on practice, bombing the real exam! Dartboard Analogy: High Bias = darts cluster tightly together, far from the bullseye. High Variance = darts scatter wildly all over the board.',
      realLifeExample:
        'Fitting a straight line to curved housing trends (Underfitting / High Bias) vs fitting a degree-15 curve to 20 noisy points (Overfitting / High Variance).',
      simplePoints: [
        'Total Error = Bias² + Variance + Irreducible Noise.',
        'Bias = Error from wrong/overly simplistic assumptions (e.g., assuming curved data is straight).',
        'Variance = Sensitivity to tiny fluctuations in the training set.',
        'As complexity rises: Bias drops, Variance rises. The Sweet Spot minimizes total test error!',
      ],
    },
    formulas: [
      {
        id: 'bias-var-decomp',
        title: 'Bias-Variance Error Decomposition',
        formula: 'Total Error = Bias² + Variance + Irreducible Noise',
        whyItExists: 'Explains why neither ultra-simple models nor ultra-complex models generalize best—you must balance both sources of error.',
        symbols: [
          { symbol: 'Bias²', meaning: 'Squared error from overly simple assumptions' },
          { symbol: 'Variance', meaning: 'Error from hyper-sensitivity to training noise' },
          { symbol: 'Noise', meaning: 'Unavoidable randomness in real-world data' },
        ],
        stepsDescription: [
          'Square the model’s systematic miss (Bias²).',
          'Add how much predictions jump across different training samples (Variance).',
          'Add irreducible noise floor.',
        ],
        params: [
          { key: 'complexity', label: 'Model Complexity (1=Simple, 10=Complex)', defaultValue: 5, min: 1, max: 10, step: 1 },
          { key: 'noise', label: 'Irreducible Noise', defaultValue: 2, min: 0, max: 5, step: 0.5 },
        ],
        evaluate: (v) => {
          const biasSq = (11 - v.complexity) ** 2 * 0.25;
          const variance = (v.complexity ** 2) * 0.22;
          const total = biasSq + variance + v.noise;
          return {
            steps: [
              `At Complexity = ${v.complexity}:`,
              `Bias² ≈ ${biasSq.toFixed(2)}, Variance ≈ ${variance.toFixed(2)}, Noise = ${v.noise.toFixed(2)}`,
              `Total Test Error = ${biasSq.toFixed(2)} + ${variance.toFixed(2)} + ${v.noise.toFixed(2)} = ${total.toFixed(2)}`,
            ],
            resultLabel: 'Total Test Error',
            resultValue: total.toFixed(2),
            interpretation:
              v.complexity <= 3
                ? 'High Bias (Underfitting): model is too rigid.'
                : v.complexity >= 8
                ? 'High Variance (Overfitting): model is chasing noise.'
                : 'Sweet Spot! Bias and Variance are balanced near minimum total error.',
          };
        },
        isExtraKnowledge: true,
      },
    ],
    questions: [
      {
        id: 'q2-4-1',
        topicId: '2.4-bias-variance',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'In the Dartboard Analogy, what does High Bias look like?',
        options: [
          'Darts hit the bullseye every time',
          'Darts cluster tightly together, but far away from the bullseye',
          'Darts scatter randomly everywhere around the bullseye',
          'Only one dart hits the board',
        ],
        correctIndex: 1,
        explanationCorrect: 'High Bias = consistent but consistently wrong (tightly clustered away from bullseye).',
        explanationWrong: 'High Bias means overly simplistic assumptions: tight cluster, off target.',
      },
      {
        id: 'q2-4-2',
        topicId: '2.4-bias-variance',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'A model gets 99% accuracy on Training Data and 52% accuracy on Test Data. What is happening?',
        options: ['Underfitting (High Bias)', 'Overfitting (High Variance)', 'Good Fit', 'Zero Irreducible Noise'],
        correctIndex: 1,
        explanationCorrect: 'Huge gap between tiny training error and huge test error is textbook Overfitting (High Variance)!',
        explanationWrong: 'Memorizing practice exams (99% train) and bombing real exams (52% test) is Overfitting.',
      },
      {
        id: 'q2-4-3',
        topicId: '2.4-bias-variance',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'Why does Test Error form a U-shape as Model Complexity increases?',
        options: [
          'Because initially Bias drops faster than Variance grows, but past the sweet spot Variance explodes and drives Test Error back up',
          'Because training error increases',
          'Because Irreducible Noise doubles',
          'Because Python rounds numbers',
        ],
        correctIndex: 0,
        explanationCorrect: 'Spot on! Total Error = Bias² + Variance + Noise creates the classic U-shaped test error curve.',
        explanationWrong: 'As complexity grows, Bias falls while Variance rises; their sum hits a U-shaped minimum at the sweet spot.',
      },
      {
        id: 'q2-4-4',
        topicId: '2.4-bias-variance',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If Bias = 3, Variance = 4, and Irreducible Noise = 2, what is Total Error?',
        options: ['9', '15', '11', '29'],
        correctIndex: 1,
        explanationCorrect: 'Remember Bias is SQUARED: 3² + 4 + 2 = 9 + 4 + 2 = 15!',
        explanationWrong: 'Use Bias² + Variance + Noise = 3² + 4 + 2 = 15.',
      },
      {
        id: 'q2-4-5',
        topicId: '2.4-bias-variance',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'Which scenario causes Underfitting (High Bias)?',
        options: [
          'A degree-15 polynomial on 20 points',
          'A very deep unpruned decision tree',
          'Fitting a straight line to strongly curved data',
          'K=1 in KNN',
        ],
        correctIndex: 2,
        explanationCorrect: 'A straight line on curved data is too simple to capture the real pattern → High Bias / Underfitting.',
        explanationWrong: 'Underfitting happens when the model is too simple (like a straight line on curved data).',
      },
    ],
    memory: {
      oneSentenceSummary: 'The Bias-Variance Trade-off balances underfitting (systematic error from simplicity) against overfitting (sensitivity to noise) to minimize total test error.',
      keyFormula: 'Total Error = Bias² + Variance + Irreducible Noise',
      algorithmFlow: ['Check Train vs Test Error', 'Both High → Underfit (Increase Complexity)', 'Train Low & Test High → Overfit (Simplify / Regularize)'],
      importantKeywords: ['Bias', 'Variance', 'Underfitting', 'Overfitting', 'Sweet Spot', 'Irreducible Noise'],
      commonConfusion: 'Forgetting to square Bias in Bias² + Variance + Noise, or thinking low training error proves a good model.',
      memoryTrick: 'Bias = Blindfold (misses bullseye consistently); Variance = Shaky Hand (scatters with small changes).',
      quickRecallQuestion: 'In the exam analogy, what does a student who memorizes exact practice answers without understanding represent?',
      quickRecallAnswer: 'Overfitting (High Variance): 100% on practice (train), fails unseen real exam (test).',
    },
    teachBackChecklist: [
      'Explain Underfitting vs Overfitting using the Exam Preparation analogy.',
      'Explain Bias vs Variance using the Dartboard analogy.',
      'Write Total Error = Bias² + Variance + Irreducible Noise and explain the U-shaped test error curve.',
    ],
  },

  {
    meta: metaOf('2.5-regularization'),
    concept: {
      analogyTitle: 'A Complexity Tax on Huge Model Weights',
      analogyText:
        'Overfitting happens when a model gives giant, extreme weights (βⱼ) to features just to chase tiny quirks in the training data. Regularization adds a "complexity tax" to the scoreboard: you are only allowed to keep a huge weight if it genuinely earns its keep by slashing error!',
      realLifeExample:
        'Predicting house price from 50 columns where 45 are useless noise: Ridge (L2) shrinks all noisy weights smoothly near zero; Lasso (L1) slams useless weights to EXACT zero, acting as automatic feature selection!',
      simplePoints: [
        'Total Loss = Original Error (MSE) + λ × Penalty(weights).',
        'λ = 0 means no tax (ordinary regression); huge λ shrinks weights toward 0 (risking underfitting).',
        'Ridge (L2): Penalty = λ × Σ βⱼ². Shrinks weights smoothly toward 0 (never exact 0); great when many features help slightly or are correlated.',
        'Lasso (L1): Penalty = λ × Σ |βⱼ|. Forces weak weights to EXACT 0 → automatic feature selection!',
        'Elastic Net: Combines L1 + L2 for Lasso’s sparsity plus Ridge’s stability with correlated features.',
      ],
    },
    formulas: [
      {
        id: 'reg-loss',
        title: 'Regularized Total Loss (L2 Ridge vs L1 Lasso)',
        formula: 'Ridge: MSE + λΣβⱼ²   |   Lasso: MSE + λΣ|βⱼ|',
        whyItExists: 'Prevents overfitting by penalizing overly large weights βⱼ according to tax rate λ.',
        symbols: [
          { symbol: 'λ', meaning: 'Regularization strength (complexity tax rate)' },
          { symbol: 'Σβⱼ²', meaning: 'L2 penalty (sum of squared weights)' },
          { symbol: 'Σ|βⱼ|', meaning: 'L1 penalty (sum of absolute weights)' },
        ],
        stepsDescription: [
          'Compute the original data error (MSE).',
          'Compute weight penalty (squared sum for L2, absolute sum for L1).',
          'Multiply penalty by λ and add to MSE.',
        ],
        params: [
          { key: 'mse', label: 'Original MSE', defaultValue: 4, min: 0, max: 20, step: 0.5 },
          { key: 'lambda', label: 'Penalty λ', defaultValue: 1, min: 0, max: 5, step: 0.25 },
          { key: 'b1', label: 'Weight β₁', defaultValue: 3, min: -5, max: 5, step: 0.5 },
          { key: 'b2', label: 'Weight β₂', defaultValue: 0.5, min: -5, max: 5, step: 0.5 },
        ],
        evaluate: (v) => {
          const l2 = v.mse + v.lambda * (v.b1 ** 2 + v.b2 ** 2);
          const l1 = v.mse + v.lambda * (Math.abs(v.b1) + Math.abs(v.b2));
          return {
            steps: [
              `L2 Penalty = ${v.lambda} × (${v.b1}² + ${v.b2}²) = ${(v.lambda * (v.b1 ** 2 + v.b2 ** 2)).toFixed(2)}`,
              `L1 Penalty = ${v.lambda} × (|${v.b1}| + |${v.b2}|) = ${(v.lambda * (Math.abs(v.b1) + Math.abs(v.b2))).toFixed(2)}`,
            ],
            resultLabel: 'Ridge vs Lasso Loss',
            resultValue: `L2: ${l2.toFixed(2)} | L1: ${l1.toFixed(2)}`,
            interpretation:
              v.lambda === 0
                ? 'λ = 0 → Ordinary regression (no complexity tax).'
                : 'Notice how L2 punishes big weights quadratically (3² = 9), while L1 charges a flat linear rate per unit.',
          };
        },
      },
    ],
    algorithm: {
      id: 'lasso-ridge-algo',
      name: 'Regularized Weight Optimization (Ridge & Lasso)',
      problemSolved: 'Controls overfitting and multicollinearity by shrinking model weights.',
      coreIntuition: 'Ridge dampens all correlated weights smoothly; Lasso coordinate descent soft-thresholds weak weights straight to zero.',
      inputRequirements: ['Standardized features X (essential so penalty treats features fairly!), target y, and λ ≥ 0.'],
      steps: [
        'Standardize all input features so weight sizes are comparable.',
        'Choose λ (via Validation Set) and penalty type (L2, L1, or Elastic Net).',
        'For Ridge: solve closed-form (XᵀX + nλI)⁻¹Xᵀy.',
        'For Lasso: update each weight βⱼ via soft-thresholding—if |correlation| ≤ λ, set βⱼ = 0!',
      ],
      pseudocode: [
        'X = standardize(X)',
        'if mode == "ridge": w = inv(X.T@X + n*lam*I) @ X.T @ y',
        'if mode == "lasso":',
        '  for j in features: w[j] = soft_threshold(corr_j, lam)',
      ],
      workedExample: [
        'With 2 useful features and 2 noise features, increasing λ to 0.5 causes Lasso to set the 2 noise weights to 0.00 while Ridge keeps small non-zero values.',
      ],
      timeComplexity: 'Ridge: O(p²n + p³); Lasso Coordinate Descent: O(iters × n × p)',
      spaceComplexity: 'O(np)',
      advantages: ['Tames overfitting & multicollinearity', 'Lasso automatically removes irrelevant features'],
      limitations: ['Must standardize features first', 'Too large λ causes underfitting'],
      commonMistakes: [
        'Forgetting to standardize features before applying Ridge or Lasso.',
        'Penalizing the intercept β₀ (only feature weights β₁...βₚ are penalized!).',
      ],
      memoryTrick: 'L1 = Lasso = Zeroes out (diamond corners); L2 = Ridge = Rounds down smoothly (circle).',
    },
    questions: [
      {
        id: 'q2-5-1',
        topicId: '2.5-regularization',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'Which regularization method drives weak feature weights to EXACT zero, performing automatic feature selection?',
        options: ['Ridge Regression (L2)', 'Lasso Regression (L1)', 'Ordinary Least Squares', 'Linear Discriminant Analysis'],
        correctIndex: 1,
        explanationCorrect: 'Lasso (L1) forces unimportant weights to exact zero, creating sparse models.',
        explanationWrong: 'Ridge (L2) shrinks weights close to zero but rarely exact zero; Lasso (L1) forces exact zeros.',
      },
      {
        id: 'q2-5-2',
        topicId: '2.5-regularization',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'What happens if you set regularization strength λ = 0?',
        options: [
          'All weights become zero',
          'No complexity penalty is applied—it becomes ordinary regression',
          'Severe underfitting occurs',
          'L1 turns into L2',
        ],
        correctIndex: 1,
        explanationCorrect: 'With λ = 0, the penalty term vanishes completely, leaving ordinary regression.',
        explanationWrong: 'λ = 0 removes the penalty tax entirely.',
      },
      {
        id: 'q2-5-3',
        topicId: '2.5-regularization',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'Why is Elastic Net often chosen when features are strongly correlated AND some features are useless?',
        options: [
          'It combines L1 (Lasso feature selection) and L2 (Ridge stability with correlated features)',
          'It ignores λ',
          'It eliminates the need for training data',
          'It uses Gini impurity',
        ],
        correctIndex: 0,
        explanationCorrect: 'Elastic Net blends both penalties to get sparsity plus group stability!',
        explanationWrong: 'Elastic Net combines L1 and L2 penalties.',
      },
      {
        id: 'q2-5-4',
        topicId: '2.5-regularization',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If MSE = 5, λ = 2, and weights are β = [2, −1], what is the Total Loss under Ridge (L2)?',
        options: ['11', '15', '9', '7'],
        correctIndex: 1,
        explanationCorrect: 'MSE + λ(2² + (−1)²) = 5 + 2 × (4 + 1) = 5 + 10 = 15.',
        explanationWrong: 'Square the weights: 2² + (−1)² = 5, multiply by λ=2 → 10, plus MSE 5 = 15.',
      },
      {
        id: 'q2-5-5',
        topicId: '2.5-regularization',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'What risk arises if λ is set WAY too large?',
        options: [
          'Overfitting',
          'Underfitting (weights shrink nearly to zero, making the model overly simple)',
          'Higher variance',
          'Zero bias',
        ],
        correctIndex: 1,
        explanationCorrect: 'A huge complexity tax crushes weights toward 0 so the model cannot capture real patterns (underfitting).',
        explanationWrong: 'Very large λ shrinks weights toward zero and causes underfitting.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Regularization adds a complexity tax λ to the loss so models only keep large weights when justified—with Ridge shrinking smoothly and Lasso zeroing out useless features.',
      keyFormula: 'Total Loss = MSE + λ × Penalty  |  L2: Σβⱼ²  |  L1: Σ|βⱼ|',
      algorithmFlow: ['Standardize Features', 'Pick λ via Validation', 'Minimize Error + λ·Penalty'],
      importantKeywords: ['Complexity Tax', 'Lambda λ', 'Ridge (L2)', 'Lasso (L1)', 'Elastic Net', 'Feature Selection'],
      commonConfusion: 'Thinking Ridge sets weights to exact 0—only Lasso (L1) reliably drives weights to exact 0.',
      memoryTrick: 'L1 = Lasso = Leaves only important features; L2 = Ridge = Reduces all smoothly.',
      quickRecallQuestion: 'When is Ridge preferred over Lasso?',
      quickRecallAnswer: 'When most features contribute small useful amounts or when features are correlated.',
    },
    teachBackChecklist: [
      'Explain why regularization is called a "complexity tax" and what λ = 0 vs huge λ does.',
      'Compare Ridge (L2) vs Lasso (L1) on penalty term, effect on weights, and feature selection.',
      'Explain what Elastic Net adds.',
    ],
  },

  {
    meta: metaOf('2.6-regression-metrics'),
    concept: {
      analogyTitle: 'Grading a House-Price Forecaster Fairly',
      analogyText:
        'Suppose a realtor predicts house prices. Should one massive ₹50 Lakh blunder hurt their grade way more than five tiny ₹10 Lakh misses? MAE treats every rupee of miss equally; MSE and RMSE square errors so big blunders get heavily punished; and R² acts like a 0–100% percentage grade showing how much better the model is than just guessing the average!',
      realLifeExample:
        'If outliers are data noise you don’t want dominating your report card, use MAE. If huge mistakes (like underestimating flood damage) are catastrophic, use RMSE. When comparing a 2-feature vs 8-feature model, always check Adjusted R²!',
      simplePoints: [
        'MAE = (1/n) Σ |yᵢ − ŷᵢ| → original units, robust to outliers.',
        'MSE = (1/n) Σ (yᵢ − ŷᵢ)² → squared units, heavily punishes large errors.',
        'RMSE = √MSE → back in original units, popular and sensitive to outliers.',
        'R² = 1 − (SS_res / SS_tot) → fraction of variance explained (0.85 = 85%), BUT always rises when you add useless features!',
        'Adjusted R² = 1 − [(1 − R²)(n − 1) / (n − p − 1)] → penalizes extra features (p) and drops if a new feature doesn’t genuinely help.',
      ],
    },
    formulas: [
      {
        id: 'reg-metrics-formula',
        title: 'Adjusted R² Formula',
        formula: 'Adjusted R² = 1 − [(1 − R²)(n − 1) / (n − p − 1)]',
        whyItExists: 'Plain R² artificially increases whenever you add random useless columns; Adjusted R² penalizes p so only genuinely helpful features boost the score.',
        symbols: [
          { symbol: 'R²', meaning: 'Coefficient of Determination (1 − SS_res / SS_tot)' },
          { symbol: 'n', meaning: 'Number of samples' },
          { symbol: 'p', meaning: 'Number of input features' },
        ],
        stepsDescription: [
          'Take unexplained variance fraction (1 − R²).',
          'Multiply by degrees-of-freedom ratio (n − 1) / (n − p − 1).',
          'Subtract from 1.',
        ],
        params: [
          { key: 'r2', label: 'Plain R²', defaultValue: 0.85, min: 0.1, max: 0.99, step: 0.01 },
          { key: 'n', label: 'Samples (n)', defaultValue: 50, min: 10, max: 200, step: 5 },
          { key: 'p', label: 'Features (p)', defaultValue: 3, min: 1, max: 20, step: 1 },
        ],
        evaluate: (v) => {
          const adj = 1 - ((1 - v.r2) * (v.n - 1)) / Math.max(1, v.n - v.p - 1);
          return {
            steps: [
              `Unexplained fraction = 1 − ${v.r2.toFixed(2)} = ${(1 - v.r2).toFixed(2)}`,
              `Penalty factor = (${v.n} − 1) / (${v.n} − ${v.p} − 1) = ${((v.n - 1) / Math.max(1, v.n - v.p - 1)).toFixed(3)}`,
              `Adjusted R² = ${adj.toFixed(4)}`,
            ],
            resultLabel: 'Adjusted R²',
            resultValue: adj.toFixed(4),
            interpretation: `Notice Adjusted R² (${adj.toFixed(3)}) is strictly lower than R² (${v.r2.toFixed(2)}) because it charges a complexity penalty for ${v.p} features.`,
          };
        },
      },
    ],
    questions: [
      {
        id: 'q2-6-1',
        topicId: '2.6-regression-metrics',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'Which metric is MOST robust to outliers and stays in the original units?',
        options: ['MSE', 'RMSE', 'MAE (Mean Absolute Error)', 'R²'],
        correctIndex: 2,
        explanationCorrect: 'MAE takes absolute values without squaring, so outliers do not blow it up quadratically.',
        explanationWrong: 'MSE and RMSE square errors, making them sensitive to outliers; MAE is robust.',
      },
      {
        id: 'q2-6-2',
        topicId: '2.6-regression-metrics',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'Why should you check Adjusted R² instead of plain R² when comparing a 3-feature model against a 15-feature model?',
        options: [
          'Plain R² ALWAYS rises (or stays same) when you add useless features, whereas Adjusted R² drops if a feature does not genuinely help',
          'Adjusted R² is measured in dollars',
          'Plain R² cannot exceed 0.5',
          'Adjusted R² ignores sample size n',
        ],
        correctIndex: 0,
        explanationCorrect: 'Exact! Plain R² rewards adding garbage columns; Adjusted R² penalizes unnecessary p.',
        explanationWrong: 'Plain R² never decreases when adding features; Adjusted R² penalizes extra features p.',
      },
      {
        id: 'q2-6-3',
        topicId: '2.6-regression-metrics',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If predictions miss actual values by [2, −4, 0], what are MAE and MSE?',
        options: ['MAE = 2, MSE = 6.67', 'MAE = 2, MSE = 20', 'MAE = −0.67, MSE = 6.67', 'MAE = 6, MSE = 20'],
        correctIndex: 0,
        explanationCorrect: 'MAE = (|2|+|−4|+|0|)/3 = 6/3 = 2. MSE = (4+16+0)/3 = 20/3 ≈ 6.67.',
        explanationWrong: 'MAE averages |errors|: (2+4+0)/3 = 2; MSE averages squared errors: (4+16+0)/3 = 6.67.',
      },
      {
        id: 'q2-6-4',
        topicId: '2.6-regression-metrics',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If MSE = 25 (in ₹²), what is RMSE?',
        options: ['625', '5 (in ₹)', '12.5', '25'],
        correctIndex: 1,
        explanationCorrect: 'RMSE = √MSE = √25 = 5, restoring the original units!',
        explanationWrong: 'RMSE is the square root of MSE: √25 = 5.',
      },
      {
        id: 'q2-6-5',
        topicId: '2.6-regression-metrics',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'What does R² = 0.85 mean in plain English?',
        options: [
          '85% of predictions are exact',
          'The model explains 85% of the variance in the target variable',
          'The average error is 0.85',
          '85% of rows are outliers',
        ],
        correctIndex: 1,
        explanationCorrect: 'R² measures the fraction of total target variance explained by the model.',
        explanationWrong: 'R² = 0.85 means the model explains 85% of the variance in y.',
      },
    ],
    memory: {
      oneSentenceSummary: 'MAE grades average misses robustly, MSE/RMSE heavily penalize large errors, R² measures variance explained, and Adjusted R² guards against useless extra features.',
      keyFormula: 'MAE=(1/n)Σ|e| | RMSE=√((1/n)Σe²) | R²=1−SS_res/SS_tot | Adj R²=1−[(1−R²)(n−1)/(n−p−1)]',
      algorithmFlow: ['Compute Errors e = y − ŷ', 'Check Outlier Priority (MAE vs RMSE)', 'Compare Models via Adjusted R²'],
      importantKeywords: ['MAE', 'MSE', 'RMSE', 'R²', 'Adjusted R²', 'Outlier Sensitivity'],
      commonConfusion: 'Reading MSE in original units (MSE is in SQUARED units—take √MSE for RMSE!).',
      memoryTrick: 'MAE = Mild on outliers; RMSE = Rough on big blunders; Adj R² = Anti-junk-feature R².',
      quickRecallQuestion: 'When is MAE preferred over RMSE?',
      quickRecallAnswer: 'When outliers should not dominate your evaluation.',
    },
    teachBackChecklist: [
      'Compare MAE, MSE, and RMSE in terms of units and outlier sensitivity.',
      'Explain what R² = 0.85 means.',
      'Explain why Adjusted R² is needed instead of plain R² when adding features.',
    ],
  },

  {
    meta: metaOf('2.7-lda'),
    concept: {
      analogyTitle: 'Squashing Two Crowds Onto One Line Without Mixing Them',
      analogyText:
        'Imagine Healthy and Diseased patients plotted on a 2D chart, and you want to project them onto a single 1D line. If you pick a bad angle, the two groups overlap into one messy blur. LDA finds the magic viewing angle that does TWO things at once: (1) pushes the class centers as far apart as possible, AND (2) squeezes each class tightly together!',
      realLifeExample:
        'Unlike PCA (which ignores class labels and only seeks widest spread), LDA uses class labels! For C classes, LDA projects data down to at most C − 1 dimensions (so 2 classes → 1 line; 3 classes → at most 2D).',
      simplePoints: [
        'Two simultaneous goals: Maximize Between-Class Variance (distance between means) AND Minimize Within-Class Variance (scatter inside each class).',
        'Fisher’s Ratio: J(w) = (Between-Class Variance) / (Within-Class Variance) — LDA picks direction w that maximizes J(w)!',
        'Dual Role 1: Supervised Dimensionality Reducer (max C − 1 dimensions).',
        'Dual Role 2: Linear Classifier (assumes Gaussian classes with shared covariance matrix + Bayes’ Theorem for straight decision boundaries).',
      ],
    },
    formulas: [
      {
        id: 'fisher-ratio',
        title: "Fisher's Ratio J(w)",
        formula: 'J(w) = (Between-Class Variance) / (Within-Class Variance)',
        whyItExists: 'Scores any projection direction w by how cleanly separated the projected class centers are relative to how spread out each class is.',
        symbols: [
          { symbol: 'w', meaning: 'Projection direction vector' },
          { symbol: 'Between-Class Var', meaning: 'Squared gap between projected class means (μ₁ − μ₀)²' },
          { symbol: 'Within-Class Var', meaning: 'Sum of internal scatter inside each projected class' },
        ],
        stepsDescription: [
          'Measure the squared distance between the two projected class centers.',
          'Divide by the sum of internal variances inside the two classes.',
          'Higher J(w) means cleaner class separation!',
        ],
        params: [
          { key: 'meanGap', label: 'Gap Between Means |μ₁ − μ₀|', defaultValue: 6, min: 0.5, max: 12, step: 0.5 },
          { key: 'withinVar', label: 'Within-Class Scatter', defaultValue: 3, min: 0.5, max: 15, step: 0.5 },
        ],
        evaluate: (v) => {
          const between = v.meanGap ** 2;
          const j = between / v.withinVar;
          return {
            steps: [
              `Between-Class Variance = (${v.meanGap})² = ${between.toFixed(2)}`,
              `Within-Class Variance = ${v.withinVar.toFixed(2)}`,
              `Fisher's Ratio J(w) = ${between.toFixed(2)} / ${v.withinVar.toFixed(2)} = ${j.toFixed(2)}`,
            ],
            resultLabel: "Fisher's Ratio J(w)",
            resultValue: j.toFixed(2),
            interpretation:
              j > 8
                ? 'High Fisher’s Ratio → Excellent separation along this projection line!'
                : 'Low Fisher’s Ratio → Classes overlap along this direction.',
          };
        },
      },
    ],
    algorithm: {
      id: 'lda-algo',
      name: 'Fisher Linear Discriminant Analysis (2-Class)',
      problemSolved: 'Finds the optimal 1D projection axis separating labeled classes and enables linear classification.',
      coreIntuition: 'Compute each class’s center and internal scatter matrix S_W, then solve w ∝ S_W⁻¹(μ₁ − μ₀).',
      inputRequirements: ['Labeled dataset with at least 2 classes (C ≥ 2).'],
      steps: [
        'Compute mean vector μ₀ for Class 0 and μ₁ for Class 1.',
        'Compute Within-Class Scatter Matrix S_W = Σ(x−μ₀)(x−μ₀)ᵀ + Σ(x−μ₁)(x−μ₁)ᵀ.',
        'Compute Between-Class separation direction (μ₁ − μ₀).',
        'Solve w = S_W⁻¹(μ₁ − μ₀) and normalize w to unit length.',
        'Project every point onto z = w · x and classify using threshold.',
      ],
      pseudocode: [
        'mu0, mu1 = mean(X[y==0]), mean(X[y==1])',
        'S_W = scatter(X[y==0], mu0) + scatter(X[y==1], mu1)',
        'w = normalize(inv(S_W) @ (mu1 - mu0))',
        'z = X @ w  # 1D projection',
      ],
      workedExample: [
        'Class 0 near (1, 1) and Class 1 near (5, 5) yield w ≈ [0.71, 0.71] (45° line), pushing projected means far apart with minimal overlap.',
      ],
      timeComplexity: 'O(n d² + d³)',
      spaceComplexity: 'O(d²)',
      advantages: ['Uses label information for much better class separation than PCA', 'Fast linear classifier'],
      limitations: ['Produces at most C − 1 dimensions', 'Assumes Gaussian classes with shared covariance (linear boundaries only)'],
      commonMistakes: [
        'Thinking LDA can reduce 2-class data to 2 or 3 components—for C classes, LDA yields at most C − 1 dimensions!',
        'Confusing LDA (supervised, maximizes class separation) with PCA (unsupervised, maximizes total variance).',
      ],
      memoryTrick: 'LDA = Push Means Apart (Between ↑) + Squeeze Clusters Tight (Within ↓); max C−1 dims.',
    },
    questions: [
      {
        id: 'q2-7-1',
        topicId: '2.7-lda',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'What two goals does LDA optimize simultaneously via Fisher’s Ratio?',
        options: [
          'Minimize between-class variance and maximize within-class variance',
          'Maximize distance between class means AND minimize scatter within each class',
          'Maximize polynomial degree and minimize λ',
          'Ignore class labels and maximize total variance',
        ],
        correctIndex: 1,
        explanationCorrect: 'J(w) = Between / Within: push class centers apart while squeezing each class tightly!',
        explanationWrong: 'LDA maximizes Between-Class Variance (numerator) and minimizes Within-Class Variance (denominator).',
      },
      {
        id: 'q2-7-2',
        topicId: '2.7-lda',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If a dataset has C = 4 classes and 20 features, what is the MAXIMUM number of dimensions LDA can project down to?',
        options: ['20', '4', '3 (C − 1)', '1'],
        correctIndex: 2,
        explanationCorrect: 'LDA can project C classes down to at most C − 1 = 4 − 1 = 3 dimensions.',
        explanationWrong: 'For C classes, the rank of the between-class scatter allows at most C − 1 dimensions.',
      },
      {
        id: 'q2-7-3',
        topicId: '2.7-lda',
        unitId: 'unit2',
        kind: 'why',
        prompt: 'How does LDA differ fundamentally from PCA when reducing dimensions?',
        options: [
          'PCA is supervised; LDA is unsupervised',
          'LDA uses class labels to maximize class separation, whereas PCA ignores labels and maximizes overall spread',
          'LDA only works on text',
          'PCA produces at most C − 1 components',
        ],
        correctIndex: 1,
        explanationCorrect: 'Yes! LDA is Supervised (uses y to separate classes); PCA is Unsupervised (ignores y).',
        explanationWrong: 'PCA ignores labels and looks for maximum total variance; LDA uses labels to separate classes.',
      },
      {
        id: 'q2-7-4',
        topicId: '2.7-lda',
        unitId: 'unit2',
        kind: 'numerical',
        prompt: 'If Between-Class Variance = 36 and Within-Class Variance = 4, what is Fisher’s Ratio J(w)?',
        options: ['9', '32', '40', '144'],
        correctIndex: 0,
        explanationCorrect: 'J(w) = 36 / 4 = 9.',
        explanationWrong: 'Fisher’s Ratio = Between / Within = 36 / 4 = 9.',
      },
      {
        id: 'q2-7-5',
        topicId: '2.7-lda',
        unitId: 'unit2',
        kind: 'conceptual',
        prompt: 'When acting as a Linear Classifier, what does LDA assume about each class?',
        options: [
          'Each class follows a Gaussian distribution with the same covariance matrix',
          'Classes are circular rings',
          'Features are strictly binary',
          'No assumptions at all',
        ],
        correctIndex: 0,
        explanationCorrect: 'LDA assumes Gaussian class distributions sharing a covariance matrix, yielding straight linear boundaries via Bayes’ Theorem.',
        explanationWrong: 'ML.pdf notes LDA assumes Gaussian classes with the same covariance matrix.',
      },
    ],
    memory: {
      oneSentenceSummary: 'LDA is a supervised algorithm that projects data onto at most C − 1 axes maximizing Fisher’s Ratio (between-class gap / within-class scatter) and can classify linearly.',
      keyFormula: "Fisher's Ratio: J(w) = Between-Class Variance / Within-Class Variance  |  Max Dims = C − 1",
      algorithmFlow: ['Compute Class Means', 'Compute Within-Class Scatter S_W', 'Solve w = S_W⁻¹(μ₁ − μ₀)', 'Project & Classify'],
      importantKeywords: ['Fisher’s Ratio', 'Between-Class Variance', 'Within-Class Variance', 'C − 1', 'Supervised Dim Reduction'],
      commonConfusion: 'Forgetting that LDA is supervised (unlike PCA) and limited to C − 1 dimensions.',
      memoryTrick: 'LDA = Labels Drive Axes (Between ↑, Within ↓).',
      quickRecallQuestion: 'Why can’t LDA project 2-class data onto 2 axes?',
      quickRecallAnswer: 'Because two class means only define 1 line between them (C − 1 = 2 − 1 = 1 dimension).',
    },
    teachBackChecklist: [
      'Explain the two goals of LDA (Between-class vs Within-class variance).',
      'State Fisher’s Ratio and why higher is better.',
      'Explain the dual role of LDA (dimensionality reduction up to C−1 dims + linear classifier).',
      'Contrast LDA vs PCA.',
    ],
  },
];
