# ORYN — API Reference (`/api/v1`)

All endpoints (except `/health`, `/auth/register`, `/auth/login`, `/auth/guest`) require `Authorization: Bearer <token>`.

## Health
- `GET /api/v1/health` — Returns service status and whether `GEMINI_API_KEY` is configured.

## Authentication
- `POST /api/v1/auth/register` — Register a new user account.
- `POST /api/v1/auth/login` — Authenticate and receive JWT.
- `POST /api/v1/auth/guest` — Create an isolated guest demonstration session.
- `GET /api/v1/auth/me` — Get current authenticated user profile.

## Workspaces
- `POST /api/v1/workspaces` — Create a learning workspace.
- `GET /api/v1/workspaces` — List owner's workspaces with mastery summaries.
- `GET /api/v1/workspaces/:id` — Get workspace details, materials, concepts, assessments, and learning path.
- `PATCH /api/v1/workspaces/:id` — Update workspace metadata.
- `DELETE /api/v1/workspaces/:id` — Delete workspace and cascaded records.

## Materials & Concept Extraction
- `POST /api/v1/workspaces/:id/materials` — Upload PDF (`multipart/form-data`, `file` field) or submit `TEXT`, `TOPIC`, or `DEMO` material.
- `GET /api/v1/materials/:id/status` — Check material processing status.
- `POST /api/v1/workspaces/:id/extract-concepts` — Extract concepts and validate directed prerequisite edges.

## Concepts & Lessons
- `GET /api/v1/workspaces/:id/concepts` — List workspace concepts.
- `PATCH /api/v1/concepts/:id` — Edit concept title, description, objective, or difficulty.
- `DELETE /api/v1/concepts/:id` — Remove concept.
- `GET /api/v1/concepts/:id/lesson` — Get or generate multi-level adaptive lesson.
- `POST /api/v1/concepts/:id/practice` — Submit targeted lesson practice answers.

## Concept Graph
- `POST /api/v1/workspaces/:id/validate-graph` — Run cycle detection and topological sort.
- `GET /api/v1/workspaces/:id/graph` — Retrieve graph nodes, edges, validation status, and recommended next concept.

## Assessments & Mastery
- `POST /api/v1/workspaces/:id/assessments` — Generate diagnostic or reassessment questions.
- `GET /api/v1/assessments/:id` — Fetch assessment questions (answers omitted prior to submission).
- `POST /api/v1/assessments/:id/attempts` — Start a new attempt.
- `POST /api/v1/attempts/:id/submit` — Grade responses, update `ConceptMastery`, and regenerate `LearningPath`.
- `GET /api/v1/workspaces/:id/mastery` — Retrieve learning-gap report and evidence.
- `GET /api/v1/workspaces/:id/progress` — Retrieve progress analytics and assessment history.

## Learning Paths & Accessibility
- `POST /api/v1/workspaces/:id/learning-paths` — Generate/refresh personalized learning path.
- `GET /api/v1/learning-paths/:id` — Fetch learning path items.
- `POST /api/v1/learning-paths/:id/items/:itemId/complete` — Mark a learning path item completed.
- `GET /api/v1/users/me/accessibility` — Get accessibility preferences.
- `PATCH /api/v1/users/me/accessibility` — Update accessibility preferences.
