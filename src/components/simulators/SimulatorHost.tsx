import React from 'react';
import { IntroMLSimulator } from './unit1/IntroMLSimulator';
import { DataPrepSimulator } from './unit1/DataPrepSimulator';
import { KeyElementsPipelineSimulator } from './unit1/KeyElementsPipelineSimulator';
import { SupVsUnsupSimulator } from './unit1/SupVsUnsupSimulator';
import { TensorExplorerSimulator } from './unit1/TensorExplorerSimulator';
import { TensorOpsSimulator } from './unit1/TensorOpsSimulator';
import { MatrixPropertiesSimulator } from './unit1/MatrixPropertiesSimulator';
import { EigenSimulator } from './unit1/EigenSimulator';
import { MatrixMLOpsSimulator } from './unit1/MatrixMLOpsSimulator';

import { SimpleLinearRegressionSimulator } from './unit2/SimpleLinearRegressionSimulator';
import { MultipleLinearRegressionSimulator } from './unit2/MultipleLinearRegressionSimulator';
import { PolynomialRegressionSimulator } from './unit2/PolynomialRegressionSimulator';
import { BiasVarianceSimulator } from './unit2/BiasVarianceSimulator';
import { RegularizationSimulator } from './unit2/RegularizationSimulator';
import { RegressionMetricsSimulator } from './unit2/RegressionMetricsSimulator';
import { LDASimulator } from './unit2/LDASimulator';

import { LogisticRegressionSimulator } from './unit3/LogisticRegressionSimulator';
import { NaiveBayesSpamSimulator } from './unit3/NaiveBayesSpamSimulator';
import { KNNSimulator } from './unit3/KNNSimulator';
import { SVMSimulator } from './unit3/SVMSimulator';
import { KernelSVMSimulator } from './unit3/KernelSVMSimulator';
import { DecisionTreeSimulator } from './unit3/DecisionTreeSimulator';
import { ClassificationMetricsSimulator } from './unit3/ClassificationMetricsSimulator';

import { DistanceMetricsSimulator } from './unit4/DistanceMetricsSimulator';
import { KMeansSimulator } from './unit4/KMeansSimulator';
import { HierarchicalSimulator } from './unit4/HierarchicalSimulator';
import { FeatureSelectionSimulator } from './unit4/FeatureSelectionSimulator';
import { PCASimulator } from './unit4/PCASimulator';
import { AprioriSimulator } from './unit4/AprioriSimulator';

export function renderTopicSimulator(
  simulatorId: string,
  onInteract: () => void
): React.ReactNode {
  switch (simulatorId) {
    // Unit I
    case 'intro-ml':
      return <IntroMLSimulator onInteract={onInteract} />;
    case 'data-prep':
      return <DataPrepSimulator onInteract={onInteract} />;
    case 'key-elements':
      return <KeyElementsPipelineSimulator onInteract={onInteract} />;
    case 'sup-unsup':
      return <SupVsUnsupSimulator onInteract={onInteract} />;
    case 'tensor-explorer':
      return <TensorExplorerSimulator onInteract={onInteract} />;
    case 'tensor-ops':
      return <TensorOpsSimulator onInteract={onInteract} />;
    case 'matrix-props':
      return <MatrixPropertiesSimulator onInteract={onInteract} />;
    case 'eigen-viz':
      return <EigenSimulator onInteract={onInteract} />;
    case 'matrix-ml':
      return <MatrixMLOpsSimulator onInteract={onInteract} />;

    // Unit II
    case 'simple-lin-reg':
      return <SimpleLinearRegressionSimulator onInteract={onInteract} />;
    case 'multi-lin-reg':
      return <MultipleLinearRegressionSimulator onInteract={onInteract} />;
    case 'poly-reg':
      return <PolynomialRegressionSimulator onInteract={onInteract} />;
    case 'bias-variance':
      return <BiasVarianceSimulator onInteract={onInteract} />;
    case 'regularization':
      return <RegularizationSimulator onInteract={onInteract} />;
    case 'reg-metrics':
      return <RegressionMetricsSimulator onInteract={onInteract} />;
    case 'lda-viz':
      return <LDASimulator onInteract={onInteract} />;

    // Unit III
    case 'logistic-reg':
      return <LogisticRegressionSimulator onInteract={onInteract} />;
    case 'naive-bayes':
      return <NaiveBayesSpamSimulator onInteract={onInteract} />;
    case 'knn-viz':
      return <KNNSimulator onInteract={onInteract} />;
    case 'svm-viz':
      return <SVMSimulator onInteract={onInteract} />;
    case 'kernel-svm':
      return <KernelSVMSimulator onInteract={onInteract} />;
    case 'decision-tree':
      return <DecisionTreeSimulator onInteract={onInteract} />;
    case 'clf-metrics':
      return <ClassificationMetricsSimulator onInteract={onInteract} />;

    // Unit IV
    case 'distance-metrics':
      return <DistanceMetricsSimulator onInteract={onInteract} />;
    case 'kmeans-viz':
      return <KMeansSimulator onInteract={onInteract} />;
    case 'hierarchical-viz':
      return <HierarchicalSimulator onInteract={onInteract} />;
    case 'feature-selection':
      return <FeatureSelectionSimulator onInteract={onInteract} />;
    case 'pca-viz':
      return <PCASimulator onInteract={onInteract} />;
    case 'apriori-viz':
      return <AprioriSimulator onInteract={onInteract} />;

    default:
      return (
        <div className="p-4 text-sm text-slate-600">
          Simulator not found for ID: {simulatorId}
        </div>
      );
  }
}
