import { describe, expect, it } from 'vitest';
import { ALL_TOPICS_CONTENT } from '../../data/allTopics';
import { MANDATORY_COMPARISONS } from '../../data/comparisons';
import { FLASHCARDS } from '../../data/flashcards';
import { SYLLABUS_TOPICS } from '../../data/syllabus';

describe('Syllabus & Educational Completeness', () => {
  it('covers all 29 topics across all 4 units with 5 questions and formulas each', () => {
    expect(SYLLABUS_TOPICS).toHaveLength(29);
    expect(ALL_TOPICS_CONTENT).toHaveLength(29);

    for (const topic of ALL_TOPICS_CONTENT) {
      expect(topic.questions).toHaveLength(5);
      expect(topic.formulas.length).toBeGreaterThanOrEqual(1);
      expect(topic.teachBackChecklist.length).toBeGreaterThanOrEqual(3);
      expect(topic.memory.oneSentenceSummary.length).toBeGreaterThan(10);

      // Verify every formula evaluates cleanly with its defaults
      for (const f of topic.formulas) {
        const defaults: Record<string, number> = {};
        for (const p of f.params) defaults[p.key] = p.defaultValue;
        const res = f.evaluate(defaults);
        expect(res.steps.length).toBeGreaterThan(0);
        expect(res.resultValue.length).toBeGreaterThan(0);
      }
    }
  });

  it('includes all 15 mandatory comparisons and flashcards across all 4 units', () => {
    expect(MANDATORY_COMPARISONS).toHaveLength(15);
    expect(FLASHCARDS.length).toBeGreaterThanOrEqual(20);
  });
});
