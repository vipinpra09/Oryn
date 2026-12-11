import { z } from 'zod';

export const DifficultyLevelSchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
export const QuestionTypeSchema = z.enum([
  'MULTIPLE_CHOICE',
  'TRUE_FALSE',
  'SHORT_ANSWER',
  'CONCEPTUAL_REASONING',
]);

// --- AI Structured Output Schemas ---

export const ExtractedConceptSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().min(10).max(1000),
  learningObjective: z.string().min(10).max(500),
  difficulty: DifficultyLevelSchema,
  sourceEvidence: z.string().min(5).max(800),
});

export const ConceptExtractionOutputSchema = z.object({
  concepts: z.array(ExtractedConceptSchema).min(2).max(20),
});

export const PrerequisiteEdgeOutputSchema = z.object({
  prerequisiteTitle: z.string().min(2).max(120),
  dependentTitle: z.string().min(2).max(120),
  relationshipReason: z.string().min(10).max(600),
  confidence: z.number().min(0).max(1),
});

export const PrerequisiteIdentificationOutputSchema = z.object({
  prerequisites: z.array(PrerequisiteEdgeOutputSchema).max(40),
});

export const GeneratedQuestionSchema = z.object({
  conceptTitle: z.string().min(2).max(120),
  questionText: z.string().min(10).max(1000),
  questionType: QuestionTypeSchema,
  difficulty: DifficultyLevelSchema,
  options: z.array(z.string().min(1)).max(6).optional(),
  correctAnswer: z.string().min(1).max(1000),
  explanation: z.string().min(10).max(1000),
  learningObjective: z.string().min(5).max(500),
});

export const QuestionGenerationOutputSchema = z.object({
  questions: z.array(GeneratedQuestionSchema).min(1).max(30),
});

export const AnswerEvaluationOutputSchema = z.object({
  isCorrect: z.boolean(),
  partialCorrectness: z.number().min(0).max(1),
  awardedScore: z.number().min(0).max(1),
  explanation: z.string().min(5).max(1000),
  feedback: z.string().min(5).max(1000),
  conceptsDemonstrated: z.array(z.string()).default([]),
  conceptsRequiringReview: z.array(z.string()).default([]),
});

export const LessonPracticeQuestionSchema = z.object({
  questionText: z.string().min(10).max(800),
  questionType: z.enum(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER']),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().min(1).max(600),
  explanation: z.string().min(5).max(800),
});

export const LessonGenerationOutputSchema = z.object({
  learningObjective: z.string().min(10).max(500),
  simpleExplanation: z.string().min(20).max(2500),
  detailedExplanation: z.string().min(20).max(3500),
  technicalExplanation: z.string().min(20).max(3500),
  practicalExample: z.string().min(20).max(2500),
  stepByStepBreakdown: z.array(z.string().min(5)).min(2).max(10),
  commonMisconceptions: z.array(
    z.object({
      misconception: z.string().min(5).max(400),
      correction: z.string().min(5).max(600),
    })
  ).min(1).max(6),
  summary: z.string().min(15).max(1000),
  practiceQuestions: z.array(LessonPracticeQuestionSchema).min(2).max(5),
});

// --- API Request Schemas ---

export const RegisterRequestSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email required').max(160),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const LoginRequestSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

export const CreateWorkspaceSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  subject: z.string().trim().min(2, 'Subject is required').max(80),
  targetTopic: z.string().trim().min(2, 'Target topic is required').max(160),
  description: z.string().trim().max(600).optional(),
});

export const UpdateWorkspaceSchema = CreateWorkspaceSchema.partial();

export const UpdateConceptSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(5).max(1000).optional(),
  learningObjective: z.string().trim().min(5).max(500).optional(),
  difficulty: DifficultyLevelSchema.optional(),
});

export const AccessibilityUpdateSchema = z.object({
  fontSize: z.enum(['SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE']).optional(),
  highContrast: z.boolean().optional(),
  reducedMotion: z.boolean().optional(),
  textFirstMode: z.boolean().optional(),
  readableWidth: z.boolean().optional(),
});

export type ExtractedConcept = z.infer<typeof ExtractedConceptSchema>;
export type PrerequisiteEdgeOutput = z.infer<typeof PrerequisiteEdgeOutputSchema>;
export type GeneratedQuestion = z.infer<typeof GeneratedQuestionSchema>;
export type AnswerEvaluationOutput = z.infer<typeof AnswerEvaluationOutputSchema>;
export type LessonGenerationOutput = z.infer<typeof LessonGenerationOutputSchema>;
