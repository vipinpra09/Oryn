# ORYN — AI Pipeline & Safety

## Gemini Integration

All AI calls execute exclusively on the backend (`apps/api/src/services/gemini/geminiClient.ts`) using `GEMINI_API_KEY`.

### Prompt Templates (`apps/api/src/prompts/templates.ts`)
1. **Concept Extraction**: Extracts 4–8 structured concepts with difficulty and source evidence.
2. **Prerequisite Identification**: Maps directed prerequisite relationships with reasoning and confidence.
3. **Question Generation**: Creates conceptual MC, True/False, and Short-Answer diagnostic items.
4. **Short-Answer Evaluation**: Grades free-text responses against reference answers using a strict JSON schema.
5. **Lesson Generation**: Produces Simple, Detailed, and Technical explanations, worked examples, misconceptions, and practice questions.

### Data Minimization & Security
- **What is sent to Gemini:** Subject, target topic, cleaned educational excerpts (truncated to 18,000 chars), concept metadata, and anonymized student answer text for short-answer grading.
- **What is NEVER sent to Gemini:** Passwords, emails, user IDs, JWTs, or personal profile fields.
- **Prompt Injection Defense:** Uploaded/pasted material is wrapped in `<untrusted_learning_material>` tags and student responses in `<student_answer>` tags with explicit system-level boundaries.
- **Reliability:** 25s request timeout via `AbortController`, up to 2 bounded retries on transient errors, and strict Zod schema validation on every AI response.
- **Honest Fallback:** If `GEMINI_API_KEY` is not configured, ORYN returns an explicit `503 AI_UNAVAILABLE` error for custom topics, while clearly labelling the pre-structured Gradient Descent Demonstration Dataset when demo mode is used.
