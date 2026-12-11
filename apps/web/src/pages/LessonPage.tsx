import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { LessonData } from '../types/api';

interface LessonResponse {
  concept: {
    id: string;
    title: string;
    difficulty: string;
    workspaceId: string;
  };
  lesson: LessonData;
  source: string;
}

interface PracticeFeedback {
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  results: Array<{
    questionIndex: number;
    isCorrect: boolean;
    correctAnswer: string;
    explanation: string;
  }>;
}

export function LessonPage() {
  const { conceptId } = useParams<{ conceptId: string }>();
  const [level, setLevel] = useState<'SIMPLE' | 'DETAILED' | 'TECHNICAL'>('SIMPLE');
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceResult, setPracticeResult] = useState<PracticeFeedback | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['lesson', conceptId],
    queryFn: () => apiRequest<LessonResponse>(`/concepts/${conceptId}/lesson`),
    enabled: Boolean(conceptId),
  });

  const practiceMutation = useMutation({
    mutationFn: () => {
      const answers = Object.entries(practiceAnswers).map(([idx, answer]) => ({
        questionIndex: Number(idx),
        answer,
      }));
      return apiRequest<PracticeFeedback>(`/concepts/${conceptId}/practice`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
    },
    onSuccess: (res) => setPracticeResult(res),
  });

  if (isLoading) {
    return (
      <div className="p-8 rounded-xl bg-white border border-oryn-border text-sm text-oryn-slate">
        Generating adaptive lesson...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="p-6 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
      >
        Could not load lesson for this concept.
      </div>
    );
  }

  const { concept, lesson, source } = data;
  const activeExplanation =
    level === 'SIMPLE'
      ? lesson.simpleExplanation
      : level === 'DETAILED'
        ? lesson.detailedExplanation
        : lesson.technicalExplanation;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/workspaces/${concept.workspaceId}/learning-path`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-oryn-slate hover:text-oryn-navy"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Learning Path</span>
        </Link>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-oryn-soft border border-oryn-border text-oryn-slate">
          {source === 'DEMONSTRATION_DATASET' ? 'Demo Dataset' : 'Adaptive Lesson'}
        </span>
      </div>

      {/* Lesson Header */}
      <div className="oryn-card p-6 sm:p-8 rounded-2xl bg-white border border-oryn-border space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-oryn-blue">
          Targeted Concept Lesson · {concept.difficulty}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-oryn-navy">
          {concept.title}
        </h1>
        <div className="p-3.5 rounded-xl bg-oryn-soft border border-oryn-border text-sm">
          <strong className="text-oryn-navy">Learning Objective: </strong>
          <span className="text-oryn-text">{lesson.learningObjective}</span>
        </div>

        {/* Explanation Level Switcher */}
        <div className="pt-2">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-oryn-slate">
              Explanation Depth
            </span>
            <div
              className="inline-flex rounded-lg border border-oryn-border bg-oryn-soft p-1"
              role="tablist"
              aria-label="Explanation depth"
            >
              {(['SIMPLE', 'DETAILED', 'TECHNICAL'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={level === lvl}
                  onClick={() => setLevel(lvl)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    level === lvl
                      ? 'bg-oryn-navy text-white'
                      : 'text-oryn-slate hover:text-oryn-navy'
                  }`}
                >
                  {lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <p className="text-base text-oryn-text leading-relaxed">
            {activeExplanation}
          </p>
        </div>
      </div>

      {/* Practical Example & Step-by-Step */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-oryn-navy">
            <Lightbulb className="w-4 h-4 text-oryn-blue" aria-hidden="true" />
            <span>Practical Worked Example</span>
          </div>
          <p className="text-sm text-oryn-text leading-relaxed">
            {lesson.practicalExample}
          </p>
        </div>

        <div className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-3">
          <h2 className="text-sm font-semibold text-oryn-navy">
            Step-by-Step Breakdown
          </h2>
          <ol className="space-y-2 text-sm text-oryn-text list-decimal list-inside">
            {lesson.stepByStepBreakdown.map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Common Misconceptions */}
      <div className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-3">
        <h2 className="text-base font-semibold text-oryn-navy">
          Common Misconceptions
        </h2>
        <div className="space-y-3">
          {lesson.commonMisconceptions.map((m, i) => (
            <div
              key={i}
              className="p-4 rounded-lg bg-oryn-soft border border-oryn-border space-y-1 text-sm"
            >
              <div className="flex items-center gap-1.5 text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Misconception: {m.misconception}</span>
              </div>
              <div className="flex items-center gap-1.5 text-oryn-green">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Correction: {m.correction}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-oryn-border text-sm text-oryn-slate">
          <strong className="text-oryn-navy">Summary: </strong>
          {lesson.summary}
        </div>
      </div>

      {/* Targeted Practice */}
      <section className="oryn-card p-6 sm:p-8 rounded-2xl bg-white border border-oryn-border space-y-5">
        <div>
          <h2 className="text-lg font-bold text-oryn-navy">
            Targeted Practice Check
          </h2>
          <p className="text-xs text-oryn-slate">
            Complete these practice questions before retaking your reassessment.
          </p>
        </div>

        <div className="space-y-5">
          {lesson.practiceQuestions.map((q, idx) => {
            const feedback = practiceResult?.results.find(
              (r) => r.questionIndex === idx
            );
            return (
              <div
                key={idx}
                className="p-4 rounded-xl border border-oryn-border bg-oryn-soft/50 space-y-3"
              >
                <p className="text-sm font-semibold text-oryn-navy">
                  {idx + 1}. {q.questionText}
                </p>

                {q.options && q.options.length > 0 ? (
                  <div className="space-y-1.5">
                    {q.options.map((opt) => (
                      <label
                        key={opt}
                        className="flex items-center gap-2.5 text-sm cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={`pq-${idx}`}
                          value={opt}
                          checked={practiceAnswers[idx] === opt}
                          onChange={() =>
                            setPracticeAnswers((p) => ({ ...p, [idx]: opt }))
                          }
                          className="accent-oryn-blue"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={practiceAnswers[idx] ?? ''}
                    onChange={(e) =>
                      setPracticeAnswers((p) => ({ ...p, [idx]: e.target.value }))
                    }
                    placeholder="Type your answer..."
                    className="w-full px-3 py-2 rounded-lg border border-oryn-border text-sm bg-white"
                  />
                )}

                {feedback && (
                  <div
                    className={`p-3 rounded-lg text-xs border ${
                      feedback.isCorrect
                        ? 'bg-green-50 border-green-200 text-oryn-green'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    <strong>
                      {feedback.isCorrect
                        ? 'Correct!'
                        : `Not quite (Answer: ${feedback.correctAnswer}).`}
                    </strong>{' '}
                    {feedback.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => practiceMutation.mutate()}
            disabled={
              practiceMutation.isPending ||
              Object.keys(practiceAnswers).length === 0
            }
            className="px-5 py-2.5 rounded-lg bg-oryn-navy text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            {practiceMutation.isPending ? 'Checking...' : 'Check Practice Answers'}
          </button>

          <Link
            to={`/workspaces/${concept.workspaceId}/assessment?type=REASSESSMENT`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600"
          >
            <span>Proceed to Reassessment</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
