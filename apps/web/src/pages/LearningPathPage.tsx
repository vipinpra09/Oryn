import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { LearningPath } from '../types/api';
import { MasteryBadge } from '../components/common/MasteryBadge';

export function LearningPathPage() {
  const { id: workspaceId } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['workspace', workspaceId],
    queryFn: () =>
      apiRequest<{ workspace: { learningPaths: LearningPath[] } }>(
        `/workspaces/${workspaceId}`
      ),
    enabled: Boolean(workspaceId),
  });

  const learningPath = data?.workspace?.learningPaths?.[0] ?? null;

  const generateMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/workspaces/${workspaceId}/learning-paths`, { method: 'POST' }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] }),
  });

  const completeMutation = useMutation({
    mutationFn: (itemId: string) =>
      apiRequest(`/learning-paths/${learningPath?.id}/items/${itemId}/complete`, {
        method: 'POST',
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] }),
  });

  if (isLoading) {
    return (
      <div className="p-8 rounded-xl bg-white border border-oryn-border text-sm text-oryn-slate">
        Loading personalized learning path...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-oryn-navy">
            Personalized Learning Path
          </h1>
          <p className="text-sm text-oryn-slate">
            Ordered so foundational unresolved prerequisites are mastered before dependent topics.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-oryn-border bg-white text-sm font-medium text-oryn-navy hover:bg-oryn-soft"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Refresh Path</span>
          </button>
          <Link
            to={`/workspaces/${workspaceId}/assessment?type=REASSESSMENT`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600"
          >
            <span>Take Reassessment</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {!learningPath || learningPath.items.length === 0 ? (
        <div className="oryn-card p-8 rounded-xl bg-white border border-oryn-border text-center space-y-3">
          <p className="text-sm text-oryn-slate">
            {learningPath?.summary ||
              'No unresolved gaps in your learning path yet. Run a diagnostic assessment or refresh the path.'}
          </p>
          <Link
            to={`/workspaces/${workspaceId}/assessment`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-oryn-blue text-white text-sm font-semibold"
          >
            <span>Run Diagnostic</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {learningPath.items.map((item) => {
            const mastery = item.concept.masteryRecords?.[0];
            return (
              <div
                key={item.id}
                className="oryn-card p-5 rounded-xl bg-white border border-oryn-border flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-oryn-navy text-white text-xs font-bold">
                      Step {item.priority}
                    </span>
                    <h2 className="text-base font-semibold text-oryn-navy">
                      {item.concept.title}
                    </h2>
                    <MasteryBadge
                      band={mastery?.band ?? 'UNASSESSED'}
                      score={mastery?.score}
                    />
                    {item.status === 'COMPLETED' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-oryn-green">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Completed
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-oryn-text">{item.reason}</p>
                  <div className="flex items-center gap-3 text-xs text-oryn-slate">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />~
                      {item.estimatedMinutes} min (estimated duration)
                    </span>
                    <span>•</span>
                    <span>Status: {item.status.replace('_', ' ')}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    to={`/concepts/${item.conceptId}/lesson`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-oryn-navy text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {item.status === 'IN_PROGRESS' ? 'Continue Lesson' : 'Start Lesson'}
                    </span>
                  </Link>
                  {item.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => completeMutation.mutate(item.id)}
                      disabled={completeMutation.isPending}
                      className="px-3.5 py-2 rounded-lg border border-oryn-border text-xs font-medium text-oryn-navy hover:bg-oryn-soft"
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
