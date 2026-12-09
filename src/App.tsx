import React, { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { UniversalTopicView } from './components/engine/UniversalTopicView';
import { renderTopicSimulator } from './components/simulators/SimulatorHost';
import { DashboardView } from './components/views/DashboardView';
import { UnitOverviewView } from './components/views/UnitOverviewView';
import { AlgorithmPlaygroundView } from './components/views/AlgorithmPlaygroundView';
import { ComparisonLabView } from './components/views/ComparisonLabView';
import { PracticeQuizzesView } from './components/views/PracticeQuizzesView';
import { RevisionCenterView } from './components/views/RevisionCenterView';
import { ProgressView } from './components/views/ProgressView';
import { getTopicContent, getTopicsByUnit } from './data/allTopics';
import { ProgressProvider, useProgress } from './store/progressStore';
import { NavSection, UnitId } from './types/syllabus';

const LabAppContent: React.FC = () => {
  const [section, setSection] = useState<NavSection>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const { setLastVisitedTopic } = useProgress();

  const handleNavigate = (nextSection: NavSection, topicId?: string) => {
    setSection(nextSection);
    setSelectedTopicId(topicId ?? null);
    if (topicId) setLastVisitedTopic(topicId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setLastVisitedTopic(topicId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isUnitSection = (s: NavSection): s is UnitId =>
    s === 'unit1' || s === 'unit2' || s === 'unit3' || s === 'unit4';

  const renderBody = () => {
    if (isUnitSection(section)) {
      if (selectedTopicId) {
        const topic = getTopicContent(selectedTopicId);
        if (topic && topic.meta.unitId === section) {
          const unitTopics = getTopicsByUnit(section);
          const idx = unitTopics.findIndex((t) => t.meta.id === topic.meta.id);
          const prevTopicId = idx > 0 ? unitTopics[idx - 1].meta.id : undefined;
          const nextTopicId =
            idx >= 0 && idx < unitTopics.length - 1
              ? unitTopics[idx + 1].meta.id
              : undefined;

          return (
            <UniversalTopicView
              topic={topic}
              onBackToUnit={() => setSelectedTopicId(null)}
              onSelectTopic={handleSelectTopic}
              prevTopicId={prevTopicId}
              nextTopicId={nextTopicId}
              renderSimulator={renderTopicSimulator}
            />
          );
        }
      }
      return (
        <UnitOverviewView unitId={section} onSelectTopic={handleSelectTopic} />
      );
    }

    switch (section) {
      case 'dashboard':
        return <DashboardView onNavigate={handleNavigate} />;
      case 'playground':
        return <AlgorithmPlaygroundView />;
      case 'comparisons':
        return <ComparisonLabView />;
      case 'quizzes':
        return <PracticeQuizzesView />;
      case 'revision':
        return <RevisionCenterView />;
      case 'progress':
        return <ProgressView onNavigate={handleNavigate} />;
      default:
        return <DashboardView onNavigate={handleNavigate} />;
    }
  };

  return (
    <AppShell activeSection={section} onNavigate={handleNavigate}>
      {renderBody()}
    </AppShell>
  );
};

export const App: React.FC = () => {
  return (
    <ProgressProvider>
      <LabAppContent />
    </ProgressProvider>
  );
};

export default App;
