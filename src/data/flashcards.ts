import { UnitId } from '../types/syllabus';

export interface FlashcardItem {
  id: string;
  unitId: UnitId;
  category: 'Definition' | 'Formula' | 'Difference' | 'Algorithm';
  front: string;
  back: string;
}

export const FLASHCARDS: FlashcardItem[] = [
  // Unit I
  {
    id: 'fc-1',
    unitId: 'unit1',
    category: 'Difference',
    front: 'Traditional Programming vs Machine Learning (Inputs & Outputs)',
    back: 'Traditional: Data + Rules → Answers. Machine Learning: Data + Answers → Rules (Model).',
  },
  {
    id: 'fc-2',
    unitId: 'unit1',
    category: 'Definition',
    front: "Tom Mitchell's Formal ML Definition (E, T, P)",
    back: 'A program learns from Experience (E) wrt Task (T) and Performance measure (P) if its performance at T, measured by P, improves with E.',
  },
  {
    id: 'fc-3',
    unitId: 'unit1',
    category: 'Formula',
    front: 'Min-Max Normalization vs Standardization (Z-Score)',
    back: 'Min-Max: (x − x_min)/(x_max − x_min) → [0, 1]. Standardization: z = (x − μ)/σ → mean 0, std 1 (preferred for PCA, SVM, Logistic Reg, GD).',
  },
  {
    id: 'fc-4',
    unitId: 'unit1',
    category: 'Formula',
    front: 'IQR & Z-Score Outlier Detection Rules',
    back: 'IQR = Q3 − Q1; outlier if < Q1 − 1.5·IQR or > Q3 + 1.5·IQR. Z-Score: outlier if |z| > 3. Never blindly delete—check typo vs rare event (fraud)!',
  },
  {
    id: 'fc-5',
    unitId: 'unit1',
    category: 'Definition',
    front: 'Pedro Domingos’ 3 Key Elements of ML',
    back: '1. Representation (Hypothesis Space), 2. Evaluation (Loss Function), 3. Optimization (Search Strategy like Gradient Descent).',
  },
  {
    id: 'fc-6',
    unitId: 'unit1',
    category: 'Definition',
    front: 'Tensor Ranks: 0D, 1D, 2D, 3D, 4D, 5D',
    back: '0D Scalar; 1D Vector; 2D Matrix; 3D Color RGB Image (H×W×3); 4D Batch of Images (B×H×W×3); 5D Batch of Videos (B×F×H×W×3).',
  },
  {
    id: 'fc-7',
    unitId: 'unit1',
    category: 'Definition',
    front: 'Orthogonal Matrix & Singular Matrix',
    back: 'Orthogonal: QᵀQ = I (inverse = transpose, pure rotation/reflection). Singular: det(A) = 0 (squashes space, has NO inverse).',
  },
  {
    id: 'fc-8',
    unitId: 'unit1',
    category: 'Formula',
    front: 'Fundamental Eigenvector Equation & PCA Link',
    back: 'A × v = λ × v. Non-zero direction v does not spin under A, only scales by λ. In PCA, covariance eigenvectors = PC directions, eigenvalues = variance.',
  },

  // Unit II
  {
    id: 'fc-9',
    unitId: 'unit2',
    category: 'Formula',
    front: 'Simple Linear Regression, Residual & OLS Objective',
    back: 'ŷ = β₀ + β₁x. Residual eᵢ = yᵢ − ŷᵢ. OLS minimizes SSE = Σ(yᵢ − ŷᵢ)² so + and − errors do not cancel.',
  },
  {
    id: 'fc-10',
    unitId: 'unit2',
    category: 'Definition',
    front: 'What is Multicollinearity in Multiple Linear Regression?',
    back: 'Two features carry nearly identical info (e.g., sq.ft. and sq.m.), confusing credit split and making weights unstable. Fix: drop redundant column or regularize.',
  },
  {
    id: 'fc-11',
    unitId: 'unit2',
    category: 'Formula',
    front: 'Bias-Variance Error Decomposition',
    back: 'Total Error = Bias² + Variance + Irreducible Noise. Complexity ↑ → Bias ↓, Variance ↑. Sweet spot minimizes total test error.',
  },
  {
    id: 'fc-12',
    unitId: 'unit2',
    category: 'Difference',
    front: 'Ridge (L2) vs Lasso (L1) Regularization',
    back: 'Ridge: MSE + λΣβⱼ² shrinks weights smoothly near 0 (keeps all features). Lasso: MSE + λΣ|βⱼ| drives weak weights to EXACT 0 (automatic feature selection).',
  },
  {
    id: 'fc-13',
    unitId: 'unit2',
    category: 'Difference',
    front: 'MAE vs RMSE vs Adjusted R²',
    back: 'MAE: robust to outliers, original units. RMSE: √MSE, penalizes big blunders, original units. Adjusted R²: penalizes extra features p so useless features lower the score.',
  },
  {
    id: 'fc-14',
    unitId: 'unit2',
    category: 'Formula',
    front: "Linear Discriminant Analysis (LDA) & Fisher's Ratio",
    back: 'J(w) = Between-Class Variance / Within-Class Variance. Supervised! Projects C classes down to at most C − 1 dimensions.',
  },

  // Unit III
  {
    id: 'fc-15',
    unitId: 'unit3',
    category: 'Formula',
    front: 'Logistic Regression: Sigmoid, Log-Odds & Log-Loss',
    back: 'p = σ(z) = 1/(1 + e^(−z)) ∈ (0,1). Log-odds ln(p/(1−p)) = β₀ + β₁x. Loss = −[y log p + (1−y) log(1−p)]. It is Classification!',
  },
  {
    id: 'fc-16',
    unitId: 'unit3',
    category: 'Algorithm',
    front: 'Naïve Bayes: Why "Naïve" & Why Laplace Smoothing?',
    back: 'Assumes conditional independence of features given class. Laplace (+1) ensures unseen words never multiply posterior probability to 0.',
  },
  {
    id: 'fc-17',
    unitId: 'unit3',
    category: 'Algorithm',
    front: 'K-NN: Lazy Learner, K Effect & Scaling',
    back: 'Zero upfront training (slow prediction). Small K (K=1) → Overfitting; Large K → Underfitting. Feature scaling is MANDATORY!',
  },
  {
    id: 'fc-18',
    unitId: 'unit3',
    category: 'Difference',
    front: 'SVM C Parameter & Kernel RBF Gamma (γ)',
    back: 'Large C → strict penalty, narrow margin (overfit); Small C → wide margin. High γ in RBF → tiny tight islands (overfit); Low γ → smooth broad.',
  },
  {
    id: 'fc-19',
    unitId: 'unit3',
    category: 'Formula',
    front: 'Decision Tree Impurity: Gini vs Entropy',
    back: 'Gini = 1 − Σpᵢ² (0 pure, 0.5 max binary chaos; CART). Entropy H = −Σpᵢ log₂pᵢ (0 pure, 1.0 max chaos; ID3/C4.5). Fix overfitting via pruning (max_depth).',
  },
  {
    id: 'fc-20',
    unitId: 'unit3',
    category: 'Difference',
    front: 'Precision vs Recall vs F1 vs Type I / II Errors',
    back: 'Precision = TP/(TP+FP) [Spam filter]; Recall = TP/(TP+FN) [Cancer screening]. Type I = FP (false alarm); Type II = FN (missed!). F1 = 2PR/(P+R).',
  },

  // Unit IV
  {
    id: 'fc-21',
    unitId: 'unit4',
    category: 'Formula',
    front: 'Distance Metrics: Euclidean, Manhattan, Minkowski, Cosine',
    back: 'Euclidean: √Σ(p−q)². Manhattan: Σ|p−q|. Minkowski(r): r=1 Manh, r=2 Euclid. Cosine Dist: 1 − (p·q)/(||p|| ||q||) (angle only, great for text!).',
  },
  {
    id: 'fc-22',
    unitId: 'unit4',
    category: 'Algorithm',
    front: 'K-Means 4 Steps & How to Choose K',
    back: '1. Init (K-Means++), 2. Assign nearest, 3. Update to mean, 4. Repeat. Choose K via Elbow Method (WCSS) and Silhouette Score (−1 to +1).',
  },
  {
    id: 'fc-23',
    unitId: 'unit4',
    category: 'Difference',
    front: 'Hierarchical Linkage: Single, Complete, Average, Ward',
    back: 'Single = closest pair (chains); Complete = farthest pair (compact); Average = mean cross-pair; Ward = min increase in variance. Cut tallest vertical gap!',
  },
  {
    id: 'fc-24',
    unitId: 'unit4',
    category: 'Difference',
    front: 'Feature Selection: Filter vs Wrapper vs Embedded',
    back: 'Filter: stats before training (Corr, Chi², ANOVA, MI). Wrapper: trains subsets (Forward/Backward/RFE). Embedded: during training (Lasso, Tree importance).',
  },
  {
    id: 'fc-25',
    unitId: 'unit4',
    category: 'Algorithm',
    front: 'PCA 5-Step Mechanics',
    back: '1. Standardize → 2. Covariance Matrix → 3. Eigenvectors & Eigenvalues → 4. Sort & Pick Top k (Explained Variance λᵢ/Σλ) → 5. Project data.',
  },
  {
    id: 'fc-26',
    unitId: 'unit4',
    category: 'Formula',
    front: 'Apriori: Support, Confidence, Lift & Downward Closure',
    back: 'Sup=P(A∩B), Conf=P(A∩B)/P(A), Lift=Conf/P(B) (>1 pos, =1 indep, <1 neg). Downward Closure: if subset is rare, any superset is rare → prune!',
  },
];
