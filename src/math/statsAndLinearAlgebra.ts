/**
 * Statistical, Data Preparation, and Linear Algebra core utilities.
 * Written in pure TypeScript with edge-case validation for educational simulators.
 */

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

export function std(values: number[], sample = false): number {
  if (values.length === 0) return 0;
  if (sample && values.length < 2) return 0;
  const m = mean(values);
  const denom = sample ? values.length - 1 : values.length;
  const sqSum = values.reduce((acc, v) => acc + (v - m) ** 2, 0);
  return Math.sqrt(sqSum / denom);
}

/** Linear interpolation percentile (q in [0, 1]) */
export function quantile(values: number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function minMaxNormalize(values: number[]): {
  scaled: number[];
  min: number;
  max: number;
} {
  if (values.length === 0) return { scaled: [], min: 0, max: 0 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  if (range === 0) {
    return { scaled: values.map(() => 0), min, max };
  }
  return {
    scaled: values.map((v) => (v - min) / range),
    min,
    max,
  };
}

export function standardize(values: number[]): {
  scaled: number[];
  mean: number;
  std: number;
} {
  if (values.length === 0) return { scaled: [], mean: 0, std: 0 };
  const m = mean(values);
  const s = std(values, false);
  if (s === 0) {
    return { scaled: values.map(() => 0), mean: m, std: 0 };
  }
  return {
    scaled: values.map((v) => (v - m) / s),
    mean: m,
    std: s,
  };
}

export interface IQROutlierResult {
  q1: number;
  q3: number;
  iqr: number;
  lowerBound: number;
  upperBound: number;
  outlierIndices: number[];
}

export function detectOutliersIQR(values: number[]): IQROutlierResult {
  if (values.length === 0) {
    return { q1: 0, q3: 0, iqr: 0, lowerBound: 0, upperBound: 0, outlierIndices: [] };
  }
  const q1 = quantile(values, 0.25);
  const q3 = quantile(values, 0.75);
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  const outlierIndices: number[] = [];
  values.forEach((v, idx) => {
    if (v < lowerBound || v > upperBound) outlierIndices.push(idx);
  });
  return { q1, q3, iqr, lowerBound, upperBound, outlierIndices };
}

export interface ZScoreOutlierResult {
  mean: number;
  std: number;
  zScores: number[];
  outlierIndices: number[];
}

export function detectOutliersZScore(values: number[], threshold = 3): ZScoreOutlierResult {
  const m = mean(values);
  const s = std(values, false);
  const zScores = values.map((v) => (s === 0 ? 0 : (v - m) / s));
  const outlierIndices: number[] = [];
  zScores.forEach((z, idx) => {
    if (Math.abs(z) > threshold) outlierIndices.push(idx);
  });
  return { mean: m, std: s, zScores, outlierIndices };
}

export function dot(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) sum += a[i] * b[i];
  return sum;
}

export function vecNorm(a: number[]): number {
  return Math.sqrt(dot(a, a));
}

export function transpose(A: number[][]): number[][] {
  if (A.length === 0) return [];
  const rows = A.length;
  const cols = A[0].length;
  const res: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      res[c][r] = A[r][c];
    }
  }
  return res;
}

export function matMul(A: number[][], B: number[][]): number[][] {
  if (A.length === 0 || B.length === 0) return [];
  const m = A.length;
  const kA = A[0].length;
  const kB = B.length;
  const n = B[0].length;
  if (kA !== kB) {
    throw new Error(`Incompatible matrix shapes: (${m}x${kA}) and (${kB}x${n})`);
  }
  const res: number[][] = Array.from({ length: m }, () => Array(n).fill(0));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < kA; k++) {
        sum += A[i][k] * B[k][j];
      }
      res[i][j] = sum;
    }
  }
  return res;
}

export function determinant2x2(M: number[][]): number {
  return M[0][0] * M[1][1] - M[0][1] * M[1][0];
}

export function determinant3x3(M: number[][]): number {
  const [[a, b, c], [d, e, f], [g, h, i]] = M;
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

export function inverse2x2(M: number[][]): number[][] | null {
  const det = determinant2x2(M);
  if (Math.abs(det) < 1e-10) return null;
  return [
    [M[1][1] / det, -M[0][1] / det],
    [-M[1][0] / det, M[0][0] / det],
  ];
}

export function inverse3x3(M: number[][]): number[][] | null {
  const det = determinant3x3(M);
  if (Math.abs(det) < 1e-10) return null;
  const [[a, b, c], [d, e, f], [g, h, i]] = M;
  const cofactors = [
    [e * i - f * h, -(d * i - f * g), d * h - e * g],
    [-(b * i - c * h), a * i - c * g, -(a * h - b * g)],
    [b * f - c * e, -(a * f - c * d), a * e - b * d],
  ];
  const adj = transpose(cofactors);
  return adj.map((row) => row.map((v) => v / det));
}

export function matrixRank(M: number[][]): number {
  if (M.length === 0 || M[0].length === 0) return 0;
  const rows = M.length;
  const cols = M[0].length;
  const A = M.map((r) => [...r]);
  let rank = 0;
  for (let col = 0; col < cols && rank < rows; col++) {
    let pivot = rank;
    for (let r = rank + 1; r < rows; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
    }
    if (Math.abs(A[pivot][col]) < 1e-9) continue;
    [A[rank], A[pivot]] = [A[pivot], A[rank]];
    const div = A[rank][col];
    for (let c = col; c < cols; c++) A[rank][c] /= div;
    for (let r = 0; r < rows; r++) {
      if (r !== rank && Math.abs(A[r][col]) > 1e-9) {
        const factor = A[r][col];
        for (let c = col; c < cols; c++) {
          A[r][c] -= factor * A[rank][c];
        }
      }
    }
    rank++;
  }
  return rank;
}

export interface MatrixPropertiesInfo {
  rows: number;
  cols: number;
  isSquare: boolean;
  isIdentity: boolean;
  isDiagonal: boolean;
  isSymmetric: boolean;
  isOrthogonal: boolean;
  determinant: number | null;
  isSingular: boolean;
  inverse: number[][] | null;
  rank: number;
}

export function inspectMatrixProperties(M: number[][]): MatrixPropertiesInfo {
  const rows = M.length;
  const cols = rows > 0 ? M[0].length : 0;
  const isSquare = rows === cols && rows > 0;
  const eps = 1e-6;

  let isIdentity = isSquare;
  let isDiagonal = isSquare;
  let isSymmetric = isSquare;

  if (isSquare) {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i === j && Math.abs(M[i][j] - 1) > eps) isIdentity = false;
        if (i !== j && Math.abs(M[i][j]) > eps) {
          isIdentity = false;
          isDiagonal = false;
        }
        if (Math.abs(M[i][j] - M[j][i]) > eps) isSymmetric = false;
      }
    }
  }

  let isOrthogonal = false;
  if (isSquare) {
    const qtq = matMul(transpose(M), M);
    isOrthogonal = true;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const target = i === j ? 1 : 0;
        if (Math.abs(qtq[i][j] - target) > 1e-4) isOrthogonal = false;
      }
    }
  }

  let determinant: number | null = null;
  let inverse: number[][] | null = null;
  if (isSquare && rows === 2) {
    determinant = determinant2x2(M);
    inverse = inverse2x2(M);
  } else if (isSquare && rows === 3) {
    determinant = determinant3x3(M);
    inverse = inverse3x3(M);
  }

  const isSingular = determinant !== null && Math.abs(determinant) < 1e-9;
  const rank = matrixRank(M);

  return {
    rows,
    cols,
    isSquare,
    isIdentity,
    isDiagonal,
    isSymmetric,
    isOrthogonal,
    determinant,
    isSingular,
    inverse,
    rank,
  };
}

export interface Eigen2x2Result {
  hasRealEigenvalues: boolean;
  trace: number;
  det: number;
  discriminant: number;
  eigenvalues: number[];
  eigenvectors: [number, number][];
  steps: string[];
}

/**
 * Computes exact eigenvalues and unit eigenvectors for a 2x2 matrix [[a, b], [c, d]].
 */
export function eigen2x2(M: number[][]): Eigen2x2Result {
  const a = M[0][0];
  const b = M[0][1];
  const c = M[1][0];
  const d = M[1][1];
  const trace = a + d;
  const det = a * d - b * c;
  const discriminant = trace * trace - 4 * det;

  const steps: string[] = [
    `Characteristic equation: det(A - λI) = λ² - (trace)λ + det = 0`,
    `Trace = ${a.toFixed(2)} + ${d.toFixed(2)} = ${trace.toFixed(2)}`,
    `Determinant = (${a.toFixed(2)})(${d.toFixed(2)}) - (${b.toFixed(2)})(${c.toFixed(2)}) = ${det.toFixed(2)}`,
    `Discriminant Δ = T² - 4D = ${discriminant.toFixed(3)}`,
  ];

  if (discriminant < -1e-9) {
    steps.push('Δ < 0: Complex eigenvalues (matrix involves pure rotation with no real fixed axis).');
    return {
      hasRealEigenvalues: false,
      trace,
      det,
      discriminant,
      eigenvalues: [],
      eigenvectors: [],
      steps,
    };
  }

  const sqrtDisc = Math.sqrt(Math.max(0, discriminant));
  const l1 = (trace + sqrtDisc) / 2;
  const l2 = (trace - sqrtDisc) / 2;

  const findUnitEigenvector = (lambda: number, fallbackIdx: number): [number, number] => {
    // Solve (a - lambda)x + b y = 0  and  c x + (d - lambda) y = 0
    const r1x = a - lambda;
    const r1y = b;
    const r2x = c;
    const r2y = d - lambda;

    let vx = 0;
    let vy = 0;
    if (Math.hypot(r1x, r1y) >= Math.hypot(r2x, r2y) && Math.hypot(r1x, r1y) > 1e-8) {
      vx = -r1y;
      vy = r1x;
    } else if (Math.hypot(r2x, r2y) > 1e-8) {
      vx = -r2y;
      vy = r2x;
    } else {
      // Scalar multiple of identity: any axis is an eigenvector
      return fallbackIdx === 0 ? [1, 0] : [0, 1];
    }
    const norm = Math.hypot(vx, vy);
    if (norm < 1e-10) return fallbackIdx === 0 ? [1, 0] : [0, 1];
    // Canonical sign for visual consistency
    if (vx < -1e-8 || (Math.abs(vx) <= 1e-8 && vy < 0)) {
      vx = -vx;
      vy = -vy;
    }
    const ux = vx / norm;
    const uy = vy / norm;
    return [Math.abs(ux) < 1e-12 ? 0 : ux, Math.abs(uy) < 1e-12 ? 0 : uy];
  };

  const v1 = findUnitEigenvector(l1, 0);
  const v2 = findUnitEigenvector(l2, 1);

  steps.push(`λ₁ = (${trace.toFixed(2)} + √${Math.max(0, discriminant).toFixed(2)}) / 2 = ${l1.toFixed(3)}`);
  steps.push(`λ₂ = (${trace.toFixed(2)} - √${Math.max(0, discriminant).toFixed(2)}) / 2 = ${l2.toFixed(3)}`);
  steps.push(`v₁ ≈ [${v1[0].toFixed(3)}, ${v1[1].toFixed(3)}], v₂ ≈ [${v2[0].toFixed(3)}, ${v2[1].toFixed(3)}]`);

  return {
    hasRealEigenvalues: true,
    trace,
    det,
    discriminant,
    eigenvalues: [l1, l2],
    eigenvectors: [v1, v2],
    steps,
  };
}

/**
 * Solves A * x = b using Gaussian elimination with partial pivoting + optional ridge damping.
 */
export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  if (n === 0 || b.length !== n) return null;
  const M = A.map((row, idx) => [...row, b[idx]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < 1e-11) return null;
    [M[col], M[pivot]] = [M[pivot], M[col]];

    const div = M[col][col];
    for (let c = col; c <= n; c++) M[col][c] /= div;

    for (let r = 0; r < n; r++) {
      if (r !== col) {
        const factor = M[r][col];
        for (let c = col; c <= n; c++) {
          M[r][c] -= factor * M[col][c];
        }
      }
    }
  }
  return M.map((row) => row[n]);
}

export function covarianceMatrix(data: number[][], sample = true): number[][] {
  const n = data.length;
  if (n === 0) return [];
  const d = data[0].length;
  const means = Array(d).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < d; j++) means[j] += data[i][j];
  }
  for (let j = 0; j < d; j++) means[j] /= n;

  const denom = sample && n > 1 ? n - 1 : n;
  const cov: number[][] = Array.from({ length: d }, () => Array(d).fill(0));
  for (let i = 0; i < d; i++) {
    for (let j = i; j < d; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += (data[k][i] - means[i]) * (data[k][j] - means[j]);
      }
      const val = sum / denom;
      cov[i][j] = val;
      cov[j][i] = val;
    }
  }
  return cov;
}

export function normalEquationWeights(X: number[][], y: number[]): number[] | null {
  if (X.length === 0 || X.length !== y.length) return null;
  const XT = transpose(X);
  const XTX = matMul(XT, X);
  const XTy = XT.map((row) => dot(row, y));
  return solveLinearSystem(XTX, XTy);
}
