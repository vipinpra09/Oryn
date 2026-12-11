import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { apiRequest } from '../services/api';
import type { AssessmentQuestion } from '../types/api';

interface CreatedAssessmentPayload {
  source: string;
  assessment: {
    id: string;
    title: string;
    type: string;
    questions: AssessmentQuestion[];
  };
}

export function AssessmentPage() {
  const { id: workspaceId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const assessmentType =
    searchParams.get('type') === 'REASSESSMENT' ? 'REASSESSMENT' : 'DIAGNOSTIC';

  const [assessment, setAssessment] = useState<CreatedAssessmentPayload['assessment'] | null>(
    null
  );
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');

  const startMutation = useMutation({
    mutationFn: async () => {
      setErrorMsg('');
      const created = await apiRequest<CreatedAssessmentPayload>(
        `/workspaces/${workspaceId}/assessments`,
        {
          method: 'POST',
          body: JSON.stringify({ type: assessmentType }),
        }
      );
      const attemptRes = await apiRequest<{ attempt: { id: string } }>(
        `/assessments/${created.assessment.id}/attempts`,
        { method: 'POST' }
      );
      return { created, attemptId: attemptRes.attempt.id };
    },
    onSuccess: ({ created, attemptId: newAttemptId }) => {
      setAssessment(created.assessment);
      setSourceLabel(created.source);
      setAttemptId(newAttemptId);
      setCurrentIdx(0);
      setAnswers({});
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!attemptId || !assessment) throw new Error('No active attempt.');
      const payload = assessment.questions.map((q) => ({
        questionId: q.id,
        answer: answers[q.id] ?? '',
      }));
      return apiRequest(`/attempts/${attemptId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: payload }),
      });
    },
    onSuccess: () => {
      navigate(`/workspaces/${workspaceId}/gap-report`);
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  if (!assessment) {
    return (
      <div className="max-w-2xl mx-auto oryn-card p-8 rounded-2xl bg-white border border-oryn-border space-y-5">
        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-oryn-blue">
          <ClipboardCheck className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-oryn-navy">
            {assessmentType === 'REASSESSMENT'
              ? 'Targeted Reassessment'
              : 'Diagnostic Concept Assessment'}
          </h1>
          <p className="mt-2 text-sm text-oryn-slate leading-relaxed">
            This assessment evaluates your conceptual understanding across each node
            in your prerequisite graph. Objective questions are scored deterministically,
            and short-answer responses are evaluated against conceptual criteria.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          onClick={() => startMutation.mutate()}
          disabled={startMutation.isPending}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-60"
        >
          <span>
            {startMutation.isPending
              ? 'Generating Questions...'
              : assessmentType === 'REASSESSMENT'
                ? 'Start Reassessment'
                : 'Start Diagnostic Assessment'}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const questions = assessment.questions;
  const currentQ = questions[currentIdx]!;
  const answeredCount = questions.filter((q) => (answers[q.id] ?? '').trim().length > 0).length;
  const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-oryn-blue">
            {assessment.type} · {sourceLabel === 'DEMONSTRATION_DATASET' ? 'Demo Dataset' : 'AI Generated'}
          </span>
          <h1 className="text-xl font-bold text-oryn-navy">{assessment.title}</h1>
        </div>
        <span className="text-xs font-medium text-oryn-slate">
          Question {currentIdx + 1} of {questions.length} ({answeredCount} answered)
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className="w-full h-2 bg-slate-200 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-oryn-blue transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {/* Question Card */}
      <div className="oryn-card p-6 sm:p-8 rounded-2xl bg-white border border-oryn-border space-y-6">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-md bg-oryn-soft border border-oryn-border text-xs font-medium text-oryn-navy">
            Difficulty: {currentQ.difficulty}
          </span>
          <span className="text-xs text-oryn-slate">
            Format: {currentQ.questionType.replace('_', ' ')}
          </span>
        </div>

        <h2 className="text-lg font-semibold text-oryn-navy leading-snug">
          {currentQ.questionText}
        </h2>

        {currentQ.options && currentQ.options.length > 0 ? (
          <fieldset className="space-y-2.5">
            <legend className="sr-only">Answer choices</legend>
            {currentQ.options.map((opt) => {
              const selected = answers[currentQ.id] === opt;
              return (
                <label
                  key={opt}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    selected
                      ? 'border-oryn-blue bg-blue-50/50 text-oryn-navy'
                      : 'border-oryn-border hover:bg-oryn-soft'
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${currentQ.id}`}
                    value={opt}
                    checked={selected}
                    onChange={() =>
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }))
                    }
                    className="accent-oryn-blue"
                  />
                  <span className="text-sm">{opt}</span>
                </label>
              );
            })}
          </fieldset>
        ) : (
          <div>
            <label
              htmlFor={`short-${currentQ.id}`}
              className="block text-xs font-medium text-oryn-slate mb-1.5"
            >
              Your conceptual explanation or answer
            </label>
            <textarea
              id={`short-${currentQ.id}`}
              rows={4}
              value={answers[currentQ.id] ?? ''}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
              }
              placeholder="Write your answer clearly..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-oryn-border text-sm"
            />
          </div>
        )}

        <div className="pt-4 border-t border-oryn-border flex items-center justify-between">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-oryn-border text-sm font-medium text-oryn-navy disabled:opacity-40 hover:bg-oryn-soft"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          {currentIdx < questions.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-oryn-navy text-white text-sm font-medium hover:bg-slate-800"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-oryn-green text-white text-sm font-semibold hover:bg-green-700 disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {submitMutation.isPending
                  ? 'Evaluating Responses...'
                  : 'Submit Assessment'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
