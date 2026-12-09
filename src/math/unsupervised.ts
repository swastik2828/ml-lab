import { covarianceMatrix, eigen2x2, standardize } from './statsAndLinearAlgebra';

export function euclideanDistance(p: number[], q: number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(p.length, q.length); i++) {
    sum += (p[i] - q[i]) ** 2;
  }
  return Math.sqrt(sum);
}

export function manhattanDistance(p: number[], q: number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(p.length, q.length); i++) {
    sum += Math.abs(p[i] - q[i]);
  }
  return sum;
}

export function minkowskiDistance(p: number[], q: number[], r: number): number {
  if (r <= 0) return 0;
  let sum = 0;
  for (let i = 0; i < Math.min(p.length, q.length); i++) {
    sum += Math.abs(p[i] - q[i]) ** r;
  }
  return sum ** (1 / r);
}

export function cosineDistance(p: number[], q: number[]): {
  distance: number;
  similarity: number;
} {
  let dotP = 0;
  let normP = 0;
  let normQ = 0;
  for (let i = 0; i < Math.min(p.length, q.length); i++) {
    dotP += p[i] * q[i];
    normP += p[i] * p[i];
    normQ += q[i] * q[i];
  }
  const denom = Math.sqrt(normP) * Math.sqrt(normQ);
  if (denom < 1e-12) return { distance: 1, similarity: 0 };
  const sim = Math.min(1, Math.max(-1, dotP / denom));
  return { similarity: sim, distance: 1 - sim };
}

export interface ClusterPoint2D {
  id: string;
  x: number;
  y: number;
}

/** Deterministic PRNG helper for reproducible K-Means / dataset generation */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function initKMeansCentroids(
  points: ClusterPoint2D[],
  k: number,
  method: 'random' | 'kmeans++',
  seed = 42
): [number, number][] {
  if (points.length === 0 || k <= 0) return [];
  const rng = mulberry32(seed);
  const clampedK = Math.min(k, points.length);

  if (method === 'random') {
    const indices = Array.from({ length: points.length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices.slice(0, clampedK).map((i) => [points[i].x, points[i].y]);
  }

  // K-Means++
  const firstIdx = Math.floor(rng() * points.length);
  const centroids: [number, number][] = [[points[firstIdx].x, points[firstIdx].y]];
  while (centroids.length < clampedK) {
    const distSq = points.map((p) => {
      let minD = Infinity;
      for (const c of centroids) {
        const d = (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2;
        if (d < minD) minD = d;
      }
      return minD;
    });
    const total = distSq.reduce((a, b) => a + b, 0);
    if (total <= 1e-12) {
      centroids.push([points[centroids.length].x, points[centroids.length].y]);
      continue;
    }
    let r = rng() * total;
    let chosen = 0;
    for (let i = 0; i < distSq.length; i++) {
      r -= distSq[i];
      if (r <= 0) {
        chosen = i;
        break;
      }
    }
    centroids.push([points[chosen].x, points[chosen].y]);
  }
  return centroids;
}

export function assignKMeansClusters(
  points: ClusterPoint2D[],
  centroids: [number, number][]
): { assignments: number[]; wcss: number } {
  if (centroids.length === 0) return { assignments: points.map(() => 0), wcss: 0 };
  let wcss = 0;
  const assignments = points.map((p) => {
    let bestC = 0;
    let bestD = Infinity;
    centroids.forEach((c, idx) => {
      const d = (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2;
      if (d < bestD) {
        bestD = d;
        bestC = idx;
      }
    });
    wcss += bestD;
    return bestC;
  });
  return { assignments, wcss };
}

export function updateKMeansCentroids(
  points: ClusterPoint2D[],
  assignments: number[],
  prevCentroids: [number, number][]
): { centroids: [number, number][]; maxShift: number } {
  const k = prevCentroids.length;
  const sums = Array.from({ length: k }, () => ({ x: 0, y: 0, count: 0 }));
  points.forEach((p, idx) => {
    const c = assignments[idx];
    if (sums[c]) {
      sums[c].x += p.x;
      sums[c].y += p.y;
      sums[c].count += 1;
    }
  });

  let maxShift = 0;
  const centroids: [number, number][] = prevCentroids.map((prev, c) => {
    if (sums[c].count === 0) return prev;
    const nx = sums[c].x / sums[c].count;
    const ny = sums[c].y / sums[c].count;
    const shift = Math.hypot(nx - prev[0], ny - prev[1]);
    if (shift > maxShift) maxShift = shift;
    return [nx, ny];
  });
  return { centroids, maxShift };
}

export function computeSilhouetteScore(
  points: ClusterPoint2D[],
  assignments: number[],
  k: number
): number {
  if (points.length < 2 || k < 2) return 0;
  const clusterIndices: number[][] = Array.from({ length: k }, () => []);
  assignments.forEach((c, i) => {
    if (clusterIndices[c]) clusterIndices[c].push(i);
  });
  const nonEmpty = clusterIndices.filter((arr) => arr.length > 0);
  if (nonEmpty.length < 2) return 0;

  let totalSil = 0;
  for (let i = 0; i < points.length; i++) {
    const ci = assignments[i];
    const own = clusterIndices[ci];
    if (own.length <= 1) continue;

    let aSum = 0;
    for (const j of own) {
      if (i !== j) {
        aSum += Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
      }
    }
    const a = aSum / (own.length - 1);

    let b = Infinity;
    for (let c = 0; c < k; c++) {
      if (c === ci || clusterIndices[c].length === 0) continue;
      let bSum = 0;
      for (const j of clusterIndices[c]) {
        bSum += Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
      }
      const avgD = bSum / clusterIndices[c].length;
      if (avgD < b) b = avgD;
    }

    const denom = Math.max(a, b);
    if (denom > 1e-12) totalSil += (b - a) / denom;
  }
  return totalSil / points.length;
}

export type LinkageType = 'single' | 'complete' | 'average' | 'ward';

export interface DendrogramNode {
  id: number;
  label?: string;
  pointIndices: number[];
  left?: DendrogramNode;
  right?: DendrogramNode;
  height: number;
  xOrder: number;
}

export interface MergeStep {
  step: number;
  leftId: number;
  rightId: number;
  newId: number;
  distance: number;
  clusterCountAfter: number;
}

export function runAgglomerativeClustering(
  points: { label: string; x: number; y: number }[],
  linkage: LinkageType
): {
  root: DendrogramNode | null;
  merges: MergeStep[];
  leavesOrder: DendrogramNode[];
} {
  const n = points.length;
  if (n === 0) return { root: null, merges: [], leavesOrder: [] };

  let active: DendrogramNode[] = points.map((p, idx) => ({
    id: idx,
    label: p.label,
    pointIndices: [idx],
    height: 0,
    xOrder: idx,
  }));

  const pairDist = (i: number, j: number) =>
    Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);

  const clusterDist = (a: DendrogramNode, b: DendrogramNode): number => {
    if (linkage === 'single') {
      let minD = Infinity;
      for (const i of a.pointIndices) {
        for (const j of b.pointIndices) {
          const d = pairDist(i, j);
          if (d < minD) minD = d;
        }
      }
      return minD;
    }
    if (linkage === 'complete') {
      let maxD = 0;
      for (const i of a.pointIndices) {
        for (const j of b.pointIndices) {
          const d = pairDist(i, j);
          if (d > maxD) maxD = d;
        }
      }
      return maxD;
    }
    if (linkage === 'average') {
      let sum = 0;
      for (const i of a.pointIndices) {
        for (const j of b.pointIndices) sum += pairDist(i, j);
      }
      return sum / (a.pointIndices.length * b.pointIndices.length);
    }
    // Ward's linkage
    const meanOf = (idxs: number[]) => {
      let sx = 0;
      let sy = 0;
      for (const idx of idxs) {
        sx += points[idx].x;
        sy += points[idx].y;
      }
      return [sx / idxs.length, sy / idxs.length];
    };
    const [ax, ay] = meanOf(a.pointIndices);
    const [bx, by] = meanOf(b.pointIndices);
    const na = a.pointIndices.length;
    const nb = b.pointIndices.length;
    return Math.sqrt(((2 * na * nb) / (na + nb)) * ((ax - bx) ** 2 + (ay - by) ** 2));
  };

  let nextId = n;
  const merges: MergeStep[] = [];
  let step = 1;

  while (active.length > 1) {
    let bestI = 0;
    let bestJ = 1;
    let bestD = Infinity;
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const d = clusterDist(active[i], active[j]);
        if (d < bestD) {
          bestD = d;
          bestI = i;
          bestJ = j;
        }
      }
    }
    const left = active[bestI];
    const right = active[bestJ];
    const merged: DendrogramNode = {
      id: nextId++,
      pointIndices: [...left.pointIndices, ...right.pointIndices],
      left,
      right,
      height: bestD,
      xOrder: 0,
    };
    merges.push({
      step: step++,
      leftId: left.id,
      rightId: right.id,
      newId: merged.id,
      distance: bestD,
      clusterCountAfter: active.length - 1,
    });

    active = active.filter((_, idx) => idx !== bestI && idx !== bestJ);
    active.push(merged);
  }

  const root = active[0];
  const leavesOrder: DendrogramNode[] = [];
  const assignOrder = (node: DendrogramNode): number => {
    if (!node.left && !node.right) {
      node.xOrder = leavesOrder.length;
      leavesOrder.push(node);
      return node.xOrder;
    }
    const lx = node.left ? assignOrder(node.left) : 0;
    const rx = node.right ? assignOrder(node.right) : lx;
    node.xOrder = (lx + rx) / 2;
    return node.xOrder;
  };
  assignOrder(root);

  return { root, merges, leavesOrder };
}

export function cutDendrogram(root: DendrogramNode | null, cutHeight: number): number[][] {
  if (!root) return [];
  const clusters: number[][] = [];
  const traverse = (node: DendrogramNode) => {
    if (node.height <= cutHeight || (!node.left && !node.right)) {
      clusters.push(node.pointIndices);
      return;
    }
    if (node.left) traverse(node.left);
    if (node.right) traverse(node.right);
  };
  traverse(root);
  return clusters;
}

export interface PCA2DResult {
  standardized: [number, number][];
  covMatrix: number[][];
  eigenvalues: [number, number];
  pc1: [number, number];
  pc2: [number, number];
  explainedVarianceRatio: [number, number];
  projected1D: number[];
  reconstructed2DFromPC1: [number, number][];
  reconstructionMSE: number;
}

export function computePCA2D(points: { x: number; y: number }[]): PCA2DResult {
  if (points.length < 2) {
    return {
      standardized: points.map(() => [0, 0]),
      covMatrix: [[1, 0], [0, 1]],
      eigenvalues: [1, 0],
      pc1: [1, 0],
      pc2: [0, 1],
      explainedVarianceRatio: [1, 0],
      projected1D: points.map(() => 0),
      reconstructed2DFromPC1: points.map(() => [0, 0]),
      reconstructionMSE: 0,
    };
  }

  const sx = standardize(points.map((p) => p.x));
  const sy = standardize(points.map((p) => p.y));
  const standardized: [number, number][] = points.map((_, i) => [
    sx.scaled[i],
    sy.scaled[i],
  ]);

  const covMatrix = covarianceMatrix(standardized, true);
  const eig = eigen2x2(covMatrix);

  let l1 = eig.eigenvalues[0] ?? 1;
  let l2 = eig.eigenvalues[1] ?? 0;
  let v1: [number, number] = eig.eigenvectors[0] ?? [1, 0];
  let v2: [number, number] = eig.eigenvectors[1] ?? [0, 1];

  if (l2 > l1) {
    [l1, l2] = [l2, l1];
    [v1, v2] = [v2, v1];
  }

  const totalVar = Math.max(1e-9, l1 + l2);
  const explainedVarianceRatio: [number, number] = [l1 / totalVar, l2 / totalVar];

  const projected1D = standardized.map(([zx, zy]) => zx * v1[0] + zy * v1[1]);
  const reconstructed2DFromPC1: [number, number][] = projected1D.map((proj) => [
    proj * v1[0],
    proj * v1[1],
  ]);

  let errSq = 0;
  for (let i = 0; i < standardized.length; i++) {
    errSq +=
      (standardized[i][0] - reconstructed2DFromPC1[i][0]) ** 2 +
      (standardized[i][1] - reconstructed2DFromPC1[i][1]) ** 2;
  }

  return {
    standardized,
    covMatrix,
    eigenvalues: [l1, l2],
    pc1: v1,
    pc2: v2,
    explainedVarianceRatio,
    projected1D,
    reconstructed2DFromPC1,
    reconstructionMSE: errSq / standardized.length,
  };
}

export interface AprioriItemset {
  items: string[];
  count: number;
  support: number;
  pruned: boolean;
}

export interface AprioriRule {
  antecedent: string[];
  consequent: string[];
  support: number;
  confidence: number;
  lift: number;
}

export interface AprioriLevel {
  k: number;
  candidates: AprioriItemset[];
  frequent: AprioriItemset[];
}

export function runApriori(
  transactions: string[][],
  minSupport: number,
  minConfidence: number
): {
  levels: AprioriLevel[];
  rules: AprioriRule[];
} {
  const n = transactions.length;
  if (n === 0) return { levels: [], rules: [] };

  const txSets = transactions.map((t) => new Set(t));
  const allItems = Array.from(new Set(transactions.flat())).sort();

  const countSupport = (items: string[]) => {
    let cnt = 0;
    for (const s of txSets) {
      if (items.every((it) => s.has(it))) cnt++;
    }
    return cnt;
  };

  const levels: AprioriLevel[] = [];
  const allFrequentMap = new Map<string, number>();

  // Level 1
  const c1: AprioriItemset[] = allItems.map((item) => {
    const cnt = countSupport([item]);
    const sup = cnt / n;
    return { items: [item], count: cnt, support: sup, pruned: sup + 1e-9 < minSupport };
  });
  const l1 = c1.filter((x) => !x.pruned);
  l1.forEach((x) => allFrequentMap.set(x.items.join('|'), x.support));
  levels.push({ k: 1, candidates: c1, frequent: l1 });

  let prevFreq = l1;
  let k = 2;
  while (prevFreq.length >= 2 && k <= 4) {
    const candidateKeys = new Set<string>();
    const candLists: string[][] = [];
    for (let i = 0; i < prevFreq.length; i++) {
      for (let j = i + 1; j < prevFreq.length; j++) {
        const union = Array.from(
          new Set([...prevFreq[i].items, ...prevFreq[j].items])
        ).sort();
        if (union.length === k) {
          const key = union.join('|');
          if (!candidateKeys.has(key)) {
            candidateKeys.add(key);
            candLists.push(union);
          }
        }
      }
    }

    const ck: AprioriItemset[] = candLists.map((items) => {
      // Apriori Downward Closure check: every (k-1)-subset must be frequent
      let hasInfrequentSubset = false;
      for (let omit = 0; omit < items.length; omit++) {
        const sub = items.filter((_, idx) => idx !== omit).join('|');
        if (!allFrequentMap.has(sub)) {
          hasInfrequentSubset = true;
          break;
        }
      }
      const cnt = countSupport(items);
      const sup = cnt / n;
      const pruned = hasInfrequentSubset || sup + 1e-9 < minSupport;
      return { items, count: cnt, support: sup, pruned };
    });

    const lk = ck.filter((x) => !x.pruned);
    if (ck.length === 0) break;
    lk.forEach((x) => allFrequentMap.set(x.items.join('|'), x.support));
    levels.push({ k, candidates: ck, frequent: lk });
    if (lk.length === 0) break;
    prevFreq = lk;
    k++;
  }

  // Generate association rules from frequent itemsets of size >= 2
  const rules: AprioriRule[] = [];
  for (const lvl of levels) {
    if (lvl.k < 2) continue;
    for (const freq of lvl.frequent) {
      const m = freq.items.length;
      // Non-empty proper subsets via bitmask
      for (let mask = 1; mask < (1 << m) - 1; mask++) {
        const ant: string[] = [];
        const cons: string[] = [];
        for (let b = 0; b < m; b++) {
          if (mask & (1 << b)) ant.push(freq.items[b]);
          else cons.push(freq.items[b]);
        }
        const supAnt = allFrequentMap.get(ant.join('|')) ?? countSupport(ant) / n;
        const supCons = allFrequentMap.get(cons.join('|')) ?? countSupport(cons) / n;
        const confidence = supAnt > 0 ? freq.support / supAnt : 0;
        const lift = supCons > 0 ? confidence / supCons : 0;
        if (confidence + 1e-9 >= minConfidence) {
          rules.push({
            antecedent: ant,
            consequent: cons,
            support: freq.support,
            confidence,
            lift,
          });
        }
      }
    }
  }

  rules.sort((a, b) => b.lift - a.lift || b.confidence - a.confidence);
  return { levels, rules };
}
