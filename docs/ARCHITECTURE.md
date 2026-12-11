# ORYN — System Architecture

## Overview

ORYN is structured as a modular monolith with three workspace packages:

- `packages/shared` (`@oryn/shared`): Deterministic graph validation (cycle detection, topological sorting), deterministic mastery scoring ($e_i = r_i \times d_i$), prerequisite-aware gap prioritization, and shared Zod schemas.
- `apps/api` (`@oryn/api`): Express + TypeScript REST API (`/api/v1`) backed by PostgreSQL + Prisma ORM, JWT authentication, PDF text extraction (`pdfjs-dist`), and server-side Google Gemini integration.
- `apps/web` (`@oryn/web`): React + TypeScript + Vite SPA featuring Tailwind CSS, `@xyflow/react` interactive concept graphs, Recharts analytics, TanStack Query, and built-in accessibility controls.

## Core Pipeline

```
Material (PDF / Text / Topic / Demo)
  -> Server-side Text Extraction & Cleaning (pdfjs-dist)
  -> AI Concept Extraction & Prerequisite Identification (Gemini + Zod validation)
  -> Directed Acyclic Graph Validation (Cycle detection + Topological sort)
  -> Diagnostic Assessment (MC / True-False / Short Answer)
  -> Deterministic Mastery Calculation & Gap Prioritization
  -> Personalized Learning Path & Multi-Level Lesson + Practice
  -> Targeted Reassessment -> Updated Mastery & Progress
```

## Key Architectural Principles

1. **AI Generates Content; Backend Owns Truth:** Gemini never assigns numerical mastery scores or bypasses authorization. All mastery math, graph integrity, and progression rules run deterministically in `@oryn/shared` and `@oryn/api`.
2. **Owner-Scoped Security:** Every workspace, material, concept, assessment, and learning path query checks authenticated `userId` ownership on the backend.
3. **Accessibility First:** Font scaling, high contrast, reduced motion, text-first mode, and a full textual alternative to the visual concept graph are built into the core UI.
