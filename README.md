# ORYN — Make Every Insight Count

**AI-Powered Adaptive Learning Intelligence Platform** built for **Ryze Hacks 2026** (AI in Education & Accessible Education).

## What Makes ORYN Different

Generic AI tutors re-explain the same advanced topic when a student gets stuck. **ORYN** investigates *why* the student is struggling by mapping concepts into a validated **Directed Acyclic Graph (DAG)** of prerequisites, running diagnostic assessments, computing deterministic mastery scores, and tracing struggles back to the earliest unresolved foundational prerequisite.

## Core Features

- **Material Ingestion:** Upload PDFs (`pdfjs-dist`), paste study notes, enter a topic, or load the **Gradient Descent Demonstration Dataset**.
- **Prerequisite Concept Graph:** AI-assisted concept & dependency extraction validated on the backend for cycles and topological order, rendered interactively with `@xyflow/react` plus a full **Accessible Text View**.
- **Diagnostic Assessment & Reassessment:** Multiple-choice, true/false, and short-answer questions with deterministic scoring ($e_i = r_i \times d_i$, $\text{Mastery} = 100 \times \sum e_i / \sum d_i$) and evidence confidence levels.
- **Evidence-Based Learning-Gap Report:** Explicitly separates **Observed Weaknesses** from **Inferred Prerequisite Gaps** and explains why each foundational concept is recommended first.
- **Personalized Learning Path & Multi-Level Lessons:** Simple, Detailed, and Technical explanations, worked examples, common misconceptions, targeted practice, and reassessment loops.
- **Built-in Accessibility:** Keyboard navigation, adjustable font scaling, high-contrast mode, reduced motion, text-first low-bandwidth mode, and readable line width.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, `@xyflow/react`, Recharts, Lucide React.
- **Backend:** Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `pdfjs-dist`, `multer`.
- **AI:** Google Gemini API (server-side only, structured JSON outputs validated with Zod).

## Local Setup

1. **Clone & install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `apps/api/.env` and set `DATABASE_URL`, `JWT_SECRET`, and `GEMINI_API_KEY`.
3. **Push Prisma schema to PostgreSQL:**
   ```bash
   npm run db:generate
   npm run db:push
   ```
4. **Run development servers:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:4000/api/v1`

## Verification Commands

```bash
npm run typecheck
npm run test
npm run build
```

## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Database Schema](docs/DATABASE.md)
- [AI Pipeline & Safety](docs/AI_PIPELINE.md)
- [3-Minute Demo Guide](docs/DEMO_GUIDE.md)
