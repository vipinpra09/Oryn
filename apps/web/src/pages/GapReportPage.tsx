import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GitBranch,
  Info,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { ConfidenceLevel, GapItem, MasteryBand } from '../types/api';
import { ConfidenceBadge, MasteryBadge } from '../components/common/MasteryBadge';

interface MasteryReportPayload {
  overallMastery: number | null;
  latestAttemptScore: number | null;
  latestAttemptAt: string | null;
  evidence: Array<{
    id: string;
    submittedAnswer: string;
    isCorrect: boolean;
    awardedFraction: number;
    feedback: string;
    evaluationSource: string;
    question: {
      id: string;
      questionText: string;
      conceptId: string;
      difficulty: string;
    };
  }>;
  concepts: Array<{
    conceptId: string;
    title: string;
    score: number | null;
    evidenceCount: number;
    confidence: ConfidenceLevel;
    band: MasteryBand;
  }>;
  gapAnalysis: {
    gaps: GapItem[];
    strongConcepts: Array<{
      conceptId: string;
      title: string;
      score: number | null;
      evidenceCount: number;
      confidence: ConfidenceLevel;
      band: MasteryBand;
    }>;
    recommendedNextConceptId: string | null;
  };
}

export function GapReportPage() {
  const { id: workspaceId } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ['mastery-report', workspaceId],
    queryFn: () =>
      apiRequest<MasteryReportPayload>(`/workspaces/${workspaceId}/mastery`),
    enabled: Boolean(workspaceId),
  });

  if (isLoading) {
    return (
      <div className="p-8 rounded-xl bg-white border border-oryn-border text-sm text-oryn-slate">
        Loading learning-gap report...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="p-6 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
      >
        Unable to load learning-gap report.
      </div>
    );
  }

  const { gaps, strongConcepts, recommendedNextConceptId } = data.gapAnalysis;
  const topGap = gaps[0] ?? null;

  if (data.latestAttemptScore === null && data.overallMastery === null) {
    return (
      <div className="oryn-card p-10 rounded-2xl bg-white border border-oryn-border text-center space-y-4">
        <Info className="w-10 h-10 text-oryn-blue mx-auto" aria-hidden="true" />
        <h1 className="text-xl font-bold text-oryn-navy">
          No Diagnostic Evidence Yet
        </h1>
        <p className="text-sm text-oryn-slate max-w-md mx-auto">
          Complete a diagnostic assessment so ORYN can calculate deterministic mastery
          scores and detect prerequisite knowledge gaps.
        </p>
        <Link
          to={`/workspaces/${workspaceId}/assessment`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600"
        >
          <span>Start Diagnostic Assessment</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-oryn-blue">
            Evidence-Based Diagnosis
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-oryn-navy">
            Learning-Gap Report
          </h1>
          <p className="text-sm text-oryn-slate">
            Distinguishes observed assessment weaknesses from inferred prerequisite bottlenecks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to={`/workspaces/${workspaceId}/graph`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-oryn-border bg-white text-sm font-medium text-oryn-navy hover:bg-oryn-soft"
          >
            <GitBranch className="w-4 h-4 text-oryn-blue" aria-hidden="true" />
            <span>Inspect Graph</span>
          </Link>
          <Link
            to={`/workspaces/${workspaceId}/learning-path`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600"
          >
            <span>View Learning Path</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Top Summary Metrics */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs font-medium text-oryn-slate">
            Latest Diagnostic Score
          </div>
          <div className="mt-2 text-3xl font-bold text-oryn-navy">
            {data.latestAttemptScore !== null ? `${data.latestAttemptScore}%` : '—'}
          </div>
          <div className="mt-1 text-xs text-oryn-slate">
            Weighted by difficulty (d_i ∈ [0.5, 1.5])
          </div>
        </div>

        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs font-medium text-oryn-slate">
            Identified Gaps
          </div>
          <div className="mt-2 text-3xl font-bold text-amber-700">{gaps.length}</div>
          <div className="mt-1 text-xs text-oryn-slate">
            Prioritized by prerequisite order
          </div>
        </div>

        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs font-medium text-oryn-slate">
            Strong Concepts
          </div>
          <div className="mt-2 text-3xl font-bold text-oryn-green">
            {strongConcepts.length}
          </div>
          <div className="mt-1 text-xs text-oryn-slate">Mastery 80% or above</div>
        </div>
      </div>

      {/* Recommended Next Step Callout */}
      {topGap && (
        <div className="oryn-card p-6 rounded-2xl bg-oryn-navy text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-blue-200">
              <span>Recommended Next Step (Priority #1)</span>
            </div>
            <h2 className="text-xl font-bold">
              Focus on {topGap.title} first
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              {topGap.explanation}
            </p>
          </div>
          <Link
            to={`/concepts/${recommendedNextConceptId}/lesson`}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Start Targeted Lesson</span>
          </Link>
        </div>
      )}

      {/* Gaps Breakdown */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-oryn-navy">
          Concepts Requiring Attention &amp; Missing Prerequisites
        </h2>

        {gaps.length === 0 ? (
          <div className="p-6 rounded-xl bg-green-50 border border-green-200 text-sm text-oryn-green flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span>
              No unresolved knowledge gaps detected! All assessed concepts meet proficiency thresholds.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            {gaps.map((gap) => (
              <div
                key={gap.conceptId}
                className="oryn-card p-5 rounded-xl bg-white border border-oryn-border space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2 py-0.5 rounded bg-oryn-navy text-white text-xs font-bold">
                      #{gap.priority}
                    </span>
                    <h3 className="text-base font-semibold text-oryn-navy">
                      {gap.title}
                    </h3>
                    <MasteryBadge band={gap.band} score={gap.score} />
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        gap.evidenceType === 'OBSERVED_WEAKNESS'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {gap.evidenceType === 'OBSERVED_WEAKNESS'
                        ? 'Observed Weakness'
                        : 'Inferred Prerequisite Gap'}
                    </span>
                  </div>
                  <ConfidenceBadge
                    confidence={gap.confidence}
                    evidenceCount={
                      data.concepts.find((c) => c.conceptId === gap.conceptId)
                        ?.evidenceCount ?? 0
                    }
                  />
                </div>

                <p className="text-sm text-oryn-text leading-relaxed">
                  {gap.explanation}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-oryn-border">
                  <div className="text-xs text-oryn-slate">
                    Estimated study time: ~{gap.estimatedMinutes} min (estimate)
                  </div>
                  <Link
                    to={`/concepts/${gap.conceptId}/lesson`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-oryn-blue hover:underline"
                  >
                    <span>Study {gap.title}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Strong Concepts */}
      {strongConcepts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-oryn-navy">
            Concepts with Strong Evidence
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {strongConcepts.map((c) => (
              <div
                key={c.conceptId}
                className="oryn-card p-4 rounded-xl bg-white border border-oryn-border flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-semibold text-oryn-navy">{c.title}</div>
                  <ConfidenceBadge
                    confidence={c.confidence}
                    evidenceCount={c.evidenceCount}
                  />
                </div>
                <MasteryBadge band={c.band} score={c.score} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Assessment Evidence Log */}
      {data.evidence.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-oryn-navy">
            Latest Assessment Evidence
          </h2>
          <div className="space-y-2.5">
            {data.evidence.map((ev) => (
              <div
                key={ev.id}
                className="oryn-card p-4 rounded-xl bg-white border border-oryn-border space-y-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-oryn-navy">
                    {ev.question.questionText}
                  </p>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 text-xs font-semibold ${
                      ev.isCorrect ? 'text-oryn-green' : 'text-red-700'
                    }`}
                  >
                    {ev.isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{Math.round(ev.awardedFraction * 100)}%</span>
                  </span>
                </div>
                <p className="text-xs text-oryn-slate">
                  <strong>Your answer:</strong> {ev.submittedAnswer || '(blank)'} ·{' '}
                  <span className="text-[11px]">({ev.evaluationSource})</span>
                </p>
                <p className="text-xs text-oryn-text">{ev.feedback}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
