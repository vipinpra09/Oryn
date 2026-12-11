export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type QuestionType =
  | 'MULTIPLE_CHOICE'
  | 'TRUE_FALSE'
  | 'SHORT_ANSWER'
  | 'CONCEPTUAL_REASONING';

export type MasteryBand =
  | 'UNASSESSED'
  | 'FOUNDATIONAL_REVISION'
  | 'DEVELOPING'
  | 'PROFICIENT'
  | 'STRONG';

export type ConfidenceLevel = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';

export type LearningPathItemStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export type EvidenceType = 'OBSERVED_WEAKNESS' | 'INFERRED_PREREQUISITE_GAP' | 'STRONG_EVIDENCE' | 'UNASSESSED';

export const DIFFICULTY_WEIGHTS: Record<DifficultyLevel, number> = {
  BEGINNER: 0.75,
  INTERMEDIATE: 1.0,
  ADVANCED: 1.35,
};

export const MASTERY_THRESHOLDS = {
  FOUNDATIONAL_MAX: 39,
  DEVELOPING_MAX: 59,
  PROFICIENT_MAX: 79,
  STRONG_MIN: 80,
} as const;

export interface AccessibilityPreferences {
  fontSize: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE';
  highContrast: boolean;
  reducedMotion: boolean;
  textFirstMode: boolean;
  readableWidth: boolean;
}

export const DEFAULT_ACCESSIBILITY_PREFERENCES: AccessibilityPreferences = {
  fontSize: 'MEDIUM',
  highContrast: false,
  reducedMotion: false,
  textFirstMode: false,
  readableWidth: true,
};

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}
