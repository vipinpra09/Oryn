# ORYN — Database Design (PostgreSQL + Prisma)

Schema location: `apps/api/prisma/schema.prisma`

## Models

- **User**: Authenticated learner (`id`, `name`, `email`, `passwordHash`, `isGuest`).
- **AccessibilitySettings**: Per-user persisted preferences (`fontSize`, `highContrast`, `reducedMotion`, `textFirstMode`, `readableWidth`).
- **Workspace**: Owner-scoped learning container (`ownerId`, `title`, `subject`, `targetTopic`, `isDemo`).
- **Material**: Ingested PDF, pasted text, topic prompt, or demo dataset (`sourceType`, `rawText`, `cleanedText`, `status`).
- **Concept**: Extracted learning concept (`workspaceId`, `title`, `description`, `learningObjective`, `difficulty`, `sourceEvidence`, `lessonJson`).
- **ConceptPrerequisite**: Directed edge `prerequisiteId -> dependentId` with `relationshipReason` and `confidence`. Unique constraint prevents duplicates.
- **Assessment** & **Question**: Diagnostic or reassessment instances linked to concepts.
- **Attempt** & **AnswerResponse**: User assessment submissions, awarded correctness fraction (`r_i`), difficulty weight (`d_i`), and evaluation source.
- **ConceptMastery**: Unique `(userId, conceptId)` record storing deterministic `score`, `evidenceCount`, `confidence`, and `band`.
- **LearningPath** & **LearningPathItem**: Prioritized remediation sequence ordered by prerequisite topology.
