import {
  eigen2x2,
  matMul,
  mean,
  solveLinearSystem,
  standardize,
  transpose,
} from './statsAndLinearAlgebra';

export interface Point2D {
  x: number;
  y: number;
}

export interface SimpleLinearRegressionResult {
  beta0: number;
  beta1: number;
  sse: number;
  mse: number;
  predictions: number[];
  residuals: number[];
}

export function computeSSE(points: Point2D[], beta0: number, beta1: number): {
  sse: number;
  mse: number;
  predictions: number[];
  residuals: number[];
} {
  if (points.length === 0) {
    return { sse: 0, mse: 0, predictions: [], residuals: [] };
  }
  const predictions = points.map((p) => beta0 + beta1 * p.x);
  const residuals = points.map((p, i) => p.y - predictions[i]);
  const sse = residuals.reduce((acc, e) => acc + e * e, 0);
  return { sse, mse: sse / points.length, predictions, residuals };
}

export function simpleLinearRegressionOLS(points: Point2D[]): SimpleLinearRegressionResult {
  if (points.length === 0) {
    return { beta0: 0, beta1: 0, sse: 0, mse: 0, predictions: [], residuals: [] };
  }
  if (points.length === 1) {
    return {
      beta0: points[0].y,
      beta1: 0,
      sse: 0,
      mse: 0,
      predictions: [points[0].y],
      residuals: [0],
    };
  }
  const xMean = mean(points.map((p) => p.x));
  const yMean = mean(points.map((p) => p.y));
  let num = 0;
  let den = 0;
  for (const p of points) {
    num += (p.x - xMean) * (p.y - yMean);
    den += (p.x - xMean) ** 2;
  }
  const beta1 = Math.abs(den) < 1e-12 ? 0 : num / den;
  const beta0 = yMean - beta1 * xMean;
  const stats = computeSSE(points, beta0, beta1);
  return { beta0, beta1, ...stats };
}

export function simpleLinearRegressionGDStep(
  points: Point2D[],
  beta0: number,
  beta1: number,
  learningRate: number
): { beta0: number; beta1: number; mse: number; grad0: number; grad1: number } {
  const n = points.length;
  if (n === 0) return { beta0, beta1, mse: 0, grad0: 0, grad1: 0 };
  let grad0 = 0;
  let grad1 = 0;
  let sse = 0;
  for (const p of points) {
    const err = beta0 + beta1 * p.x - p.y;
    sse += err * err;
    grad0 += (2 / n) * err;
    grad1 += (2 / n) * err * p.x;
  }
  return {
    beta0: beta0 - learningRate * grad0,
    beta1: beta1 - learningRate * grad1,
    mse: sse / n,
    grad0,
    grad1,
  };
}

/** Fits polynomial y = b0 + b1*x + ... + bd*x^d using centered/scaled x for numerical stability up to degree 15, then evaluates cleanly. */
export function fitPolynomialRegression(
  points: Point2D[],
  degree: number
): {
  predict: (x: number) => number;
  trainMSE: number;
  weightsScaled: number[];
} {
  if (points.length === 0) {
    return { predict: () => 0, trainMSE: 0, weightsScaled: [0] };
  }
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const xMid = (xMin + xMax) / 2;
  const xHalf = Math.max(1e-6, (xMax - xMin) / 2);

  const scaleX = (x: number) => (x - xMid) / xHalf;
  const effectiveDeg = Math.min(degree, Math.max(1, points.length - 1));

  const X = xs.map((x) => {
    const z = scaleX(x);
    const row = [1];
    for (let d = 1; d <= effectiveDeg; d++) row.push(z ** d);
    return row;
  });

  const XT = transpose(X);
  const XTX = matMul(XT, X);
  // Tiny ridge jitter (1e-8) prevents singular matrices when high-degree points overlap
  for (let i = 1; i < XTX.length; i++) XTX[i][i] += 1e-8;
  const XTy = XT.map((row) => row.reduce((acc, v, idx) => acc + v * ys[idx], 0));
  const weightsScaled = solveLinearSystem(XTX, XTy) ?? Array(effectiveDeg + 1).fill(0);

  const predict = (x: number) => {
    const z = scaleX(x);
    let y = 0;
    let pwr = 1;
    for (let d = 0; d < weightsScaled.length; d++) {
      y += weightsScaled[d] * pwr;
      pwr *= z;
    }
    return y;
  };

  const mse =
    points.reduce((acc, p) => acc + (p.y - predict(p.x)) ** 2, 0) / points.length;

  return { predict, trainMSE: mse, weightsScaled };
}

/**
 * Fits standardized feature matrix X (n x p) and centered y with Ridge (L2), Lasso (L1), or Elastic Net.
 */
export function fitRegularizedLinearWeights(
  Xraw: number[][],
  yRaw: number[],
  mode: 'ridge' | 'lasso' | 'elastic',
  lambda: number,
  l1Ratio = 0.5
): { weights: number[]; intercept: number; mse: number } {
  const n = Xraw.length;
  if (n === 0) return { weights: [], intercept: 0, mse: 0 };
  const p = Xraw[0].length;
  const yMean = mean(yRaw);
  const yCentered = yRaw.map((v) => v - yMean);

  // Standardize columns
  const colStats = Array.from({ length: p }, (_, j) =>
    standardize(Xraw.map((row) => row[j]))
  );
  const X = Xraw.map((_, i) => colStats.map((st) => st.scaled[i]));

  if (mode === 'ridge') {
    const XT = transpose(X);
    const XTX = matMul(XT, X);
    for (let j = 0; j < p; j++) XTX[j][j] += n * lambda;
    const XTy = XT.map((row) => row.reduce((acc, v, idx) => acc + v * yCentered[idx], 0));
    const weights = solveLinearSystem(XTX, XTy) ?? Array(p).fill(0);
    const mse = computeLinearMSE(X, yCentered, weights);
    return { weights, intercept: yMean, mse };
  }

  // Coordinate descent for Lasso / Elastic Net
  const l1 = mode === 'lasso' ? lambda : lambda * l1Ratio;
  const l2 = mode === 'lasso' ? 0 : lambda * (1 - l1Ratio);
  const w = Array(p).fill(0);
  const softThreshold = (z: number, gamma: number) => {
    if (z > gamma) return z - gamma;
    if (z < -gamma) return z + gamma;
    return 0;
  };

  for (let iter = 0; iter < 150; iter++) {
    for (let j = 0; j < p; j++) {
      let rho = 0;
      let colSq = 0;
      for (let i = 0; i < n; i++) {
        let predWithoutJ = 0;
        for (let k = 0; k < p; k++) {
          if (k !== j) predWithoutJ += X[i][k] * w[k];
        }
        rho += X[i][j] * (yCentered[i] - predWithoutJ);
        colSq += X[i][j] * X[i][j];
      }
      const denom = colSq / n + l2;
      w[j] = denom < 1e-12 ? 0 : softThreshold(rho / n, l1) / denom;
    }
  }

  const mse = computeLinearMSE(X, yCentered, w);
  return { weights: w, intercept: yMean, mse };
}

function computeLinearMSE(X: number[][], y: number[], w: number[]): number {
  const n = X.length;
  if (n === 0) return 0;
  let sse = 0;
  for (let i = 0; i < n; i++) {
    let pred = 0;
    for (let j = 0; j < w.length; j++) pred += X[i][j] * w[j];
    sse += (y[i] - pred) ** 2;
  }
  return sse / n;
}

export interface RegressionMetricsResult {
  mae: number;
  mse: number;
  rmse: number;
  r2: number;
  adjustedR2: number | null;
  ssRes: number;
  ssTot: number;
}

export function computeRegressionMetrics(
  actual: number[],
  predicted: number[],
  numFeatures = 1
): RegressionMetricsResult {
  const n = Math.min(actual.length, predicted.length);
  if (n === 0) {
    return { mae: 0, mse: 0, rmse: 0, r2: 0, adjustedR2: null, ssRes: 0, ssTot: 0 };
  }
  let absSum = 0;
  let sqSum = 0;
  for (let i = 0; i < n; i++) {
    const err = actual[i] - predicted[i];
    absSum += Math.abs(err);
    sqSum += err * err;
  }
  const mae = absSum / n;
  const mse = sqSum / n;
  const rmse = Math.sqrt(mse);
  const yBar = mean(actual.slice(0, n));
  const ssTot = actual.slice(0, n).reduce((acc, y) => acc + (y - yBar) ** 2, 0);
  const r2 = ssTot < 1e-12 ? (sqSum < 1e-12 ? 1 : 0) : 1 - sqSum / ssTot;
  const adjustedR2 =
    n - numFeatures - 1 > 0
      ? 1 - ((1 - r2) * (n - 1)) / (n - numFeatures - 1)
      : null;

  return { mae, mse, rmse, r2, adjustedR2, ssRes: sqSum, ssTot };
}

export interface LDAPoint {
  x: number;
  y: number;
  label: 0 | 1;
}

export interface LDA2DResult {
  mean0: [number, number];
  mean1: [number, number];
  overallMean: [number, number];
  sw: number[][];
  sb: number[][];
  w: [number, number];
  fishersRatio: number;
  betweenVar: number;
  withinVar: number;
  projected0: number[];
  projected1: number[];
  threshold1D: number;
}

/**
 * Exact 2-class 2D Fisher Linear Discriminant Analysis:
 * w proportional to S_W^{-1} (mu_1 - mu_0)
 */
export function computeLDA2D(points: LDAPoint[]): LDA2DResult {
  const c0 = points.filter((p) => p.label === 0);
  const c1 = points.filter((p) => p.label === 1);
  if (c0.length === 0 || c1.length === 0) {
    return {
      mean0: [0, 0],
      mean1: [0, 0],
      overallMean: [0, 0],
      sw: [[1, 0], [0, 1]],
      sb: [[0, 0], [0, 0]],
      w: [1, 0],
      fishersRatio: 0,
      betweenVar: 0,
      withinVar: 0,
      projected0: [],
      projected1: [],
      threshold1D: 0,
    };
  }

  const m0: [number, number] = [
    mean(c0.map((p) => p.x)),
    mean(c0.map((p) => p.y)),
  ];
  const m1: [number, number] = [
    mean(c1.map((p) => p.x)),
    mean(c1.map((p) => p.y)),
  ];
  const overallMean: [number, number] = [
    mean(points.map((p) => p.x)),
    mean(points.map((p) => p.y)),
  ];

  // Within-class scatter matrix S_W
  const sw = [
    [0, 0],
    [0, 0],
  ];
  for (const p of c0) {
    const dx = p.x - m0[0];
    const dy = p.y - m0[1];
    sw[0][0] += dx * dx;
    sw[0][1] += dx * dy;
    sw[1][0] += dx * dy;
    sw[1][1] += dy * dy;
  }
  for (const p of c1) {
    const dx = p.x - m1[0];
    const dy = p.y - m1[1];
    sw[0][0] += dx * dx;
    sw[0][1] += dx * dy;
    sw[1][0] += dx * dy;
    sw[1][1] += dy * dy;
  }
  // Tiny regularization if points are collinear
  sw[0][0] += 1e-4;
  sw[1][1] += 1e-4;

  const diff: [number, number] = [m1[0] - m0[0], m1[1] - m0[1]];
  const sb = [
    [diff[0] * diff[0], diff[0] * diff[1]],
    [diff[1] * diff[0], diff[1] * diff[1]],
  ];

  const rawW = solveLinearSystem(sw, diff) ?? [diff[0], diff[1]];
  const norm = Math.hypot(rawW[0], rawW[1]) || 1;
  const w: [number, number] = [rawW[0] / norm, rawW[1] / norm];

  const project = (p: { x: number; y: number }) => p.x * w[0] + p.y * w[1];
  const projected0 = c0.map(project);
  const projected1 = c1.map(project);

  const pm0 = mean(projected0);
  const pm1 = mean(projected1);
  const betweenVar = (pm1 - pm0) ** 2;
  const withinVar =
    projected0.reduce((a, v) => a + (v - pm0) ** 2, 0) +
    projected1.reduce((a, v) => a + (v - pm1) ** 2, 0);
  const fishersRatio = withinVar < 1e-9 ? betweenVar * 1e6 : betweenVar / withinVar;
  const threshold1D = (pm0 + pm1) / 2;

  // Also ensure eigen2x2 is imported/available if needed for multi-class later
  void eigen2x2;

  return {
    mean0: m0,
    mean1: m1,
    overallMean,
    sw,
    sb,
    w,
    fishersRatio,
    betweenVar,
    withinVar,
    projected0,
    projected1,
    threshold1D,
  };
}
