export interface ComparisonRow {
  aspect: string;
  left: string;
  right: string;
  middle?: string;
}

export interface ComparisonSpec {
  id: string;
  title: string;
  unitHint: string;
  leftTitle: string;
  rightTitle: string;
  middleTitle?: string;
  coreDifference: string;
  rows: ComparisonRow[];
  whenToUseLeft: string;
  whenToUseRight: string;
  whenToUseMiddle?: string;
  interactiveDemoType:
    | 'trad-vs-ml'
    | 'sup-vs-unsup'
    | 'norm-vs-std'
    | 'under-vs-over'
    | 'ridge-vs-lasso'
    | 'mae-mse-rmse'
    | 'pca-vs-lda'
    | 'lin-vs-log'
    | 'nb-vs-knn'
    | 'svm-vs-ksvm'
    | 'gini-vs-entropy'
    | 'kmeans-vs-hc'
    | 'fs-vs-dr'
    | 'fwe-methods'
    | 'sup-conf-lift';
}

export const MANDATORY_COMPARISONS: ComparisonSpec[] = [
  {
    id: '1-trad-vs-ml',
    title: '1. Traditional Programming vs Machine Learning',
    unitHint: 'Unit I (1.1)',
    leftTitle: 'Traditional Programming',
    rightTitle: 'Machine Learning',
    coreDifference:
      'Traditional programming takes Data + Rules to produce Answers. Machine Learning takes Data + Answers to discover Rules!',
    rows: [
      { aspect: 'Inputs Fed', left: 'Data + Explicit Rules', right: 'Data + Answers (Examples)' },
      { aspect: 'Output Produced', left: 'Answers', right: 'Rules (Learned Model)' },
      { aspect: 'Example', left: 'F = C × 1.8 + 32', right: 'Spam filter learned from 10,000 emails' },
      { aspect: 'Best For', left: 'Exact deterministic formulas', right: 'Messy patterns hard to hand-code' },
    ],
    whenToUseLeft: 'Exact math/business rules are known (tax formulas, unit conversion).',
    whenToUseRight: 'Rules are too complex or subtle to write by hand (vision, spam, house prices).',
    interactiveDemoType: 'trad-vs-ml',
  },
  {
    id: '2-sup-vs-unsup',
    title: '2. Supervised vs Unsupervised Learning',
    unitHint: 'Unit I (1.4)',
    leftTitle: 'Supervised Learning',
    rightTitle: 'Unsupervised Learning',
    coreDifference: 'Supervised uses labeled targets y ("with a teacher"); Unsupervised uses features X only ("learning by yourself").',
    rows: [
      { aspect: 'Input Data', left: 'Labeled (Features X + Target y)', right: 'Unlabeled (Features X only)' },
      { aspect: 'Goal', left: 'Predict outcomes for new unseen data', right: 'Discover hidden patterns, groups, structure' },
      { aspect: 'Feedback', left: 'Direct comparison to true label y', right: 'No ground-truth answer key' },
      { aspect: 'Main Tasks', left: 'Regression, Classification', right: 'Clustering, Dim Reduction, Association Rules' },
      { aspect: 'Algorithms', left: 'Linear/Logistic, SVM, DT, KNN, NB', right: 'K-Means, Hierarchical, PCA, Apriori' },
    ],
    whenToUseLeft: 'You have historical examples paired with the right answer.',
    whenToUseRight: 'You want to segment customers, compress features, or mine baskets without labels.',
    interactiveDemoType: 'sup-vs-unsup',
  },
  {
    id: '3-norm-vs-std',
    title: '3. Normalization (Min-Max) vs Standardization (Z-Score)',
    unitHint: 'Unit I (1.2)',
    leftTitle: 'Min-Max Normalization',
    rightTitle: 'Standardization (Z-Score)',
    coreDifference: 'Min-Max bounds values strictly to [0, 1]; Standardization centers at mean 0 with std 1.',
    rows: [
      { aspect: 'Formula', left: '(x − x_min) / (x_max − x_min)', right: '(x − μ) / σ' },
      { aspect: 'Output Range', left: 'Strictly bounded [0, 1]', right: 'Unbounded (centered at 0, std 1)' },
      { aspect: 'Outlier Sensitivity', left: 'High (one extreme squashes everyone)', right: 'Much more robust to outliers' },
      { aspect: 'Preferred For', left: 'Image pixels, bounded inputs', right: 'PCA, SVM, Logistic Reg, Gradient Descent' },
    ],
    whenToUseLeft: 'You need bounded [0, 1] inputs and data has no extreme outliers.',
    whenToUseRight: 'PCA, SVM, Logistic Regression, Regularized Regression, or Gradient Descent.',
    interactiveDemoType: 'norm-vs-std',
  },
  {
    id: '4-under-vs-over',
    title: '4. Underfitting (High Bias) vs Overfitting (High Variance)',
    unitHint: 'Unit II (2.4)',
    leftTitle: 'Underfitting (High Bias)',
    rightTitle: 'Overfitting (High Variance)',
    coreDifference: 'Underfitting is too simple to learn the pattern; Overfitting memorizes training noise and bombs the test set.',
    rows: [
      { aspect: 'Training Error', left: 'High (fails practice exam)', right: 'Very Low / ~0% (aces practice exam)' },
      { aspect: 'Test Error', left: 'High (fails real exam)', right: 'High (bombs real exam)' },
      { aspect: 'Dartboard Analogy', left: 'Tight cluster, far from bullseye', right: 'Wildly scattered darts everywhere' },
      { aspect: 'Examples', left: 'Straight line on curved data, huge K', right: 'Degree-15 polynomial, unpruned tree, K=1' },
    ],
    whenToUseLeft: 'Fix by increasing complexity, adding polynomial features, reducing λ.',
    whenToUseRight: 'Fix by getting more data, Regularization (Ridge/Lasso), Pruning, or simpler model.',
    interactiveDemoType: 'under-vs-over',
  },
  {
    id: '5-ridge-vs-lasso',
    title: '5. Ridge (L2) vs Lasso (L1) Regularization',
    unitHint: 'Unit II (2.5)',
    leftTitle: 'Ridge Regression (L2)',
    rightTitle: 'Lasso Regression (L1)',
    coreDifference: 'Ridge shrinks weights smoothly toward zero; Lasso drives irrelevant weights to EXACT zero!',
    rows: [
      { aspect: 'Penalty Term', left: 'λ × Σ βⱼ²', right: 'λ × Σ |βⱼ|' },
      { aspect: 'Effect on Weights', left: 'Shrinks toward 0 (rarely exact 0)', right: 'Drives weak weights to EXACT 0' },
      { aspect: 'Feature Selection', left: 'No (keeps all features)', right: 'Yes (eliminates irrelevant features)' },
      { aspect: 'Best Used When', left: 'Most features help slightly or are correlated', right: 'Only a few features truly matter' },
    ],
    whenToUseLeft: 'Many features contribute small effects or suffer from multicollinearity.',
    whenToUseRight: 'You want automatic feature selection and a sparse, simple model.',
    interactiveDemoType: 'ridge-vs-lasso',
  },
  {
    id: '6-mae-mse-rmse',
    title: '6. MAE vs MSE vs RMSE',
    unitHint: 'Unit II (2.6)',
    leftTitle: 'MAE',
    middleTitle: 'MSE',
    rightTitle: 'RMSE',
    coreDifference: 'MAE weights all errors linearly (outlier-robust); MSE & RMSE square errors so big blunders dominate!',
    rows: [
      { aspect: 'Formula', left: '(1/n) Σ |yᵢ − ŷᵢ|', middle: '(1/n) Σ (yᵢ − ŷᵢ)²', right: '√MSE' },
      { aspect: 'Units', left: 'Original units (e.g. ₹)', middle: 'Squared units (₹²)', right: 'Original units (₹)' },
      { aspect: 'Outlier Sensitivity', left: 'Low (robust)', middle: 'Very High', right: 'High (penalizes big blunders)' },
    ],
    whenToUseLeft: 'Outliers should NOT dominate your evaluation.',
    whenToUseMiddle: 'Convenient mathematical loss inside optimization (smooth derivative).',
    whenToUseRight: 'Big mistakes are much worse than small ones and you want original units.',
    interactiveDemoType: 'mae-mse-rmse',
  },
  {
    id: '7-pca-vs-lda',
    title: '7. PCA vs LDA',
    unitHint: 'Unit II (2.7) & IV (4.5)',
    leftTitle: 'PCA (Principal Component Analysis)',
    rightTitle: 'LDA (Linear Discriminant Analysis)',
    coreDifference: 'PCA is unsupervised (maximizes overall spread); LDA is supervised (maximizes class separation!).',
    rows: [
      { aspect: 'Supervision', left: 'Unsupervised (ignores labels y)', right: 'Supervised (uses class labels y)' },
      { aspect: 'Objective', left: 'Maximize total variance (spread)', right: "Maximize Fisher's Ratio (Between / Within)" },
      { aspect: 'Max Components', left: 'Up to min(n, d) features', right: 'At most C − 1 (C = classes)' },
      { aspect: 'Dual Role', left: 'Compression & visualization', right: 'Dim reduction AND Linear classifier' },
    ],
    whenToUseLeft: 'Unlabeled compression, denoising, or plotting high-D features in 2D.',
    whenToUseRight: 'Labeled classification where preserving class separation matters most.',
    interactiveDemoType: 'pca-vs-lda',
  },
  {
    id: '8-lin-vs-log',
    title: '8. Linear Regression vs Logistic Regression',
    unitHint: 'Unit II (2.1) & III (3.1)',
    leftTitle: 'Linear Regression',
    rightTitle: 'Logistic Regression',
    coreDifference: 'Linear Regression predicts unbounded continuous numbers; Logistic Regression classifies via Sigmoid probabilities!',
    rows: [
      { aspect: 'Task Type', left: 'Regression (continuous y)', right: 'Classification (discrete categories)' },
      { aspect: 'Output Range', left: '(-∞, +∞)', right: 'Probability (0, 1) via Sigmoid σ(z)' },
      { aspect: 'Loss Function', left: 'MSE / SSE', right: 'Binary Cross-Entropy (Log-Loss)' },
      { aspect: 'Outlier Impact', left: 'Shifts line & ruins cutoffs', right: 'Bounded by Sigmoid S-curve' },
    ],
    whenToUseLeft: 'Predicting house prices, exam scores, or temperatures.',
    whenToUseRight: 'Predicting binary probabilities (Spam/Ham, Disease/Healthy) with an interpretable baseline.',
    interactiveDemoType: 'lin-vs-log',
  },
  {
    id: '9-nb-vs-knn',
    title: '9. Naïve Bayes vs K-NN',
    unitHint: 'Unit III (3.2 & 3.3)',
    leftTitle: 'Naïve Bayes',
    rightTitle: 'K-Nearest Neighbour (K-NN)',
    coreDifference: 'Naïve Bayes builds a fast probabilistic word/feature model up front; K-NN is a lazy distance voter requiring scaling.',
    rows: [
      { aspect: 'Core Mechanism', left: "Bayes' Theorem + conditional independence", right: 'Distance to K closest training points + vote' },
      { aspect: 'Needs Scaling?', left: 'No', right: 'Yes (CRITICAL!)' },
      { aspect: 'Training vs Prediction Speed', left: 'Fast training & blazing-fast prediction', right: 'Zero training (Lazy), slow prediction on big data' },
      { aspect: 'Best Strength', left: 'Text & spam classification', right: 'Non-parametric curvy boundaries' },
    ],
    whenToUseLeft: 'Spam filtering, news categorization, or ultra-fast baseline on high-D text.',
    whenToUseRight: 'Small/medium scaled numerical datasets with irregular curved boundaries.',
    interactiveDemoType: 'nb-vs-knn',
  },
  {
    id: '10-svm-vs-ksvm',
    title: '10. Linear SVM vs Kernel SVM',
    unitHint: 'Unit III (3.4 & 3.5)',
    leftTitle: 'Linear SVM',
    rightTitle: 'Kernel SVM (e.g., RBF / Poly)',
    coreDifference: 'Linear SVM draws a flat widest street; Kernel SVM uses the Kernel Trick to draw curved/island boundaries!',
    rows: [
      { aspect: 'Boundary Shape', left: 'Straight line / flat hyperplane', right: 'Curved, circular, or island boundaries' },
      { aspect: 'Key Hyperparameters', left: 'C (margin strictness)', right: 'C + Kernel + Gamma (γ) or Degree (d)' },
      { aspect: 'Best Used For', left: 'Linearly separable or high-D text', right: 'Concentric rings & complex nonlinear shapes' },
    ],
    whenToUseLeft: 'Data is roughly linearly separable or has thousands of features.',
    whenToUseRight: 'Classes wrap around each other (e.g., bullseye circles) and cannot be split by a straight line.',
    interactiveDemoType: 'svm-vs-ksvm',
  },
  {
    id: '11-gini-vs-entropy',
    title: '11. Gini Impurity vs Entropy',
    unitHint: 'Unit III (3.6)',
    leftTitle: 'Gini Impurity',
    rightTitle: 'Entropy (with Information Gain)',
    coreDifference: 'Both equal 0 at pure nodes and peak at 50/50 chaos (0.5 Gini vs 1.0 Entropy), driving almost identical splits.',
    rows: [
      { aspect: 'Formula', left: '1 − Σ pᵢ²', right: '−Σ pᵢ log₂(pᵢ)' },
      { aspect: 'Range (2 classes)', left: '0 (pure) to 0.5 (50/50 chaos)', right: '0 (pure) to 1.0 (50/50 chaos)' },
      { aspect: 'Used By', left: 'CART', right: 'ID3 / C4.5' },
      { aspect: 'Compute Speed', left: 'Slightly faster (no log₂)', right: 'Uses log₂ calculations' },
    ],
    whenToUseLeft: 'Default in CART / scikit-learn for fast tree building.',
    whenToUseRight: 'Information-theoretic framing (ID3/C4.5) maximizing Information Gain.',
    interactiveDemoType: 'gini-vs-entropy',
  },
  {
    id: '12-kmeans-vs-hc',
    title: '12. K-Means vs Hierarchical Clustering',
    unitHint: 'Unit IV (4.2 & 4.3)',
    leftTitle: 'K-Means Clustering',
    rightTitle: 'Hierarchical Clustering',
    coreDifference: 'K-Means needs K upfront and scales fast; Hierarchical builds a full Dendrogram tree so you choose K afterward!',
    rows: [
      { aspect: 'Pick K Up Front?', left: 'Yes (must specify K before running)', right: 'No (slice Dendrogram at any height later)' },
      { aspect: 'Output', left: 'Flat partition into K clusters', right: 'Nested family tree (Dendrogram)' },
      { aspect: 'Complexity / Scale', left: 'Fast O(n·K·iters) — large datasets', right: 'O(n²)–O(n³) — small/medium datasets' },
      { aspect: 'Key Tuning', left: 'K, K-Means++, Elbow / Silhouette', right: 'Linkage (Single, Complete, Avg, Ward)' },
    ],
    whenToUseLeft: 'Large datasets with roughly spherical clusters where speed matters.',
    whenToUseRight: 'Smaller datasets where exploring cluster hierarchy via a Dendrogram is valuable.',
    interactiveDemoType: 'kmeans-vs-hc',
  },
  {
    id: '13-fs-vs-dr',
    title: '13. Feature Selection vs Dimensionality Reduction (PCA)',
    unitHint: 'Unit IV (4.4 & 4.5)',
    leftTitle: 'Feature Selection',
    rightTitle: 'Dimensionality Reduction (PCA)',
    coreDifference: 'Feature Selection keeps a subset of original columns untouched; PCA transforms columns into brand-new weighted combinations!',
    rows: [
      { aspect: 'What Happens to Columns', left: 'Keeps best original columns as-is', right: 'Creates new mixed axes (PC1, PC2...)' },
      { aspect: 'Interpretability', left: 'High (still "Area", "Bedrooms")', right: 'Lower (mixed weights like 0.7·Area + 0.7·Rooms)' },
      { aspect: 'Examples', left: 'Filter, Wrapper (RFE), Embedded (Lasso)', right: 'PCA, LDA, SVD' },
    ],
    whenToUseLeft: 'Business interpretability matters ("which original columns drive sales?").',
    whenToUseRight: 'Many correlated columns need compression, denoising, or 2D visualization.',
    interactiveDemoType: 'fs-vs-dr',
  },
  {
    id: '14-fwe-methods',
    title: '14. Filter vs Wrapper vs Embedded Feature Selection',
    unitHint: 'Unit IV (4.4)',
    leftTitle: 'Filter Methods',
    middleTitle: 'Wrapper Methods',
    rightTitle: 'Embedded Methods',
    coreDifference: 'Filter runs fast stats before modeling; Wrapper trains repeatedly on subsets; Embedded selects inside model training!',
    rows: [
      { aspect: 'How It Works', left: 'Scores each feature independently via stats', middle: 'Trains & evaluates subsets repeatedly', right: 'Selects automatically while training' },
      { aspect: 'Examples', left: 'Correlation, Chi², ANOVA F, Mutual Info', middle: 'Forward, Backward, RFE', right: 'Lasso (L1), Tree Feature Importance' },
      { aspect: 'Speed & Accuracy', left: 'Very fast; misses feature interactions', middle: 'Highest accuracy; slow & can overfit', right: 'Best speed/accuracy balance; model-tied' },
    ],
    whenToUseLeft: 'First quick pass to drop thousands of dead columns.',
    whenToUseMiddle: 'Small/medium features where squeezing max accuracy justifies compute.',
    whenToUseRight: 'Best practical everyday choice using Lasso or Random Forests.',
    interactiveDemoType: 'fwe-methods',
  },
  {
    id: '15-sup-conf-lift',
    title: '15. Support vs Confidence vs Lift',
    unitHint: 'Unit IV (4.6)',
    leftTitle: 'Support',
    middleTitle: 'Confidence',
    rightTitle: 'Lift',
    coreDifference: 'Support checks overall popularity; Confidence checks conditional reliability; Lift proves whether the link beats pure coincidence!',
    rows: [
      { aspect: 'Formula', left: 'Both / Total Receipts', middle: 'Both / Receipts with A', right: 'Confidence(A→B) / Support(B)' },
      { aspect: 'PDF Grocery Value', left: '20 / 100 = 0.20 (20%)', middle: '20 / 30 = 0.667 (66.7%)', right: '0.667 / 0.40 = 1.67' },
      { aspect: 'Main Purpose', left: 'Filter out rare coincidences', middle: 'Measure rule reliability', right: 'Separate real links (>1) from luck (=1) or rivals (<1)' },
    ],
    whenToUseLeft: 'Prune rare itemsets early (Apriori Downward Closure).',
    whenToUseMiddle: 'Filter weak conditional implications.',
    whenToUseRight: 'Verify true association vs popular-item illusion!',
    interactiveDemoType: 'sup-conf-lift',
  },
];
