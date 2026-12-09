import { TopicContent, UnitId } from '../types/syllabus';
import { UNIT1_CONTENT } from './unit1Content';
import { UNIT2_CONTENT } from './unit2Content';
import { UNIT3_CONTENT } from './unit3Content';
import { UNIT4_CONTENT } from './unit4Content';

export const ALL_TOPICS_CONTENT: TopicContent[] = [
  ...UNIT1_CONTENT,
  ...UNIT2_CONTENT,
  ...UNIT3_CONTENT,
  ...UNIT4_CONTENT,
];

export function getTopicContent(topicId: string): TopicContent | undefined {
  return ALL_TOPICS_CONTENT.find((t) => t.meta.id === topicId);
}

export function getTopicsByUnit(unitId: UnitId): TopicContent[] {
  return ALL_TOPICS_CONTENT.filter((t) => t.meta.unitId === unitId);
}
