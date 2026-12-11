export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type MasteryBand =
  | 'UNASSESSED'
  | 'FOUNDATIONAL_REVISION'
  | 'DEVELOPING'
  | 'PROFICIENT'
  | 'STRONG';
export type ConfidenceLevel = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: string;
  name: string;
  email: string;
  isGuest: boolean;
  createdAt: string;
}

export interface AccessibilitySettings {
  fontSize: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE';
  highContrast: boolean;
  reducedMotion: boolean;
  textFirstMode: boolean;
  readableWidth: boolean;
}

export interface WorkspaceSummary {
  id: string;
  title: string;
  subject: string;
  targetTopic: string;
  description?: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  counts: {
    concepts: number;
    materials: number;
    assessments: number;
  };
  averageMastery: number | null;
  masteredCount: number;
  attentionCount: number;
}

export interface MaterialItem {
  id: string;
  title: string;
  sourceType: 'PDF' | 'TEXT' | 'TOPIC' | 'DEMO';
  fileName?: string | null;
  status: string;
  createdAt: string;
}

export interface ConceptMasteryRecord {
  score: number | null;
  evidenceCount: number;
  confidence: ConfidenceLevel;
  band: MasteryBand;
}

export interface ConceptItem {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  learningObjective: string;
  difficulty: DifficultyLevel;
  sourceEvidence: string;
  isValidated: boolean;
  masteryRecords?: ConceptMasteryRecord[];
}

export interface GraphNodeData {
  id: string;
  title: string;
  description: string;
  learningObjective: string;
  difficulty: DifficultyLevel;
  score: number | null;
  evidenceCount: number;
  confidence: ConfidenceLevel;
  band: MasteryBand;
  isRecommendedNext: boolean;
}

export interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  relationshipReason: string;
  confidence: number;
}

export interface GraphPayload {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  validation: {
    valid: boolean;
    errors: string[];
    cyclePath: string[] | null;
    topologicalOrder: string[];
  };
  recommendedNextConceptId: string | null;
}

export interface AssessmentQuestion {
  id: string;
  conceptId: string;
  concept?: { id: string; title: string };
  questionText: string;
  questionType: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'CONCEPTUAL_REASONING';
  difficulty: DifficultyLevel;
  options?: string[] | null;
  learningObjective: string;
  orderIndex: number;
}

export interface GapItem {
  conceptId: string;
  title: string;
  score: number | null;
  confidence: ConfidenceLevel;
  band: MasteryBand;
  evidenceType: 'OBSERVED_WEAKNESS' | 'INFERRED_PREREQUISITE_GAP' | 'STRONG_EVIDENCE' | 'UNASSESSED';
  priority: number;
  blockingConcepts: string[];
  unresolvedPrerequisites: string[];
  explanation: string;
  estimatedMinutes: number;
}

export interface LearningPathItem {
  id: string;
  conceptId: string;
  priority: number;
  reason: string;
  evidenceType: string;
  estimatedMinutes: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  practiceCompleted: boolean;
  concept: ConceptItem;
}

export interface LearningPath {
  id: string;
  workspaceId: string;
  summary: string | null;
  items: LearningPathItem[];
}

export interface LessonData {
  learningObjective: string;
  simpleExplanation: string;
  detailedExplanation: string;
  technicalExplanation: string;
  practicalExample: string;
  stepByStepBreakdown: string[];
  commonMisconceptions: Array<{ misconception: string; correction: string }>;
  summary: string;
  practiceQuestions: Array<{
    questionText: string;
    questionType: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER';
    options?: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}
