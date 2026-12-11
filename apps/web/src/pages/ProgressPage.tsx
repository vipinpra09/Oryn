import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { apiRequest } from '../services/api';
import type { ConfidenceLevel, MasteryBand } from '../types/api';
import { MasteryBadge } from '../components/common/MasteryBadge';

interface ProgressPayload {
  conceptMastery: Array<{
    conceptId: string;
    title: string;
    score: number | null;
    band: MasteryBand;
    confidence: ConfidenceLevel;
    evidenceCount: number;
  }>;
  assessmentHistory: Array<{
    attemptId: string;
    title: string;
    type: string;
    overallScore: number | null;
    submittedAt: string;
  }>;
  summary: {
    totalConcepts: number;
    completedConcepts: number;
    revisionConcepts: number;
    learningPathCompletionPercent: number | null;
    sufficientTrendData: boolean;
  };
}

export function ProgressPage() {
  const { id: workspaceId } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['progress', workspaceId],
    queryFn: () =>
      apiRequest<ProgressPayload>(`/workspaces/${workspaceId}/progress`),
    enabled: Boolean(workspaceId),
  });

  if (isLoading) {
    return (
      <div className="p-8 rounded-xl bg-white border border-oryn-border text-sm text-oryn-slate">
        Loading progress analytics...
      </div>
    );
  }

  if (!data) return null;

  const chartData = data.conceptMastery.map((c) => ({
    name: c.title,
    score: c.score ?? 0,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-oryn-navy">Progress Analytics</h1>
        <p className="text-sm text-oryn-slate">
          Verified mastery records and assessment history from your actual workspace attempts.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs text-oryn-slate">Total Concepts</div>
          <div className="mt-1 text-2xl font-bold text-oryn-navy">
            {data.summary.totalConcepts}
          </div>
        </div>
        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs text-oryn-slate">Strong (80%+)</div>
          <div className="mt-1 text-2xl font-bold text-oryn-green">
            {data.summary.completedConcepts}
          </div>
        </div>
        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs text-oryn-slate">Needs Revision (&lt;60%)</div>
          <div className="mt-1 text-2xl font-bold text-amber-700">
            {data.summary.revisionConcepts}
          </div>
        </div>
        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs text-oryn-slate">Learning Path Progress</div>
          <div className="mt-1 text-2xl font-bold text-oryn-blue">
            {data.summary.learningPathCompletionPercent !== null
              ? `${data.summary.learningPathCompletionPercent}%`
              : '—'}
          </div>
        </div>
      </div>

      {/* Mastery Bar Chart (hidden in Text-First mode) */}
      {chartData.length > 0 && (
        <div className="oryn-visual-only oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-4">
          <h2 className="text-base font-semibold text-oryn-navy">
            Mastery by Concept (%)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="score" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Accessible Concept Table */}
      <div className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-4">
        <h2 className="text-base font-semibold text-oryn-navy">
          Concept Mastery Breakdown
        </h2>
        <div className="space-y-2.5">
          {data.conceptMastery.map((c) => (
            <div
              key={c.conceptId}
              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-oryn-soft border border-oryn-border"
            >
              <div>
                <div className="text-sm font-semibold text-oryn-navy">{c.title}</div>
                <div className="text-xs text-oryn-slate">
                  {c.evidenceCount} evidence item(s) · {c.confidence.toLowerCase()} confidence
                </div>
              </div>
              <MasteryBadge band={c.band} score={c.score} />
            </div>
          ))}
        </div>
      </div>

      {/* Assessment History */}
      <div className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-3">
        <h2 className="text-base font-semibold text-oryn-navy">
          Assessment History
        </h2>
        {!data.summary.sufficientTrendData && (
          <p className="text-xs text-oryn-slate">
            Complete at least two assessments (diagnostic + reassessment) to view
            improvement trends over time.
          </p>
        )}
        {data.assessmentHistory.length === 0 ? (
          <p className="text-sm text-oryn-slate">No submitted assessments yet.</p>
        ) : (
          <div className="space-y-2">
            {data.assessmentHistory.map((a) => (
              <div
                key={a.attemptId}
                className="flex items-center justify-between p-3 rounded-lg border border-oryn-border text-sm"
              >
                <div>
                  <div className="font-medium text-oryn-navy">{a.title}</div>
                  <div className="text-xs text-oryn-slate">
                    {a.type} · {new Date(a.submittedAt).toLocaleString()}
                  </div>
                </div>
                <div className="font-bold text-oryn-navy">
                  {a.overallScore !== null ? `${a.overallScore}%` : '—'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
