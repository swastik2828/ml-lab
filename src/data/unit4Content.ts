import { TopicContent } from '../types/syllabus';
import { SYLLABUS_TOPICS } from './syllabus';

const metaOf = (id: string) => {
  const m = SYLLABUS_TOPICS.find((t) => t.id === id);
  if (!m) throw new Error(`Missing topic meta: ${id}`);
  return m;
};

export const UNIT4_CONTENT: TopicContent[] = [
  {
    meta: metaOf('4.1-clustering-distances'),
    concept: {
      analogyTitle: 'Four Ways to Group Crowds & Four Rulers to Measure Closeness',
      analogyText:
        'Clustering groups unlabeled points so buddies inside the same cluster look alike while outsiders look different. How do we measure "alike"? Think of 4 rulers: Euclidean is "as the crow flies" straight-line distance; Manhattan is a taxi driving city street blocks; Minkowski is a master dial where r=1 gives Manhattan and r=2 gives Euclidean; and Cosine Distance checks the angle between two arrows—ignoring length so a 200-word and 2,000-word article on Cricket still align closely!',
      realLifeExample:
        'Use Euclidean for continuous numerical tables, Manhattan for grid/high-dimensional data (less sensitive to outliers), and Cosine Distance for TF-IDF text documents.',
      simplePoints: [
        '4 Clustering Approaches: Partitioning (K-Means), Hierarchical (Agglomerative), Density-Based (DBSCAN — weird shapes + noise flags), Distribution-Based (GMM — overlapping bell curves).',
        'Euclidean: √(Σ(pᵢ − qᵢ)²) — straight line.',
        'Manhattan: Σ|pᵢ − qᵢ| — taxi along city blocks.',
        'Minkowski: (Σ|pᵢ − qᵢ|^r)^(1/r) — master formula (r=1 Manhattan, r=2 Euclidean).',
        'Cosine Distance: 1 − [(p · q) / (||p|| ||q||)] — angle between vectors, ignoring magnitude.',
      ],
    },
    formulas: [
      {
        id: 'minkowski-cosine',
        title: 'Minkowski & Cosine Distance',
        formula: 'Minkowski = (Σ|pᵢ − qᵢ|^r)^(1/r)   |   Cosine Dist = 1 − (p·q)/(||p|| ||q||)',
        whyItExists: 'Provides a tunable geometric ruler (r=1 Manhattan, r=2 Euclidean) plus an angle-based ruler immune to document length.',
        symbols: [
          { symbol: 'p, q', meaning: 'Two feature vectors' },
          { symbol: 'r', meaning: 'Minkowski order parameter (1 = Manhattan, 2 = Euclidean)' },
          { symbol: '||p||', meaning: 'Vector length √(p₁² + p₂² + ...)' },
        ],
        stepsDescription: [
          'Compute coordinate gaps |p₁−q₁| and |p₂−q₂|.',
          'Raise each gap to power r, sum, and take (1/r)-th root.',
          'For Cosine, divide dot product by product of norms and subtract from 1.',
        ],
        params: [
          { key: 'p1', label: 'p₁', defaultValue: 1, min: 0, max: 10, step: 1 },
          { key: 'p2', label: 'p₂', defaultValue: 2, min: 0, max: 10, step: 1 },
          { key: 'q1', label: 'q₁', defaultValue: 4, min: 0, max: 10, step: 1 },
          { key: 'q2', label: 'q₂', defaultValue: 6, min: 0, max: 10, step: 1 },
          { key: 'r', label: 'Minkowski r', defaultValue: 2, min: 1, max: 5, step: 1 },
        ],
        evaluate: (v) => {
          const dx = Math.abs(v.p1 - v.q1);
          const dy = Math.abs(v.p2 - v.q2);
          const mink = (dx ** v.r + dy ** v.r) ** (1 / v.r);
          const dot = v.p1 * v.q1 + v.p2 * v.q2;
          const denom = Math.hypot(v.p1, v.p2) * Math.hypot(v.q1, v.q2);
          const cosDist = denom > 0 ? 1 - dot / denom : 1;
          return {
            steps: [
              `|Δx| = ${dx}, |Δy| = ${dy}`,
              `Minkowski (r=${v.r}) = (${dx}^${v.r} + ${dy}^${v.r})^(1/${v.r}) = ${mink.toFixed(3)}`,
              `Cosine Similarity = ${denom > 0 ? (dot / denom).toFixed(3) : '0'} → Cosine Distance = ${cosDist.toFixed(3)}`,
            ],
            resultLabel: `Minkowski(r=${v.r}) | Cosine Dist`,
            resultValue: `${mink.toFixed(2)} | ${cosDist.toFixed(3)}`,
            interpretation:
              v.r === 1
                ? 'r = 1 gives exact Manhattan distance!'
                : v.r === 2
                ? 'r = 2 gives exact Euclidean distance!'
                : 'Higher r weights the single largest coordinate difference even more.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q4-1-1',
        topicId: '4.1-clustering-distances',
        unitId: 'unit4',
        kind: 'numerical',
        prompt: 'Between p = (1, 1) and q = (4, 5), what are Euclidean and Manhattan distances?',
        options: ['Euclidean = 5, Manhattan = 7', 'Euclidean = 7, Manhattan = 5', 'Euclidean = 3, Manhattan = 4', 'Both = 5'],
        correctIndex: 0,
        explanationCorrect: 'Δx = 3, Δy = 4 → Euclidean = √(3²+4²) = 5; Manhattan = 3 + 4 = 7.',
        explanationWrong: 'Euclidean = √(9+16) = 5; Manhattan = |1−4| + |1−5| = 3 + 4 = 7.',
      },
      {
        id: 'q4-1-2',
        topicId: '4.1-clustering-distances',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'What special cases does Minkowski Distance produce at r = 1 and r = 2?',
        options: [
          'r = 1 → Euclidean, r = 2 → Cosine',
          'r = 1 → Manhattan, r = 2 → Euclidean',
          'r = 1 → Cosine, r = 2 → Manhattan',
          'Both equal Chebyshev',
        ],
        correctIndex: 1,
        explanationCorrect: 'Minkowski is the master formula: r = 1 gives Manhattan; r = 2 gives Euclidean!',
        explanationWrong: 'r = 1 sums |Δ| (Manhattan); r = 2 takes √ΣΔ² (Euclidean).',
      },
      {
        id: 'q4-1-3',
        topicId: '4.1-clustering-distances',
        unitId: 'unit4',
        kind: 'why',
        prompt: 'Why is Cosine Distance ideal for comparing text documents of very different lengths (e.g., 200 vs 2,000 words)?',
        options: [
          'Because it ignores vector length and measures only the angle (topic direction) between word-frequency vectors',
          'Because it squares every word count',
          'Because it deletes long documents',
          'Because it converts words to dates',
        ],
        correctIndex: 0,
        explanationCorrect: 'Spot on! A short and long article on the same topic point in the same direction, giving Cosine Distance near 0!',
        explanationWrong: 'Cosine Distance normalizes out vector lengths and compares only the angle between arrows.',
      },
      {
        id: 'q4-1-4',
        topicId: '4.1-clustering-distances',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'Which clustering approach excels at weird non-spherical shapes AND automatically flags outliers as noise?',
        options: ['Partitioning (K-Means)', 'Density-Based (DBSCAN)', 'Distribution-Based (GMM)', 'Linear Regression'],
        correctIndex: 1,
        explanationCorrect: 'DBSCAN groups tightly packed regions separated by empty space and marks isolated dots as noise.',
        explanationWrong: 'Density-Based clustering (e.g., DBSCAN) handles arbitrary shapes and flags noise.',
      },
      {
        id: 'q4-1-5',
        topicId: '4.1-clustering-distances',
        unitId: 'unit4',
        kind: 'numerical',
        prompt: 'If two vectors point in the exact same direction (angle = 0°), what is their Cosine Distance?',
        options: ['1', '0.5', '0', '-1'],
        correctIndex: 2,
        explanationCorrect: 'Cosine similarity = 1, so Cosine Distance = 1 − 1 = 0.',
        explanationWrong: 'Distance = 1 − similarity = 1 − 1 = 0.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Clustering groups unlabeled data using Partitioning, Hierarchical, Density, or Distribution strategies powered by Euclidean, Manhattan, Minkowski, or Cosine rulers.',
      keyFormula: 'Euclid: √Σ(pᵢ−qᵢ)² | Manh: Σ|pᵢ−qᵢ| | Mink(r): (Σ|pᵢ−qᵢ|^r)^(1/r) | Cos: 1 − (p·q)/(||p|| ||q||)',
      algorithmFlow: ['Pick Clustering Approach', 'Scale Features', 'Choose Appropriate Distance Metric', 'Form Groups'],
      importantKeywords: ['Partitioning', 'Hierarchical', 'Density-Based (DBSCAN)', 'Distribution-Based (GMM)', 'Euclidean', 'Manhattan', 'Minkowski', 'Cosine'],
      commonConfusion: 'Confusing Cosine Similarity (1 = identical) with Cosine Distance (0 = identical).',
      memoryTrick: 'Crow = Euclidean; Taxi = Manhattan; Dial = Minkowski; Angle = Cosine.',
      quickRecallQuestion: 'Which distance metric is less sensitive to outliers on grid/high-D data?',
      quickRecallAnswer: 'Manhattan Distance (because differences are not squared!).',
    },
    teachBackChecklist: [
      'Name and describe the 4 major clustering approaches.',
      'Compare Euclidean, Manhattan, Minkowski, and Cosine distance with analogies.',
      'Explain why Cosine Distance works well for text documents.',
    ],
  },

  {
    meta: metaOf('4.2-kmeans'),
    concept: {
      analogyTitle: 'Placing K Pizza Delivery Hubs Across a City',
      analogyText:
        'You want to open K pizza delivery hubs across a city so every customer is as close as possible to their nearest hub. Start by dropping K pins (centroids) on the map. First, every house orders from its closest hub (Assign). Second, move each hub to the exact average center of its customers (Update). Repeat until the hubs stop moving!',
      realLifeExample:
        'Segmenting e-commerce customers into K = 3 tiers (Budget, Regular, VIP) using Elbow Method on WCSS + Silhouette Score to pick the cleanest K.',
      simplePoints: [
        '4-Step Loop: (1) Initialize K centroids (smart: K-Means++ spreads them apart), (2) Assign each point to nearest centroid, (3) Update each centroid to mean of its points, (4) Repeat until convergence.',
        'Choosing K — Elbow Method: Plot WCSS (Within-Cluster Sum of Squares / Inertia) vs K; pick the "elbow" bend where drops flatten out.',
        'Choosing K — Silhouette Score (−1 to +1): Measures how close a point is to its own cluster vs nearest rival cluster (closer to +1 = clean separation).',
        'Limitations: Must pick K up front; assumes roughly round (spherical), equal-sized clusters; sensitive to outliers and bad random starts.',
      ],
    },
    formulas: [
      {
        id: 'kmeans-wcss-sil',
        title: 'WCSS (Inertia) & Silhouette Score',
        formula: 'WCSS = Σ_k Σ_{x∈C_k} ||x − μ_k||²   |   s(i) = (b(i) − a(i)) / max(a(i), b(i))',
        whyItExists: 'WCSS measures how tightly clustered points are around centroids (used in Elbow Method); Silhouette grades cluster separation from −1 to +1.',
        symbols: [
          { symbol: 'μ_k', meaning: 'Mean centroid of cluster k' },
          { symbol: 'a(i)', meaning: 'Average distance from point i to points in its OWN cluster' },
          { symbol: 'b(i)', meaning: 'Average distance from point i to points in the NEAREST RIVAL cluster' },
        ],
        stepsDescription: [
          'For Silhouette s(i), compute internal distance a(i) and nearest rival distance b(i).',
          'Subtract a(i) from b(i) and divide by max(a(i), b(i)).',
          'Values near +1 mean well-separated; 0 means on the border; < 0 means likely misassigned!',
        ],
        params: [
          { key: 'a', label: 'Own Cluster Avg Dist a(i)', defaultValue: 1.2, min: 0.1, max: 10, step: 0.2 },
          { key: 'b', label: 'Nearest Rival Avg Dist b(i)', defaultValue: 5.0, min: 0.1, max: 12, step: 0.2 },
        ],
        evaluate: (v) => {
          const s = (v.b - v.a) / Math.max(v.a, v.b);
          return {
            steps: [
              `b(i) − a(i) = ${v.b.toFixed(1)} − ${v.a.toFixed(1)} = ${(v.b - v.a).toFixed(1)}`,
              `max(a, b) = ${Math.max(v.a, v.b).toFixed(1)}`,
              `Silhouette s(i) = ${(v.b - v.a).toFixed(1)} / ${Math.max(v.a, v.b).toFixed(1)} = ${s.toFixed(3)}`,
            ],
            resultLabel: 'Silhouette Score s(i)',
            resultValue: s.toFixed(3),
            interpretation:
              s > 0.5
                ? 'Strong positive score → Clean, well-separated cluster assignment!'
                : s >= 0
                ? 'Borderline score → Point sits near the boundary between clusters.'
                : 'Negative score → Point is actually closer to a rival cluster!',
          };
        },
      },
    ],
    algorithm: {
      id: 'kmeans-algo',
      name: 'K-Means Clustering (Lloyd’s Algorithm + K-Means++)',
      problemSolved: 'Partitions unlabeled dataset into K compact spherical clusters minimizing WCSS.',
      coreIntuition: 'Alternates between assigning points to nearest centroids and shifting centroids to cluster averages until stable.',
      inputRequirements: ['Scaled numerical features X, chosen K ≥ 1.'],
      steps: [
        'Initialize: Pick K centroids (Random or K-Means++ spreading them far apart).',
        'Assign: Label each point with its nearest centroid (Euclidean distance).',
        'Update: Move each centroid to the exact mean position of all points assigned to it.',
        'Repeat Assign & Update until centroids stop moving (convergence).',
      ],
      pseudocode: [
        'centroids = init_kmeans_plus_plus(X, K)',
        'while not converged:',
        '  labels = [argmin_k dist(x, centroids[k]) for x in X]',
        '  centroids = [mean(X[labels == k]) for k in range(K)]',
      ],
      workedExample: [
        'Points at (1,1), (2,1) and (8,8), (9,8) with K=2: Initial centroids shift immediately to (1.5, 1.0) and (8.5, 8.0), converging in 1 iteration with WCSS = 1.0!',
      ],
      timeComplexity: 'O(iters × n × K × d)',
      spaceComplexity: 'O(n × d + K × d)',
      advantages: ['Very fast, easy to visualize, scales well to large datasets'],
      limitations: ['Must choose K in advance', 'Struggles with non-round/crescent shapes or unequal sizes', 'Sensitive to outliers & random starts'],
      commonMistakes: [
        'Running K-Means on unscaled features (large-scale column distorts Euclidean distance).',
        'Evaluating WCSS alone to pick K without looking for the Elbow (WCSS ALWAYS drops as K increases—at K=n, WCSS=0!).',
      ],
      memoryTrick: 'Pizza Hubs Loop: Init → Assign Closest → Update to Mean → Repeat till Frozen.',
    },
    questions: [
      {
        id: 'q4-2-1',
        topicId: '4.2-kmeans',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'What are the repeating two steps inside the K-Means loop after Initialization?',
        options: [
          'Split & Prune',
          'Assign points to nearest centroid → Update each centroid to the mean of its assigned points',
          'Standardize → Compute Eigenvectors',
          'Generate Candidates → Filter Support',
        ],
        correctIndex: 1,
        explanationCorrect: 'K-Means alternates Assign (nearest centroid) and Update (mean position) until convergence!',
        explanationWrong: 'Step 2 = Assign to nearest centroid; Step 3 = Update centroid to mean.',
      },
      {
        id: 'q4-2-2',
        topicId: '4.2-kmeans',
        unitId: 'unit4',
        kind: 'why',
        prompt: 'Why does the Elbow Method look for a "bend" instead of simply picking the K with the lowest WCSS?',
        options: [
          'Because WCSS ALWAYS drops as K increases (reaching 0 when K = number of points), so the elbow marks where extra clusters stop giving real improvement',
          'Because WCSS increases with K',
          'Because K cannot exceed 3',
          'Because Silhouette Score is always negative',
        ],
        correctIndex: 0,
        explanationCorrect: 'Exactly! Putting a hub in every single house gives WCSS = 0, which is useless—the elbow finds the sweet spot!',
        explanationWrong: 'WCSS monotonically decreases as K grows; the elbow locates diminishing returns.',
      },
      {
        id: 'q4-2-3',
        topicId: '4.2-kmeans',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'What problem does K-Means++ solve compared to purely random centroid initialization?',
        options: [
          'It chooses K automatically',
          'It spreads initial centroids far apart to avoid bad local-minimum starts',
          'It eliminates outliers',
          'It turns K-Means into Hierarchical Clustering',
        ],
        correctIndex: 1,
        explanationCorrect: 'Spreading initial centroids apart avoids clumping two centroids into one cluster and starving another.',
        explanationWrong: 'K-Means++ spreads initial centroids far apart for cleaner convergence.',
      },
      {
        id: 'q4-2-4',
        topicId: '4.2-kmeans',
        unitId: 'unit4',
        kind: 'numerical',
        prompt: 'If a point has own-cluster average distance a = 2 and nearest-rival cluster distance b = 8, what is its Silhouette Score?',
        options: ['0.25', '0.75', '-0.75', '6'],
        correctIndex: 1,
        explanationCorrect: '(b − a) / max(a, b) = (8 − 2) / 8 = 6 / 8 = 0.75.',
        explanationWrong: 'Use (b − a) / max(a, b) = (8 − 2) / 8 = 0.75.',
      },
      {
        id: 'q4-2-5',
        topicId: '4.2-kmeans',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'Which is a known limitation of K-Means?',
        options: [
          'Cannot scale beyond 10 points',
          'Assumes roughly round (spherical), equal-sized clusters and is sensitive to outliers',
          'Requires labeled target y',
          'Always produces a Dendrogram',
        ],
        correctIndex: 1,
        explanationCorrect: 'K-Means draws spherical Voronoi regions around means, struggling with crescent shapes, unequal sizes, and outliers.',
        explanationWrong: 'ML.pdf p. 15 lists: must pick K in advance; assumes round equal-sized clusters; sensitive to outliers & random starts.',
      },
    ],
    memory: {
      oneSentenceSummary: 'K-Means iteratively assigns points to nearest centroids and moves centroids to cluster means until convergence, using Elbow WCSS and Silhouette Score to pick K.',
      keyFormula: 'WCSS = Σ||x − μ_k||²  |  Silhouette ∈ [−1, +1]  |  Init → Assign → Update → Repeat',
      algorithmFlow: ['Initialize K Centroids (K-Means++)', 'Assign Nearest', 'Update to Mean', 'Repeat Until Stable'],
      importantKeywords: ['Centroid', 'K-Means++', 'Convergence', 'WCSS / Inertia', 'Elbow Method', 'Silhouette Score'],
      commonConfusion: 'Confusing K-Means (unsupervised clustering) with K-NN (supervised classification)!',
      memoryTrick: 'K-Means = Unsupervised Pizza Hubs (Moves Means); K-NN = Supervised Friends Vote.',
      quickRecallQuestion: 'What Silhouette Score range indicates clean, well-separated clusters?',
      quickRecallAnswer: 'Values close to +1 (full range is −1 to +1).',
    },
    teachBackChecklist: [
      'Walk through the 4-step K-Means algorithm using the Pizza Delivery Hubs analogy.',
      'Explain why K-Means++ is better than random initialization.',
      'Explain how Elbow Method (WCSS) and Silhouette Score help choose K.',
      'List 3 limitations of K-Means.',
    ],
  },

  {
    meta: metaOf('4.3-hierarchical'),
    concept: {
      analogyTitle: 'Building a Family Tree (Dendrogram) of Clusters',
      analogyText:
        'Instead of forcing you to pick one flat number K up front, Hierarchical Clustering builds an entire family tree of groupings—called a Dendrogram! In Agglomerative (bottom-up) clustering, every point starts alone, then the two closest buddies hold hands, then small groups merge into bigger groups, until everyone sits in one giant family. Later, you slice the tree at ANY height to pick how many clusters you want!',
      realLifeExample:
        'Biological taxonomy or organizing news articles into sub-topics inside broader topics—slicing high gives 2 broad themes, slicing low gives 10 specific sub-themes.',
      simplePoints: [
        'Agglomerative (Bottom-Up — most common): n singletons → merge closest pair repeatedly → 1 giant cluster.',
        'Divisive (Top-Down): 1 giant cluster → recursively split apart.',
        '4 Linkage Criteria: Single (closest pair → long chains), Complete (farthest pair → tight compact), Average (avg of all cross pairs), Ward’s Method (smallest increase in within-cluster variance → cleanest balanced clusters).',
        'Reading a Dendrogram: Horizontal merge height = distance between merged clusters. Best cut = horizontal line through the TALLEST vertical gap without crossing any merge bar; count vertical lines crossed!',
      ],
    },
    formulas: [
      {
        id: 'linkage-dist',
        title: 'Single vs Complete vs Average Linkage Distance',
        formula: 'Single: min d(a,b)  |  Complete: max d(a,b)  |  Average: (1/|A||B|) Σ d(a,b)',
        whyItExists: 'Defines how we measure the distance between two multi-point clusters before deciding which pair merges next.',
        symbols: [
          { symbol: 'A, B', meaning: 'Two candidate clusters to merge' },
          { symbol: 'd(a, b)', meaning: 'Pairwise distance between point a ∈ A and point b ∈ B' },
        ],
        stepsDescription: [
          'Measure pairwise distances between points in Cluster A and Cluster B.',
          'Single picks minimum; Complete picks maximum; Average averages all pairs.',
        ],
        params: [
          { key: 'dMin', label: 'Closest Pair Dist', defaultValue: 1.5, min: 0.5, max: 10, step: 0.5 },
          { key: 'dMid', label: 'Middle Pair Dist', defaultValue: 3.5, min: 0.5, max: 10, step: 0.5 },
          { key: 'dMax', label: 'Farthest Pair Dist', defaultValue: 7.5, min: 0.5, max: 12, step: 0.5 },
        ],
        evaluate: (v) => {
          const avg = (v.dMin + v.dMid + v.dMax) / 3;
          return {
            steps: [
              `Single Linkage = min = ${v.dMin.toFixed(2)}`,
              `Complete Linkage = max = ${v.dMax.toFixed(2)}`,
              `Average Linkage = (${v.dMin}+${v.dMid}+${v.dMax})/3 = ${avg.toFixed(2)}`,
            ],
            resultLabel: 'Single | Avg | Complete',
            resultValue: `${v.dMin.toFixed(1)} | ${avg.toFixed(2)} | ${v.dMax.toFixed(1)}`,
            interpretation:
              'Notice Single Linkage sees clusters as very close (can chain!), while Complete Linkage waits until farthest edges are close (tighter clusters).',
          };
        },
      },
    ],
    algorithm: {
      id: 'hc-algo',
      name: 'Agglomerative Hierarchical Clustering',
      problemSolved: 'Builds a complete nested Dendrogram tree of clusters without needing K upfront.',
      coreIntuition: 'Start with every point as its own cluster and repeatedly merge the two closest clusters according to the chosen linkage criterion.',
      inputRequirements: ['Scaled points and a Linkage Criterion (Single, Complete, Average, or Ward).'],
      steps: [
        'Initialize n singleton clusters (each point is its own cluster).',
        'Compute pairwise distances between all current clusters using the chosen Linkage rule.',
        'Merge the two closest clusters and record the merge height for the Dendrogram.',
        'Repeat until only 1 cluster remains.',
        'Cut the Dendrogram horizontally to extract the desired number of clusters.',
      ],
      pseudocode: [
        'clusters = [[x] for x in X]',
        'while len(clusters) > 1:',
        '  (i, j) = argmin_pair linkage_dist(clusters[i], clusters[j])',
        '  record_merge(i, j, height=linkage_dist(clusters[i], clusters[j]))',
        '  clusters = merge(clusters, i, j)',
      ],
      workedExample: [
        'Points A=(0,0), B=(1,0), C=(5,5): Merge 1 pairs A+B at height 1.0; Merge 2 pairs {A,B}+C at height ~6.7 (Single) or ~7.1 (Complete). Tallest vertical gap is between 1.0 and 6.7 → cutting there yields 2 clusters!',
      ],
      timeComplexity: 'O(n³) naive, O(n² log n) optimized',
      spaceComplexity: 'O(n²)',
      advantages: ['No need to pick K in advance', 'Rich Dendrogram family tree visualization'],
      limitations: ['Too slow/memory-heavy for huge datasets O(n²)', 'Merges are irreversible once made'],
      commonMistakes: [
        'Using Single Linkage on noisy touching clusters (creates long stringy "chains").',
        'Reading Dendrogram cut count wrong—count the VERTICAL lines intersected by your horizontal cut!',
      ],
      memoryTrick: 'Agglomerative = Add/Merge up from bottom; Divisive = Divide down from top; Tallest Vertical Gap = Best Cut!',
    },
    questions: [
      {
        id: 'q4-3-1',
        topicId: '4.3-hierarchical',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'Which Linkage criterion measures distance between the two CLOSEST points across clusters and can create long "chains"?',
        options: ['Complete Linkage', 'Single Linkage', 'Ward’s Method', 'Average Linkage'],
        correctIndex: 1,
        explanationCorrect: 'Single Linkage uses the minimum cross-cluster distance, which can link elongated chains.',
        explanationWrong: 'Single = closest pair (chains); Complete = farthest pair (compact); Ward = smallest variance increase.',
      },
      {
        id: 'q4-3-2',
        topicId: '4.3-hierarchical',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'How do you pick the best number of clusters from a Dendrogram according to ML.pdf?',
        options: [
          'Count the total number of points',
          'Draw a horizontal cut through the tallest vertical gap that crosses no horizontal merge bars and count the vertical lines intersected',
          'Pick the lowest horizontal bar',
          'Use K-Means++',
        ],
        correctIndex: 1,
        explanationCorrect: 'Tallest vertical gap = largest jump in merge distance, meaning those groups were genuinely far apart!',
        explanationWrong: 'Cut horizontally across the tallest vertical gap and count intersected vertical lines.',
      },
      {
        id: 'q4-3-3',
        topicId: '4.3-hierarchical',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'How does Agglomerative differ from Divisive clustering?',
        options: [
          'Agglomerative is Bottom-Up (starts with n singletons and merges); Divisive is Top-Down (starts with 1 giant cluster and splits)',
          'Agglomerative requires labels',
          'Divisive uses Apriori',
          'They are identical',
        ],
        correctIndex: 0,
        explanationCorrect: 'Agglomerative merges bottom-up; Divisive splits top-down.',
        explanationWrong: 'Agglomerative = Bottom-Up; Divisive = Top-Down.',
      },
      {
        id: 'q4-3-4',
        topicId: '4.3-hierarchical',
        unitId: 'unit4',
        kind: 'why',
        prompt: 'Why does Ward’s Method often yield the cleanest, most balanced clusters?',
        options: [
          'Because it merges the two clusters that cause the smallest increase in total within-cluster variance',
          'Because it picks random merges',
          'Because it ignores distances',
          'Because it always creates 2 clusters',
        ],
        correctIndex: 0,
        explanationCorrect: 'Minimizing variance increase avoids chaining and produces balanced compact groups.',
        explanationWrong: 'Ward’s Method merges clusters with the smallest increase in total within-cluster variance.',
      },
      {
        id: 'q4-3-5',
        topicId: '4.3-hierarchical',
        unitId: 'unit4',
        kind: 'numerical',
        prompt: 'If you start Agglomerative Clustering with 10 data points, how many merge steps happen until all points form 1 cluster?',
        options: ['10', '9', '5', '45'],
        correctIndex: 1,
        explanationCorrect: 'Each merge reduces cluster count by 1: from 10 down to 1 takes 10 − 1 = 9 merges.',
        explanationWrong: 'Merging n singletons into 1 cluster always takes n − 1 = 9 steps.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Hierarchical Clustering builds a complete Dendrogram family tree (bottom-up Agglomerative or top-down Divisive) that you slice at any height to choose clusters.',
      keyFormula: 'Single = min d | Complete = max d | Average = mean d | Ward = min ΔVariance',
      algorithmFlow: ['Start with n Singletons', 'Find Closest Pair by Linkage', 'Merge & Record Height', 'Cut Tallest Vertical Gap'],
      importantKeywords: ['Agglomerative', 'Divisive', 'Dendrogram', 'Single Linkage', 'Complete Linkage', 'Average Linkage', 'Ward’s Method'],
      commonConfusion: 'Confusing Single Linkage (min distance, chains) with Complete Linkage (max distance, compact).',
      memoryTrick: 'Single = Shortest bridge (chains); Complete = Covers farthest edge (compact); Ward = Watch Variance.',
      quickRecallQuestion: 'What does the height of a horizontal merge bar in a Dendrogram tell you?',
      quickRecallAnswer: 'How far apart the two merged clusters were according to the linkage rule.',
    },
    teachBackChecklist: [
      'Contrast Agglomerative vs Divisive clustering.',
      'Compare Single, Complete, Average, and Ward’s linkage.',
      'Explain how to read and cut a Dendrogram to choose the best number of clusters.',
    ],
  },

  {
    meta: metaOf('4.4-feature-selection'),
    concept: {
      analogyTitle: 'Packing Only Useful Tools Instead of Carrying Junk',
      analogyText:
        'More features are NOT always better! Irrelevant or duplicate columns add noise, slow training, hurt interpretability, and trigger the Curse of Dimensionality (overfitting). Feature Selection picks the best subset of EXISTING columns as-is—unlike PCA, which blends columns into brand-new axes!',
      realLifeExample:
        'Predicting house prices with 20 columns: Filter quickly drops columns with ~0 correlation; Wrapper (RFE) tests subsets using the actual model; Embedded (Lasso / Tree Importance) selects features automatically during training!',
      simplePoints: [
        'Three Families: (1) Filter Methods (fast, model-agnostic stats BEFORE training: Correlation, Chi-Square, ANOVA F-test, Mutual Info); (2) Wrapper Methods (test subsets by repeatedly training model: Forward Selection, Backward Elimination, RFE — accurate but slow); (3) Embedded Methods (select DURING training: Lasso L1, Decision Tree / Random Forest feature importance — best speed/accuracy balance).',
        'Crucial Distinction: Feature Selection keeps original columns intact (easy to interpret!); Dimensionality Reduction like PCA transforms columns into new weighted combinations.',
      ],
    },
    formulas: [
      {
        id: 'pearson-corr',
        title: 'Filter Score: Pearson Correlation Coefficient (r)',
        formula: 'r = Cov(x, y) / (σ_x × σ_y)',
        whyItExists: 'Quickly scores how strongly a single numerical feature x relates linearly to target y before training any ML model.',
        symbols: [
          { symbol: 'Cov(x, y)', meaning: 'Covariance between feature x and target y' },
          { symbol: 'σ_x, σ_y', meaning: 'Standard deviations of x and y' },
        ],
        stepsDescription: [
          'Divide Covariance by product of standard deviations.',
          '|r| near 1 → strong predictor; r near 0 → candidate to drop!',
        ],
        params: [
          { key: 'cov', label: 'Cov(x, y)', defaultValue: 8, min: -10, max: 10, step: 0.5 },
          { key: 'sx', label: 'Std σ_x', defaultValue: 2, min: 0.5, max: 5, step: 0.5 },
          { key: 'sy', label: 'Std σ_y', defaultValue: 5, min: 0.5, max: 10, step: 0.5 },
        ],
        evaluate: (v) => {
          const r = Math.max(-1, Math.min(1, v.cov / (v.sx * v.sy)));
          return {
            steps: [
              `σ_x × σ_y = ${v.sx} × ${v.sy} = ${(v.sx * v.sy).toFixed(2)}`,
              `r = ${v.cov} / ${(v.sx * v.sy).toFixed(2)} = ${r.toFixed(3)}`,
            ],
            resultLabel: 'Correlation r',
            resultValue: r.toFixed(3),
            interpretation:
              Math.abs(r) > 0.7
                ? 'Strong linear filter score — keep this feature!'
                : Math.abs(r) < 0.2
                ? 'Very weak linear correlation — Filter method may drop this (though check non-linear Mutual Info too!).'
                : 'Moderate relationship.',
          };
        },
      },
    ],
    questions: [
      {
        id: 'q4-4-1',
        topicId: '4.4-feature-selection',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'Which Feature Selection family is fastest and model-agnostic, scoring each feature independently before training?',
        options: ['Wrapper Methods', 'Filter Methods', 'Embedded Methods', 'PCA'],
        correctIndex: 1,
        explanationCorrect: 'Filter methods (Correlation, Chi-Square, ANOVA F-test, Mutual Information) run fast statistical checks before any model trains.',
        explanationWrong: 'Filter = fast stats before training; Wrapper = repeatedly trains model; Embedded = inside training.',
      },
      {
        id: 'q4-4-2',
        topicId: '4.4-feature-selection',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'Forward Selection, Backward Elimination, and Recursive Feature Elimination (RFE) belong to which family?',
        options: ['Filter Methods', 'Wrapper Methods', 'Embedded Methods', 'Clustering'],
        correctIndex: 1,
        explanationCorrect: 'Wrapper methods wrap around an ML model and evaluate different subsets repeatedly.',
        explanationWrong: 'Forward Selection, Backward Elimination, and RFE are Wrapper Methods.',
      },
      {
        id: 'q4-4-3',
        topicId: '4.4-feature-selection',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'Lasso (L1) Regression and Random Forest Feature Importance are examples of:',
        options: ['Filter Methods', 'Wrapper Methods', 'Embedded Methods', 'Association Rules'],
        correctIndex: 2,
        explanationCorrect: 'Embedded methods select features automatically as part of training the model itself!',
        explanationWrong: 'Lasso and Tree feature importance perform selection during training → Embedded Methods.',
      },
      {
        id: 'q4-4-4',
        topicId: '4.4-feature-selection',
        unitId: 'unit4',
        kind: 'why',
        prompt: 'What is the key difference between Feature Selection and PCA (Dimensionality Reduction)?',
        options: [
          'Feature Selection keeps a subset of original columns as-is; PCA transforms columns into new weighted combinations (Principal Components)',
          'PCA keeps original columns; Feature Selection deletes all data',
          'Feature Selection is only for images',
          'They are two names for the exact same step',
        ],
        correctIndex: 0,
        explanationCorrect: 'Exactly! Feature Selection preserves original columns; PCA creates brand-new mixed components.',
        explanationWrong: 'Feature Selection picks original columns without transforming them; PCA creates combined components.',
      },
      {
        id: 'q4-4-5',
        topicId: '4.4-feature-selection',
        unitId: 'unit4',
        kind: 'why',
        prompt: 'What is the main weakness of Filter Methods compared to Wrapper Methods?',
        options: [
          'Filter methods are too slow',
          'Filter methods score features one-by-one and can miss interactions between combined features',
          'Filter methods cannot compute correlation',
          'Filter methods only work with Lasso',
        ],
        correctIndex: 1,
        explanationCorrect: 'Scoring features independently ignores how two weak features might become powerful together!',
        explanationWrong: 'ML.pdf p. 16: Filter is fast & model-agnostic, but misses interactions between combined features.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Feature Selection fights noise and the Curse of Dimensionality by keeping the best subset of existing columns using Filter, Wrapper, or Embedded methods.',
      keyFormula: 'Filter (Before Model) | Wrapper (Train Repeatedly) | Embedded (During Training)',
      algorithmFlow: ['Spot Irrelevant/Duplicate Columns', 'Apply Filter / Wrapper / Embedded', 'Keep Best Original Subset'],
      importantKeywords: ['Curse of Dimensionality', 'Filter', 'Wrapper', 'Embedded', 'RFE', 'Lasso', 'Mutual Information'],
      commonConfusion: 'Confusing Feature Selection (keeps original columns) with PCA (transforms into new mixed axes).',
      memoryTrick: 'F-W-E: Filter Fast first, Wrapper Wraps model loops, Embedded inside training.',
      quickRecallQuestion: 'Which family offers the best balance of speed and accuracy, though tied to a specific model family?',
      quickRecallAnswer: 'Embedded Methods (e.g., Lasso L1, Decision Tree / Random Forest feature importance).',
    },
    teachBackChecklist: [
      'Explain why throwing every feature into a model hurts performance (Curse of Dimensionality).',
      'Compare Filter, Wrapper, and Embedded methods with examples, pros, and cons.',
      'Distinguish Feature Selection from Dimensionality Reduction (PCA).',
    ],
  },

  {
    meta: metaOf('4.5-pca'),
    concept: {
      analogyTitle: '"Finding the Best Camera Angle" of a 3D Statue',
      analogyText:
        'Imagine a 3D statue of a camel and you want to take ONE 2D photo preserving as much detail as possible. A photo from straight above looks like a blurry oval (low spread/variance — humps and legs lost!). A photo from the side clearly reveals the humps, head, and legs (maximum spread/variance!). PCA mathematically finds those best camera angles—using the Eigenvectors & Eigenvalues of the Covariance Matrix you learned in Unit I!',
      realLifeExample:
        'Compressing 50 correlated sensor readings down to 2 or 3 Principal Components explaining 95% of variance so models train faster, denoise, and plot cleanly in 2D!',
      simplePoints: [
        'PC1: Straight direction along which data spreads out the most (maximum variance).',
        'PC2: Direction perpendicular (orthogonal) to PC1 capturing the most remaining variance.',
        '5-Step Mechanics: (1) Standardize data, (2) Compute Covariance Matrix, (3) Compute Eigenvectors (directions) & Eigenvalues (variances), (4) Sort & pick top k using Explained Variance Ratio λᵢ / Σλ, (5) Project standardized data onto top k eigenvectors.',
        'Key Difference: Feature Selection keeps original columns; PCA creates NEW weighted combinations of original columns.',
      ],
    },
    formulas: [
      {
        id: 'pca-evr',
        title: 'Explained Variance Ratio',
        formula: 'Explained Variance Ratio(PCᵢ) = λᵢ / Σ λ',
        whyItExists: 'Tells you what percentage of the dataset’s total information (variance) each Principal Component preserves so you can decide how many components k to keep.',
        symbols: [
          { symbol: 'λᵢ', meaning: 'Eigenvalue of the i-th Principal Component' },
          { symbol: 'Σ λ', meaning: 'Sum of all eigenvalues (total variance)' },
        ],
        stepsDescription: [
          'Sort eigenvalues from largest (λ₁) to smallest.',
          'Divide each λᵢ by total sum Σλ.',
          'Keep top k components until cumulative ratio reaches your target (e.g., 95%).',
        ],
        params: [
          { key: 'l1', label: 'Eigenvalue λ₁ (PC1)', defaultValue: 3.6, min: 0.5, max: 10, step: 0.2 },
          { key: 'l2', label: 'Eigenvalue λ₂ (PC2)', defaultValue: 0.4, min: 0.0, max: 5, step: 0.2 },
        ],
        evaluate: (v) => {
          const sum = Math.max(1e-6, v.l1 + v.l2);
          const ev1 = (v.l1 / sum) * 100;
          const ev2 = (v.l2 / sum) * 100;
          return {
            steps: [
              `Total Variance Σλ = ${v.l1.toFixed(1)} + ${v.l2.toFixed(1)} = ${sum.toFixed(1)}`,
              `PC1 Ratio = ${v.l1.toFixed(1)} / ${sum.toFixed(1)} = ${ev1.toFixed(1)}%`,
              `PC2 Ratio = ${v.l2.toFixed(1)} / ${sum.toFixed(1)} = ${ev2.toFixed(1)}%`,
            ],
            resultLabel: 'PC1 Explained Variance',
            resultValue: `${ev1.toFixed(1)}%`,
            interpretation:
              ev1 >= 90
                ? 'Keeping just PC1 preserves ≥ 90% of all variance—massive compression with minimal info loss!'
                : 'Both PC1 and PC2 carry substantial variance.',
          };
        },
      },
    ],
    algorithm: {
      id: 'pca-algo',
      name: 'Principal Component Analysis (PCA)',
      problemSolved: 'Compresses high-dimensional correlated features into fewer uncorrelated Principal Components preserving maximum variance.',
      coreIntuition: 'Standardizes data, finds perpendicular directions of maximum spread via Covariance Matrix eigenvectors, and projects onto top k axes.',
      inputRequirements: ['Standardized numerical features X (MANDATORY!), target k or variance threshold (e.g. 95%).'],
      steps: [
        'Standardize the data (mean 0, std 1) so large-scale features don’t hijack variance.',
        'Compute the Covariance Matrix of standardized features.',
        'Compute Eigenvectors (PC directions) & Eigenvalues (PC variances) — direct Unit I application!',
        'Sort eigenvectors by eigenvalue descending and select top k.',
        'Project standardized data Z_new = Z × W_k.',
      ],
      pseudocode: [
        'Z = standardize(X)',
        'Cov = covariance_matrix(Z)',
        'eigvals, eigvecs = eigen(Cov)',
        'W_k = top_k_by_eigval(eigvecs, k)',
        'X_compressed = Z @ W_k',
      ],
      workedExample: [
        'For points (1,2), (2,4), (3,6), both standardized features are identical → Cov = [[1, 1], [1, 1]], λ₁ = 2, λ₂ = 0 → PC1 captures 100% of variance!',
      ],
      timeComplexity: 'O(n d² + d³)',
      spaceComplexity: 'O(d²)',
      advantages: ['Compresses data, removes noise, speeds up training, enables 2D/3D plots'],
      limitations: ['New components are weighted mixes (harder to interpret than original columns)', 'Ignores class labels (unsupervised)', 'Must standardize first'],
      commonMistakes: [
        'Skipping Standardization before PCA (otherwise a column in millimeters vs kilometers hijacks PC1!).',
        'Assuming PCA keeps original columns—it rotates and mixes them into new components.',
      ],
      memoryTrick: 'S-C-E-S-P: Standardize → Covariance → Eigen → Sort Top k → Project!',
    },
    questions: [
      {
        id: 'q4-5-1',
        topicId: '4.5-pca',
        unitId: 'unit4',
        kind: 'why',
        prompt: 'Why MUST you standardize features (Step 1) before running PCA?',
        options: [
          'Otherwise a feature measured in large numbers (like Salary) will dominate total variance and hijack PC1',
          'Because Covariance Matrix cannot accept decimals',
          'To convert PCA into supervised learning',
          'To delete PC1',
        ],
        correctIndex: 0,
        explanationCorrect: 'Right! PCA chases maximum variance—if one column isn’t standardized, its huge raw units look like huge variance!',
        explanationWrong: 'Standardization puts every feature on the same scale so raw units don’t bias PC1.',
      },
      {
        id: 'q4-5-2',
        topicId: '4.5-pca',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'How are PC1 and PC2 geometrically related?',
        options: [
          'Parallel to each other',
          'Perpendicular (orthogonal) to each other',
          'Always at a 45° angle',
          'Identical',
        ],
        correctIndex: 1,
        explanationCorrect: 'Because covariance matrices are symmetric, eigenvectors (PC1, PC2, ...) are mutually perpendicular!',
        explanationWrong: 'PC2 is perpendicular (orthogonal) to PC1 and captures the most remaining variance.',
      },
      {
        id: 'q4-5-3',
        topicId: '4.5-pca',
        unitId: 'unit4',
        kind: 'numerical',
        prompt: 'If a 3D dataset’s covariance eigenvalues are λ₁ = 7, λ₂ = 2, λ₃ = 1, how much total variance does keeping top 2 PCs explain?',
        options: ['70%', '90%', '10%', '50%'],
        correctIndex: 1,
        explanationCorrect: 'Total = 7 + 2 + 1 = 10. Top 2 = (7 + 2) / 10 = 90%!',
        explanationWrong: 'Explained variance ratio = (λ₁ + λ₂) / (λ₁ + λ₂ + λ₃) = 9 / 10 = 90%.',
      },
      {
        id: 'q4-5-4',
        topicId: '4.5-pca',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'In PCA, what do the Eigenvectors and Eigenvalues of the Covariance Matrix represent?',
        options: [
          'Eigenvectors = Principal Component directions; Eigenvalues = amount of variance captured along each',
          'Eigenvectors = cluster centroids; Eigenvalues = support counts',
          'Eigenvectors = residuals; Eigenvalues = R²',
          'They are unused in PCA',
        ],
        correctIndex: 0,
        explanationCorrect: 'Direct link to Unit I: eigenvectors give the camera angles, eigenvalues give how much spread each angle captures!',
        explanationWrong: 'Eigenvectors = directions of PCs; Eigenvalues = variance captured by each PC.',
      },
      {
        id: 'q4-5-5',
        topicId: '4.5-pca',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'Which statement accurately compares PCA and Feature Selection?',
        options: [
          'PCA keeps original columns untouched',
          'PCA creates new combined features that are weighted mixes of original columns; Feature Selection keeps original columns as-is',
          'PCA requires class labels y',
          'Feature Selection uses eigenvalues',
        ],
        correctIndex: 1,
        explanationCorrect: 'Yes! Feature Selection selects original columns; PCA creates weighted combinations.',
        explanationWrong: 'ML.pdf p. 17: Feature Selection keeps original columns as-is; PCA creates new combined features.',
      },
    ],
    memory: {
      oneSentenceSummary: 'PCA compresses high-dimensional data by standardizing features, taking eigenvectors/eigenvalues of the covariance matrix, and projecting onto the top k orthogonal directions of maximum variance.',
      keyFormula: 'Explained Variance Ratio = λᵢ / Σλ  |  Z_proj = Z × W_k',
      algorithmFlow: ['1. Standardize', '2. Covariance Matrix', '3. Eigenvalues & Eigenvectors', '4. Sort & Pick Top k', '5. Project Data'],
      importantKeywords: ['Principal Components', 'PC1 & PC2', 'Orthogonal', 'Standardization', 'Covariance Matrix', 'Explained Variance Ratio'],
      commonConfusion: 'Forgetting Step 1 (Standardization) or confusing PCA (unsupervised, mixes columns) with LDA (supervised, separates classes).',
      memoryTrick: 'Camel Photo = Best Camera Angle (PC1 = Widest Spread); S-C-E-S-P!',
      quickRecallQuestion: 'Why does a photo of a camel statue from directly above fail compared to a side view?',
      quickRecallAnswer: 'From above, spread (variance) is small and humps/legs disappear; from the side, variance and detail are maximized!',
    },
    teachBackChecklist: [
      'Explain PCA intuition with the 3D Camel Statue camera angle analogy.',
      'Walk through all 5 steps of PCA in order, connecting Step 3 to Unit I Eigenvectors/Eigenvalues.',
      'Explain Explained Variance Ratio and how to pick k.',
      'Contrast PCA vs Feature Selection (and vs LDA).',
    ],
  },

  {
    meta: metaOf('4.6-association-rules'),
    concept: {
      analogyTitle: '"People Who Buy Bread Also Buy Milk" — Smart Market Basket Mining',
      analogyText:
        'Supermarkets scan millions of receipts to spot rules like {Bread, Butter} → {Milk}. Three numbers tell if a rule is gold or fake: Support asks "How popular is the combo overall?" Confidence asks "Given they bought Bread, how often did they buy Milk?" Lift asks "Is this a REAL connection, or is Milk just popular anyway?" Meanwhile, the Apriori Property avoids checking trillions of combos by pruning any rare item early!',
      realLifeExample:
        'Worked PDF Example (100 receipts): 30 have Bread, 40 have Milk, 20 have BOTH. Support = 20/100 = 0.20 (20%); Confidence = 20/30 = 0.667 (66.7%); Lift = 0.667 / 0.40 = 1.67 (> 1 → positive association!).',
      simplePoints: [
        'Rule form: {Antecedent (If)} → {Consequent (Then)}.',
        'Support(A→B) = P(A ∩ B) — filters out rare coincidences.',
        'Confidence(A→B) = Support(A ∩ B) / Support(A) — reliability of the rule.',
        'Lift(A→B) = Confidence(A→B) / Support(B) — Lift > 1 positive association; Lift = 1 independent coincidence; Lift < 1 negative (substitutes like Coke vs Pepsi!).',
        'Apriori Property (Downward Closure): If an itemset is rare (infrequent), ANY larger bundle containing it MUST also be rare—prune immediately! (e.g., rare {Truffle Oil} → never check {Truffle Oil, Bread}!).',
      ],
    },
    formulas: [
      {
        id: 'apriori-metrics',
        title: 'Support, Confidence & Lift',
        formula: 'Sup = Both/N  |  Conf(A→B) = Both/Count(A)  |  Lift(A→B) = Conf(A→B) / Sup(B)',
        whyItExists: 'Confidence alone can mislead when B is super popular (e.g., everyone buys Milk); Lift divides by Support(B) to prove genuine association!',
        symbols: [
          { symbol: 'N', meaning: 'Total number of receipts (transactions)' },
          { symbol: 'Both', meaning: 'Receipts containing both Antecedent A and Consequent B' },
          { symbol: 'Sup(B)', meaning: 'Baseline popularity of B = Count(B) / N' },
        ],
        stepsDescription: [
          'Support(A→B) = Both / N.',
          'Confidence(A→B) = Both / Count(A).',
          'Lift(A→B) = Confidence(A→B) / (Count(B) / N).',
        ],
        params: [
          { key: 'total', label: 'Total Receipts (N)', defaultValue: 100, min: 20, max: 500, step: 10 },
          { key: 'bread', label: 'Receipts w/ Bread (A)', defaultValue: 30, min: 1, max: 100, step: 1 },
          { key: 'milk', label: 'Receipts w/ Milk (B)', defaultValue: 40, min: 1, max: 100, step: 1 },
          { key: 'both', label: 'Receipts w/ BOTH', defaultValue: 20, min: 0, max: 100, step: 1 },
        ],
        evaluate: (v) => {
          const both = Math.min(v.both, v.bread, v.milk);
          const sup = both / v.total;
          const supB = v.milk / v.total;
          const conf = both / v.bread;
          const lift = supB > 0 ? conf / supB : 0;
          return {
            steps: [
              `Support = ${both} / ${v.total} = ${sup.toFixed(3)} (${(sup * 100).toFixed(1)}%)`,
              `Confidence(A→B) = ${both} / ${v.bread} = ${conf.toFixed(3)} (${(conf * 100).toFixed(1)}%)`,
              `Support(B) = ${v.milk} / ${v.total} = ${supB.toFixed(3)} → Lift = ${conf.toFixed(3)} / ${supB.toFixed(3)} = ${lift.toFixed(2)}`,
            ],
            resultLabel: 'Sup | Conf | Lift',
            resultValue: `${(sup * 100).toFixed(0)}% | ${(conf * 100).toFixed(1)}% | ${lift.toFixed(2)}`,
            interpretation:
              lift > 1.05
                ? `Lift = ${lift.toFixed(2)} > 1: Positive association! Buying A makes buying B ${lift.toFixed(2)}× more likely than average.`
                : lift < 0.95
                ? `Lift = ${lift.toFixed(2)} < 1: Negative association (substitutes — buying A makes B less likely).`
                : 'Lift ≈ 1: Independent coincidence (no real link).',
          };
        },
      },
    ],
    algorithm: {
      id: 'apriori-algo',
      name: 'The Apriori Algorithm',
      problemSolved: 'Mines frequent itemsets and strong association rules without checking trillions of combinations.',
      coreIntuition: 'Uses Downward Closure: build frequent 1-itemsets, join into 2-itemsets, prune anything infrequent, repeat upward, then extract confident rules.',
      inputRequirements: ['List of transaction baskets, minimum Support threshold, minimum Confidence threshold.'],
      steps: [
        'Find all frequent 1-itemsets (L₁) meeting min_support.',
        'Join L_{k−1} to generate candidate k-itemsets (C_k), pruning any candidate with an infrequent subset (Apriori Property!).',
        'Count support of surviving candidates and prune those below min_support to form L_k.',
        'Repeat k = 2, 3, ... until no frequent itemsets remain.',
        'From surviving frequent itemsets (size ≥ 2), generate rules passing min_confidence and compute Lift.',
      ],
      pseudocode: [
        'L1 = {item for item if support(item) >= min_sup}',
        'k = 2',
        'while L[k-1] not empty:',
        '  Ck = join_and_prune_downward_closure(L[k-1])',
        '  Lk = {c for c in Ck if support(c) >= min_sup}',
        '  k += 1',
        'rules = generate_rules_above_confidence(all_L, min_conf)',
      ],
      workedExample: [
        'PDF Example: 100 receipts, 30 Bread, 40 Milk, 20 Both → Support(Bread→Milk)=0.20, Confidence=0.667, Lift=1.67.',
        'If {Truffle Oil} appears in only 1/100 receipts (< min_sup 0.15), Apriori immediately prunes it and NEVER wastes time checking {Truffle Oil, Bread}!',
      ],
      timeComplexity: 'O(2^d) worst case, dramatically faster in practice thanks to Downward Closure pruning',
      spaceComplexity: 'O(|C_k| + |L_k|)',
      advantages: ['Explains clear business rules ({A} → {B})', 'Avoids brute-forcing trillions of combinations'],
      limitations: ['Still needs multiple dataset scans', 'High min_support can miss rare valuable combos'],
      commonMistakes: [
        'Confusing Support(A→B) with Confidence(A→B): Support divides by ALL receipts; Confidence divides by receipts containing A!',
        'Trusting high Confidence blindly without checking Lift (if 90% of everyone buys Milk anyway, Confidence = 90% even with Lift = 1.0 coincidence!).',
      ],
      memoryTrick: 'Downward Closure = Rare alone → Rare in any bundle! Lift > 1 = Real Boost; Lift < 1 = Rivals (Coke vs Pepsi).',
    },
    questions: [
      {
        id: 'q4-6-1',
        topicId: '4.6-association-rules',
        unitId: 'unit4',
        kind: 'numerical',
        prompt: 'Out of 100 receipts, 30 have Bread, 40 have Milk, and 20 have BOTH. What are Support, Confidence, and Lift for {Bread} → {Milk}?',
        options: [
          'Support = 0.20, Confidence = 0.667, Lift = 1.67',
          'Support = 0.30, Confidence = 0.50, Lift = 1.25',
          'Support = 0.20, Confidence = 0.50, Lift = 1.00',
          'Support = 0.667, Confidence = 0.20, Lift = 0.50',
        ],
        correctIndex: 0,
        explanationCorrect: 'Exact PDF worked example! Sup = 20/100 = 0.20; Conf = 20/30 = 0.667; Lift = 0.667/0.40 = 1.67.',
        explanationWrong: 'Sup = 20/100 = 0.20; Conf = 20/30 = 0.667; Lift = 0.667 / (40/100) = 1.67.',
      },
      {
        id: 'q4-6-2',
        topicId: '4.6-association-rules',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'What does Lift < 1 mean for a rule {Coke} → {Pepsi}?',
        options: [
          'Positive association',
          'Negative association (substitutes: buying Coke makes buying Pepsi LESS likely)',
          'Completely independent',
          'High Support',
        ],
        correctIndex: 1,
        explanationCorrect: 'Lift < 1 indicates substitute products—buying one decreases the chance of buying the other!',
        explanationWrong: 'Lift > 1 = positive; Lift = 1 = independent; Lift < 1 = negative (substitutes).',
      },
      {
        id: 'q4-6-3',
        topicId: '4.6-association-rules',
        unitId: 'unit4',
        kind: 'why',
        prompt: 'Why is Confidence alone not enough without checking Lift?',
        options: [
          'If Consequent B is already super popular on its own, Confidence(A→B) can look high even when A and B are completely independent (Lift = 1)',
          'Because Confidence can be negative',
          'Because Confidence divides by total receipts',
          'Because Lift is always 0',
        ],
        correctIndex: 0,
        explanationCorrect: 'Lift divides Confidence by baseline Support(B) to prove whether A genuinely boosts B’s odds!',
        explanationWrong: 'Lift checks if Confidence(A→B) is truly higher than baseline Support(B).',
      },
      {
        id: 'q4-6-4',
        topicId: '4.6-association-rules',
        unitId: 'unit4',
        kind: 'conceptual',
        prompt: 'What does the Apriori Property (Downward Closure) guarantee?',
        options: [
          'Every itemset has Lift > 1',
          'If an itemset is rare (below min support), any larger bundle containing it must also be rare and can be pruned immediately',
          'Support always exceeds Confidence',
          'All rules have 2 items',
        ],
        correctIndex: 1,
        explanationCorrect: 'Adding more items can never make a bundle appear in MORE receipts—so rare subsets immediately prune all supersets!',
        explanationWrong: 'If {Truffle Oil} is infrequent, {Truffle Oil, Bread} can never be frequent—so prune early!',
      },
      {
        id: 'q4-6-5',
        topicId: '4.6-association-rules',
        unitId: 'unit4',
        kind: 'numerical',
        prompt: 'If Support(A) = 0.40, Support(B) = 0.50, and Support(A ∩ B) = 0.20, what is Lift(A → B)?',
        options: ['0.50', '1.00 (independent coincidence)', '1.50', '2.00'],
        correctIndex: 1,
        explanationCorrect: 'Conf(A→B) = 0.20 / 0.40 = 0.50; Lift = 0.50 / 0.50 = 1.00 (pure coincidence!).',
        explanationWrong: 'Conf = 0.20/0.40 = 0.50, then Lift = Conf / Support(B) = 0.50 / 0.50 = 1.00.',
      },
    ],
    memory: {
      oneSentenceSummary: 'Apriori mines Market Basket rules {Antecedent} → {Consequent} efficiently using Downward Closure pruning and evaluates them via Support, Confidence, and Lift.',
      keyFormula: 'Sup = P(A∩B) | Conf = P(A∩B)/P(A) | Lift = Conf(A→B)/P(B)',
      algorithmFlow: ['Find Frequent 1-Items', 'Join & Prune via Downward Closure', 'Repeat k=2,3...', 'Generate Confident Rules & Check Lift'],
      importantKeywords: ['Market Basket Analysis', 'Antecedent', 'Consequent', 'Support', 'Confidence', 'Lift', 'Apriori Property', 'Downward Closure'],
      commonConfusion: 'Forgetting whether Confidence divides by Support(A) or Support(B): Confidence(A→B) divides by A (the "If" part)!',
      memoryTrick: 'Confidence = Given A, chance of B; Lift = Confidence ÷ baseline B (>1 Real, =1 Coincidence, <1 Rivals).',
      quickRecallQuestion: 'In {Bread} → {Milk}, which is the Antecedent and which is the Consequent?',
      quickRecallAnswer: '{Bread} is the Antecedent (If) and {Milk} is the Consequent (Then).',
    },
    teachBackChecklist: [
      'Define Antecedent, Consequent, Support, Confidence, and Lift.',
      'Walk through the 100-receipt Bread & Milk example.',
      'Interpret Lift > 1, Lift = 1, and Lift < 1.',
      'Explain how the Apriori Property (Downward Closure) prevents checking billions of combos.',
    ],
  },
];
