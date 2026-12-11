import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { WorkspaceSummary } from '../types/api';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [targetTopic, setTargetTopic] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['workspaces'],
    queryFn: () => apiRequest<{ workspaces: WorkspaceSummary[] }>('/workspaces'),
  });

  const createMutation = useMutation({
    mutationFn: (payload: {
      title: string;
      subject: string;
      targetTopic: string;
      description?: string;
    }) =>
      apiRequest<{ workspace: { id: string } }>('/workspaces', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      navigate(`/workspaces/${res.workspace.id}`);
    },
    onError: (err: Error) => setFormError(err.message),
  });

  const demoMutation = useMutation({
    mutationFn: async () => {
      const wsRes = await apiRequest<{ workspace: { id: string } }>('/workspaces', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Understanding Gradient Descent (Demo)',
          subject: 'Machine Learning & Calculus',
          targetTopic: 'Gradient Descent',
          description:
            'Demonstration workspace mapping Functions -> Derivatives -> Partial Derivatives -> Gradients -> Gradient Descent.',
        }),
      });
      const wsId = wsRes.workspace.id;
      await apiRequest(`/workspaces/${wsId}/materials`, {
        method: 'POST',
        body: JSON.stringify({ sourceType: 'DEMO' }),
      });
      await apiRequest(`/workspaces/${wsId}/extract-concepts`, {
        method: 'POST',
        body: JSON.stringify({ useDemoDataset: true }),
      });
      return wsId;
    },
    onSuccess: (wsId) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      navigate(`/workspaces/${wsId}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/workspaces/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspaces'] }),
  });

  const workspaces = data?.workspaces ?? [];
  const totalMastered = workspaces.reduce((sum, w) => sum + w.masteredCount, 0);
  const totalAttention = workspaces.reduce((sum, w) => sum + w.attentionCount, 0);
  const totalConcepts = workspaces.reduce((sum, w) => sum + w.counts.concepts, 0);
  const assessedWorkspaces = workspaces.filter((w) => w.averageMastery !== null);
  const overallProgress =
    assessedWorkspaces.length > 0
      ? Math.round(
          assessedWorkspaces.reduce((s, w) => s + (w.averageMastery ?? 0), 0) /
            assessedWorkspaces.length
        )
      : null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    createMutation.mutate({ title, subject, targetTopic, description });
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-oryn-navy tracking-tight">
            Welcome, {user?.name ?? 'Learner'}
          </h1>
          <p className="mt-1 text-sm text-oryn-slate">
            Track your concept mastery, uncover prerequisite gaps, and continue your
            adaptive learning paths.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => demoMutation.mutate()}
            disabled={demoMutation.isPending}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-oryn-navy text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-blue-300" aria-hidden="true" />
            <span>
              {demoMutation.isPending
                ? 'Preparing Demo...'
                : 'Launch Gradient Descent Demo'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Workspace</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs font-medium text-oryn-slate">Active Workspaces</div>
          <div className="mt-2 text-2xl font-bold text-oryn-navy">
            {workspaces.length}
          </div>
          <div className="mt-1 text-xs text-oryn-slate">
            {totalConcepts} concepts mapped
          </div>
        </div>

        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="flex items-center justify-between text-xs font-medium text-oryn-slate">
            <span>Concepts Mastered</span>
            <CheckCircle2 className="w-4 h-4 text-oryn-green" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold text-oryn-green">
            {totalMastered}
          </div>
          <div className="mt-1 text-xs text-oryn-slate">Score 80%+</div>
        </div>

        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="flex items-center justify-between text-xs font-medium text-oryn-slate">
            <span>Needs Attention</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-700">
            {totalAttention}
          </div>
          <div className="mt-1 text-xs text-oryn-slate">Below 60% mastery</div>
        </div>

        <div className="oryn-card p-5 rounded-xl bg-white border border-oryn-border">
          <div className="text-xs font-medium text-oryn-slate">Overall Mastery</div>
          <div className="mt-2 text-2xl font-bold text-oryn-navy">
            {overallProgress !== null ? `${overallProgress}%` : 'Unassessed'}
          </div>
          <div className="mt-1 text-xs text-oryn-slate">
            {assessedWorkspaces.length > 0
              ? `Across ${assessedWorkspaces.length} assessed workspace(s)`
              : 'Complete a diagnostic to measure'}
          </div>
        </div>
      </div>

      {/* Create Workspace Panel */}
      {showCreate && (
        <form
          onSubmit={handleCreateSubmit}
          className="oryn-card p-6 rounded-xl bg-white border border-oryn-border space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-oryn-navy">
              Create Learning Workspace
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-xs text-oryn-slate hover:text-oryn-navy"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="ws-title"
                className="block text-xs font-medium text-oryn-navy mb-1"
              >
                Workspace Title
              </label>
              <input
                id="ws-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., ML Optimization"
                className="w-full px-3 py-2 rounded-lg border border-oryn-border text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="ws-subject"
                className="block text-xs font-medium text-oryn-navy mb-1"
              >
                Subject
              </label>
              <input
                id="ws-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Machine Learning"
                className="w-full px-3 py-2 rounded-lg border border-oryn-border text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="ws-topic"
                className="block text-xs font-medium text-oryn-navy mb-1"
              >
                Target Topic
              </label>
              <input
                id="ws-topic"
                type="text"
                required
                value={targetTopic}
                onChange={(e) => setTargetTopic(e.target.value)}
                placeholder="e.g., Backpropagation"
                className="w-full px-3 py-2 rounded-lg border border-oryn-border text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ws-desc"
              className="block text-xs font-medium text-oryn-navy mb-1"
            >
              Learning Goal (optional)
            </label>
            <input
              id="ws-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you trying to master or unblock?"
              className="w-full px-3 py-2 rounded-lg border border-oryn-border text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-4 py-2 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-60"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Workspace'}
            </button>
          </div>
        </form>
      )}

      {/* Workspaces List */}
      <section aria-labelledby="workspaces-heading" className="space-y-4">
        <h2
          id="workspaces-heading"
          className="text-lg font-semibold text-oryn-navy"
        >
          Your Learning Workspaces
        </h2>

        {isLoading && (
          <div className="p-8 rounded-xl bg-white border border-oryn-border text-center text-sm text-oryn-slate">
            Loading workspaces...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
          >
            Failed to load workspaces. Make sure the API server is running.
          </div>
        )}

        {!isLoading && !error && workspaces.length === 0 && (
          <div className="oryn-card p-10 rounded-xl bg-white border border-oryn-border text-center">
            <BookOpen
              className="w-10 h-10 text-oryn-slate mx-auto mb-3"
              aria-hidden="true"
            />
            <h3 className="text-base font-semibold text-oryn-navy">
              No workspaces yet
            </h3>
            <p className="mt-1 text-sm text-oryn-slate max-w-md mx-auto">
              Create your own learning workspace or launch the pre-configured Gradient
              Descent demonstration to experience ORYN&apos;s prerequisite diagnosis.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => demoMutation.mutate()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-oryn-navy text-white text-sm font-medium hover:bg-slate-800"
              >
                <Sparkles className="w-4 h-4 text-blue-300" aria-hidden="true" />
                <span>Launch Gradient Descent Demo</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-oryn-border text-oryn-navy text-sm font-medium hover:bg-oryn-soft"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Create Custom Workspace</span>
              </button>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {workspaces.map((ws) => (
            <div
              key={ws.id}
              className="oryn-card p-5 rounded-xl bg-white border border-oryn-border flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-oryn-blue">
                        {ws.subject}
                      </span>
                      {ws.isDemo && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          Demo Dataset
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-oryn-navy">
                      {ws.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(ws.id)}
                    aria-label={`Delete workspace ${ws.title}`}
                    className="p-1.5 rounded-lg text-oryn-slate hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-1 text-xs text-oryn-slate">
                  Target: <span className="font-medium text-oryn-text">{ws.targetTopic}</span>
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-oryn-slate">
                  <span>{ws.counts.concepts} concepts</span>
                  <span>•</span>
                  <span>{ws.counts.assessments} assessments</span>
                  <span>•</span>
                  <span>
                    Mastery:{' '}
                    <strong className="text-oryn-navy">
                      {ws.averageMastery !== null ? `${ws.averageMastery}%` : 'Unassessed'}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-oryn-border flex items-center justify-between">
                <Link
                  to={`/workspaces/${ws.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-oryn-blue hover:underline"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                {ws.counts.concepts > 0 && (
                  <Link
                    to={`/workspaces/${ws.id}/graph`}
                    className="text-xs font-medium text-oryn-slate hover:text-oryn-navy"
                  >
                    View Concept Graph
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
