import { standardize } from './statsAndLinearAlgebra';

export function sigmoid(z: number): number {
  if (z >= 0) {
    const ez = Math.exp(-z);
    return 1 / (1 + ez);
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

export function binaryCrossEntropy(yTrue: number, pPred: number): number {
  const eps = 1e-12;
  const p = Math.min(1 - eps, Math.max(eps, pPred));
  return -(yTrue * Math.log(p) + (1 - yTrue) * Math.log(1 - p));
}

export interface NaiveBayesWordStat {
  word: string;
  spamCount: number;
  hamCount: number;
  pGivenSpam: number;
  pGivenHam: number;
}

export interface NaiveBayesResult {
  priorSpam: number;
  priorHam: number;
  wordStats: NaiveBayesWordStat[];
  unnormalizedSpam: number;
  unnormalizedHam: number;
  posteriorSpam: number;
  posteriorHam: number;
  prediction: 'Spam' | 'Not Spam';
}

export function evaluateMultinomialNaiveBayes(
  emailWords: string[],
  spamWordCounts: Record<string, number>,
  hamWordCounts: Record<string, number>,
  totalSpamEmails: number,
  totalHamEmails: number,
  laplaceAlpha = 1
): NaiveBayesResult {
  const vocab = Array.from(
    new Set([
      ...Object.keys(spamWordCounts),
      ...Object.keys(hamWordCounts),
      ...emailWords,
    ])
  );
  const V = Math.max(1, vocab.length);
  const totalSpamWords = Object.values(spamWordCounts).reduce((a, b) => a + b, 0);
  const totalHamWords = Object.values(hamWordCounts).reduce((a, b) => a + b, 0);

  const totalEmails = Math.max(1, totalSpamEmails + totalHamEmails);
  const priorSpam = totalSpamEmails / totalEmails;
  const priorHam = totalHamEmails / totalEmails;

  let logSpam = Math.log(Math.max(1e-12, priorSpam));
  let logHam = Math.log(Math.max(1e-12, priorHam));
  let unnormSpam = priorSpam;
  let unnormHam = priorHam;

  const wordStats: NaiveBayesWordStat[] = emailWords.map((w) => {
    const sc = spamWordCounts[w] ?? 0;
    const hc = hamWordCounts[w] ?? 0;
    const pSpam = (sc + laplaceAlpha) / (totalSpamWords + laplaceAlpha * V);
    const pHam = (hc + laplaceAlpha) / (totalHamWords + laplaceAlpha * V);
    unnormSpam *= pSpam;
    unnormHam *= pHam;
    logSpam += pSpam > 0 ? Math.log(pSpam) : -30;
    logHam += pHam > 0 ? Math.log(pHam) : -30;
    return {
      word: w,
      spamCount: sc,
      hamCount: hc,
      pGivenSpam: pSpam,
      pGivenHam: pHam,
    };
  });

  // Log-sum-exp for numerical stability
  let posteriorSpam = 0.5;
  if (unnormSpam === 0 && unnormHam === 0) {
    const maxLog = Math.max(logSpam, logHam);
    const eS = Math.exp(logSpam - maxLog);
    const eH = Math.exp(logHam - maxLog);
    posteriorSpam = eS / (eS + eH);
  } else {
    const denom = unnormSpam + unnormHam;
    posteriorSpam = denom > 0 ? unnormSpam / denom : 0.5;
  }

  return {
    priorSpam,
    priorHam,
    wordStats,
    unnormalizedSpam: unnormSpam,
    unnormalizedHam: unnormHam,
    posteriorSpam,
    posteriorHam: 1 - posteriorSpam,
    prediction: posteriorSpam >= 0.5 ? 'Spam' : 'Not Spam',
  };
}

export interface LabeledPoint2D {
  id: string;
  x: number;
  y: number;
  label: 0 | 1;
}

export interface KNNNeighborInfo {
  point: LabeledPoint2D;
  distance: number;
}

export function classifyKNN(
  trainPoints: LabeledPoint2D[],
  query: { x: number; y: number },
  k: number,
  useScaling = false
): {
  neighbors: KNNNeighborInfo[];
  votes0: number;
  votes1: number;
  predictedLabel: 0 | 1;
} {
  if (trainPoints.length === 0) {
    return { neighbors: [], votes0: 0, votes1: 0, predictedLabel: 0 };
  }
  let qx = query.x;
  let qy = query.y;
  let xs = trainPoints.map((p) => p.x);
  let ys = trainPoints.map((p) => p.y);

  if (useScaling) {
    const sx = standardize(xs);
    const sy = standardize(ys);
    xs = sx.scaled;
    ys = sy.scaled;
    qx = sx.std > 0 ? (query.x - sx.mean) / sx.std : 0;
    qy = sy.std > 0 ? (query.y - sy.mean) / sy.std : 0;
  }

  const withDist = trainPoints.map((pt, i) => ({
    point: pt,
    distance: Math.hypot(xs[i] - qx, ys[i] - qy),
  }));

  withDist.sort((a, b) => a.distance - b.distance);
  const clampedK = Math.max(1, Math.min(k, withDist.length));
  const neighbors = withDist.slice(0, clampedK);
  const votes0 = neighbors.filter((n) => n.point.label === 0).length;
  const votes1 = neighbors.filter((n) => n.point.label === 1).length;

  return {
    neighbors,
    votes0,
    votes1,
    predictedLabel: votes1 > votes0 ? 1 : 0,
  };
}

export interface LinearSVMResult {
  w: [number, number];
  b: number;
  supportVectorIds: string[];
  marginWidth: number;
}

/**
 * Trains a soft-margin Linear SVM in 2D using dual coordinate ascent (simplified SMO).
 * Labels are 0 -> -1, 1 -> +1.
 */
export function trainLinearSVM2D(
  points: LabeledPoint2D[],
  C: number
): LinearSVMResult {
  const n = points.length;
  if (n < 2) {
    return { w: [1, 0], b: 0, supportVectorIds: [], marginWidth: 0 };
  }

  const y = points.map((p) => (p.label === 1 ? 1 : -1));
  const alpha = Array(n).fill(0);
  let b = 0;

  const K = (i: number, j: number) =>
    points[i].x * points[j].x + points[i].y * points[j].y;

  const maxPasses = 40;
  const tol = 1e-4;
  let passes = 0;
  let iter = 0;

  while (passes < maxPasses && iter < 800) {
    let numChanged = 0;
    iter++;
    for (let i = 0; i < n; i++) {
      let Ei = b - y[i];
      for (let k = 0; k < n; k++) Ei += alpha[k] * y[k] * K(k, i);

      if (
        (y[i] * Ei < -tol && alpha[i] < C) ||
        (y[i] * Ei > tol && alpha[i] > 0)
      ) {
        const j = (i + 1 + (iter % Math.max(1, n - 1))) % n;
        if (j === i) continue;

        let Ej = b - y[j];
        for (let k = 0; k < n; k++) Ej += alpha[k] * y[k] * K(k, j);

        const aiOld = alpha[i];
        const ajOld = alpha[j];

        let L = 0;
        let H = C;
        if (y[i] !== y[j]) {
          L = Math.max(0, ajOld - aiOld);
          H = Math.min(C, C + ajOld - aiOld);
        } else {
          L = Math.max(0, aiOld + ajOld - C);
          H = Math.min(C, aiOld + ajOld);
        }
        if (Math.abs(L - H) < 1e-9) continue;

        const eta = 2 * K(i, j) - K(i, i) - K(j, j);
        if (eta >= -1e-9) continue;

        let ajNew = ajOld - (y[j] * (Ei - Ej)) / eta;
        ajNew = Math.min(H, Math.max(L, ajNew));
        if (Math.abs(ajNew - ajOld) < 1e-5) continue;

        const aiNew = aiOld + y[i] * y[j] * (ajOld - ajNew);

        const b1 =
          b -
          Ei -
          y[i] * (aiNew - aiOld) * K(i, i) -
          y[j] * (ajNew - ajOld) * K(i, j);
        const b2 =
          b -
          Ej -
          y[i] * (aiNew - aiOld) * K(i, j) -
          y[j] * (ajNew - ajOld) * K(j, j);

        if (aiNew > 0 && aiNew < C) b = b1;
        else if (ajNew > 0 && ajNew < C) b = b2;
        else b = (b1 + b2) / 2;

        alpha[i] = aiNew;
        alpha[j] = ajNew;
        numChanged++;
      }
    }
    passes = numChanged === 0 ? passes + 1 : 0;
  }

  let wx = 0;
  let wy = 0;
  const supportVectorIds: string[] = [];
  for (let i = 0; i < n; i++) {
    wx += alpha[i] * y[i] * points[i].x;
    wy += alpha[i] * y[i] * points[i].y;
    if (alpha[i] > 1e-4) supportVectorIds.push(points[i].id);
  }

  const wNorm = Math.hypot(wx, wy);
  const marginWidth = wNorm > 1e-8 ? 2 / wNorm : 0;

  return { w: [wx, wy], b, supportVectorIds, marginWidth };
}

export type KernelType = 'linear' | 'poly' | 'rbf';

export interface KernelSVMModel {
  predictScore: (x: number, y: number) => number;
  supportVectorIds: string[];
}

export function trainKernelSVM2D(
  points: LabeledPoint2D[],
  kernel: KernelType,
  C: number,
  gamma = 1,
  degree = 3
): KernelSVMModel {
  const n = points.length;
  if (n === 0) return { predictScore: () => 0, supportVectorIds: [] };

  const evalKernel = (ax: number, ay: number, bx: number, by: number): number => {
    if (kernel === 'linear') return ax * bx + ay * by;
    if (kernel === 'poly') return (ax * bx + ay * by + 1) ** degree;
    const d2 = (ax - bx) ** 2 + (ay - by) ** 2;
    return Math.exp(-gamma * d2);
  };

  const y = points.map((p) => (p.label === 1 ? 1 : -1));
  const Kmat: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      evalKernel(points[i].x, points[i].y, points[j].x, points[j].y)
    )
  );

  const alpha = Array(n).fill(0);
  let b = 0;
  let passes = 0;
  let iter = 0;

  while (passes < 30 && iter < 600) {
    let numChanged = 0;
    iter++;
    for (let i = 0; i < n; i++) {
      let Ei = b - y[i];
      for (let k = 0; k < n; k++) Ei += alpha[k] * y[k] * Kmat[k][i];

      if (
        (y[i] * Ei < -1e-3 && alpha[i] < C) ||
        (y[i] * Ei > 1e-3 && alpha[i] > 0)
      ) {
        const j = (i + 1 + (iter % Math.max(1, n - 1))) % n;
        if (j === i) continue;

        let Ej = b - y[j];
        for (let k = 0; k < n; k++) Ej += alpha[k] * y[k] * Kmat[k][j];

        const aiOld = alpha[i];
        const ajOld = alpha[j];
        let L = 0;
        let H = C;
        if (y[i] !== y[j]) {
          L = Math.max(0, ajOld - aiOld);
          H = Math.min(C, C + ajOld - aiOld);
        } else {
          L = Math.max(0, aiOld + ajOld - C);
          H = Math.min(C, aiOld + ajOld);
        }
        if (Math.abs(L - H) < 1e-9) continue;

        const eta = 2 * Kmat[i][j] - Kmat[i][i] - Kmat[j][j];
        if (eta >= -1e-9) continue;

        let ajNew = ajOld - (y[j] * (Ei - Ej)) / eta;
        ajNew = Math.min(H, Math.max(L, ajNew));
        if (Math.abs(ajNew - ajOld) < 1e-5) continue;

        const aiNew = aiOld + y[i] * y[j] * (ajOld - ajNew);
        const b1 =
          b -
          Ei -
          y[i] * (aiNew - aiOld) * Kmat[i][i] -
          y[j] * (ajNew - ajOld) * Kmat[i][j];
        const b2 =
          b -
          Ej -
          y[i] * (aiNew - aiOld) * Kmat[i][j] -
          y[j] * (ajNew - ajOld) * Kmat[j][j];

        if (aiNew > 0 && aiNew < C) b = b1;
        else if (ajNew > 0 && ajNew < C) b = b2;
        else b = (b1 + b2) / 2;

        alpha[i] = aiNew;
        alpha[j] = ajNew;
        numChanged++;
      }
    }
    passes = numChanged === 0 ? passes + 1 : 0;
  }

  const supportVectorIds = points
    .filter((_, i) => alpha[i] > 1e-4)
    .map((p) => p.id);

  const predictScore = (x: number, yVal: number) => {
    let score = b;
    for (let i = 0; i < n; i++) {
      if (alpha[i] > 1e-7) {
        score += alpha[i] * y[i] * evalKernel(points[i].x, points[i].y, x, yVal);
      }
    }
    return score;
  };

  return { predictScore, supportVectorIds };
}

export interface TreeSample {
  features: Record<string, number>;
  label: string;
}

export interface CandidateSplitInfo {
  feature: string;
  threshold: number;
  parentImpurity: number;
  weightedChildImpurity: number;
  gain: number;
  leftCount: number;
  rightCount: number;
}

export interface DecisionTreeNode {
  id: string;
  depth: number;
  samples: number;
  classCounts: Record<string, number>;
  impurity: number;
  predictedClass: string;
  isLeaf: boolean;
  splitFeature?: string;
  splitThreshold?: number;
  gain?: number;
  candidates?: CandidateSplitInfo[];
  left?: DecisionTreeNode;
  right?: DecisionTreeNode;
}

export function giniImpurity(counts: Record<string, number>, total: number): number {
  if (total === 0) return 0;
  let sumSq = 0;
  for (const c of Object.values(counts)) {
    const p = c / total;
    sumSq += p * p;
  }
  return 1 - sumSq;
}

export function entropyImpurity(counts: Record<string, number>, total: number): number {
  if (total === 0) return 0;
  let ent = 0;
  for (const c of Object.values(counts)) {
    if (c > 0) {
      const p = c / total;
      ent -= p * Math.log2(p);
    }
  }
  return ent;
}

export function buildDecisionTree(
  data: TreeSample[],
  featureNames: string[],
  criterion: 'gini' | 'entropy',
  maxDepth: number,
  minSamplesSplit: number,
  depth = 0,
  nodeId = 'root'
): DecisionTreeNode {
  const counts: Record<string, number> = {};
  for (const row of data) {
    counts[row.label] = (counts[row.label] ?? 0) + 1;
  }
  const total = data.length;
  const impurityFn = criterion === 'gini' ? giniImpurity : entropyImpurity;
  const parentImpurity = impurityFn(counts, total);

  let predictedClass = Object.keys(counts)[0] ?? 'Yes';
  let bestCount = -1;
  for (const [lbl, cnt] of Object.entries(counts)) {
    if (cnt > bestCount) {
      bestCount = cnt;
      predictedClass = lbl;
    }
  }

  const isPure = Object.keys(counts).length <= 1;
  if (isPure || depth >= maxDepth || total < minSamplesSplit) {
    return {
      id: nodeId,
      depth,
      samples: total,
      classCounts: counts,
      impurity: parentImpurity,
      predictedClass,
      isLeaf: true,
    };
  }

  const candidates: CandidateSplitInfo[] = [];
  let bestSplit: CandidateSplitInfo | null = null;

  for (const feat of featureNames) {
    const uniqueVals = Array.from(new Set(data.map((r) => r.features[feat]))).sort(
      (a, b) => a - b
    );
    for (let i = 0; i < uniqueVals.length - 1; i++) {
      const thresh = (uniqueVals[i] + uniqueVals[i + 1]) / 2;
      const leftRows = data.filter((r) => r.features[feat] <= thresh);
      const rightRows = data.filter((r) => r.features[feat] > thresh);
      if (leftRows.length === 0 || rightRows.length === 0) continue;

      const lCounts: Record<string, number> = {};
      const rCounts: Record<string, number> = {};
      for (const r of leftRows) lCounts[r.label] = (lCounts[r.label] ?? 0) + 1;
      for (const r of rightRows) rCounts[r.label] = (rCounts[r.label] ?? 0) + 1;

      const weighted =
        (leftRows.length / total) * impurityFn(lCounts, leftRows.length) +
        (rightRows.length / total) * impurityFn(rCounts, rightRows.length);
      const gain = parentImpurity - weighted;

      const info: CandidateSplitInfo = {
        feature: feat,
        threshold: thresh,
        parentImpurity,
        weightedChildImpurity: weighted,
        gain,
        leftCount: leftRows.length,
        rightCount: rightRows.length,
      };
      candidates.push(info);
      if (!bestSplit || gain > bestSplit.gain) bestSplit = info;
    }
  }

  if (!bestSplit || bestSplit.gain <= 1e-9) {
    return {
      id: nodeId,
      depth,
      samples: total,
      classCounts: counts,
      impurity: parentImpurity,
      predictedClass,
      isLeaf: true,
      candidates,
    };
  }

  const leftData = data.filter(
    (r) => r.features[bestSplit!.feature] <= bestSplit!.threshold
  );
  const rightData = data.filter(
    (r) => r.features[bestSplit!.feature] > bestSplit!.threshold
  );

  return {
    id: nodeId,
    depth,
    samples: total,
    classCounts: counts,
    impurity: parentImpurity,
    predictedClass,
    isLeaf: false,
    splitFeature: bestSplit.feature,
    splitThreshold: bestSplit.threshold,
    gain: bestSplit.gain,
    candidates: candidates.sort((a, b) => b.gain - a.gain).slice(0, 6),
    left: buildDecisionTree(
      leftData,
      featureNames,
      criterion,
      maxDepth,
      minSamplesSplit,
      depth + 1,
      `${nodeId}L`
    ),
    right: buildDecisionTree(
      rightData,
      featureNames,
      criterion,
      maxDepth,
      minSamplesSplit,
      depth + 1,
      `${nodeId}R`
    ),
  };
}

export interface ClassificationMetricsResult {
  total: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  fpr: number;
  tpr: number;
}

export function computeClassificationMetrics(
  tp: number,
  fp: number,
  fn: number,
  tn: number
): ClassificationMetricsResult {
  const total = tp + fp + fn + tn;
  const accuracy = total > 0 ? (tp + tn) / total : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 =
    precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
  return { total, accuracy, precision, recall, f1, fpr, tpr: recall };
}

export interface ROCPoint {
  threshold: number;
  fpr: number;
  tpr: number;
}

export function computeROCAndAUC(
  scores: { prob: number; actual: 0 | 1 }[]
): { curve: ROCPoint[]; auc: number } {
  const thresholds = Array.from({ length: 21 }, (_, i) => i * 0.05);
  const curve: ROCPoint[] = thresholds.map((t) => {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    let tn = 0;
    for (const s of scores) {
      const pred = s.prob >= t ? 1 : 0;
      if (pred === 1 && s.actual === 1) tp++;
      else if (pred === 1 && s.actual === 0) fp++;
      else if (pred === 0 && s.actual === 1) fn++;
      else tn++;
    }
    const tpr = tp + fn > 0 ? tp / (tp + fn) : 0;
    const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
    return { threshold: t, fpr, tpr };
  });

  // Sort by fpr ascending for trapezoidal AUC
  const sorted = [...curve].sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
  let auc = 0;
  for (let i = 1; i < sorted.length; i++) {
    const dx = sorted[i].fpr - sorted[i - 1].fpr;
    const avgY = (sorted[i].tpr + sorted[i - 1].tpr) / 2;
    auc += dx * avgY;
  }

  return { curve: sorted, auc };
}
