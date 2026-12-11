import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAndSortGraph,
  calculateConceptMastery,
  analyzeKnowledgeGaps,
  ConceptExtractionOutputSchema,
} from '../index.js';

describe('ORYN Graph Engine', () => {
  it('validates and topologically sorts a valid prerequisite chain', () => {
    const nodes = [
      { id: 'gd', title: 'Gradient Descent' },
      { id: 'func', title: 'Functions' },
      { id: 'deriv', title: 'Derivatives' },
      { id: 'pderiv', title: 'Partial Derivatives' },
      { id: 'grad', title: 'Gradients' },
    ];
    const edges = [
      { prerequisiteId: 'func', dependentId: 'deriv' },
      { prerequisiteId: 'deriv', dependentId: 'pderiv' },
      { prerequisiteId: 'pderiv', dependentId: 'grad' },
      { prerequisiteId: 'grad', dependentId: 'gd' },
    ];

    const result = validateAndSortGraph(nodes, edges);
    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, []);
    assert.equal(result.cyclePath, null);
    assert.deepEqual(result.topologicalOrder, [
      'func',
      'deriv',
      'pderiv',
      'grad',
      'gd',
    ]);
  });

  it('detects cycles and rejects invalid graphs', () => {
    const nodes = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B' },
      { id: 'c', title: 'C' },
    ];
    const edges = [
      { prerequisiteId: 'a', dependentId: 'b' },
      { prerequisiteId: 'b', dependentId: 'c' },
      { prerequisiteId: 'c', dependentId: 'a' },
    ];

    const result = validateAndSortGraph(nodes, edges);
    assert.equal(result.valid, false);
    assert.ok(result.cyclePath !== null);
    assert.ok(result.errors.some((e) => e.includes('Cycle detected')));
  });

  it('rejects self-edges and duplicate edges', () => {
    const nodes = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B' },
    ];
    const edges = [
      { prerequisiteId: 'a', dependentId: 'a' },
      { prerequisiteId: 'a', dependentId: 'b' },
      { prerequisiteId: 'a', dependentId: 'b' },
    ];

    const result = validateAndSortGraph(nodes, edges);
    assert.equal(result.valid, false);
    assert.equal(result.errors.length, 2);
  });
});

describe('ORYN Mastery & Gap Engine', () => {
  it('treats missing evidence as UNASSESSED, not zero mastery', () => {
    const res = calculateConceptMastery([]);
    assert.equal(res.score, null);
    assert.equal(res.band, 'UNASSESSED');
    assert.equal(res.confidence, 'NONE');
    assert.equal(res.evidenceCount, 0);
  });

  it('never assigns HIGH confidence on a single question', () => {
    const res = calculateConceptMastery([
      { correctnessFraction: 1, difficulty: 'ADVANCED' },
    ]);
    assert.equal(res.score, 100);
    assert.equal(res.confidence, 'LOW');
    assert.equal(res.band, 'STRONG');
  });

  it('computes deterministic weighted mastery e_i = r_i * d_i', () => {
    // BEGINNER weight = 0.75 (r=1 -> 0.75), INTERMEDIATE weight = 1.0 (r=0.5 -> 0.50)
    // sum(e_i) = 1.25, sum(d_i) = 1.75 => 100 * 1.25 / 1.75 = 71.428 -> 71
    const res = calculateConceptMastery([
      { correctnessFraction: 1, difficulty: 'BEGINNER' },
      { correctnessFraction: 0.5, difficulty: 'INTERMEDIATE' },
      { correctnessFraction: 0, difficulty: 'INTERMEDIATE' },
    ]);
    // 1.25 / 2.75 * 100 = 45.45 -> 45
    assert.equal(res.score, 45);
    assert.equal(res.band, 'DEVELOPING');
    assert.equal(res.confidence, 'MEDIUM');
  });

  it('prioritizes earliest unresolved prerequisite before dependent concepts', () => {
    const concepts = [
      {
        conceptId: 'func',
        title: 'Functions',
        difficulty: 'BEGINNER' as const,
        score: 90,
        evidenceCount: 3,
        confidence: 'MEDIUM' as const,
        band: 'STRONG' as const,
      },
      {
        conceptId: 'deriv',
        title: 'Derivatives',
        difficulty: 'INTERMEDIATE' as const,
        score: 35,
        evidenceCount: 2,
        confidence: 'LOW' as const,
        band: 'FOUNDATIONAL_REVISION' as const,
      },
      {
        conceptId: 'grad',
        title: 'Gradients',
        difficulty: 'INTERMEDIATE' as const,
        score: 40,
        evidenceCount: 2,
        confidence: 'LOW' as const,
        band: 'DEVELOPING' as const,
      },
      {
        conceptId: 'gd',
        title: 'Gradient Descent',
        difficulty: 'ADVANCED' as const,
        score: 25,
        evidenceCount: 2,
        confidence: 'LOW' as const,
        band: 'FOUNDATIONAL_REVISION' as const,
      },
    ];

    const edges = [
      { prerequisiteId: 'func', dependentId: 'deriv' },
      { prerequisiteId: 'deriv', dependentId: 'grad' },
      { prerequisiteId: 'grad', dependentId: 'gd' },
    ];

    const analysis = analyzeKnowledgeGaps(concepts, edges);
    assert.equal(analysis.recommendedNextConceptId, 'deriv');
    assert.deepEqual(
      analysis.gaps.map((g) => g.conceptId),
      ['deriv', 'grad', 'gd']
    );
    assert.equal(analysis.strongConcepts.length, 1);
    assert.equal(analysis.strongConcepts[0]?.conceptId, 'func');
  });

  it('validates AI concept extraction schema strictly', () => {
    const valid = ConceptExtractionOutputSchema.safeParse({
      concepts: [
        {
          title: 'Functions',
          description: 'Mappings from inputs to outputs.',
          learningObjective: 'Understand domain, range, and function evaluation.',
          difficulty: 'BEGINNER',
          sourceEvidence: 'Section 1 introduces f(x) = x^2.',
        },
        {
          title: 'Derivatives',
          description: 'Instantaneous rate of change of a function.',
          learningObjective: 'Compute derivatives of polynomial functions.',
          difficulty: 'INTERMEDIATE',
          sourceEvidence: 'Section 2 defines df/dx.',
        },
      ],
    });
    assert.equal(valid.success, true);

    const invalid = ConceptExtractionOutputSchema.safeParse({
      concepts: [{ title: 'A' }],
    });
    assert.equal(invalid.success, false);
  });
});
