import {
  ConfidenceLevel,
  DIFFICULTY_WEIGHTS,
  DifficultyLevel,
  EvidenceType,
  MASTERY_THRESHOLDS,
  MasteryBand,
} from './types.js';
import { GraphEdge, GraphNode, getPrerequisiteChain, validateAndSortGraph } from './graph.js';

export interface MasteryEvidenceItem {
  correctnessFraction: number; // r_i in [0, 1]
  difficulty: DifficultyLevel;
}

export interface MasteryCalculationResult {
  score: number | null; // null when unassessed
  evidenceCount: number;
  confidence: ConfidenceLevel;
  band: MasteryBand;
}

export function clampDifficultyWeight(weight: number): number {
  return Math.min(1.5, Math.max(0.5, weight));
}

export function getMasteryBand(score: number | null): MasteryBand {
  if (score === null) return 'UNASSESSED';
  if (score <= MASTERY_THRESHOLDS.FOUNDATIONAL_MAX) return 'FOUNDATIONAL_REVISION';
  if (score <= MASTERY_THRESHOLDS.DEVELOPING_MAX) return 'DEVELOPING';
  if (score <= MASTERY_THRESHOLDS.PROFICIENT_MAX) return 'PROFICIENT';
  return 'STRONG';
}

export function getConfidenceLevel(evidenceCount: number): ConfidenceLevel {
  if (evidenceCount <= 0) return 'NONE';
  if (evidenceCount <= 2) return 'LOW';
  if (evidenceCount <= 4) return 'MEDIUM';
  return 'HIGH';
}

/**
 * Deterministic, auditable MVP mastery heuristic:
 *   e_i = r_i * d_i
 *   Mastery = 100 * sum(e_i) / sum(d_i)
 * Missing evidence is returned as null (UNASSESSED), never 0.
 */
export function calculateConceptMastery(
  evidence: MasteryEvidenceItem[]
): MasteryCalculationResult {
  if (evidence.length === 0) {
    return {
      score: null,
      evidenceCount: 0,
      confidence: 'NONE',
      band: 'UNASSESSED',
    };
  }

  let weightedSum = 0;
  let totalWeight = 0;

  for (const item of evidence) {
    const r = Math.min(1, Math.max(0, item.correctnessFraction));
    const d = clampDifficultyWeight(DIFFICULTY_WEIGHTS[item.difficulty]);
    weightedSum += r * d;
    totalWeight += d;
  }

  const score = totalWeight > 0 ? Math.round((100 * weightedSum) / totalWeight) : 0;
  const clampedScore = Math.min(100, Math.max(0, score));

  return {
    score: clampedScore,
    evidenceCount: evidence.length,
    confidence: getConfidenceLevel(evidence.length),
    band: getMasteryBand(clampedScore),
  };
}

export interface ConceptMasterySnapshot {
  conceptId: string;
  title: string;
  difficulty: DifficultyLevel;
  score: number | null;
  evidenceCount: number;
  confidence: ConfidenceLevel;
  band: MasteryBand;
}

export interface GapAnalysisItem {
  conceptId: string;
  title: string;
  score: number | null;
  confidence: ConfidenceLevel;
  band: MasteryBand;
  evidenceType: EvidenceType;
  priority: number;
  blockingConcepts: string[];
  unresolvedPrerequisites: string[];
  explanation: string;
  estimatedMinutes: number;
}

/**
 * Prerequisite-aware gap detection:
 * 1. Validates topological order of the concept graph.
 * 2. Identifies concepts with observed weakness (score < 60).
 * 3. Traces prerequisite chains to find the earliest unresolved prerequisite.
 * 4. Orders recommendations so foundational unresolved concepts come before dependent concepts.
 */
export function analyzeKnowledgeGaps(
  concepts: ConceptMasterySnapshot[],
  edges: GraphEdge[]
): {
  gaps: GapAnalysisItem[];
  strongConcepts: ConceptMasterySnapshot[];
  recommendedNextConceptId: string | null;
  topologicalOrder: string[];
} {
  const nodes: GraphNode[] = concepts.map((c) => ({ id: c.conceptId, title: c.title }));
  const graphResult = validateAndSortGraph(nodes, edges);
  const topoOrder =
    graphResult.valid && graphResult.topologicalOrder.length > 0
      ? graphResult.topologicalOrder
      : concepts.map((c) => c.conceptId);

  const conceptMap = new Map(concepts.map((c) => [c.conceptId, c]));
  const weakConceptIds = new Set(
    concepts.filter((c) => c.score !== null && c.score < 60).map((c) => c.conceptId)
  );

  // Determine which concepts are prerequisites for any weak concept
  const inferredPrereqFor = new Map<string, Set<string>>();
  for (const weakId of weakConceptIds) {
    const chain = getPrerequisiteChain(weakId, edges, topoOrder);
    for (const prereqId of chain) {
      const prereq = conceptMap.get(prereqId);
      if (!prereq) continue;
      if (prereq.score === null || prereq.score < 80) {
        const set = inferredPrereqFor.get(prereqId) ?? new Set<string>();
        set.add(weakId);
        inferredPrereqFor.set(prereqId, set);
      }
    }
  }

  const gaps: GapAnalysisItem[] = [];
  let priorityCounter = 1;

  for (const conceptId of topoOrder) {
    const concept = conceptMap.get(conceptId);
    if (!concept) continue;

    const isObservedWeak = concept.score !== null && concept.score < 60;
    const dependentsStruggling = Array.from(inferredPrereqFor.get(conceptId) ?? []);
    const isInferredPrereq = !isObservedWeak && dependentsStruggling.length > 0 && (concept.score === null || concept.score < 80);

    if (!isObservedWeak && !isInferredPrereq) {
      continue;
    }

    const chain = getPrerequisiteChain(conceptId, edges, topoOrder);
    const unresolvedPrereqs = chain
      .filter((pid) => {
        const p = conceptMap.get(pid);
        return p && (p.score === null || p.score < 60);
      })
      .map((pid) => conceptMap.get(pid)!.title);

    const blockingTitles = dependentsStruggling
      .map((did) => conceptMap.get(did)?.title)
      .filter((t): t is string => Boolean(t));

    const evidenceType: EvidenceType = isObservedWeak
      ? 'OBSERVED_WEAKNESS'
      : 'INFERRED_PREREQUISITE_GAP';

    let explanation = '';
    if (isObservedWeak && unresolvedPrereqs.length > 0) {
      explanation = `${concept.title} shows an observed weakness (${concept.score}%, ${concept.evidenceCount} evidence item${concept.evidenceCount === 1 ? '' : 's'}). Your responses also indicate unresolved foundational prerequisites: ${unresolvedPrereqs.join(', ')}.`;
    } else if (isObservedWeak && blockingTitles.length > 0) {
      explanation = `${concept.title} has an observed weakness (${concept.score}%, ${concept.confidence.toLowerCase()} confidence) and is a foundational prerequisite for ${blockingTitles.join(', ')}. Addressing this first will unblock dependent topics.`;
    } else if (isObservedWeak) {
      explanation = `${concept.title} has an observed weakness (${concept.score}% across ${concept.evidenceCount} evidence item${concept.evidenceCount === 1 ? '' : 's'}) and requires targeted revision.`;
    } else {
      explanation = `${concept.title} is flagged as an inferred prerequisite gap (${concept.score === null ? 'currently unassessed' : `${concept.score}% mastery`}) because it underpins ${blockingTitles.join(', ')}, where difficulty was observed.`;
    }

    const baseMinutes = concept.difficulty === 'BEGINNER' ? 15 : concept.difficulty === 'INTERMEDIATE' ? 20 : 25;
    const estimatedMinutes = concept.score !== null && concept.score < 40 ? baseMinutes + 10 : baseMinutes;

    gaps.push({
      conceptId: concept.conceptId,
      title: concept.title,
      score: concept.score,
      confidence: concept.confidence,
      band: concept.band,
      evidenceType,
      priority: priorityCounter++,
      blockingConcepts: blockingTitles,
      unresolvedPrerequisites: unresolvedPrereqs,
      explanation,
      estimatedMinutes,
    });
  }

  const strongConcepts = concepts.filter(
    (c) => c.score !== null && c.score >= 80
  );

  return {
    gaps,
    strongConcepts,
    recommendedNextConceptId: gaps[0]?.conceptId ?? null,
    topologicalOrder: topoOrder,
  };
}
