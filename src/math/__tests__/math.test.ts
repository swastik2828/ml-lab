import { describe, expect, it } from 'vitest';
import {
  detectOutliersIQR,
  detectOutliersZScore,
  eigen2x2,
  inspectMatrixProperties,
  minMaxNormalize,
  normalEquationWeights,
  standardize,
} from '../statsAndLinearAlgebra';
import {
  computeLDA2D,
  computeRegressionMetrics,
  fitPolynomialRegression,
  fitRegularizedLinearWeights,
  simpleLinearRegressionOLS,
} from '../regressionAndLda';
import {
  buildDecisionTree,
  classifyKNN,
  computeClassificationMetrics,
  evaluateMultinomialNaiveBayes,
  sigmoid,
  trainLinearSVM2D,
} from '../classification';
import {
  assignKMeansClusters,
  computePCA2D,
  cosineDistance,
  euclideanDistance,
  manhattanDistance,
  minkowskiDistance,
  runAgglomerativeClustering,
  runApriori,
} from '../unsupervised';

describe('Unit I Math & Stats', () => {
  it('computes Min-Max and Z-score normalization accurately', () => {
    const mm = minMaxNormalize([10, 20, 30]);
    expect(mm.scaled).toEqual([0, 0.5, 1]);

    const st = standardize([10, 20, 30]);
    expect(st.mean).toBe(20);
    expect(st.scaled[1]).toBeCloseTo(0);
    expect(st.scaled[0]).toBeCloseTo(-st.scaled[2]);
  });

  it('detects outliers with IQR and Z-score', () => {
    const data = [10, 11, 12, 12, 13, 14, 100];
    const iqr = detectOutliersIQR(data);
    expect(iqr.outlierIndices).toContain(6);

    const large = [...Array(20).fill(10), 100];
    const zs = detectOutliersZScore(large, 3);
    expect(zs.outlierIndices).toContain(20);
  });

  it('computes exact eigenvalues and eigenvectors for worked PDF example [[3,0],[0,2]]', () => {
    const res = eigen2x2([
      [3, 0],
      [0, 2],
    ]);
    expect(res.hasRealEigenvalues).toBe(true);
    expect(res.eigenvalues[0]).toBeCloseTo(3);
    expect(res.eigenvalues[1]).toBeCloseTo(2);
    expect(res.eigenvectors[0]).toEqual([1, 0]);
    expect(res.eigenvectors[1]).toEqual([0, 1]);
  });

  it('inspects matrix properties and normal equation', () => {
    const props = inspectMatrixProperties([
      [1, 0],
      [0, 1],
    ]);
    expect(props.isIdentity).toBe(true);
    expect(props.isSymmetric).toBe(true);
    expect(props.isOrthogonal).toBe(true);
    expect(props.determinant).toBe(1);
    expect(props.rank).toBe(2);

    // y = 2 + 3x
    const w = normalEquationWeights(
      [
        [1, 1],
        [1, 2],
        [1, 3],
      ],
      [5, 8, 11]
    );
    expect(w).not.toBeNull();
    expect(w![0]).toBeCloseTo(2);
    expect(w![1]).toBeCloseTo(3);
  });
});

describe('Unit II Regression & LDA', () => {
  it('fits simple linear regression OLS on Score = 40 + 6 * Hours', () => {
    const res = simpleLinearRegressionOLS([
      { x: 0, y: 40 },
      { x: 2, y: 52 },
      { x: 5, y: 70 },
    ]);
    expect(res.beta0).toBeCloseTo(40);
    expect(res.beta1).toBeCloseTo(6);
    expect(res.sse).toBeCloseTo(0);
  });

  it('fits polynomial regression and regularized Lasso sparsity', () => {
    const poly = fitPolynomialRegression(
      [
        { x: -2, y: 4 },
        { x: -1, y: 1 },
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 4 },
      ],
      2
    );
    expect(poly.predict(3)).toBeCloseTo(9, 1);

    // Feature 0 predicts y, Feature 1 is pure constant-like noise
    const lasso = fitRegularizedLinearWeights(
      [
        [1, 0.1],
        [2, -0.1],
        [3, 0.1],
        [4, -0.1],
      ],
      [2, 4, 6, 8],
      'lasso',
      0.5
    );
    expect(Math.abs(lasso.weights[1])).toBeLessThan(0.05);
  });

  it('computes regression metrics and 2D LDA Fisher ratio', () => {
    const metrics = computeRegressionMetrics([10, 20, 30], [10, 22, 28], 1);
    expect(metrics.mae).toBeCloseTo(4 / 3);
    expect(metrics.r2).toBeGreaterThan(0.9);

    const lda = computeLDA2D([
      { x: 1, y: 1, label: 0 },
      { x: 1.5, y: 1.2, label: 0 },
      { x: 5, y: 5, label: 1 },
      { x: 5.5, y: 4.8, label: 1 },
    ]);
    expect(lda.fishersRatio).toBeGreaterThan(10);
  });
});

describe('Unit III Classification', () => {
  it('computes sigmoid, Naive Bayes, KNN, SVM, Decision Tree, and Confusion Matrix', () => {
    expect(sigmoid(0)).toBe(0.5);

    const nb = evaluateMultinomialNaiveBayes(
      ['free', 'money'],
      { free: 10, money: 8, hello: 1 },
      { free: 1, money: 0, hello: 12 },
      20,
      80,
      1
    );
    expect(nb.prediction).toBe('Spam');

    const knn = classifyKNN(
      [
        { id: '1', x: 0, y: 0, label: 0 },
        { id: '2', x: 0.2, y: 0.1, label: 0 },
        { id: '3', x: 5, y: 5, label: 1 },
      ],
      { x: 0.1, y: 0.1 },
      2
    );
    expect(knn.predictedLabel).toBe(0);

    const svm = trainLinearSVM2D(
      [
        { id: 'a', x: -2, y: 0, label: 0 },
        { id: 'b', x: -1, y: 0, label: 0 },
        { id: 'c', x: 1, y: 0, label: 1 },
        { id: 'd', x: 2, y: 0, label: 1 },
      ],
      10
    );
    expect(svm.marginWidth).toBeGreaterThan(0.5);

    const tree = buildDecisionTree(
      [
        { features: { age: 20 }, label: 'No' },
        { features: { age: 25 }, label: 'No' },
        { features: { age: 40 }, label: 'Yes' },
        { features: { age: 45 }, label: 'Yes' },
      ],
      ['age'],
      'gini',
      3,
      2
    );
    expect(tree.isLeaf).toBe(false);
    expect(tree.splitFeature).toBe('age');

    const cm = computeClassificationMetrics(90, 10, 5, 95);
    expect(cm.accuracy).toBeCloseTo(0.925);
    expect(cm.precision).toBeCloseTo(0.9);
  });
});

describe('Unit IV Unsupervised', () => {
  it('computes distances, KMeans, Hierarchical, PCA, and Apriori PDF grocery example', () => {
    expect(euclideanDistance([0, 0], [3, 4])).toBe(5);
    expect(manhattanDistance([0, 0], [3, 4])).toBe(7);
    expect(minkowskiDistance([0, 0], [3, 4], 2)).toBe(5);
    expect(cosineDistance([1, 0], [1, 0]).distance).toBeCloseTo(0);

    const km = assignKMeansClusters(
      [
        { id: '1', x: 0, y: 0 },
        { id: '2', x: 10, y: 10 },
      ],
      [
        [0, 0],
        [10, 10],
      ]
    );
    expect(km.assignments).toEqual([0, 1]);
    expect(km.wcss).toBe(0);

    const hc = runAgglomerativeClustering(
      [
        { label: 'A', x: 0, y: 0 },
        { label: 'B', x: 1, y: 0 },
        { label: 'C', x: 5, y: 5 },
      ],
      'single'
    );
    expect(hc.merges).toHaveLength(2);

    const pca = computePCA2D([
      { x: 1, y: 2 },
      { x: 2, y: 4 },
      { x: 3, y: 6 },
    ]);
    expect(pca.explainedVarianceRatio[0]).toBeCloseTo(1);

    // Exact PDF grocery example: 30 Bread, 40 Milk, 20 Bread+Milk out of 100
    const txs: string[][] = [];
    for (let i = 0; i < 20; i++) txs.push(['Bread', 'Milk']);
    for (let i = 0; i < 10; i++) txs.push(['Bread']);
    for (let i = 0; i < 20; i++) txs.push(['Milk']);
    for (let i = 0; i < 50; i++) txs.push(['Eggs']);

    const ap = runApriori(txs, 0.15, 0.6);
    const breadToMilk = ap.rules.find(
      (r) => r.antecedent.join(',') === 'Bread' && r.consequent.join(',') === 'Milk'
    );
    expect(breadToMilk).toBeDefined();
    expect(breadToMilk!.support).toBeCloseTo(0.2);
    expect(breadToMilk!.confidence).toBeCloseTo(20 / 30);
    expect(breadToMilk!.lift).toBeCloseTo((20 / 30) / 0.4);
  });
});
